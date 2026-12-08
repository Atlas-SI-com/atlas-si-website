"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Cpu,
  FlaskConical,
  Globe2,
  Layers,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

interface TechnicalSectionsProps {
  dict: Dictionary;
}

const CODE_SNIPPETS: Record<"curl" | "python" | "ts", string> = {
  curl: `curl https://api.infra.atlas-si.com/v1/chat/completions \\
  -H "Authorization: Bearer $ATLAS_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "atlas-omni-experimental",
    "messages": [
      {"role": "user", "content": "Responde apenas: ATLAS_API_OK"}
    ]
  }'`,
  python: `import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["ATLAS_API_KEY"],
    base_url="https://api.infra.atlas-si.com/v1",
)

response = client.chat.completions.create(
    model="atlas-omni-experimental",
    messages=[{"role": "user", "content": "Olá, Atlas-SI!"}],
)
print(response.choices[0].message.content)`,
  ts: `import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.ATLAS_API_KEY,
  baseURL: "https://api.infra.atlas-si.com/v1",
});

const response = await client.chat.completions.create({
  model: "atlas-omni-experimental",
  messages: [{ role: "user", content: "Hello Atlas-SI!" }],
});
console.log(response.choices[0].message.content);`,
};

export function TechnicalSections({ dict }: TechnicalSectionsProps) {
  const [langTab, setLangTab] = useState<"curl" | "python" | "ts">("curl");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CODE_SNIPPETS[langTab]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // noop
    }
  };

  return (
    <div className="relative z-10 border-t border-white/10 bg-black/82 backdrop-blur-md">
      {/* SECTION 1: MODELS & EVALUATION PHASES */}
      <section id="models" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-14 max-w-3xl">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-cyan-400 uppercase">
            {dict.models.eyebrow}
          </p>
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {dict.models.title}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
            {dict.models.subtitle}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Atlas-Omni-2B Card (Primary active model) */}
          <div className="rounded-3xl border border-cyan-400/25 bg-zinc-950/85 p-7 shadow-[0_0_50px_rgba(0,229,255,0.06)] lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-300">
                <FlaskConical className="h-3.5 w-3.5" />
                {dict.models.omniTag}
              </span>
              <span className="font-mono text-xs text-zinc-500">
                track: omni-exp-v1
              </span>
            </div>

            <h3 className="text-2xl font-semibold text-white">
              {dict.models.omniTitle}
            </h3>
            <p className="mt-1 font-mono text-xs text-cyan-300/80">
              {dict.models.omniUpstream}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              {dict.models.omniSummary}
            </p>

            {/* Hardware & Runtime Specs */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {dict.models.omniSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-white/10 bg-black/50 p-3.5"
                >
                  <p className="text-[11px] tracking-wider text-zinc-500 uppercase">
                    {spec.label}
                  </p>
                  <p className="mt-1 text-xs font-medium text-zinc-200">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>

            {/* 6 Evaluation Gates */}
            <div className="mt-7">
              <h4 className="mb-3 text-xs font-semibold tracking-[0.16em] text-zinc-400 uppercase">
                {dict.models.omniGatesTitle}
              </h4>
              <div className="space-y-2.5">
                {dict.models.omniGates.map((gate) => (
                  <div
                    key={gate.step}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/45 p-3"
                  >
                    <span className="mt-0.5 font-mono text-xs text-zinc-500">
                      {gate.step}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-medium text-zinc-100 sm:text-sm">
                          {gate.label}
                        </p>
                        {gate.status === "pass" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" /> PASS
                          </span>
                        ) : gate.status === "testing" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                            <Clock className="h-3 w-3" /> TESTING
                          </span>
                        ) : gate.status === "next" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                            NEXT
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-400">
                            PLANNED
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">{gate.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Atlas-Core-35B + Provenance Governance */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-3xl border border-indigo-400/25 bg-zinc-950/85 p-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold tracking-wider text-indigo-300">
                <Cpu className="h-3.5 w-3.5" />
                {dict.models.coreTag}
              </span>
              <h3 className="mt-4 text-2xl font-semibold text-white">
                {dict.models.coreTitle}
              </h3>
              <p className="mt-1 font-mono text-xs text-indigo-300/80">
                {dict.models.coreUpstream}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                {dict.models.coreSummary}
              </p>

              <div className="mt-6 space-y-2.5">
                {dict.models.coreSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-white/10 bg-black/50 p-3"
                  >
                    <p className="text-[11px] tracking-wider text-zinc-500 uppercase">
                      {spec.label}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-zinc-200">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Provenance Governance Card */}
            <div className="rounded-3xl border border-white/10 bg-zinc-950/85 p-7">
              <div className="mb-3 flex items-center gap-2 text-amber-300">
                <ShieldCheck className="h-5 w-5" />
                <h3 className="text-base font-semibold text-white">
                  {dict.models.provenanceTitle}
                </h3>
              </div>
              <p className="mb-4 text-xs leading-relaxed text-zinc-400">
                {dict.models.provenanceSubtitle}
              </p>
              <div className="space-y-3">
                {dict.models.provenanceClasses.map((cls) => (
                  <div
                    key={cls.code}
                    className="rounded-xl border border-white/10 bg-black/50 p-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                        {cls.code}
                      </span>
                      <span className="text-xs font-semibold text-zinc-100">
                        {cls.title}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {cls.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ATLAS INFRASTRUCTURE API */}
      <section
        id="api"
        className="border-t border-white/10 bg-zinc-950/55 py-24"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 max-w-3xl">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-cyan-400 uppercase">
              {dict.api.eyebrow}
            </p>
            <h2 className="mb-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {dict.api.title}
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
              {dict.api.subtitle}
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Code Quickstart */}
            <div className="rounded-3xl border border-white/15 bg-black/85 p-6 lg:col-span-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <Terminal className="h-4 w-4 text-cyan-400" />
                  <span className="font-mono">https://api.infra.atlas-si.com/v1</span>
                </div>
                <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-0.5 text-[11px]">
                  {(["curl", "python", "ts"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setLangTab(tab)}
                      className={`cursor-pointer rounded-full px-2.5 py-1 font-medium uppercase transition-colors ${
                        langTab === tab
                          ? "bg-cyan-400 text-black"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-cyan-100">
                  <code>{CODE_SNIPPETS[langTab]}</code>
                </pre>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-black/80 px-2.5 py-1 text-[11px] text-zinc-200 transition-colors hover:border-cyan-400/50 hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      {dict.api.copiedLabel}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {dict.api.copyLabel}
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5 flex justify-end">
                <a
                  href="https://github.com/Atlas-SI-com/Atlas-Infrastructure-API"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200"
                >
                  <span>{dict.api.docsCta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Published Aliases Table */}
            <div className="rounded-3xl border border-white/15 bg-black/85 p-6 lg:col-span-6">
              <div className="mb-4 flex items-center gap-2">
                <Layers className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">
                  {dict.api.catalogTitle}
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] tracking-wider text-zinc-500 uppercase">
                      <th className="pb-2.5 pr-3">{dict.api.tableHeaders.alias}</th>
                      <th className="pb-2.5 pr-3">{dict.api.tableHeaders.route}</th>
                      <th className="pb-2.5">{dict.api.tableHeaders.note}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {dict.api.aliases.map((row) => (
                      <tr key={row.alias} className="align-top">
                        <td className="py-3 pr-3 font-mono text-cyan-300">
                          {row.alias}
                        </td>
                        <td className="py-3 pr-3 text-zinc-200">{row.route}</td>
                        <td className="py-3 text-zinc-400">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: APPLIED ECOSYSTEM */}
      <section id="ecosystem" className="mx-auto max-w-7xl border-t border-white/10 px-6 py-24">
        <div className="mb-12 max-w-3xl">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-cyan-400 uppercase">
            {dict.ecosystem.eyebrow}
          </p>
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {dict.ecosystem.title}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
            {dict.ecosystem.subtitle}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {dict.ecosystem.projects.map((proj) => (
            <a
              key={proj.name}
              href={proj.href}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-zinc-950/85 p-6 transition-all hover:border-cyan-400/40 hover:bg-zinc-900/80"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${
                      proj.stageTone === "live"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : proj.stageTone === "sprint"
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-indigo-500/15 text-indigo-300"
                    }`}
                  >
                    {proj.stage}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                </div>

                <h3 className="text-lg font-semibold text-white">{proj.name}</h3>
                <p className="mt-0.5 font-mono text-xs text-cyan-400/80">
                  {proj.domain}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                  {proj.summary}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* SECTION 4: INSTITUTIONAL, INVESTORS & PARTNERS */}
      <section
        id="investors"
        className="border-t border-white/10 bg-gradient-to-b from-zinc-950/80 to-black py-24"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 max-w-3xl">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-amber-300 uppercase">
              {dict.investors.eyebrow}
            </p>
            <h2 className="mb-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {dict.investors.title}
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
              {dict.investors.subtitle}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {dict.investors.pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-white/10 bg-black/70 p-6"
              >
                <h3 className="text-base font-semibold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Technology Ecosystem Note */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-zinc-200 uppercase">
              <Globe2 className="h-4 w-4 text-cyan-400" />
              <span>{dict.investors.ecosystemProgramsTitle}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              {dict.investors.ecosystemProgramsNote}
            </p>
          </div>

          {/* Direct Investor / Partner CTA Banner */}
          <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-3xl border border-cyan-400/25 bg-gradient-to-r from-cyan-950/40 via-zinc-950 to-indigo-950/40 p-8 md:flex-row md:items-center">
            <div>
              <h3 className="text-xl font-semibold text-white sm:text-2xl">
                {dict.investors.ctaTitle}
              </h3>
              <p className="mt-2 max-w-xl text-sm text-zinc-300">
                {dict.investors.ctaSubtitle}
              </p>
              <p className="mt-3 font-mono text-xs text-zinc-400">
                {dict.investors.entity} · {dict.investors.locations}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="mailto:hello@atlas-si.com?subject=Atlas-SI%20—%20Investors%20%26%20Partnerships"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-cyan-100"
              >
                <span>{dict.investors.ctaPrimary}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/Atlas-SI-com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition-colors hover:border-cyan-400/50 hover:bg-white/5"
              >
                <span>{dict.investors.ctaSecondary}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-black py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold tracking-[0.14em] text-white uppercase">
              Atlas-<span className="text-cyan-400">SI</span>.com
            </p>
            <p className="mt-1 text-xs text-zinc-400">{dict.footer.tagline}</p>
            <p className="mt-2 text-[11px] text-zinc-500">{dict.footer.rights}</p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-zinc-400">
            <a href="mailto:hello@atlas-si.com" className="hover:text-white">
              {dict.footer.general}: hello@atlas-si.com
            </a>
            <a href="mailto:developers@atlas-si.com" className="hover:text-white">
              {dict.footer.developers}: developers@atlas-si.com
            </a>
            <a href="mailto:security@atlas-si.com" className="hover:text-white">
              {dict.footer.security}: security@atlas-si.com
            </a>
            <a
              href="https://huggingface.co/Atlas-SI"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-300 hover:text-cyan-200"
            >
              Hugging Face ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
