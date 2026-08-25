import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { supabase } from '@/lib/supabaseClient';

export type CartItem = {
  id?: string; // Optional DB id
  name: string;
  price: string;
  weight: "½ kg" | "1 kg";
  quantity: number;
};

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  specialRequest: string;
  isInitialized: boolean;
  
  // Actions
  toggleCart: () => void;
  setIsOpen: (isOpen: boolean) => void;
  addItem: (item: { name: string; price: string; weight: "½ kg" | "1 kg" }) => Promise<void>;
  removeItem: (name: string, weight: "½ kg" | "1 kg") => Promise<void>;
  updateQuantity: (name: string, weight: "½ kg" | "1 kg", delta: number) => Promise<void>;
  clearCart: () => Promise<void>;
  setSpecialRequest: (req: string) => void;
  
  // Supabase sync
  fetchInitialCart: () => Promise<void>;
  setupRealtime: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      specialRequest: '',
      isInitialized: false,

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      setIsOpen: (isOpen: boolean) => set({ isOpen }),
      setSpecialRequest: (specialRequest: string) => set({ specialRequest }),

      addItem: async (item) => {
        const { items } = get();
        const existingItem = items.find((i) => i.name === item.name && i.weight === item.weight);
        let newItems: CartItem[];

        if (existingItem) {
          newItems = items.map((i) =>
            i.name === item.name && i.weight === item.weight
              ? { ...i, quantity: i.quantity + 1 }
              : i
          );
        } else {
          newItems = [...items, { ...item, quantity: 1 }];
        }

        set({ items: newItems });

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          try {
            const quantity = existingItem ? existingItem.quantity + 1 : 1;
            const { data: dbItem } = await supabase
              .from('cart_items')
              .select('id')
              .eq('user_id', user.id)
              .eq('name', item.name)
              .eq('weight', item.weight)
              .single();

            if (dbItem) {
              await supabase
                .from('cart_items')
                .update({ quantity })
                .eq('id', dbItem.id);
            } else {
              await supabase
                .from('cart_items')
                .insert({ user_id: user.id, name: item.name, price: item.price, weight: item.weight, quantity });
            }
          } catch (error) {
            console.error('Error syncing cart item:', error);
          }
        }
      },

      removeItem: async (name, weight) => {
        const { items } = get();
        const existingItem = items.find((i) => i.name === name && i.weight === weight);
        if (!existingItem) return;

        let newItems: CartItem[];
        let quantity = existingItem.quantity;
        let shouldDelete = false;

        if (existingItem.quantity > 1) {
          quantity -= 1;
          newItems = items.map((i) =>
            i.name === name && i.weight === weight ? { ...i, quantity } : i
          );
        } else {
          shouldDelete = true;
          newItems = items.filter((i) => !(i.name === name && i.weight === weight));
        }

        set({ items: newItems });

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          try {
            if (shouldDelete) {
              await supabase
                .from('cart_items')
                .delete()
                .eq('user_id', user.id)
                .eq('name', name)
                .eq('weight', weight);
            } else {
              await supabase
                .from('cart_items')
                .update({ quantity })
                .eq('user_id', user.id)
                .eq('name', name)
                .eq('weight', weight);
            }
          } catch (error) {
            console.error('Error syncing cart removal:', error);
          }
        }
      },

      updateQuantity: async (name, weight, delta) => {
        const { items, removeItem, addItem } = get();
        const item = items.find((i) => i.name === name && i.weight === weight);
        if (!item) return;

        if (delta < 0) {
          await removeItem(name, weight);
        } else if (delta > 0) {
          await addItem({ name: item.name, price: item.price, weight: item.weight });
        }
      },

      clearCart: async () => {
        set({ items: [] });
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          try {
            await supabase
              .from('cart_items')
              .delete()
              .eq('user_id', user.id);
          } catch (error) {
            console.error('Error clearing cart:', error);
          }
        }
      },

      fetchInitialCart: async () => {
        // Wait for hydration to finish if it hasn't already
        // This is a safety check to ensure we don't read [] from a non-hydrated state
        if (!useCartStore.persist.hasHydrated()) {
           await new Promise(resolve => {
             const unsub = useCartStore.persist.onFinishHydration(() => {
               unsub();
               resolve(true);
             });
           });
        }

        const { isInitialized, items: localItems } = get();
        if (isInitialized) return;

        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          try {
            const { data: dbData, error } = await supabase
              .from('cart_items')
              .select('*')
              .eq('user_id', user.id);

            if (!error && dbData) {
              const dbItems: CartItem[] = dbData.map((row: any) => ({
                id: row.id,
                name: row.name,
                price: row.price,
                weight: (row.weight as "½ kg" | "1 kg") ?? "1 kg",
                quantity: row.quantity,
              }));

              // If local cart is NOT empty, we should merge it with the DB
              if (localItems.length > 0) {
                const mergedItems = [...dbItems];
                let changed = false;

                for (const localItem of localItems) {
                  const existingIdx = mergedItems.findIndex(mi => mi.name === localItem.name && mi.weight === localItem.weight);
                  if (existingIdx === -1) {
                    // New item from local cart: sync to DB
                    mergedItems.push(localItem);
                    await supabase.from('cart_items').insert({
                      user_id: user.id,
                      name: localItem.name,
                      price: localItem.price,
                      weight: localItem.weight,
                      quantity: localItem.quantity
                    });
                    changed = true;
                  }
                }
                
                if (changed) {
                  // Re-fetch to get IDs from DB
                  const { data: refreshedData } = await supabase.from('cart_items').select('*').eq('user_id', user.id);
                  if (refreshedData) {
                    const finalItems: CartItem[] = refreshedData.map((row: any) => ({
                      id: row.id,
                      name: row.name,
                      price: row.price,
                      weight: (row.weight as "½ kg" | "1 kg") ?? "1 kg",
                      quantity: row.quantity,
                    }));
                    set({ items: finalItems, isInitialized: true });
                    return;
                  }
                }
              }
              
              set({ items: dbItems, isInitialized: true });
            }
          } catch (error) {
            console.error('Error fetching initial cart:', error);
            set({ isInitialized: true });
          }
        } else {
          // GUEST: No user, just keep localItems (which are already in state from persist)
          set({ isInitialized: true }); 
        }
      },

      setupRealtime: async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const existing = supabase.getChannels().find((ch) => ch.topic === 'realtime:cart_changes');
        if (existing) await supabase.removeChannel(existing);

        supabase
          .channel('cart_changes')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'cart_items', filter: `user_id=eq.${user.id}` },
            async () => {
              const { data } = await supabase.from('cart_items').select('*').eq('user_id', user.id);
              if (data) {
                const dbItems = data.map((row: any) => ({
                  id: row.id,
                  name: row.name,
                  price: row.price,
                  weight: (row.weight as "½ kg" | "1 kg") ?? "1 kg",
                  quantity: row.quantity,
                }));
                set({ items: dbItems });
              }
            }
          )
          .subscribe();
      },
    }),
    {
      name: 'falooda-cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        items: state.items,
        specialRequest: state.specialRequest
      }),
    }
  )
);
