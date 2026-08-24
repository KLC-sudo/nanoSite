import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "NanoShield Fabric Glow — UAE's Premier Nano-Coating Protection",
  description:
    "Invisible shield for your furniture. German-standard hydrophobic nano-coating for sofas, mattresses & interiors across the UAE.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
