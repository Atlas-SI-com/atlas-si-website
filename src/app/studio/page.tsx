import type { Metadata } from "next";
import { StudioStage } from "@/components/StudioStage";
import { isValidLocale, type Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Atlas-SI Studio — Pure Living Core Stage",
  description:
    "Text-free broadcast and speech stage for the Atlas-A 9,400-particle Living Core and 3D Luminous Tubes.",
  robots: { index: false, follow: false },
};

interface StudioPageProps {
  searchParams: Promise<{
    say?: string;
    lang?: string;
    ratio?: string;
    tubes?: string;
  }>;
}

export default async function StudioPage({ searchParams }: StudioPageProps) {
  const sp = await searchParams;
  const lang: Locale =
    sp.lang && isValidLocale(sp.lang.toLowerCase())
      ? (sp.lang.toLowerCase() as Locale)
      : "pt-br";
  const validRatios = ["full", "16x9", "9x16", "4x5", "1x1"] as const;
  const ratio = validRatios.includes(sp.ratio as (typeof validRatios)[number])
    ? (sp.ratio as (typeof validRatios)[number])
    : "full";
  const showTubes = sp.tubes !== "0";

  return (
    <StudioStage
      initialSay={sp.say || ""}
      initialLang={lang}
      initialRatio={ratio}
      initialTubes={showTubes}
    />
  );
}
