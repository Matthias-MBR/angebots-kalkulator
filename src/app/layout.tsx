import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "TARILOX Kalk | Angebots- & Stückkosten-Kalkulator mit DIN-A4-PDF",
  description:
    "TARILOX Kalk – Angebots- & Stückkosten-Kalkulator für Solo-Selbstständige, Handwerk, Einzelfertiger und kleine Werkstätten. TARILOX · Klare Zahlen. Schnelle Entscheidungen. 100 % lokal im Browser mit Staffelpreisen, § 19 UStG und DIN-A4-PDF-Export.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F6F7F9] text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
