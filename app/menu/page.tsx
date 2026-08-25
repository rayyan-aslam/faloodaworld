"use client";
import React, { useRef } from "react";
import { m as motion, useInView } from "framer-motion";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { restaurantCategories } from "./categoryData";

function CategoryCard({ cat, i }: { cat: (typeof restaurantCategories)[0]; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.1 });
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: (i % 3) * 0.08 }}>
      <Link href={`/menu/${cat.slug}`} className="group block relative rounded-2xl overflow-hidden aspect-[4/3] border border-[rgba(255,255,255,0.05)] hover:border-arya-gold transition-all duration-500">
        {/* Photo */}
        <motion.img src={cat.img} alt={cat.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-arya-bg/95 via-arya-bg/40 to-transparent" />
        {/* Hover glow */}
        <div className="absolute inset-0 bg-arya-gold/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        {/* Content */}
        <div className="absolute inset-0 flex flex-col justify-end p-6">
          <span className="text-3xl mb-2">{cat.emoji}</span>
          <h2 className="font-serif text-2xl md:text-3xl text-arya-text font-semibold tracking-tight group-hover:text-arya-gold transition-colors duration-300">
            {cat.name}
          </h2>
          <p className="font-sans text-xs text-arya-text-muted font-light mt-1 group-hover:text-arya-text transition-colors duration-300">
            {cat.tagline}
          </p>
          <div className="mt-4 flex items-center gap-2 text-arya-gold">
            <span className="font-sans text-[11px] font-bold tracking-widest uppercase">Explore {cat.variants.length} items</span>
            <motion.span className="text-sm" whileHover={{ x: 4 }}>→</motion.span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function MenuPage() {
  return (
    <main className="relative min-h-screen w-full bg-arya-bg text-arya-text selection:bg-arya-gold selection:text-arya-bg">
      {/* Noise */}
      <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.03] mix-blend-screen">
        <svg width="100%" height="100%"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
      </div>

      <Navbar />

      {/* HERO */}
      <section className="relative w-full pt-[160px] pb-10 px-arya-px-mob md:px-arya-px-desk overflow-hidden text-center">
        <div className="absolute top-0 left-1/4 w-[600px] h-[500px] bg-arya-gold/5 rounded-full blur-[140px] pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto">
          <motion.span initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}
            className="inline-block text-arya-gold text-xs font-sans tracking-[0.4em] uppercase font-semibold mb-5">
            Falooda World · Restaurant Menu
          </motion.span>
          <motion.h1 initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.8, ease:[0.16,1,0.3,1], delay:0.1 }}
            className="font-serif text-arya-hero font-semibold leading-[0.9] tracking-tighter mb-6">
            Dine In
          </motion.h1>
          <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.7, delay:0.25 }}
            className="font-sans text-lg text-arya-text-muted font-light max-w-lg mx-auto leading-relaxed mb-4">
            Choose a category to explore our full menu — crafted fresh since 1984.
          </motion.p>
          <motion.div initial={{ scaleX:0 }} animate={{ scaleX:1 }} transition={{ duration:0.9, delay:0.4 }}
            className="w-20 h-[2px] bg-arya-gold rounded-full mx-auto origin-center" />
        </div>
      </section>

      {/* QUICK NAV — above grid */}
      <div className="w-full px-arya-px-mob md:px-arya-px-desk bg-arya-bg-alt pt-8 pb-2">
        <div className="max-w-7xl mx-auto flex flex-wrap gap-3">
          {[
            { label: "Beverages", href: "/beverages" },
            { label: "Cakes & Desserts", href: "/cakes" },
            { label: "Find Us", href: "/#branches" },
          ].map(l => (
            <motion.a key={l.href} href={l.href} whileHover={{ y: -2 }}
              className="inline-flex items-center min-h-[44px] px-5 py-2 rounded-lg border border-[rgba(255,255,255,0.12)] text-arya-text-muted font-sans text-[11px] font-bold tracking-widest uppercase hover:border-arya-gold hover:text-arya-gold transition-all duration-300">
              {l.label}
            </motion.a>
          ))}
        </div>
      </div>

      {/* CATEGORY GRID */}
      <section className="w-full py-arya-py-mob md:py-arya-py-desk px-arya-px-mob md:px-arya-px-desk bg-arya-bg-alt">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurantCategories.map((cat, i) => <CategoryCard key={cat.slug} cat={cat} i={i} />)}
        </div>
      </section>
    </main>
  );
}
