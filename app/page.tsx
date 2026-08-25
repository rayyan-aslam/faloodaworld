"use client";

import React, { useRef, useEffect, useState } from "react";
import { m as motion, useInView, useMotionValue, animate, useTransform, useScroll } from "framer-motion";
import dynamic from "next/dynamic";
import Image from "next/image";

const BurgerScrollCanvas = dynamic(() => import("@/components/BurgerScrollCanvas"), { 
  ssr: false, 
  loading: () => null 
});

const CoffeeScrollCanvas = dynamic(() => import("@/components/CoffeeScrollCanvas"), { 
  ssr: false, 
  loading: () => null 
});

import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function Home() {
  // Force scroll to top on refresh
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  const [burgerReady, setBurgerReady] = useState(false);
  const [coffeeReady, setCoffeeReady] = useState(false);

  // --- HERO CONTENT ---
  const heroContent = {
    overline: "Signature Favorite",
    title: "Indulgence<br/>Redefined",
    btnText: "Shop Signature Burger",
    glowColor: "#3a2e24", // Warm brown
  };

  // --- BURGER LOGIC ---
  const burgerRef = useRef<HTMLDivElement>(null);
  const isBurgerInView = useInView(burgerRef, { once: true, amount: 0.4 });

  // --- COFFEE LOGIC ---
  const coffeeRef = useRef<HTMLDivElement>(null);
  const isCoffeeInView = useInView(coffeeRef, { once: true, amount: 0.4 });

  // Branches Data
  const branches = [
    { name: "Arya Falooda World", address: "Old Bus Stand, Pilakool, Thalassery, Kerala 670101", link: "https://maps.app.goo.gl/VTFU8Br7cg2cPdDK9" },
    { name: "Cafe Falooda", address: "Logans Rd, Pilakool, Thalassery, Kerala 670101", link: "https://maps.app.goo.gl/LFNPqhX4pAsFiMkn9" },
    { name: "Falooda World Palloor", address: "PGJQ+JPV, Palloor, Mahé, Kerala 673310", link: "https://maps.app.goo.gl/LR7ur2vM4jvTofrw9" },
    { name: "Falooda World Mahe", address: "Railway Station Road, Mahé, Kerala 673310", link: "https://maps.app.goo.gl/SWkFLjR2wD2K1VeH6" },
    { name: "Falooda World Nadapuram", address: "Chikeys Building, Thalassery Rd, opp. Police Quarters, Nadapuram, Kerala 673504", link: "https://maps.app.goo.gl/z38jQG5HVhTTiho98" },
    { name: "Falooda World Downtown Mall", address: "Downtown Mall, Thalassery", link: "https://maps.app.goo.gl/a27Mhs5Zm7us2C9G7" },
  ];

  return (
    <main className="relative w-full bg-arya-bg text-arya-text selection:bg-arya-gold selection:text-arya-bg">
      {/* GLOBAL NOISE OVERLAY */}
      <div className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.04] mix-blend-screen">
        <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <filter id="n">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/>
          </filter>
          <rect width="100%" height="100%" filter="url(#n)" />
        </svg>
      </div>

      <Navbar />

      {/* ======================= */}
      {/* SECTION 1: HERO CAROUSEL */}
      {/* ======================= */}
      <section id="hero" ref={burgerRef} className="relative w-full h-[150vh] bg-arya-bg">
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-arya-bg">

          {/* ── Layer 0: Ambient warm glow ── */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[150px] opacity-50 z-0 pointer-events-none transition-colors duration-1000"
            style={{ backgroundColor: heroContent.glowColor }}
          />

          {/* ── Layer 1: Full-bleed canvas — cover scaled, fills every viewport ── */}
          <div className="absolute inset-0 z-10 w-full h-full pointer-events-none">
            
            {/* Static Fallback Frame */}
            <motion.div
              initial={false}
              animate={{ opacity: burgerReady ? 0 : 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute inset-0 z-0"
            >
              <Image 
                src="/burger-sequence/ezgif-frame-001.png" 
                alt="Burger loading" 
                fill 
                priority 
                className="object-cover" 
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="w-full h-full absolute inset-0 z-10"
            >
              <BurgerScrollCanvas play={isBurgerInView} onReady={() => setBurgerReady(true)} />
            </motion.div>
          </div>

          {/* ── Layer 2: Bottom scrim so text stays legible on mobile ── */}
          <div className="absolute inset-x-0 bottom-0 h-[60%] z-20 pointer-events-none bg-gradient-to-t from-arya-bg via-arya-bg/30 to-transparent md:hidden" />

          {/* ── Layer 3: Typography — unified absolute layer ── */}
          <div className="absolute inset-0 z-30 pointer-events-none">
            
            {/* Main Text — Bottom on mobile, middle left on desktop */}
            <div className="absolute left-6 sm:left-10 md:left-16 lg:left-24 bottom-[max(5rem,env(safe-area-inset-bottom))] md:bottom-auto md:top-1/2 md:-translate-y-1/2 flex flex-col items-start w-full max-w-[calc(100vw-3rem)]">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="flex flex-col items-start"
              >
                <span className="text-arya-gold text-xs md:text-base font-sans tracking-[0.3em] uppercase font-semibold mb-2 md:mb-6">
                  {heroContent.overline}
                </span>
                <h1
                  className="font-serif text-arya-hero font-medium text-arya-text leading-[0.95] tracking-tight mb-2 md:mb-6 drop-shadow-2xl"
                  dangerouslySetInnerHTML={{ __html: heroContent.title }}
                />
              </motion.div>
            </div>

            {/* Desktop CTA Pill — Bottom right */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute hidden md:flex right-16 lg:right-24 bottom-24 pointer-events-auto"
            >
              <Link
                href="/menu/burgers"
                className="px-8 flex items-center min-h-[44px] bg-transparent border border-[rgba(255,255,255,0.12)] text-arya-text font-sans text-xs tracking-[0.2em] uppercase transition-all duration-300 hover:border-arya-gold hover:text-arya-gold hover:-translate-y-0.5 rounded-lg"
              >
                {heroContent.btnText}
              </Link>
            </motion.div>

            {/* Scroll Hint — Bottom center */}
            <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 flex flex-col items-center">
              <span className="text-[9px] md:text-[10px] text-white/50 tracking-[0.3em] uppercase font-semibold">
                Scroll to explore
              </span>
            </div>

          </div>

          {/* ── Layer 4: Transition gradient into Coffee section ── */}
          <div className="absolute bottom-0 left-0 w-full h-[15vh] bg-gradient-to-t from-arya-bg to-transparent z-40 pointer-events-none" />
        </div>
      </section>


      {/* ======================= */}
      {/* SECTION 2: COFFEE       */}
      {/* ======================= */}
      <section id="coffee" ref={coffeeRef} className="relative w-full h-[150vh] bg-arya-bg">
        <div className="sticky top-0 h-screen w-full flex overflow-hidden bg-arya-bg">
          
          {/* Centered Coffee Animation Canvas — full-bleed, cover scaling */}
          <div className="absolute inset-0 w-full h-full flex items-center justify-center z-0">
            
            {/* Static Fallback Frame */}
            <motion.div
              initial={false}
              animate={{ opacity: coffeeReady ? 0 : 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute inset-0 z-0"
              style={{ 
                maskImage: "radial-gradient(ellipse 90% 80% at center, black 40%, transparent 100%)", 
                WebkitMaskImage: "radial-gradient(ellipse 90% 80% at center, black 40%, transparent 100%)" 
              }}
            >
              <Image 
                src="/coffeenew/ezgif-frame-001.png" 
                alt="Coffee loading" 
                fill 
                priority 
                className="object-cover scale-[0.85] md:scale-100" 
              />
            </motion.div>

            <div 
              className="relative w-full h-full z-10"
              style={{ 
                maskImage: "radial-gradient(ellipse 90% 80% at center, black 40%, transparent 100%)", 
                WebkitMaskImage: "radial-gradient(ellipse 90% 80% at center, black 40%, transparent 100%)" 
              }}
            >
               <CoffeeScrollCanvas play={isCoffeeInView} onReady={() => setCoffeeReady(true)} />
            </div>
          </div>

          {/* Edge vignette — helps copy legibility without killing the animation */}
          <div className="absolute inset-0 pointer-events-none z-10 hidden md:block"
            style={{
              background: "radial-gradient(ellipse 65% 55% at 50% 50%, transparent 20%, rgba(0,0,0,1) 85%)"
            }}
          />
          {/* Lighter vignette for mobile so it doesn't get too dark */}
          <div className="absolute inset-0 pointer-events-none z-10 md:hidden"
            style={{
              background: "radial-gradient(circle at 50% 50%, transparent 35%, rgba(0,0,0,0.85) 100%)"
            }}
          />

          {/* Text Overlays - Dynamically Positioned */}
          <div className="absolute inset-0 w-full h-full z-20 max-w-7xl mx-auto overflow-hidden">
            
            {/* Beat A: Top Right */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              whileInView={{ opacity: [0, 1, 1, 0], scale: [0.8, 1, 1, 0.8], y: [20, 0, 0, -20] }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ times: [0, 0.2, 0.8, 1], duration: 1.5, delay: 0.5 }}
              className="absolute top-[12%] right-[5%] flex flex-col items-end text-right px-3 sm:px-4"
            >
              <h1 className="font-serif text-2xl sm:text-4xl md:text-6xl font-semibold tracking-tighter text-white mb-2 sm:mb-4 drop-shadow-2xl" style={{ textShadow: '0 2px 16px rgba(0,0,0,0.8)' }}>REFRESHING SIPS</h1>
              <p className="font-sans text-xs sm:text-base md:text-lg text-white/70 font-light tracking-wide max-w-[180px] sm:max-w-xs drop-shadow-lg" style={{ textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>A burst of flavor in every drop.</p>
            </motion.div>

            {/* Beat B: Center Left */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              whileInView={{ opacity: [0, 1, 1, 0], scale: [0.8, 1, 1, 0.8], y: [20, 0, 0, -20] }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ times: [0, 0.2, 0.8, 1], duration: 1.5, delay: 2.0 }}
              className="absolute top-[42%] left-[5%] flex flex-col items-start text-left px-3 sm:px-4"
            >
              <h2 className="font-serif text-2xl sm:text-4xl md:text-6xl font-semibold tracking-tighter text-white mb-2 sm:mb-4 drop-shadow-2xl" style={{ textShadow: '0 2px 16px rgba(0,0,0,0.8)' }}>CRAFTED SHAKES</h2>
              <p className="font-sans text-xs sm:text-base md:text-lg text-white/70 font-light tracking-wide max-w-[180px] sm:max-w-xs drop-shadow-lg" style={{ textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>Thick, creamy, and irresistibly smooth.</p>
            </motion.div>

            {/* Beat C: Bottom Right */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              whileInView={{ opacity: [0, 1, 1, 0], scale: [0.8, 1, 1, 0.8], y: [20, 0, 0, -20] }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ times: [0, 0.2, 0.8, 1], duration: 1.5, delay: 3.5 }}
              className="absolute bottom-[22%] right-[5%] flex flex-col items-end text-right px-3 sm:px-4"
            >
              <h2 className="font-serif text-2xl sm:text-4xl md:text-6xl font-semibold tracking-tighter text-white mb-2 sm:mb-4 drop-shadow-2xl" style={{ textShadow: '0 2px 16px rgba(0,0,0,0.8)' }}>SIGNATURE FALOODAS</h2>
              <p className="font-sans text-xs sm:text-base md:text-lg text-white/70 font-light tracking-wide max-w-[180px] sm:max-w-xs drop-shadow-lg" style={{ textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>A symphony of fruits, nuts, and rich ice cream.</p>
            </motion.div>

            {/* Beat D: Bottom Left (Persistent) */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, delay: 5.0 }}
              className="absolute bottom-[10%] left-[5%] flex flex-col items-start text-left px-3 sm:px-4 pointer-events-auto"
            >
              <h2 className="font-serif text-2xl sm:text-4xl md:text-6xl font-semibold tracking-tighter text-white mb-2 sm:mb-4 drop-shadow-2xl" style={{ textShadow: '0 2px 16px rgba(0,0,0,0.8)' }}>QUENCH YOUR THIRST</h2>
              <p className="font-sans text-xs sm:text-base md:text-lg text-white/70 font-light tracking-wide mb-6 sm:mb-8 drop-shadow-lg max-w-[180px] sm:max-w-sm" style={{ textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>Explore our crafted beverages menu.</p>
              <Link href="/beverages" className="group relative overflow-hidden inline-flex items-center justify-center min-h-[44px] px-6 sm:px-8 py-2.5 sm:py-3 bg-transparent border border-[rgba(255,255,255,0.12)] text-arya-text font-sans font-medium tracking-widest uppercase text-xs rounded-lg transition-all duration-300 hover:border-arya-gold hover:text-arya-gold hover:-translate-y-0.5">
                <span className="relative z-10 transition-colors duration-300">Discover More</span>
              </Link>
            </motion.div>

          </div>

          {/* Seamless Transition Gradient to About Section */}
          <div className="absolute bottom-0 left-0 w-full h-[25vh] bg-gradient-to-t from-arya-bg-alt to-transparent z-10 pointer-events-none" />
        </div>
      </section>

      {/* ======================================= */}
      {/* STANDARD SECTIONS (About & Branches)    */}
      {/* ======================================= */}
      
      {/* About Section */}
      <section id="about" className="relative w-full bg-arya-bg-alt py-arya-py-mob md:py-arya-py-desk px-arya-px-mob md:px-arya-px-desk z-30 overflow-hidden">
        {/* Ambient Orbs */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-orange/5 rounded-full blur-[120px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-prussian-blue/20 rounded-full blur-[120px] pointer-events-none -translate-x-1/3 translate-y-1/3" />

        <motion.div 
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true, amount: 0.4 }}
          className="max-w-4xl mx-auto text-center relative z-10"
        >
          <h2 className="font-serif text-arya-section text-arya-gold font-semibold mb-8 tracking-tighter">
            A Legacy Since 1984
          </h2>
          <p className="font-sans text-lg md:text-2xl text-arya-text-muted font-light leading-relaxed drop-shadow-md">
            Since 1984, <strong className="text-arya-text font-medium">ARYA</strong> has been redefining indulgence. What began as a passionate pursuit of authentic flavors has blossomed into a world-renowned destination for the finest ice creams, pastries, and our signature <Image src="/faloodalogowhite.png" alt="faloodas" width={120} height={24} className="inline-block h-[1.1em] md:h-[1.2em] w-auto object-contain align-baseline mx-1 translate-y-[0.15em]" />. Every creation is a masterpiece, meticulously crafted to deliver the perfect balance of taste, texture, and artistry.
          </p>
        </motion.div>
      </section>

      {/* Branches Section */}
      <section id="branches" className="relative w-full bg-arya-bg-alt py-arya-py-mob md:py-arya-py-desk px-arya-px-mob md:px-arya-px-desk z-30 border-t border-[rgba(255,255,255,0.05)]">
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true, amount: 0.5 }}
            className="flex flex-col items-center mb-20 text-center"
          >
             <h2 className="font-serif text-arya-section text-arya-text font-semibold tracking-tighter mb-6">
                Our Locations
             </h2>
             <div className="w-20 h-[2px] bg-arya-gold rounded-full" />
          </motion.div>

          {/* Grid Layout for Branches */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {branches.map((branch, index) => {
              const innerCard = (
                <div className="relative group h-full p-8 rounded-[20px] bg-arya-surface border border-[rgba(255,255,255,0.12)] hover:border-arya-gold transition-all duration-500 overflow-hidden">
                  
                  {/* Subtle hover gradient inside card */}
                  <div className="absolute inset-0 bg-gradient-to-br from-arya-gold/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <div className="relative z-10 flex flex-col h-full">
                    <h3 className="font-serif text-2xl text-arya-text font-medium mb-4 group-hover:text-arya-gold transition-colors duration-500 tracking-tight">
                      {branch.name}
                    </h3>
                    <div className="flex items-start gap-3 text-arya-text-muted">
                      <svg className="w-5 h-5 text-arya-gold mt-1 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p className="font-sans font-light leading-relaxed group-hover:text-arya-text transition-colors duration-500">
                        {branch.address}
                      </p>
                    </div>
                  </div>
                </div>
              );

              return branch.link ? (
                <motion.a 
                  initial={{ opacity: 0, y: 40, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  key={index} href={branch.link} target="_blank" rel="noopener noreferrer" className="block h-full outline-none"
                >
                  {innerCard}
                </motion.a>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, y: 40, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  key={index} className="block h-full"
                >
                  {innerCard}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

    </main>
  );
}

