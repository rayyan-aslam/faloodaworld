"use client";
import React, { useState, useEffect } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import { restaurantCategories, type Variant } from "../categoryData";
import { supabase } from "@/lib/supabaseClient";

export default function CategoryPage({ params }: { params: { category: string } }) {
  const cat = restaurantCategories.find(c => c.slug === params.category);
  if (!cat) notFound();

  const [filter, setFilter] = useState<"all"|"veg"|"nonveg">("all");
  const [menuItems, setMenuItems] = useState<Variant[]>(cat.variants);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      const { data } = await supabase
        .from('products')
        .select('id, name, price, description, category, badge, is_veg')
        .eq('category', cat.name)
        .order('name');

      if (data && data.length > 0) {
        const mapped: Variant[] = data.map((item: any) => ({
          name: item.name,
          price: item.price ? `₹ ${Number(item.price).toLocaleString('en-IN')}` : "Price unavailable",
          desc: item.description ?? "",
          isVeg: item.is_veg ?? true,
          badge: item.badge ?? undefined,
        }));
        setMenuItems(mapped);
      } else {
        // No rows in Supabase for this category — fall back to local data
        setMenuItems(cat.variants);
      }
      setLoading(false);
    };
    fetchItems();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat.name]);

  const items = menuItems.filter(v =>
    filter === "all" ? true : filter === "veg" ? v.isVeg : !v.isVeg
  );

  const badgeColor: Record<string, string> = {
    "Best Seller": "bg-orange text-black",
    "Popular":     "bg-orange text-black",
    "Sharing":     "bg-blue-600 text-white",
    "Spicy":       "bg-red-600 text-white",
    "⭐ 4.0":      "bg-yellow-400 text-black",
  };

  return (
    <main className="relative min-h-screen w-full bg-arya-bg text-arya-text selection:bg-arya-gold selection:text-arya-bg">
      <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.03] mix-blend-screen">
        <svg width="100%" height="100%"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
      </div>
      <Navbar />

      {/* HERO BANNER with category image */}
      <section className="relative w-full h-[55vh] min-h-[380px] overflow-hidden">
        <img src={cat.img} alt={cat.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-arya-bg via-arya-bg/60 to-arya-bg/20" />
        <div className="absolute inset-0 flex flex-col justify-end px-arya-px-mob md:px-arya-px-desk pb-12">
          <Link href="/menu" className="inline-flex items-center gap-2 text-arya-text-muted hover:text-arya-gold font-sans text-xs tracking-widest uppercase mb-6 transition-colors duration-300">
            ← All Categories
          </Link>
          <motion.span initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.5 }}
            className="text-5xl mb-3">{cat.emoji}</motion.span>
          <motion.h1 initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.7, ease:[0.16,1,0.3,1] }}
            className="font-serif text-arya-section font-semibold tracking-tighter text-arya-text mb-2">
            {cat.name}
          </motion.h1>
          <motion.p initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.6, delay:0.15 }}
            className="font-sans text-arya-text-muted text-base font-light">{cat.tagline}</motion.p>
        </div>
      </section>

      {/* FILTER BAR */}
      <div className="sticky top-16 md:top-20 z-40 bg-arya-bg/90 backdrop-blur-xl border-b border-[rgba(255,255,255,0.05)] px-arya-px-mob md:px-arya-px-desk py-3 flex items-center gap-3">
        {(["all","veg","nonveg"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-5 py-2 min-h-[44px] rounded-lg text-[11px] font-sans font-bold tracking-widest uppercase transition-all duration-300 ${
              filter === f ? "bg-arya-gold text-arya-bg shadow-[0_0_16px_rgba(201,149,62,0.35)]"
              : "bg-transparent text-arya-text-muted hover:text-arya-text border border-[rgba(255,255,255,0.12)]"
            }`}>
            {f === "all" ? "All" : f === "veg" ? "🟢 Veg" : "🔴 Non-Veg"}
          </button>
        ))}
        <span className="ml-auto font-sans text-xs text-arya-text-muted">
          {loading ? "Loading…" : `${items.length} items`}
        </span>
      </div>

      {/* ITEMS LIST */}
      <section className="w-full py-12 px-arya-px-mob md:px-arya-px-desk bg-arya-bg-alt min-h-[50vh]">
        <div className="max-w-4xl mx-auto flex flex-col gap-3">

          {/* Skeleton shimmer while fetching from Supabase */}
          {loading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse flex items-center gap-5 p-5 rounded-2xl bg-arya-surface border border-[rgba(255,255,255,0.05)]">
                  <div className="shrink-0 w-5 h-5 rounded-sm bg-arya-bg-alt" />
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="h-4 w-2/5 rounded bg-arya-bg-alt" />
                    <div className="h-3 w-3/5 rounded bg-arya-bg-alt" />
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-2">
                    <div className="h-5 w-14 rounded bg-arya-bg-alt" />
                    <div className="h-7 w-16 rounded-full bg-arya-bg-alt" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div key={filter} initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} transition={{ duration:0.2 }}
                className="flex flex-col gap-3">
                {items.length === 0 ? (
                  <p className="text-center text-arya-text-muted font-sans py-20">No items found.</p>
                ) : items.map((v, i) => (
                  <motion.div key={v.name}
                    initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
                    transition={{ duration:0.45, ease:[0.16,1,0.3,1], delay: i * 0.04 }}
                    className="group flex items-center gap-5 p-5 rounded-2xl bg-arya-surface border border-[rgba(255,255,255,0.05)] hover:border-arya-gold transition-all duration-400">
                    {/* Veg dot */}
                    <div className={`shrink-0 w-5 h-5 rounded-sm border-2 flex items-center justify-center ${v.isVeg ? "border-green-500":"border-red-500"}`}>
                      <div className={`w-2.5 h-2.5 rounded-full ${v.isVeg ? "bg-green-500":"bg-red-500"}`} />
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap mb-1">
                        <span className="font-serif text-lg text-arya-text font-semibold group-hover:text-arya-gold transition-colors duration-300">{v.name}</span>
                        {v.badge && <span className={`text-[10px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full ${badgeColor[v.badge] ?? "bg-arya-bg-alt text-arya-text"}`}>{v.badge}</span>}
                      </div>
                      <p className="font-sans text-xs text-arya-text-muted group-hover:text-arya-text transition-colors duration-300 leading-relaxed">{v.desc}</p>
                    </div>
                    {/* Price */}
                    <div className="shrink-0 flex flex-col items-end justify-center">
                      <span className="font-sans text-arya-gold font-bold text-base">{v.price}</span>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          )}

        </div>
      </section>

      {/* FOOTER */}
      <div className="w-full bg-arya-bg border-t border-[rgba(255,255,255,0.05)] py-10 text-center">
        <Link href="/menu"
          className="inline-flex items-center gap-2 px-7 py-3 min-h-[44px] rounded-lg border border-[rgba(255,255,255,0.12)] text-arya-text font-sans text-xs font-bold tracking-widest uppercase hover:border-arya-gold hover:text-arya-gold transition-all duration-300 hover:-translate-y-0.5">
          ← Back to All Categories
        </Link>
      </div>
    </main>
  );
}
