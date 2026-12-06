"use client";
import { useEffect } from "react";

// Conta como lead no Google Analytics e no Google Ads: clique no WhatsApp, no telefone, no e-mail e envio do formulário.
// Rótulos de conversão do Google Ads ficam na Vercel (NEXT_PUBLIC_GADS_ID + um rótulo por tipo). Sem eles, só o Analytics recebe.
const ADS_ID = process.env.NEXT_PUBLIC_GADS_ID || "";
const LABELS: Record<Kind, string> = {
  whatsapp: process.env.NEXT_PUBLIC_GADS_LABEL_WHATSAPP || "",
  phone: process.env.NEXT_PUBLIC_GADS_LABEL_PHONE || "",
  email: process.env.NEXT_PUBLIC_GADS_LABEL_EMAIL || "",
  form: process.env.NEXT_PUBLIC_GADS_LABEL_FORM || "",
};

type Kind = "whatsapp" | "phone" | "email" | "form";

export function track(kind: Kind) {
  const g = (window as any).gtag;
  if (!g) return;
  g("event", kind === "form" ? "generate_lead" : `contact_${kind}`, { method: kind, page_path: location.pathname });
  if (ADS_ID && LABELS[kind]) g("event", "conversion", { send_to: `${ADS_ID}/${LABELS[kind]}` });
}

export default function ClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href") || "";
      if (href.includes("wa.me/")) track("whatsapp");
      else if (href.startsWith("tel:")) track("phone");
      else if (href.startsWith("mailto:")) track("email");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
