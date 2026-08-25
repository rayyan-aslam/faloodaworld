"use client";

import React, { useState } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "./AuthContext";

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signInWithGoogle = async () => {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        // After Google auth completes → /auth/callback → redirected to homepage
        redirectTo: `${window.location.origin}/auth/callback?next=/`,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
    // On success the browser is taken to Google — no further action needed here
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 260 }}
            className="fixed inset-0 flex items-center justify-center z-[100] p-4 pointer-events-none"
          >
            <div className="relative w-full max-w-sm bg-arya-surface rounded-3xl shadow-2xl pointer-events-auto overflow-hidden border border-white/5">
              {/* Decorative top gradient */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-arya-gold via-arya-gold-bright to-arya-gold" />

              {/* Close button */}
              <button
                onClick={closeAuthModal}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-arya-bg/50 hover:bg-arya-bg text-arya-text-muted hover:text-arya-text transition-all duration-200 z-10 border border-white/5"
                aria-label="Close"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="p-8 pt-10">
                {/* Logo / branding */}
                <div className="flex flex-col items-center mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-arya-bg border border-white/5 flex items-center justify-center mb-4 shadow-sm">
                    <span className="text-3xl">✨</span>
                  </div>
                  <h2 className="font-serif text-2xl text-arya-text font-semibold mb-1">
                    Welcome Back
                  </h2>
                  <p className="font-sans text-sm text-arya-text-muted text-center leading-relaxed">
                    Sign in to track your orders and save your favourites.
                  </p>
                </div>

                {/* Google Sign-in button */}
                <button
                  onClick={signInWithGoogle}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 py-3.5 px-5 min-h-[44px] rounded-lg border border-[rgba(255,255,255,0.12)] bg-transparent hover:border-arya-gold hover:text-arya-gold text-arya-text font-sans font-semibold text-sm transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed group hover:-translate-y-0.5"
                >
                  {loading ? (
                    <svg className="w-5 h-5 animate-spin text-arya-text-muted" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    /* Google logo SVG */
                    <svg className="w-5 h-5 opacity-80 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  )}
                  {loading ? "Redirecting to Google..." : "Continue with Google"}
                </button>

                {/* Error message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-3 rounded-xl bg-red-50 border border-red-100 flex items-start gap-2"
                  >
                    <svg className="w-4 h-4 text-red-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="font-sans text-xs text-red-600">{error}</p>
                  </motion.div>
                )}

                {/* Divider */}
                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-[1px] bg-white/5" />
                  <span className="font-sans text-xs text-arya-text-muted uppercase tracking-widest">Secure Login</span>
                  <div className="flex-1 h-[1px] bg-white/5" />
                </div>

                {/* Trust note */}
                <p className="font-sans text-[11px] text-arya-text-muted text-center leading-relaxed">
                  By continuing, you agree to our{" "}
                  <span className="text-arya-gold cursor-pointer hover:underline">Terms</span> and{" "}
                  <span className="text-arya-gold cursor-pointer hover:underline">Privacy Policy</span>.
                  We never post without your permission.
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
