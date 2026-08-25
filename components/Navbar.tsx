"use client";
import React, { useState, useRef, useEffect } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useAuth } from "./AuthContext";

const navLinks = [
  { name: "Home",      href: "/" },
  { name: "Menu",      href: "/menu" },
  { name: "Beverages", href: "/beverages" },
  { name: "Cakes",     href: "/cakes" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isLight = pathname === "/cakes" || pathname === "/checkout";
  const { toggleCart: toggleCakeCart, items: cakeItems } = useCartStore();
  const { user, openAuthModal, signOut } = useAuth();

  const totalCakeItems = cakeItems.reduce((acc, item) => acc + item.quantity, 0);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;
  const displayName = (user?.user_metadata?.full_name as string | undefined)?.split(" ")[0] ?? user?.email?.split("@")[0] ?? "Account";

  // ─── Hamburger bar variants ────────────────────────────────────────────────
  const topBar = {
    closed: { rotate: 0,  y: 0,       opacity: 1 },
    open:   { rotate: 45, y: 7,       opacity: 1 },
  };
  const midBar = {
    closed: { opacity: 1, scaleX: 0.75 },
    open:   { opacity: 0, scaleX: 0   },
  };
  const botBar = {
    closed: { rotate: 0,   y: 0,  opacity: 1 },
    open:   { rotate: -45, y: -7, opacity: 1 },
  };

  // ─── Shared nav class ──────────────────────────────────────────────────────
  const navClass = isLight
    ? "bg-white/90 backdrop-blur-md border-b border-stone-200/60 shadow-sm"
    : "bg-arya-bg/80 backdrop-blur-md border-b border-white/5";

  return (
    <>
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 w-full z-50 px-5 sm:px-8 md:px-16 lg:px-24 flex items-center justify-between h-16 md:h-20 ${navClass}`}
      >
        {/* ── Logo ── */}
        <Link href="/" className="flex items-center shrink-0">
          <Image
            src={isLight ? "/logo-light.png" : "/logo.png"}
            alt="Arya Falooda World"
            width={160}
            height={64}
            className="h-10 md:h-14 lg:h-16 w-auto object-contain"
            priority
          />
        </Link>

        {/* ── Desktop: centre links ── */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group relative font-sans text-sm tracking-widest uppercase transition-colors duration-300
                  ${isLight
                    ? `${active ? "text-rose-500" : "text-stone-600 hover:text-rose-500"}`
                    : `${active ? "text-arya-gold" : "text-arya-text-muted hover:text-arya-text"}`
                  }`}
              >
                {link.name}
                <span className={`absolute -bottom-1.5 left-0 w-full h-[1px] origin-center scale-x-0 group-hover:scale-x-100 transition-transform duration-500
                  ${isLight ? "bg-rose-400" : "bg-arya-gold shadow-[0_0_8px_rgba(201,149,62,0.6)]"}`} />
              </Link>
            );
          })}
        </div>

        {/* ── Right cluster (desktop + mobile) ── */}
        <div className="flex items-center gap-1 sm:gap-2">

          {/* Cart */}
          <button
            onClick={toggleCakeCart}
            className="relative p-2 group"
            aria-label="Toggle Cart"
          >
            <svg
              className={`w-5 h-5 sm:w-6 sm:h-6 transition-colors ${isLight ? "text-stone-800 group-hover:text-rose-500" : "text-arya-text group-hover:text-arya-gold"}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
            </svg>
            {totalCakeItems > 0 && (
              <span className={`absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 text-[10px] sm:text-[11px] flex items-center justify-center rounded-full font-bold shadow-md
                ${isLight ? "bg-rose-500 text-white" : "bg-arya-gold text-arya-bg"}`}>
                {totalCakeItems}
              </span>
            )}
          </button>

          {/* Auth — desktop: full button / mobile: icon or avatar */}
          {user ? (
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setDropdownOpen(v => !v)}
                className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-rose-400/50 transition-all duration-200"
                aria-label="Account menu"
              >
                {avatarUrl ? (
                  <Image src={avatarUrl} alt={displayName} width={32} height={32} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border-2 border-rose-300" />
                ) : (
                  <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-sm ${isLight ? "bg-rose-100 text-rose-600" : "bg-arya-surface text-arya-gold border border-white/10"}`}>
                    {displayName[0].toUpperCase()}
                  </div>
                )}
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-stone-100 overflow-hidden z-[60]"
                  >
                    <div className="px-4 py-3 border-b border-stone-100">
                      <p className="font-sans font-semibold text-sm text-stone-800 truncate">{displayName}</p>
                      <p className="font-sans text-xs text-stone-400 truncate">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={async () => { setDropdownOpen(false); await signOut(); }}
                        className="w-full text-left px-4 py-2.5 font-sans text-sm text-stone-600 hover:bg-rose-50 hover:text-rose-600 transition-colors flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                        </svg>
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              {/* Desktop: pill button */}
              <motion.button
                whileHover={{ y: -2 }}
                onClick={openAuthModal}
                className={`hidden md:flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-lg text-xs font-sans tracking-widest uppercase transition-all duration-300 ${
                  isLight
                    ? "bg-rose-500 text-white hover:bg-rose-600 shadow-[0_0_14px_rgba(244,63,94,0.3)] rounded-full"
                    : "border border-white/10 text-arya-text hover:border-arya-gold hover:text-arya-gold"
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
                Sign In
              </motion.button>

              {/* Mobile: person icon only */}
              <button
                onClick={openAuthModal}
                className="md:hidden p-2 group min-h-[44px]"
                aria-label="Sign In"
              >
                <svg
                  className={`w-5 h-5 transition-colors ${isLight ? "text-stone-800 group-hover:text-rose-500" : "text-arya-text-muted group-hover:text-arya-text"}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
              </button>
            </>
          )}

          {/* ── Hamburger toggle (mobile only) ── */}
          <button
            onClick={() => setMobileMenuOpen(v => !v)}
            className="md:hidden relative p-2 flex flex-col items-center justify-center gap-0 w-10 h-10"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            <motion.span
              variants={topBar}
              animate={mobileMenuOpen ? "open" : "closed"}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={`block absolute w-6 h-[1.5px] origin-center ${isLight ? "bg-stone-800" : "bg-arya-text"}`}
              style={{ top: "calc(50% - 3.5px)" }}
            />
            <motion.span
              variants={midBar}
              animate={mobileMenuOpen ? "open" : "closed"}
              transition={{ duration: 0.2 }}
              className={`block absolute w-[18px] h-[1.5px] origin-right ${isLight ? "bg-stone-800" : "bg-arya-text"}`}
              style={{ top: "calc(50% - 0.75px)" }}
            />
            <motion.span
              variants={botBar}
              animate={mobileMenuOpen ? "open" : "closed"}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={`block absolute w-6 h-[1.5px] origin-center ${isLight ? "bg-stone-800" : "bg-arya-text"}`}
              style={{ top: "calc(50% + 3.5px)" }}
            />
          </button>
        </div>
      </motion.nav>

      {/* ── Mobile Drawer ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />

            {/* Slide-down panel */}
            <motion.div
              key="drawer"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className={`fixed top-16 left-0 w-full z-50 md:hidden border-b overflow-hidden
                ${isLight
                  ? "bg-white/95 backdrop-blur-xl border-stone-200/60"
                  : "bg-[#050505]/95 backdrop-blur-xl border-white/10"
                }`}
            >
              <nav className="flex flex-col px-6 pt-6 pb-8 gap-1">
                {navLinks.map((link, i) => {
                  const active = pathname === link.href;
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between w-full py-4 border-b font-sans text-base tracking-widest uppercase transition-colors duration-200
                          ${isLight
                            ? `${active ? "text-rose-500 border-rose-100" : "text-stone-700 border-stone-100 hover:text-rose-500"}`
                            : `${active ? "text-arya-gold border-white/10" : "text-arya-text-muted border-white/5 hover:text-arya-text"}`
                          }`}
                      >
                        <span>{link.name}</span>
                        <svg
                          className={`w-4 h-4 opacity-40 ${active ? "opacity-100" : ""}`}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                        </svg>
                      </Link>
                    </motion.div>
                  );
                })}

                {/* Sign in CTA (only when not logged in) */}
                {!user && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: navLinks.length * 0.05 + 0.05 }}
                    className="pt-6"
                  >
                    <button
                      onClick={() => { setMobileMenuOpen(false); openAuthModal(); }}
                      className={`w-full py-3.5 min-h-[44px] rounded-lg font-sans text-sm tracking-widest uppercase transition-all duration-300
                        ${isLight
                          ? "bg-rose-500 text-white hover:bg-rose-600 rounded-full font-bold"
                          : "border border-white/10 text-arya-text hover:border-arya-gold hover:text-arya-gold"
                        }`}
                    >
                      Sign In / Create Account
                    </button>
                  </motion.div>
                )}

                {/* Signed-in: show name + sign out */}
                {user && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: navLinks.length * 0.05 + 0.05 }}
                    className="pt-6 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      {avatarUrl ? (
                        <Image src={avatarUrl} alt={displayName} width={36} height={36} className="w-9 h-9 rounded-full object-cover border-2 border-rose-300" />
                      ) : (
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${isLight ? "bg-rose-100 text-rose-600" : "bg-orange/20 text-orange"}`}>
                          {displayName[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className={`font-sans font-semibold text-sm ${isLight ? "text-stone-800" : "text-white"}`}>{displayName}</p>
                        <p className="font-sans text-xs text-stone-400 truncate max-w-[180px]">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={async () => { setMobileMenuOpen(false); await signOut(); }}
                      className="text-xs font-sans font-semibold tracking-widest uppercase text-stone-400 hover:text-rose-500 transition-colors"
                    >
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
