"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { m as motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useAuth } from "./AuthContext";

// ─── Navigation links ─────────────────────────────────────────────────────────
const navLinks = [
  { name: "Home",      href: "/" },
  { name: "Menu",      href: "/menu" },
  { name: "Beverages", href: "/beverages" },
  { name: "Cakes",     href: "/cakes" },
];

// ─── Cart icon ────────────────────────────────────────────────────────────────
function CartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
    </svg>
  );
}

// ─── Person icon ──────────────────────────────────────────────────────────────
function PersonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
    </svg>
  );
}

// ─── Sign-out icon ────────────────────────────────────────────────────────────
function SignOutIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
    </svg>
  );
}

// ─── Arrow icon ───────────────────────────────────────────────────────────────
function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
    </svg>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function Navbar() {
  const pathname   = usePathname();
  const prefersReducedMotion = useReducedMotion();

  // Light mode is for cakes & checkout (they have white/light bg)
  const isLight = pathname === "/cakes" || pathname === "/checkout";

  const { toggleCart: toggleCakeCart, items: cakeItems } = useCartStore();
  const { user, openAuthModal, signOut } = useAuth();

  const totalCakeItems = cakeItems.reduce((acc, item) => acc + item.quantity, 0);

  const [dropdownOpen,   setDropdownOpen]   = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled,       setScrolled]       = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const navRef      = useRef<HTMLElement>(null);

  // ── Scroll detection ────────────────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    // Run once on mount to handle refresh-at-scroll-position
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ── Close dropdown on outside click ────────────────────────────────────────
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // ── Close mobile menu on route change ──────────────────────────────────────
  useEffect(() => { setMobileMenuOpen(false); }, [pathname]);

  // ── Body scroll lock when mobile menu is open ───────────────────────────────
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  // ── Close menu on Escape ────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMobileMenuOpen(false); setDropdownOpen(false); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const avatarUrl    = user?.user_metadata?.avatar_url as string | undefined;
  const displayName  = (user?.user_metadata?.full_name as string | undefined)?.split(" ")[0]
                     ?? user?.email?.split("@")[0]
                     ?? "Account";

  // ── Computed nav background ─────────────────────────────────────────────────
  // Light pages always use a solid white-ish bg
  // Dark pages: transparent at top → slightly more opaque after scrolling
  const darkBg   = scrolled ? "bg-arya-bg/92 border-b border-white/[0.07]" : "bg-transparent border-b border-transparent";
  const lightBg  = "bg-white/92 backdrop-blur-xl border-b border-stone-200/60";
  const navBg    = isLight ? lightBg : darkBg;

  // ── Hamburger animation variants ────────────────────────────────────────────
  const topBar = {
    closed: { rotate: 0,  translateY: 0,  opacity: 1 },
    open:   { rotate: 45, translateY: 7,  opacity: 1 },
  };
  const midBar = {
    closed: { opacity: 1, scaleX: 1   },
    open:   { opacity: 0, scaleX: 0.3 },
  };
  const botBar = {
    closed: { rotate: 0,   translateY: 0,  opacity: 1 },
    open:   { rotate: -45, translateY: -7, opacity: 1 },
  };

  const easeOut = [0.16, 1, 0.3, 1] as const;

  return (
    <>
      {/* ════════════════════════════════════════════════════════════════════
          NAV BAR
      ════════════════════════════════════════════════════════════════════ */}
      <motion.nav
        ref={navRef as React.RefObject<HTMLElement>}
        role="navigation"
        aria-label="Main navigation"
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easeOut }}
        className={[
          "fixed top-0 left-0 right-0 z-50",
          "flex items-center justify-between",
          "h-16 md:h-[72px]",
          "px-5 sm:px-8 md:px-12 lg:px-20",
          // backdrop always applied — opacity transitions via bg class
          "backdrop-blur-md",
          "transition-[background-color,border-color] duration-300 ease-out",
          navBg,
        ].join(" ")}
      >
        {/* ── Logo ──────────────────────────────────────────────────────── */}
        <Link
          href="/"
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold rounded-sm"
          aria-label="Arya Falooda World — home"
        >
          <Image
            src={isLight ? "/logo-light.png" : "/logo.png"}
            alt="Arya Falooda World"
            width={150}
            height={60}
            className="h-9 md:h-12 w-auto object-contain"
            priority
          />
        </Link>

        {/* ── Desktop: centre nav links ──────────────────────────────────── */}
        <div
          className="hidden md:flex items-center gap-8 lg:gap-10"
          role="list"
        >
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                role="listitem"
                className={[
                  "group relative py-1",
                  "font-sans text-[11px] tracking-[0.18em] uppercase font-medium",
                  "transition-colors duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold rounded-sm",
                  isLight
                    ? active ? "text-rose-500" : "text-stone-500 hover:text-stone-800"
                    : active ? "text-arya-text" : "text-arya-text-muted hover:text-arya-text",
                ].join(" ")}
              >
                {link.name}

                {/* Active dot — rendered when active */}
                {active && (
                  <motion.span
                    layoutId="nav-active-dot"
                    className={[
                      "absolute -bottom-[3px] left-1/2 -translate-x-1/2",
                      "w-[3px] h-[3px] rounded-full",
                      isLight ? "bg-rose-500" : "bg-arya-gold",
                    ].join(" ")}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}

                {/* Hover underline — always present, scales in on hover */}
                <span
                  className={[
                    "absolute bottom-0 left-0 w-full h-[1px]",
                    "origin-left scale-x-0 group-hover:scale-x-100",
                    "transition-transform duration-200 ease-out",
                    isLight ? "bg-stone-400" : "bg-arya-text/30",
                    active ? "hidden" : "",
                  ].join(" ")}
                />
              </Link>
            );
          })}
        </div>

        {/* ── Right cluster ─────────────────────────────────────────────── */}
        <div className="flex items-center gap-0.5 sm:gap-1">

          {/* Cart button */}
          <button
            onClick={toggleCakeCart}
            className={[
              "relative flex items-center justify-center",
              "w-10 h-10 md:w-11 md:h-11 rounded-lg",
              "transition-colors duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold",
              isLight ? "hover:bg-stone-100" : "hover:bg-white/5",
            ].join(" ")}
            aria-label={`Open cart${totalCakeItems > 0 ? `, ${totalCakeItems} item${totalCakeItems !== 1 ? "s" : ""}` : ""}`}
          >
            <CartIcon
              className={[
                "w-5 h-5 transition-colors duration-200",
                isLight ? "text-stone-700 group-hover:text-stone-900" : "text-arya-text/80 hover:text-arya-text",
              ].join(" ")}
            />
            {/* Badge */}
            {totalCakeItems > 0 && (
              <motion.span
                key={totalCakeItems}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 25 }}
                className={[
                  "absolute top-1 right-1",
                  "min-w-[16px] h-4 px-[3px]",
                  "flex items-center justify-center",
                  "rounded-full text-[9px] font-bold leading-none",
                  isLight ? "bg-rose-500 text-white" : "bg-arya-gold text-arya-bg",
                ].join(" ")}
                aria-hidden="true"
              >
                {totalCakeItems > 9 ? "9+" : totalCakeItems}
              </motion.span>
            )}
          </button>

          {/* ── Auth cluster ──────────────────────────────────────────────── */}
          {user ? (
            /* Logged-in: avatar + dropdown */
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setDropdownOpen(v => !v)}
                aria-label="Account menu"
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                className={[
                  "flex items-center justify-center w-10 h-10 md:w-11 md:h-11",
                  "rounded-lg transition-colors duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold",
                  isLight ? "hover:bg-stone-100" : "hover:bg-white/5",
                ].join(" ")}
              >
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={displayName}
                    width={28}
                    height={28}
                    className="w-7 h-7 rounded-full object-cover ring-1 ring-white/10"
                  />
                ) : (
                  <div
                    className={[
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold",
                      isLight
                        ? "bg-rose-100 text-rose-600"
                        : "bg-arya-surface text-arya-gold border border-white/10",
                    ].join(" ")}
                  >
                    {displayName[0].toUpperCase()}
                  </div>
                )}
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    role="menu"
                    aria-label="Account options"
                    initial={{ opacity: 0, scale: 0.97, y: -6 }}
                    animate={{ opacity: 1, scale: 1,    y: 0  }}
                    exit={{   opacity: 0, scale: 0.97, y: -6  }}
                    transition={{ duration: 0.18, ease: easeOut }}
                    className={[
                      "absolute right-0 top-full mt-2 w-52 rounded-xl overflow-hidden z-[60]",
                      "ring-1",
                      isLight
                        ? "bg-white ring-stone-200/80 shadow-lg shadow-black/5"
                        : "bg-arya-surface ring-white/10 shadow-xl shadow-black/40",
                    ].join(" ")}
                  >
                    <div className={[
                      "px-4 py-3",
                      isLight ? "border-b border-stone-100" : "border-b border-white/5",
                    ].join(" ")}>
                      <p className={`font-sans font-medium text-sm truncate ${isLight ? "text-stone-800" : "text-arya-text"}`}>
                        {displayName}
                      </p>
                      <p className={`font-sans text-xs truncate mt-0.5 ${isLight ? "text-stone-400" : "text-arya-text-muted"}`}>
                        {user.email}
                      </p>
                    </div>
                    <div className="py-1">
                      <button
                        role="menuitem"
                        onClick={async () => { setDropdownOpen(false); await signOut(); }}
                        className={[
                          "w-full text-left px-4 py-2.5",
                          "font-sans text-sm transition-colors duration-150",
                          "flex items-center gap-2.5",
                          isLight
                            ? "text-stone-600 hover:bg-stone-50 hover:text-rose-600"
                            : "text-arya-text-muted hover:bg-white/5 hover:text-arya-text",
                        ].join(" ")}
                      >
                        <SignOutIcon className="w-4 h-4 shrink-0" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              {/* Desktop sign-in button */}
              <button
                onClick={openAuthModal}
                className={[
                  "hidden md:flex items-center gap-1.5",
                  "px-4 py-2 ml-1 rounded-lg",
                  "text-[11px] font-sans tracking-[0.15em] uppercase font-medium",
                  "transition-all duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold",
                  isLight
                    ? "text-rose-500 border border-rose-200 hover:bg-rose-50"
                    : "text-arya-text-muted border border-white/10 hover:text-arya-text hover:border-arya-text-muted",
                ].join(" ")}
              >
                <PersonIcon className="w-3.5 h-3.5" />
                Sign In
              </button>

              {/* Mobile sign-in icon */}
              <button
                onClick={openAuthModal}
                aria-label="Sign In"
                className={[
                  "md:hidden flex items-center justify-center w-10 h-10 rounded-lg",
                  "transition-colors duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold",
                  isLight ? "hover:bg-stone-100" : "hover:bg-white/5",
                ].join(" ")}
              >
                <PersonIcon
                  className={`w-5 h-5 ${isLight ? "text-stone-700" : "text-arya-text-muted"}`}
                />
              </button>
            </>
          )}

          {/* ── Hamburger (mobile only) ────────────────────────────────── */}
          <button
            onClick={() => setMobileMenuOpen(v => !v)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className={[
              "md:hidden relative flex items-center justify-center w-10 h-10 rounded-lg",
              "transition-colors duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold",
              isLight ? "hover:bg-stone-100" : "hover:bg-white/5",
            ].join(" ")}
          >
            <span className="sr-only">{mobileMenuOpen ? "Close menu" : "Open menu"}</span>
            {/* Three bars, animated */}
            <span className="relative w-5 h-4 flex flex-col justify-between" aria-hidden="true">
              <motion.span
                variants={topBar}
                animate={mobileMenuOpen ? "open" : "closed"}
                transition={{ duration: 0.28, ease: easeOut }}
                className={`block w-full h-[1.5px] rounded-full origin-center ${isLight ? "bg-stone-800" : "bg-arya-text"}`}
              />
              <motion.span
                variants={midBar}
                animate={mobileMenuOpen ? "open" : "closed"}
                transition={{ duration: 0.2 }}
                className={`block w-[75%] h-[1.5px] rounded-full origin-left ${isLight ? "bg-stone-800" : "bg-arya-text"}`}
              />
              <motion.span
                variants={botBar}
                animate={mobileMenuOpen ? "open" : "closed"}
                transition={{ duration: 0.28, ease: easeOut }}
                className={`block w-full h-[1.5px] rounded-full origin-center ${isLight ? "bg-stone-800" : "bg-arya-text"}`}
              />
            </span>
          </button>
        </div>
      </motion.nav>

      {/* ════════════════════════════════════════════════════════════════════
          MOBILE DRAWER
      ════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 md:hidden"
              style={{
                background: isLight
                  ? "rgba(0,0,0,0.25)"
                  : "rgba(0,0,0,0.65)",
                backdropFilter: "blur(4px)",
                WebkitBackdropFilter: "blur(4px)",
              }}
              aria-hidden="true"
            />

            {/* Drawer panel */}
            <motion.div
              key="mobile-drawer"
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: easeOut }}
              className={[
                "fixed left-0 right-0 z-50 md:hidden",
                "top-16 md:top-[72px]",
                "border-b overflow-hidden",
                isLight
                  ? "bg-white/96 backdrop-blur-xl border-stone-200/50"
                  : "bg-arya-bg/96 backdrop-blur-xl border-white/[0.06]",
              ].join(" ")}
            >
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col px-5 pt-4 pb-6"
              >
                {/* Nav links */}
                <ul className="flex flex-col" role="list">
                  {navLinks.map((link, i) => {
                    const active = pathname === link.href;
                    return (
                      <motion.li
                        key={link.href}
                        role="listitem"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: i * 0.04, ease: easeOut }}
                      >
                        <Link
                          href={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={[
                            "flex items-center justify-between w-full",
                            "py-4 border-b",
                            "font-sans text-[13px] tracking-[0.14em] uppercase font-medium",
                            "transition-colors duration-150",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold",
                            isLight
                              ? active
                                ? "text-rose-500 border-rose-100/70"
                                : "text-stone-600 border-stone-100 hover:text-stone-900"
                              : active
                                ? "text-arya-gold border-white/[0.07]"
                                : "text-arya-text-muted border-white/[0.05] hover:text-arya-text",
                          ].join(" ")}
                        >
                          <span>{link.name}</span>
                          <ArrowRightIcon
                            className={[
                              "w-3.5 h-3.5 transition-transform duration-150",
                              active ? "opacity-100" : "opacity-30",
                            ].join(" ")}
                          />
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>

                {/* Footer: sign-in or user */}
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: navLinks.length * 0.04 + 0.04 }}
                  className="mt-5"
                >
                  {!user ? (
                    <button
                      onClick={() => { setMobileMenuOpen(false); openAuthModal(); }}
                      className={[
                        "w-full flex items-center justify-center gap-2",
                        "min-h-[48px] rounded-xl",
                        "font-sans text-[11px] tracking-[0.15em] uppercase font-medium",
                        "transition-all duration-200",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold",
                        isLight
                          ? "bg-rose-500 text-white hover:bg-rose-600"
                          : "border border-white/10 text-arya-text-muted hover:text-arya-text hover:border-arya-text-muted",
                      ].join(" ")}
                    >
                      <PersonIcon className="w-4 h-4" />
                      Sign In / Create Account
                    </button>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {avatarUrl ? (
                          <Image
                            src={avatarUrl}
                            alt={displayName}
                            width={36}
                            height={36}
                            className="w-9 h-9 rounded-full object-cover shrink-0 ring-1 ring-white/10"
                          />
                        ) : (
                          <div
                            className={[
                              "w-9 h-9 rounded-full flex items-center justify-center shrink-0",
                              "text-sm font-semibold",
                              isLight
                                ? "bg-rose-100 text-rose-600"
                                : "bg-arya-surface text-arya-gold border border-white/10",
                            ].join(" ")}
                          >
                            {displayName[0].toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className={`font-sans font-medium text-sm truncate ${isLight ? "text-stone-800" : "text-arya-text"}`}>
                            {displayName}
                          </p>
                          <p className="font-sans text-xs truncate text-arya-text-muted">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={async () => { setMobileMenuOpen(false); await signOut(); }}
                        className={[
                          "shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg",
                          "text-xs font-sans tracking-widest uppercase",
                          "transition-colors duration-200",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arya-gold",
                          isLight
                            ? "text-stone-400 hover:text-rose-500"
                            : "text-arya-text-muted hover:text-arya-text",
                        ].join(" ")}
                      >
                        <SignOutIcon className="w-4 h-4" />
                        <span className="hidden xs:inline">Out</span>
                      </button>
                    </div>
                  )}
                </motion.div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
