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
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-black/72 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Official Atlas-SI Brand Mark (3-part geometric A from atlas-mark.svg) */}
        <Link
          href={`/${locale}`}
          className="group flex items-center gap-3 text-white transition-opacity hover:opacity-95"
        >
          <span className="relative flex h-9 w-9 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-cyan-400/20 blur-md transition-opacity group-hover:bg-cyan-400/35"
            />
            <svg
              viewBox="250 280 740 620"
              className="relative h-8 w-8 drop-shadow-[0_0_12px_rgba(30,200,255,0.55)]"
              fill="none"
              role="img"
              aria-label="Atlas-SI"
            >
              <defs>
                <linearGradient
                  id="navAtlasRight"
                  x1="560"
                  y1="300"
                  x2="960"
                  y2="880"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#1ec8ff" />
                  <stop offset="0.55" stopColor="#1677ff" />
                  <stop offset="1" stopColor="#0b3bff" />
                </linearGradient>
                <linearGradient
                  id="navAtlasLeft"
                  x1="520"
                  y1="470"
                  x2="300"
                  y2="880"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#a9e6ff" />
                  <stop offset="0.5" stopColor="#f2fbff" />
                  <stop offset="1" stopColor="#ffffff" />
                </linearGradient>
                <linearGradient
                  id="navAtlasBase"
                  x1="610"
                  y1="752"
                  x2="610"
                  y2="880"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#ffffff" />
                  <stop offset="1" stopColor="#cfeaff" />
                </linearGradient>
              </defs>
              <path
                d="M540 410 L598 307 Q624 286 652 307 L968 852 Q980 880 950 880 L818 880 Q800 880 790 864 Z"
                fill="url(#navAtlasRight)"
              />
              <path
                d="M512 474 Q524 456 538 474 L588 570 L402 870 Q396 880 382 880 L284 880 Q258 880 270 860 Z"
                fill="url(#navAtlasLeft)"
              />
              <path
                d="M538 752 L688 752 Q700 752 706 762 L752 864 Q758 880 740 880 L480 880 Q462 880 468 864 L518 762 Q524 752 538 752 Z"
                fill="url(#navAtlasBase)"
              />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-[0.16em] uppercase">
            Atlas<span className="text-sky-400">-SI</span>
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
                    ? "bg-sky-400 text-black"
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
            className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-sky-400/50 hover:text-white sm:inline-flex"
          >
            <span>{dict.nav.github}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}
