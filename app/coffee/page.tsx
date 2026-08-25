"use client";

import React, { useRef } from "react";
import { m as motion, useInView } from "framer-motion";
import CoffeeScrollCanvas from "@/components/CoffeeScrollCanvas";
import Navbar from "@/components/Navbar";

export default function CoffeePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track visibility instead of scroll
  const isInView = useInView(containerRef, { once: true, amount: 0.4 });

  return (
    <main ref={containerRef} className="relative w-full h-[150vh] bg-dark bg-[#050505]">
      <Navbar />

      <div className="sticky top-0 h-screen w-full flex overflow-hidden">
        {/* Background Canvas */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <CoffeeScrollCanvas play={isInView} />
        </div>

        {/* Foreground Scrollytelling Overlay */}
        <div className="relative z-10 w-full h-full pointer-events-none max-w-7xl mx-auto">
          
          {/* Text Overlays - Sticky container perfectly centering the text */}
          <div className="absolute inset-0 w-full h-full z-20 flex items-center justify-center overflow-hidden">
            
            {/* Beat A */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -20] }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ times: [0, 0.2, 0.8, 1], duration: 1.5, delay: 0.5 }}
              className="absolute flex flex-col items-center text-center px-4"
            >
              <h1 className="font-serif text-5xl md:text-7xl lg:text-9xl font-semibold tracking-tighter text-white/90 mb-6 drop-shadow-2xl">
                REFRESHING SIPS
              </h1>
              <p className="font-sans text-xl md:text-2xl text-white/60 font-light tracking-wide max-w-lg text-balance drop-shadow-lg">
                A burst of flavor in every drop, frozen in time.
              </p>
            </motion.div>

            {/* Beat B */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -20] }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ times: [0, 0.2, 0.8, 1], duration: 1.5, delay: 2.0 }}
              className="absolute flex flex-col items-start text-left px-8 md:px-24 w-full max-w-7xl mx-auto"
            >
              <h2 className="font-serif text-4xl md:text-6xl lg:text-8xl font-semibold tracking-tighter text-white/90 mb-6 drop-shadow-2xl">
                CRAFTED SHAKES
              </h2>
              <p className="font-sans text-lg md:text-xl text-white/60 font-light tracking-wide max-w-md drop-shadow-lg">
                Thick, creamy, and irresistibly smooth.
              </p>
            </motion.div>

            {/* Beat C */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -20] }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ times: [0, 0.2, 0.8, 1], duration: 1.5, delay: 3.5 }}
              className="absolute flex flex-col items-end text-right px-8 md:px-24 w-full max-w-7xl mx-auto"
            >
              <h2 className="font-serif text-4xl md:text-6xl lg:text-8xl font-semibold tracking-tighter text-white/90 mb-6 drop-shadow-2xl">
                SIGNATURE FALOODAS
              </h2>
              <p className="font-sans text-lg md:text-xl text-white/60 font-light tracking-wide max-w-md drop-shadow-lg">
                A symphony of fruits, nuts, and rich ice cream.
              </p>
            </motion.div>

            {/* Beat D */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, delay: 5.0 }}
              className="absolute flex flex-col items-center text-center px-4 pointer-events-auto"
            >
              <h2 className="font-serif text-5xl md:text-7xl lg:text-9xl font-semibold tracking-tighter text-white/90 mb-8 drop-shadow-2xl">
                QUENCH YOUR THIRST
              </h2>
              <p className="font-sans text-xl md:text-2xl text-white/60 font-light tracking-wide mb-12 drop-shadow-lg">
                Explore our crafted beverages menu.
              </p>
              <button className="px-8 py-4 bg-white text-black font-sans font-medium tracking-widest uppercase text-sm rounded-full transition-all duration-300 hover:scale-[1.03] hover:bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                Discover More
              </button>
            </motion.div>

          </div>
        </div>
      </div>
    </main>
  );
}
