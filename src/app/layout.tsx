import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { ThemeScript } from "@/components/theme-provider";
import { MenuBar } from "@/components/menu-bar";
import { LastUpdated } from "@/components/last-updated";
import { getAllPosts } from "@/lib/blog";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://jadenwatson.me"),
  title: {
    default: "Jaden Watson",
    template: "%s | Jaden Watson",
  },
  description: "Jaden Watson designs and builds apps for the Mac, the web, and phones.",
  openGraph: {
    title: "Jaden Watson",
    description: "Jaden Watson designs and builds apps for the Mac, the web, and phones.",
    url: "https://jadenwatson.me",
    siteName: "Jaden Watson",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Jaden Watson",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@jadenwatson",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <ThemeScript />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Jaden Watson",
              url: "https://jadenwatson.me",
              jobTitle: "Product Developer",
              sameAs: ["https://github.com/oobagi"],
            }),
          }}
        />
        <MenuBar hasPosts={getAllPosts().length > 0} />
        {children}
        <footer className="site-footer">
          <a href="mailto:jadenwatsond@gmail.com">Email</a>
          <a href="https://github.com/oobagi" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/jadendwatson" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <LastUpdated />
        </footer>
      </body>
    </html>
  );
}
