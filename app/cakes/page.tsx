"use client";
import React, { useState, useRef, useEffect } from "react";
import { m as motion, AnimatePresence, useInView } from "framer-motion";
import Navbar from "@/components/Navbar";
import { supabase } from "@/lib/supabaseClient";
import { useCartStore } from "@/store/cartStore";

type CakeItem = { name: string; price: string; badge?: string; img: string };

// Supabase row shape
type ProductRow = {
  id: string;
  name: string;
  price: number | null;
  category: string;
  image_url: string | null;
  description: string | null; // stores badge label (e.g. "Premium", "Popular")
};

// Canonical category display order — matches the local fallback data
const CATEGORY_ORDER = [
  "Signature Cakes",
  "Premium Cakes",
  "Exotic Cakes",
  "Cheese Cakes",
  "Dream Cakes",
];

/** Format a numeric DB price into a rupee string, e.g. 1300 → "₹ 1,300" */
function formatPrice(price: number | null): string {
  if (!price) return "Price on request";
  return `₹ ${price.toLocaleString("en-IN")}`;
}

/** Resolve an image_url from Supabase to a usable src path. */
function resolveImage(url: string | null): string {
  if (!url) return "/cakes/placeholder.png";
  if (url.startsWith("http") || url.startsWith("/")) return url;
  return `/cakes/${url}`;
}

const SIGNATURE: CakeItem[] = [
  { name:"Ghee Butter Scotch",   price:"₹ 1300", img:"/cakes/sig_01_ghee-butter-scotch.png" },
  { name:"Milk Butter Scotch",   price:"₹ 1300", img:"/cakes/sig_02_milk-butter-scotch.png" },
  { name:"Mango Milk Fudge",     price:"₹ 1300", img:"/cakes/sig_03_mango-milk-fudge.png" },
  { name:"Butter Fudge",         price:"₹ 1300", img:"/cakes/sig_04_butter-fudge.png" },
  { name:"Almond Bubbly",        price:"₹ 1300", img:"/cakes/sig_05_almond-bubbly.png" },
  { name:"Butter Chocolate",     price:"₹ 1300", img:"/cakes/sig_06_butter-chocolate.png" },
  { name:"Ghee Butternut",       price:"₹ 1300", img:"/cakes/sig_07_ghee-butternut.png" },
  { name:"White Bubbly",         price:"₹ 1300", img:"/cakes/sig_08_white-bubbly.png" },
  { name:"Special Cake",         price:"₹ 1400", img:"/cakes/sig_09_special-cake.png", badge:"Premium" },
  { name:"White Almond",         price:"₹ 1300", img:"/cakes/sig_10_white-almond.png" },
  { name:"Honey Nuts",           price:"₹ 1300", img:"/cakes/sig_11_honey-nuts.png" },
  { name:"Ghee Caramel",         price:"₹ 900",  img:"/cakes/sig_12_ghee-caramel.png" },
  { name:"Milk Chocolate",       price:"₹ 1300", img:"/cakes/sig_13_milk-chocolate.png" },
  { name:"Ghee White Truffle",   price:"₹ 1300", img:"/cakes/sig_14_ghee-white-truffle.png" },
  { name:"Milky Crunch",         price:"₹ 1300", img:"/cakes/sig_15_milky-crunch.png" },
  { name:"Cocktail",             price:"₹ 1300", img:"/cakes/sig_16_cocktail.png" },
  { name:"Honey Fudge",          price:"₹ 1300", img:"/cakes/sig_17_honey-fudge.png" },
  { name:"Honey Choco Almond",   price:"₹ 1300", img:"/cakes/sig_18_honey-choco-almond.png" },
  { name:"Honey Almond",         price:"₹ 1300", img:"/cakes/sig_19_honey-almond.png" },
  { name:"Pineapple Milk Fudge", price:"₹ 1300", img:"/cakes/sig_20_pineapple-milk-fudge.png" },
];

