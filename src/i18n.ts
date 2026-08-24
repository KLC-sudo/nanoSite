import { getRequestConfig } from "next-intl/server";
import { LOCALES, type Locale } from "./lib/utils";
import en from "./messages/en.json";
import ar from "./messages/ar.json";

const messages: Record<Locale, typeof en> = { en, ar };

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !LOCALES.includes(locale as Locale)) {
    locale = "en";
  }
  return {
    locale,
    messages: messages[locale as Locale],
  };
});
