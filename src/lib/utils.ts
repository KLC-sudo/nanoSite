import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatAED(amount: number): string {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getWhatsAppUrl(
  phone: string,
  message: string
): string {
  const cleaned = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function buildBookingMessage(
  items: { name: string; qty: number; unit: string }[],
  nanoCoating: boolean,
  total: number
): string {
  let msg = "Hi NanoShield! I'd like to book:\n";
  items.forEach((item) => {
    msg += `\u2022 ${item.name} \u00D7 ${item.qty} ${item.unit}\n`;
  });
  if (nanoCoating) msg += "\u2713 Include Nano-Shield Coating\n";
  msg += `Estimated: AED ${total}\nPlease confirm my booking.`;
  return msg;
}

export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const RTL_LOCALES: Locale[] = ["ar"];
