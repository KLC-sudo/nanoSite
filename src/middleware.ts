import createMiddleware from "next-intl/middleware";
import { LOCALES, DEFAULT_LOCALE } from "./lib/utils";

export default createMiddleware({
  locales: [...LOCALES],
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "always",
});

export const config = {
  matcher: ["/(en|ar)/:path*", "/((?!api|_next|admin|uploads|images|favicon.ico|robots.txt|sitemap.xml).*)"],
};