const PREMIUM: CakeItem[] = [
  { name:"Pure Chocolate",     price:"₹ 1300", img:"/cakes/pre_21_pure-chocolate.png" },
  { name:"Spanish Delight",    price:"₹ 1200", img:"/cakes/pre_22_spanish-delight.png" },
  { name:"Nutella",            price:"₹ 1200", img:"/cakes/pre_23_nutella.png" },
  { name:"Biscoff Chocolate",  price:"₹ 1200", img:"/cakes/pre_24_biscoff-chocolate.png" },
  { name:"Hazelnut",           price:"₹ 1200", img:"/cakes/pre_25_hazelnut.png" },
  { name:"Tender Coconut",     price:"₹ 1200", img:"/cakes/pre_26_tender-coconut.png" },
  { name:"Pistachio",          price:"₹ 1500", img:"/cakes/pre_27_pistachio.png", badge:"Premium" },
  { name:"Rafaello",           price:"₹ 1300", img:"/cakes/pre_28_rafaello.png" },
  { name:"Death By Chocolate", price:"₹ 1300", img:"/cakes/pre_29_death-by-chocolate.png" },
  { name:"Rainbow",            price:"₹ 1200", img:"/cakes/pre_30_rainbow.png" },
  { name:"Belgium Chocolate",  price:"₹ 1300", img:"/cakes/pre_31_belgium-chocolate.png" },
  { name:"Ferrero Rocher",     price:"₹ 1400", img:"/cakes/pre_32_ferrero-rocher.png", badge:"Popular" },
  { name:"Crunch Chocolate",   price:"₹ 1300", img:"/cakes/pre_33_crunch-chocolate.png" },
  { name:"Kitgem",             price:"₹ 1500", img:"/cakes/pre_34_kitgem.png", badge:"Premium" },
  { name:"Russian Honey",      price:"₹ 1300", img:"/cakes/pre_35_russian-honey.png" },
  { name:"Lotus Biscoff",      price:"₹ 1300", img:"/cakes/pre_36_lotus-biscoff.png" },
];

