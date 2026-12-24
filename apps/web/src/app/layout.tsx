import type { Metadata } from "next";
import { IBM_Plex_Sans_Hebrew, Karantina } from "next/font/google";
import "./globals.css";

const plex = IBM_Plex_Sans_Hebrew({
  weight: ["400", "500", "600"],
  subsets: ["hebrew", "latin"],
  variable: "--font-plex",
});
const karantina = Karantina({
  weight: "700",
  subsets: ["hebrew", "latin"],
  variable: "--font-karantina",
});

export const metadata: Metadata = {
  title: { default: "Fit For You: סטייליסט אישי בעברית", template: "%s | Fit For You" },
  description: "כותבים לאן הולכים, מקבלים לוק מלא, מחליפים מה שלא מתאים וממשיכים לחיפוש בחנויות.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={`${plex.variable} ${karantina.variable}`}>
      <body>
        <a
          href="#main"
          className="absolute start-4 -top-24 z-50 rounded-control bg-ink px-4 py-3 text-white focus:top-4"
        >
          דלגו לתוכן
        </a>
        {children}
      </body>
    </html>
  );
}
