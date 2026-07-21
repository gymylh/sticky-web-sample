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
