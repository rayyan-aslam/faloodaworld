"use client";

import React from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { useCart } from "./CartContext";

export default function CartSidebar() {
  const { isCartOpen, toggleCart, cartItems, addToCart, removeFromCart } = useCart();

  const total = cartItems.reduce((acc, item) => {
    // Extract numerical value from price string, assuming format like "₹250" or "$10"
    const priceNum = parseFloat(item.price.replace(/[^\d.]/g, ""));
    return acc + (isNaN(priceNum) ? 0 : priceNum) * item.quantity;
  }, 0);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCart}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-arya-bg border-l border-white/5 z-[70] flex flex-col shadow-2xl"
          >
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h2 className="font-serif text-2xl text-arya-text">Your Cart</h2>
              <button
                onClick={toggleCart}
                className="text-arya-text-muted hover:text-arya-text transition-colors p-2"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-arya-text-muted">
                  <span className="text-4xl mb-4">🛒</span>
                  <p className="font-sans">Your cart is empty.</p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-serif text-lg text-arya-text">{item.name}</h3>
                      <p className="font-sans text-arya-gold text-sm">{item.price}</p>
                    </div>
                    <div className="flex items-center gap-3 bg-arya-surface rounded-lg px-3 py-1 border border-white/5">
                      <button
                        onClick={() => removeFromCart(item.name)}
                        className="text-arya-text-muted hover:text-arya-text transition-colors px-2 py-1"
                      >
                        -
                      </button>
                      <span className="font-sans text-sm w-4 text-center text-arya-text">{item.quantity}</span>
                      <button
                        onClick={() => addToCart({ name: item.name, price: item.price })}
                        className="text-arya-text-muted hover:text-arya-text transition-colors px-2 py-1"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 border-t border-white/5 bg-arya-bg-alt">
                <div className="flex items-center justify-between mb-6">
                  <span className="font-sans text-arya-text-muted uppercase tracking-widest text-xs">Total</span>
                  <span className="font-serif text-2xl text-arya-text">
                    {/* Preserve currency symbol if possible, defaulting to simple total display */}
                    {cartItems[0]?.price.replace(/[\d.]/g, "")} {total.toFixed(2)}
                  </span>
                </div>
                <button className="w-full min-h-[44px] bg-transparent border border-[rgba(255,255,255,0.12)] text-arya-text font-sans font-bold uppercase tracking-widest text-sm py-4 rounded-lg hover:border-arya-gold hover:text-arya-gold transition-all duration-300 hover:-translate-y-0.5">
                  Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
