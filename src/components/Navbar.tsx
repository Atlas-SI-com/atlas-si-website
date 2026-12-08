"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LOCALES, LOCALE_LABELS, type Dictionary, type Locale } from "@/lib/i18n";

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
}

export function Navbar({ locale, dict }: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-black/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Atlas-SI Brand Mark (Geometric Triangle / A DNA) */}
        <Link
          href={`/${locale}`}
          className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/35 bg-cyan-500/10 shadow-[0_0_20px_rgba(0,229,255,0.2)]">
            <svg
              viewBox="0 0 32 32"
              className="h-5 w-5"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M16 4L28 26H22.2L16 14.4L9.8 26H4L16 4Z"
                fill="url(#atlasGrad)"
              />
              <path
                d="M12.5 22.5H19.5"
                stroke="#00E5FF"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient
                  id="atlasGrad"
                  x1="16"
                  y1="4"
                  x2="16"
                  y2="26"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#FFFFFF" />
                  <stop offset="1" stopColor="#38BDF8" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          <span className="text-sm font-semibold tracking-[0.14em] uppercase">
            Atlas-<span className="text-cyan-400">SI</span>
          </span>
        </Link>

        {/* Center nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-xs font-medium tracking-wide text-zinc-300 md:flex"
        >
          <a href="#lab" className="transition-colors hover:text-white">
            {dict.nav.lab}
          </a>
          <a href="#models" className="transition-colors hover:text-white">
            {dict.nav.models}
          </a>
          <a href="#api" className="transition-colors hover:text-white">
            {dict.nav.api}
          </a>
          <a href="#ecosystem" className="transition-colors hover:text-white">
            {dict.nav.ecosystem}
          </a>
          <a href="#investors" className="transition-colors hover:text-white">
            {dict.nav.investors}
          </a>
        </nav>

        {/* Right controls: Locale Switcher + GitHub */}
        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center rounded-full border border-white/15 bg-white/5 p-0.5 text-[11px]"
          >
            {LOCALES.map((loc) => (
              <Link
                key={loc}
                href={`/${loc}`}
                className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                  loc === locale
                    ? "bg-cyan-400 text-black"
                    : "text-zinc-300 hover:text-white"
                }`}
              >
                {LOCALE_LABELS[loc]}
              </Link>
            ))}
          </div>

          <a
            href="https://github.com/Atlas-SI-com"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-cyan-400/50 hover:text-white sm:inline-flex"
          >
            <span>{dict.nav.github}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}
