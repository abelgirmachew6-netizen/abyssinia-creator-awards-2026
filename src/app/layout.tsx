import type { Metadata } from "next";
import {
  Playfair,
  Alata,
  Source_Code_Pro,
  Noto_Sans_Ethiopic,
} from "next/font/google";
import "./globals.css";

const playfair = Playfair({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-playfair",
});

const alata = Alata({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-alata",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-source-code-pro",
});

const notoSansEthiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-ethiopic",
});

export const metadata: Metadata = {
  title: "The Abyssinia Creator Awards 2026 — My Ballot",
  description:
    "Official voting and ballot tracker for The Abyssinia Creator Awards 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${playfair.variable} ${alata.variable} ${sourceCodePro.variable} ${notoSansEthiopic.variable}`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
      </head>
      <body className="min-h-screen bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
        {children}
      </body>
    </html>
  );
}