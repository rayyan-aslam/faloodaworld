"use client";

import React, { useEffect } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Plus, Minus } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

export default function FloatingCart() {
  const {
    items,
    isOpen,
    setIsOpen,
    updateQuantity,
    removeItem,
    clearCart,
    fetchInitialCart,
    setupRealtime
  } = useCartStore();

  const [hasHydrated, setHasHydrated] = React.useState(false);

  useEffect(() => {
    setHasHydrated(true);
    fetchInitialCart();
    setupRealtime();
  }, [fetchInitialCart, setupRealtime]);

  if (!hasHydrated) return null; // Prevent SSR mismatch

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = items.reduce((acc, item) => {
    // Parse price like "₹ 1300" or "₹ 1300 / ½kg ₹ 700"
    // Just grab the first number
    const match = item.price.match(/\d+(?:,\d+)*(?:\.\d+)?/);
    const priceVal = match ? parseFloat(match[0].replace(/,/g, "")) : 0;
    return acc + priceVal * item.quantity;
  }, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm"
          />

          {/* Cart Sidebar */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-100 p-6">
              <h2 className="font-serif text-2xl text-stone-800 font-semibold">Your Order</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-stone-400 space-y-4">
                  <div className="text-4xl">🎂</div>
                  <p className="font-sans">Your cart is empty.</p>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-rose-500 font-bold tracking-widest text-sm uppercase hover:underline"
                  >
                    Start Browsing
                  </button>
                </div>
              ) : (
                <AnimatePresence>
                  {items.map((item) => (
                    <motion.div
                      key={`${item.name}-${item.weight}`}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="flex gap-4 border-b border-stone-100 pb-4 last:border-0"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-serif text-stone-800 font-semibold">{item.name}</h3>
                          {/* Weight badge */}
                          <span className="shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase bg-rose-50 text-rose-500 border border-rose-200">
                            {item.weight}
                          </span>
                        </div>
                        <p className="text-rose-500 text-sm font-medium mb-3">{item.price}</p>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-stone-200 rounded-full px-2 py-1">
                            <button
                              onClick={() => updateQuantity(item.name, item.weight, -1)}
                              className="p-1 text-stone-400 hover:text-stone-600 transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-sm font-semibold text-stone-800">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.name, item.weight, 1)}
                              className="p-1 text-stone-400 hover:text-stone-600 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(item.name, item.weight)}
                            className="p-1.5 text-stone-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-stone-100 p-6 bg-stone-50">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-sans text-stone-500">Subtotal ({totalItems} items)</span>
                  <span className="font-serif text-xl text-stone-800 font-bold">
                    ₹ {totalPrice.toLocaleString("en-IN")}
                  </span>
                </div>
                <Link href="/checkout" onClick={() => setIsOpen(false)}>
                  <button className="w-full py-4 bg-rose-500 text-white font-sans font-bold tracking-widest uppercase rounded-full shadow-[0_4px_20px_rgba(244,63,94,0.3)] hover:bg-rose-600 transition-all duration-300">
                    Proceed to Checkout
                  </button>
                </Link>
                <button
                  onClick={clearCart}
                  className="w-full mt-3 py-2 text-stone-400 text-sm font-semibold tracking-widest uppercase hover:text-rose-500 transition-colors"
                >
                  Clear Cart
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
