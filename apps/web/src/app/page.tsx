import Link from "next/link";
import { ExampleLooks } from "@/components/look/example-looks";
import { LookFigure } from "@/components/look/look-figure";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { BEACH_WEDDING, TECH_INTERVIEW } from "@/lib/look/demo";
import { retailerLinks } from "@/lib/look/retailers";
import type { Piece } from "@/lib/look/schema";

const SWAPPED_PIECES: Piece[] = TECH_INTERVIEW.pieces.map((piece) =>
  piece.slot === "outer"
    ? { ...piece, garment: "cardigan", name: "קרדיגן", colorName: "חרדל", colorHex: "#D9A53A" }
    : piece,
);

export default function Home() {
  return (
    <>
      <SiteHeader>
        <Button asChild variant="outline">
          <Link href="/login">כניסה</Link>
        </Button>
      </SiteHeader>
      <main id="main">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-6 pb-20 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-14 md:pb-28">
          <div>
            <h1 className="font-display text-7xl leading-[0.9] text-balance md:text-9xl">
              כתבו לאן הולכים. נראה לכם מה ללבוש.
            </h1>
            <p className="mt-6 max-w-[46ch] text-xl text-ink-soft">
              סטייליסט אישי שמרכיב לוק מלא מהמילים שלכם, מסביר כל בחירה ומוביל לחיפוש הפריטים
              בחנויות.
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/signup">פתיחת חשבון חינם</Link>
            </Button>
          </div>
          <ExampleLooks />
        </section>

        <section className="bg-mirror">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-14">
            <div className="grid min-w-0 grid-cols-2 gap-4">
              <LookFigure pieces={TECH_INTERVIEW.pieces} className="h-72 w-full md:h-[26rem]" />
              <LookFigure pieces={SWAPPED_PIECES} className="h-72 w-full md:h-[26rem]" />
            </div>
            <div>
              <h2 className="font-display text-5xl leading-none md:text-7xl">
                הבלייזר לא אתם? מחליפים רק אותו.
              </h2>
              <p className="mt-5 max-w-[50ch] text-lg text-ink-soft">
                כל פריט מוחלף בנפרד ושאר הלוק נשאר. אפשר גם לכתוב מה לשנות: יותר נוח, בלי שחור, משהו
                לגשם. לוקים שאהבתם נשמרים בחשבון.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-20 md:grid-cols-2 md:gap-14">
          <div>
            <h2 className="font-display text-5xl leading-none md:text-7xl">קונים איפה שרוצים</h2>
            <p className="mt-5 max-w-[50ch] text-lg text-ink-soft">
              ליד כל פריט יש חיפוש מוכן ב-ASOS וב-Zara. אנחנו לא מוכרים בגדים, והמחיר והמלאי מופיעים
              רק באתר החנות.
            </p>
          </div>
          <ul className="divide-y divide-seam border-y border-seam">
            {BEACH_WEDDING.pieces.map((piece) => (
              <li key={piece.name} className="flex flex-wrap items-center gap-x-4 py-2">
                <span
                  aria-hidden="true"
                  className="size-4 rounded-full border border-ink/25"
                  style={{ backgroundColor: piece.colorHex }}
                />
                <span className="me-auto">
                  {piece.name}, {piece.colorName}
                </span>
                {retailerLinks(piece.searchQuery).map((link) => (
                  <Button key={link.name} asChild variant="quiet" size="text">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`חיפוש ${piece.name} ב-${link.name}, נפתח בחלון חדש`}
                    >
                      {link.name}
                    </a>
                  </Button>
                ))}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
