import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AppProviders from "@/components/AppProviders";
import { shouldBypassClerk } from "@/lib/qa-mode";
import Script from "next/script";

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://auraeawadh.in"),
  title: "Aura-e-Awadh | Clothing from Lucknow",
  description: "Shop premium shirts, kurtas, trousers, and sherwanis from Aura-e-Awadh.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Aura-e-Awadh",
  },
  keywords: [
    "Aura-e-Awadh",
    "Lucknow clothing",
    "shirts",
    "kurtas",
    "sherwanis",
    "trousers",
  ],
  openGraph: {
    title: "Aura-e-Awadh | Clothing from Lucknow",
    description: "Premium Lucknow-inspired men's clothing, shirts, kurtas, and modern occasionwear.",
    siteName: "Aura-e-Awadh",
    type: "website",
    images: [
      {
        url: "/aura-e-awadh-logo.jpeg",
        width: 1200,
        height: 1200,
        alt: "Aura-e-Awadh logo",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const qaBypass = shouldBypassClerk();

  return (
    <html lang="en" className={`h-full antialiased ${poppins.variable}`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#44403c" />
        {qaBypass && (
          <Script
            id="qa-bypass"
            strategy="beforeInteractive"
            dangerouslySetInnerHTML={{
              __html: `window.__QA_BYPASS_CLERK__ = true;`,
            }}
          />
        )}
        <Script
          id="author-credit"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `console.log("%c 🚀 Website proudly developed by Ayush (https://ayush-portfolio-2-0-o72l.vercel.app/) ", "background: #1c1917; color: #fecdd3; font-size: 14px; padding: 10px; border-radius: 5px; font-family: sans-serif;");`,
          }}
        />
      </head>
      <body suppressHydrationWarning className="flex min-h-full flex-col bg-white font-sans text-stone-950">
        <AppProviders>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AppProviders>
        <Script
          id="service-worker-registration"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('ServiceWorker registration successful with scope: ', registration.scope);
                    },
                    function(err) {
                      console.log('ServiceWorker registration failed: ', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
