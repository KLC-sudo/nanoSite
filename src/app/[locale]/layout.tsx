import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LOCALES, RTL_LOCALES, type Locale } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/ui/Preloader";
import { db } from "@/lib/prisma";

// Dynamic rendering so favicon and metadata update immediately from DB
export const dynamic = "force-dynamic";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const messages = await getMessages({ locale });
  const hero = messages.hero as Record<string, string>;

  // Get favicon and logo from DB for dynamic metadata
  let faviconUrl: string | undefined;
  try {
    const settings = await db.siteSettings.findFirst({ where: { id: "default" } });
    if (settings?.favicon) faviconUrl = settings.favicon;
  } catch {}

  return {
    title: `${hero.headlineLine1} ${hero.headlineLine2} — NanoShield`,
    description: hero.subheadline,
    icons: faviconUrl ? { icon: `${faviconUrl}?v=${Date.now()}` } : undefined,
    openGraph: {
      title: "NanoShield Fabric Glow",
      description: hero.subheadline,
      locale: locale === "ar" ? "ar_AE" : "en_AE",
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!LOCALES.includes(locale as Locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();
  const isRtl = RTL_LOCALES.includes(locale as Locale);

  return (
    <html lang={locale} dir={isRtl ? "rtl" : "ltr"} className="scroll-smooth">
      <body className="bg-white text-gray-800 antialiased">
        <NextIntlClientProvider messages={messages}>
          <Preloader />
          <Navbar />
          <main>{children}</main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
