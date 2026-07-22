"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { NavLink } from "@/sanity/lib/queries";

export type HeaderProps = {
  logoText: string;
  navLinks: NavLink[];
};

const SCROLL_THRESHOLD = 8;

export function Header({ logoText, navLinks }: HeaderProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (!isHomePage) return;

    function handleScroll() {
      setScrolled(window.scrollY > SCROLL_THRESHOLD);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomePage]);

  const transparent = isHomePage && !scrolled;

  return (
    <header
      data-testid="site-header"
      data-variant={transparent ? "transparent" : "solid"}
      className={
        transparent
          ? "absolute top-0 left-0 right-0 z-40 bg-transparent text-white"
          : "sticky top-0 z-40 bg-white text-slate-900 shadow-sm"
      }
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold">
          {logoText}
        </Link>

        <nav className="hidden md:flex md:gap-6" aria-label="Primary">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="border-b-2 border-transparent pb-1 hover:border-current"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-expanded={searchOpen}
            aria-controls="header-search-form"
            aria-label={searchOpen ? "Close search" : "Open search"}
            onClick={() => setSearchOpen((open) => !open)}
          >
            {searchOpen ? "Close search" : "Open search"}
          </button>

          <button
            type="button"
            className="md:hidden"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            onClick={() => setDrawerOpen((open) => !open)}
          >
            {drawerOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form
          id="header-search-form"
          action="/search"
          method="GET"
          role="search"
          className="border-t border-slate-200 bg-white px-4 py-3 text-slate-900"
        >
          <label htmlFor="header-search-input" className="sr-only">
            Ask a question about Ayala Malls
          </label>
          <input
            id="header-search-input"
            name="q"
            type="search"
            placeholder="Ask a full question, e.g. What are the parking guidelines at Ayala Malls Manila Bay?"
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
          <button
            type="submit"
            className="mt-2 rounded-md bg-slate-900 px-3 py-2 text-sm text-white"
          >
            Search
          </button>
        </form>
      )}

      {drawerOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile"
          className="bg-white px-4 pb-4 text-slate-900 md:hidden"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block py-2"
              onClick={() => setDrawerOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
