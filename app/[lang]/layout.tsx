import "../globals.css";
import { notFound } from "next/navigation";
import { HTML_LANG, LOCALES, isLocale } from "@/lib/site";
import { orgJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import SourceTracker from "@/components/SourceTracker";
import ClickTracker from "@/components/ClickTracker";

// Google Analytics ("G-XXXX", NEXT_PUBLIC_GA_ID) e Google Ads ("AW-XXXX", NEXT_PUBLIC_GADS_ID), cadastrados na Vercel.
// Sem nenhum dos dois, nada é carregado.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
const ADS_ID = process.env.NEXT_PUBLIC_GADS_ID || "";
const TAG_ID = GA_ID || ADS_ID;
const TAG_CONFIG = [GA_ID, ADS_ID].filter(Boolean).map((id) => `gtag('config','${id}');`).join("");

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={HTML_LANG[lang]}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Italiana&family=Tenor+Sans&display=swap" />
        <JsonLd data={orgJsonLd()} />
        {TAG_ID && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${TAG_ID}`} />
            <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${TAG_CONFIG}` }} />
          </>
        )}
      </head>
      <body>
        <SourceTracker />
        <ClickTracker />
        {children}
      </body>
    </html>
  );
}