const EXOTIC: CakeItem[] = [
  { name:"Pineapple Chocolate", price:"₹ 1000", img:"/cakes/exo_37_pineapple-chocolate.png" },
  { name:"Chocolate Truffle",   price:"₹ 1100", img:"/cakes/exo_38_chocolate-truffle.png" },
  { name:"White Forest",        price:"₹ 700",  img:"/cakes/exo_39_white-forest.png" },
  { name:"Choco Nut",           price:"₹ 1100", img:"/cakes/exo_40_choco-nut.png" },
  { name:"Vancho",              price:"₹ 1000", img:"/cakes/exo_41_vancho.png" },
  { name:"White Nut",           price:"₹ 1100", img:"/cakes/exo_42_white-nut.png" },
  { name:"Choco Chip",          price:"₹ 1000", img:"/cakes/exo_43_choco-chip.png" },
  { name:"Strawberry Truffle",  price:"₹ 1100", img:"/cakes/exo_44_strawberry-truffle.png" },
  { name:"Red B",               price:"₹ 1000", img:"/cakes/exo_45_red-b.png" },
  { name:"Choco Vancho",        price:"₹ 1000", img:"/cakes/exo_46_choco-vancho.png" },
  { name:"Golden Vancho",       price:"₹ 1100", img:"/cakes/exo_47_golden-vancho.png" },
  { name:"Black Forest",        price:"₹ 700",  img:"/cakes/exo_48_black-forest.png" },
  { name:"Blueberry Truffle",   price:"₹ 1000", img:"/cakes/exo_49_blueberry-truffle.png" },
  { name:"Twin Chip",           price:"₹ 1000", img:"/cakes/exo_50_twin-chip.png" },
  { name:"Mango Truffle",       price:"₹ 1000", img:"/cakes/exo_51_mango-truffle.png" },
  { name:"White Truffle",       price:"₹ 1000", img:"/cakes/exo_52_white-truffle.png" },
  { name:"Snickers",            price:"₹ 1300", img:"/cakes/exo_53_snickers.png" },
  { name:"Boost On",            price:"₹ 1000", img:"/cakes/exo_54_boost-on.png" },
  { name:"Red Velvet",          price:"₹ 1000", img:"/cakes/exo_55_red-velvet.png", badge:"Trending" },
  { name:"Choco Velvet",        price:"₹ 1000", img:"/cakes/exo_56_choco-velvet.png" },
  { name:"Cotton Candy",        price:"₹ 1000", img:"/cakes/exo_57_cotton-candy.png" },
  { name:"White Fantasy",       price:"₹ 1000", img:"/cakes/exo_58_white-fantasy.png" },
  { name:"Choco Fantasy",       price:"₹ 1000", img:"/cakes/exo_59_choco-fantasy.png" },
  { name:"Choco Red",           price:"₹ 1000", img:"/cakes/exo_60_choco-red.png" },
  { name:"Irish Caramel",       price:"₹ 900",  img:"/cakes/exo_61_irish-caramel.png" },
  { name:"Pineapple Truffle",   price:"₹ 900",  img:"/cakes/exo_62_pineapple-truffle.png" },
  { name:"Butterscotch",        price:"₹ 900",  img:"/cakes/exo_63_butterscotch.png" },
  { name:"Candy Forest",        price:"₹ 900",  img:"/cakes/exo_64_candy-forest.png" },
  { name:"Oreo Forest",         price:"₹ 1000", img:"/cakes/exo_65_oreo-forest.png" },
  { name:"German Chocolate",    price:"₹ 1000", img:"/cakes/exo_66_german-chocolate.png" },
  { name:"Marvel",              price:"₹ 900",  img:"/cakes/exo_67_marvel.png" },
  { name:"Brownie",             price:"₹ 900",  img:"/cakes/exo_68_brownie.png" },
  { name:"Fresh Fruit",         price:"₹ 1000", img:"/cakes/exo_69_fresh-fruit.png" },
  { name:"Rasmalai",            price:"₹ 1100", img:"/cakes/exo_70_rasmali.png" },
  { name:"Gulab Jamun",         price:"₹ 1100", img:"/cakes/exo_71_gulab-jamun.png" },
  { name:"Oreo",                price:"₹ 1000", img:"/cakes/exo_72_oreo.png" },
  { name:"Rose Petal",          price:"₹ 1000", img:"/cakes/exo_73_rose-petal.png" },
  { name:"Pista Falooda",       price:"₹ 1000", img:"/cakes/exo_74_pista-falooda.png" },
  { name:"Choco Milk",          price:"₹ 1000", img:"/cakes/exo_75_choco-milk.png" },
  { name:"Rabdi",               price:"₹ 1100", img:"/cakes/exo_76_rabdi.png" },
  { name:"American Chocolates", price:"₹ 1000", img:"/cakes/exo_77_american-chocolates.png" },
  { name:"Pineapple",           price:"₹ 700",  img:"/cakes/exo_78_pineapple.png" },
  { name:"German White Forest", price:"₹ 800",  img:"/cakes/exo_79_german-white-forest.png" },
  { name:"German Black Forest", price:"₹ 800",  img:"/cakes/exo_80_german-black-forest.png" },
  { name:"Rose Falooda",        price:"₹ 1000", img:"/cakes/exo_81_rose-falooda.png" },
];

const CHEESE: CakeItem[] = [
  { name:"Mango Cheese",            price:"₹ 1300", img:"/cakes/che_82_mango-cheese.png" },
  { name:"Rich Chocolate Cheese",   price:"₹ 1300", img:"/cakes/che_83_rich-chocolate-cheese.png" },
  { name:"Strawberry Cheese",       price:"₹ 1300", img:"/cakes/che_84_strawberry-cheese.png" },
  { name:"Blueberry Cheese",        price:"₹ 1300", img:"/cakes/che_85_blueberry-cheese.png" },
  { name:"Tender Coconut Cheese",   price:"₹ 1300", img:"/cakes/che_86_tender-coconut-cheese.png" },
  { name:"Triple Chocolate Cheese", price:"₹ 1300", img:"/cakes/che_87_triple-chocolate-cheese.png" },
  { name:"Lotus Cheese",            price:"₹ 1300", img:"/cakes/che_88_lotus-cheese.png" },
  { name:"Hazelnut Cheese",         price:"₹ 1300", img:"/cakes/che_89_hazelnut-cheese.png" },
];

