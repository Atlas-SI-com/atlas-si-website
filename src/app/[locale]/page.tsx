import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DICTIONARIES, LOCALES, isValidLocale, type Locale } from "@/lib/i18n";
import { TubesBackground } from "@/components/TubesBackground";
import { Navbar } from "@/components/Navbar";
import { HeroLivingCore } from "@/components/HeroLivingCore";
import { TechnicalSections } from "@/components/TechnicalSections";

interface LocalePageProps {
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocalePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = DICTIONARIES[locale];
  return {
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        "pt-BR": "/pt-br",
        fr: "/fr",
        en: "/en",
      },
    },
  };
}

export default async function LocaleHomePage({ params }: LocalePageProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }
  const typedLocale: Locale = locale;
  const dict = DICTIONARIES[typedLocale];

  return (
    <main className="relative min-h-screen bg-black text-white">
      <TubesBackground />
      <Navbar locale={typedLocale} dict={dict} />
      <HeroLivingCore locale={typedLocale} dict={dict} />
      <TechnicalSections dict={dict} />
    </main>
  );
}
