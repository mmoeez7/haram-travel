import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import { SITE } from "@/lib/constants";
import "./globals.css";

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-ubuntu",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Hajj and Umrah Packages UK | Haram Travel",
    template: `%s | ${SITE.name}`,
  },
  description:
    "ATOL-protected Hajj and Umrah packages from the UK. Walking-distance Haram hotels, UK flights, visas, and 24/7 British ground care.",
  // Explicit icons so Chrome / Google prefer these over a stale cached /favicon.ico
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB">
      <body className={`${ubuntu.variable} ${ubuntu.className} antialiased`}>
        {children}
      </body>
    </html>
  );
}