const DREAM: CakeItem[] = [
  { name:"5 In 1 Chocolate Dream", price:"₹ 1400 / ½kg ₹ 700", img:"/cakes/dre_90_5-in-1-chocolate-dream.png", badge:"Best Seller" },
  { name:"Tres Leches",             price:"₹ 1100 / ½kg ₹ 550", img:"/cakes/dre_91_tres-leches.png" },
  { name:"Mango Dream Cake",        price:"₹ 1400 / ½kg ₹ 700", img:"/cakes/dre_92_mango-dream.png" },
  { name:"Nutella Tres Leches",     price:"₹ 1100 / ½kg ₹ 550", img:"/cakes/dre_93_nutella-tres-leches.png" },
  { name:"Tender Coconut Dream",    price:"₹ 1400 / ½kg ₹ 700", img:"/cakes/dre_94_tender-coconut-dream.png" },
];

const CATEGORIES = [
  { key:"Signature Cakes", items: SIGNATURE },
  { key:"Premium Cakes",   items: PREMIUM },
  { key:"Exotic Cakes",    items: EXOTIC },
  { key:"Cheese Cakes",    items: CHEESE },
  { key:"Dream Cakes",     items: DREAM },
];

// Name → correct image lookup (used to override stale DB image_url values)
const LOCAL_IMAGE_MAP: Record<string, string> = {};
[...SIGNATURE, ...PREMIUM, ...EXOTIC, ...CHEESE, ...DREAM].forEach(item => {
  LOCAL_IMAGE_MAP[item.name] = item.img;
});

const badgeColor: Record<string,string> = {
  "Popular":    "bg-rose-500 text-white",
  "Premium":    "bg-purple-600 text-white",
  "Best Seller":"bg-amber-500 text-black",
  "Trending":   "bg-fuchsia-500 text-white",
};

/** Parse the first number out of a price string like "₹ 1,300" → 1300 */
function parseBasePrice(priceStr: string): number {
  const match = priceStr.match(/[\d,]+/);
  return match ? parseInt(match[0].replace(/,/g, ""), 10) : 0;
}

/** Format a raw number back to a rupee display string */
function formatDisplayPrice(amount: number): string {
  return `₹ ${amount.toLocaleString("en-IN")}`;
}

