import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Vedic Samay · Jyotiṣa workspace",
    template: "%s · Vedic Samay",
  },
  description:
    "A chart-grounded Vedic astrology workspace: kundli, panchang, muhurat, dasha, numerology, vāstu and report readings — every calculation shown, every rule printed.",
  keywords: ["vedic astrology", "kundli", "panchang", "muhurat", "numerology", "vastu", "jyotish"],
  openGraph: {
    title: "Vedic Samay",
    description: "Classical jyotiṣa implemented as software: charts, panchang, muhurat, reports.",
    type: "website",
  },
};

const themeScript = `(function(){try{var t=localStorage.getItem("vs-theme");if(t==="dark"){document.documentElement.classList.add("dark");}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
