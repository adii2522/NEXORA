import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AdaptiveExperienceProvider } from "@/hooks/useAdaptiveExperience";
import { LiveRegion } from "@/components/ui/LiveRegion";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NEXORA | Adaptive Next-Gen Digital Experience Studio",
  description:
    "Compose, adapt, and validate next-generation digital experiences in real time across accessibility, performance, and security.",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

const COLOR_SCHEME_INIT_SCRIPT = `
try {
  var saved = localStorage.getItem("nexora-color-scheme");
  var meta = document.querySelector('meta[name="color-scheme"]');
  if (meta && (saved === "light" || saved === "dark")) {
    meta.setAttribute("content", saved);
  }
} catch (e) {}
`.trim();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Script id="nexora-color-scheme-init" strategy="beforeInteractive">
          {COLOR_SCHEME_INIT_SCRIPT}
        </Script>
        <a href="#main-content" className="skip-link visually-hidden">
          Skip to main content
        </a>
        <AdaptiveExperienceProvider>
          <LiveRegion />
          {children}
        </AdaptiveExperienceProvider>
      </body>
    </html>
  );
}