function CakeCard({ item, i }: { item: CakeItem; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });
  const { addItem: addCakeItem } = useCartStore();
  const [added, setAdded] = useState(false);
  const [weight, setWeight] = useState<"½ kg" | "1 kg">("1 kg");

  // Derived price based on weight selection
  const basePrice = parseBasePrice(item.price);
  const displayPrice = weight === "½ kg" ? Math.round(basePrice * 0.5) : basePrice;
  const displayPriceStr = formatDisplayPrice(displayPrice);

  const handleAdd = () => {
    addCakeItem({ name: item.name, price: displayPriceStr, weight });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, ease: [0.16,1,0.3,1], delay: (i % 4) * 0.06 }}
      className="group flex flex-col items-center gap-3"
    >
      {/* Card image */}
      <div className="relative w-full flex items-center justify-center overflow-hidden">
        <motion.img
          src={item.img}
          alt={item.name}
          className="w-full h-auto object-contain"
          whileHover={{ scale: 1.04 }}
          transition={{ duration: 0.4, ease: [0.16,1,0.3,1] }}
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=400&q=80";
          }}
        />
        {item.badge && (
          <span className={`absolute top-3 left-3 text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full shadow-md z-10 ${badgeColor[item.badge] ?? "bg-stone-700 text-white"}`}>
            {item.badge}
          </span>
        )}
      </div>

      {/* Item name */}
      <div className="w-full text-center px-1">
        <p className="font-serif text-[13px] text-stone-800 font-semibold leading-tight truncate" title={item.name}>
          {item.name}
        </p>
      </div>

      {/* Weight toggle */}
      <div className="flex items-center bg-stone-100 rounded-full p-0.5 border border-stone-200">
        {(["½ kg", "1 kg"] as const).map((opt) => (
          <button
            key={opt}
            onClick={() => setWeight(opt)}
            className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all duration-200 ${
              weight === opt
                ? "bg-rose-500 text-white shadow-sm"
                : "text-stone-500 hover:text-rose-500"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Dynamic price */}
      <p className="font-sans text-[12px] text-rose-500 font-semibold -mt-1">
        {displayPriceStr}
      </p>

      {/* Add to Cart button */}
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={handleAdd}
        className={`w-[80%] py-2.5 rounded-full text-[11px] font-bold tracking-widest uppercase shadow-md transition-all duration-300 ${
          added
            ? "bg-emerald-500 text-white"
            : "bg-rose-500 text-white hover:bg-rose-600 hover:shadow-[0_0_18px_rgba(244,63,94,0.4)]"
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={added ? "ok" : "add"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="flex justify-center items-center gap-1"
          >
            {added ? "✓ ADDED" : "+ ADD TO CART"}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}

export default function CakesPage() {
  const [active, setActive] = useState("Signature Cakes");
  const { items: cakeItems, toggleCart: toggleCakeCart } = useCartStore();
  const totalCakeItems = cakeItems.reduce((a, i) => a + i.quantity, 0);

  const [categories, setCategories] = useState<{key: string, items: CakeItem[]}[]>(CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, price, category, image_url, description")
        // Sort by insertion order = original PDF menu order
        .order("created_at", { ascending: true });

      if (error) {
        console.error("[Cakes] Supabase fetch error:", error.message);
        setCategories(CATEGORIES);   // fall back to local data on error
        setLoading(false);
        return;
      }

      if (data && data.length > 0) {
        // Group rows by category
        const grouped: Record<string, CakeItem[]> = {};
        (data as ProductRow[]).forEach((row) => {
          const cat = row.category?.trim() || "Other";
          if (!grouped[cat]) grouped[cat] = [];
          grouped[cat].push({
            name: row.name,
            price: formatPrice(row.price),
            // Prefer local lookup (guaranteed cake_NN_ path), fall back to DB url
            img: LOCAL_IMAGE_MAP[row.name] ?? resolveImage(row.image_url),
            badge: (row as any).description ?? undefined,
          });
        });

        // Sort categories in the canonical display order;
        // any unexpected DB categories are appended at the end alphabetically
        const knownCats = CATEGORY_ORDER.filter((k) => grouped[k]);
        const extraCats = Object.keys(grouped)
          .filter((k) => !CATEGORY_ORDER.includes(k))
          .sort();
        const catArray = [...knownCats, ...extraCats].map((key) => ({
          key,
          items: grouped[key],
        }));

        setCategories(catArray);
        // Keep the current active tab if it still exists in the new data
        setActive((prev) =>
          catArray.find((c) => c.key === prev) ? prev : (catArray[0]?.key ?? prev)
        );
      } else {
        // products table is empty — use local hardcoded data as fallback
        setCategories(CATEGORIES);
      }

      setLoading(false);
    };

    fetchProducts();
  }, []);

  const currentCat = categories.find(c => c.key === active);

  return (
    <main className="relative min-h-screen w-full bg-[#fdf8f5] text-stone-800 selection:bg-rose-200 selection:text-rose-800">
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-rose-100/60 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 -left-32 w-[400px] h-[400px] bg-amber-100/60 rounded-full blur-[80px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-pink-100/40 rounded-full blur-[120px]" />
      </div>

      <Navbar />

      {/* HERO */}
      <section className="relative w-full pt-40 pb-14 px-8 md:px-16 lg:px-24 overflow-hidden text-center z-10">
        <motion.span initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}
          className="inline-block text-rose-500 text-xs font-sans tracking-[0.4em] uppercase font-semibold mb-5">
          Falooda World · Patisserie
        </motion.span>
        <motion.h1 initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.8, ease:[0.16,1,0.3,1], delay:0.1 }}
          className="font-serif text-6xl md:text-8xl lg:text-[9rem] font-semibold leading-[0.9] tracking-tighter mb-6 text-stone-800">
          Cakes &<br/>Pastries
        </motion.h1>
        <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.7, delay:0.25 }}
          className="font-sans text-lg text-stone-500 font-light max-w-lg mx-auto leading-relaxed mb-4">
          From signature ghee cakes to dream cakes — every slice handcrafted with love.
        </motion.p>
        <motion.div initial={{ scaleX:0 }} animate={{ scaleX:1 }} transition={{ duration:0.9, delay:0.4 }}
          className="w-20 h-[2px] bg-rose-400 rounded-full mx-auto origin-center" />
      </section>

      {/* QUICK NAV */}
      <div className="relative z-10 w-full px-6 md:px-14 lg:px-20 pt-2 pb-4">
        <div className="max-w-7xl mx-auto flex flex-wrap gap-3">
          {[{label:"Food Menu",href:"/menu"},{label:"Beverages",href:"/beverages"},{label:"Find Us",href:"/#branches"}].map(l=>(
            <motion.a key={l.href} href={l.href} whileHover={{ scale:1.04 }} whileTap={{ scale:0.95 }}
              className="px-5 py-2 rounded-full border border-stone-300 text-stone-500 font-sans text-[11px] font-bold tracking-widest uppercase hover:border-rose-400 hover:text-rose-500 transition-all duration-300">
              {l.label}
            </motion.a>
          ))}
          {totalCakeItems > 0 && (
            <motion.button onClick={toggleCakeCart} whileHover={{ scale:1.04 }} whileTap={{ scale:0.95 }}
              className="px-5 py-2 rounded-full bg-rose-500 text-white font-sans text-[11px] font-bold tracking-widest uppercase shadow-[0_0_16px_rgba(244,63,94,0.3)] flex items-center gap-2">
              🎂 View Order ({totalCakeItems})
            </motion.button>
          )}
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="sticky top-16 md:top-20 z-40 bg-white/90 backdrop-blur-xl border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto px-6 py-3 flex gap-2.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map(cat => (
            <motion.button key={cat.key} onClick={() => setActive(cat.key)} whileTap={{ scale:0.93 }}
              className={`shrink-0 px-4 py-2 rounded-full text-[11px] font-sans font-bold tracking-widest uppercase transition-all duration-300 ${
                active === cat.key
                  ? "bg-rose-500 text-white shadow-[0_0_18px_rgba(244,63,94,0.3)]"
                  : "bg-stone-100 text-stone-500 hover:bg-rose-50 hover:text-rose-500 border border-stone-200"}`}>
              {cat.key}
            </motion.button>
          ))}
        </div>
      </div>

      {/* CUSTOM & BULK ORDER NOTICE */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full px-6 md:px-14 lg:px-20 py-6"
      >
        <div className="max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50 via-amber-50/60 to-pink-50 shadow-[0_4px_32px_rgba(244,63,94,0.08)]">
            {/* Decorative blobs */}
            <div className="pointer-events-none absolute -top-10 -right-10 w-48 h-48 rounded-full bg-rose-200/30 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-amber-200/30 blur-2xl" />

            <div className="relative p-6 md:p-8">
              {/* Header row */}
              <div className="flex items-start gap-4 mb-5">
                <span className="text-3xl shrink-0">🎂</span>
                <div>
                  <p className="font-sans text-[10px] tracking-[0.35em] uppercase font-bold text-rose-400 mb-1">
                    Pre-Order Policy
                  </p>
                  <h3 className="font-serif text-xl md:text-2xl text-stone-800 font-semibold leading-snug">
                    Custom &amp; Bulk Orders
                  </h3>
                </div>
              </div>

              {/* Policy text */}
              <p className="font-sans text-sm text-stone-600 leading-relaxed max-w-2xl mb-6">
                For cakes <span className="font-semibold text-stone-800">2 kg and above</span>, or any{" "}
                <span className="font-semibold text-stone-800">custom / theme cakes</span>, orders must be
                placed in advance. Please contact your nearest branch directly to pre-order — our team will
                take care of the rest.
              </p>

              {/* Branch contact grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { branch: "Thalassery", numbers: ["8129896096", "8089971417"] },
                  { branch: "Nadapuram",  numbers: ["9539072612"] },
                  { branch: "Palloor",    numbers: ["9539072678"] },
                  { branch: "Mahe",       numbers: ["9539072646"] },
                ].map(({ branch, numbers }) => (
                  <div
                    key={branch}
                    className="flex flex-col gap-1.5 bg-white/70 backdrop-blur-sm rounded-xl px-4 py-3 border border-rose-100 shadow-sm"
                  >
                    <p className="font-sans text-[10px] font-bold tracking-widest uppercase text-rose-400">
                      {branch}
                    </p>
                    {numbers.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num}`}
                        className="font-serif text-base text-stone-800 font-semibold hover:text-rose-500 transition-colors duration-200 flex items-center gap-1.5"
                      >
                        <span className="text-rose-400 text-xs">📞</span>
                        {num}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* GRID */}
      <section className="relative z-10 w-full py-12 px-6 md:px-14 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-6 }} transition={{ duration:0.25 }}
              className="mb-8 flex items-center gap-4">
              <h2 className="font-serif text-3xl md:text-4xl text-stone-800 font-semibold">{active}</h2>
              <span className="font-sans text-sm text-stone-400">{currentCat?.items.length} cakes · Prices per 1 kg</span>
              <div className="flex-1 h-[1px] bg-stone-200" />
            </motion.div>
          </AnimatePresence>

          {/* Skeleton shimmer while fetching from Supabase */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-6">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-3 animate-pulse">
                  <div className="w-full aspect-square rounded-xl bg-stone-200" />
                  <div className="w-[80%] h-9 rounded-full bg-stone-200" />
                </div>
              ))}
            </div>
          ) : (
          <AnimatePresence mode="wait">
            {currentCat && (
              <motion.div
                key={active}
                initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} transition={{ duration:0.2 }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-6"
              >
                {currentCat.items.map((item, i) => (
                  <CakeCard key={`${item.name}-${i}`} item={item} i={i} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          )}
        </div>
      </section>

      {/* PERKS */}
      <section className="relative z-10 w-full bg-white border-t border-stone-100 py-16 px-8">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
          {[
            { icon:"🎂", t:"Made to Order",    d:"Custom cakes for birthdays, weddings and all celebrations." },
            { icon:"🌸", t:"Artisan Craft",     d:"Each cake hand-decorated by our trained pastry chefs." },
            { icon:"🚚", t:"Same Day Delivery", d:"Order before noon for same-day delivery in Thalassery." },
          ].map((f, i) => (
            <motion.div key={i} initial={{ opacity:0, y:24 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
              transition={{ duration:0.55, delay:i*0.1 }} className="flex flex-col items-center gap-3">
              <span className="text-4xl">{f.icon}</span>
              <h3 className="font-serif text-xl text-stone-800 font-semibold">{f.t}</h3>
              <p className="font-sans text-sm text-stone-500 max-w-xs leading-relaxed">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="relative z-10 w-full bg-rose-50 border-t border-rose-100 py-20 px-8 text-center">
        <motion.div initial={{ opacity:0, y:24 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:0.7 }}>
          <h2 className="font-serif text-4xl md:text-5xl text-stone-800 font-semibold mb-4">Order a Custom Cake</h2>
          <p className="font-sans text-stone-500 font-light mb-8 max-w-md mx-auto leading-relaxed">
            Add cakes to your order and leave a special message or custom request — we'll handle the rest.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <motion.button onClick={toggleCakeCart}
              whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
              className="px-8 py-4 bg-rose-500 text-white font-sans font-bold text-xs tracking-widest uppercase rounded-full shadow-[0_4px_24px_rgba(244,63,94,0.3)] hover:bg-rose-600 transition-all duration-300">
              🎂 View My Order
            </motion.button>
            <motion.a href="https://maps.app.goo.gl/VTFU8Br7cg2cPdDK9" target="_blank"
              whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
              className="px-8 py-4 border border-stone-300 text-stone-600 font-sans font-bold text-xs tracking-widest uppercase rounded-full hover:border-rose-400 hover:text-rose-500 transition-all duration-300">
              Visit Our Store
            </motion.a>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
