import type { Metadata } from "next";
import Link from "next/link";
import { LookFigure } from "@/components/look/look-figure";
import { Button } from "@/components/ui/button";
import { savedLooks } from "@/server/dal/looks";
import { requireUser } from "@/server/dal/user";

export const metadata: Metadata = { title: "לוקים שמורים" };

export default async function LooksPage() {
  await requireUser();
  const looks = await savedLooks();
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 pt-4 pb-16">
      <h1 className="font-display text-6xl leading-[0.95] md:text-8xl">לוקים שמורים</h1>
      {looks.length === 0 ? (
        <>
          <p className="mt-4 max-w-[60ch] text-xl text-ink-soft">
            עוד לא שמרתם לוק. ליד כל לוק שהסטייליסט מציע יש כפתור שמירה.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/chat">לסטייליסט</Link>
          </Button>
        </>
      ) : (
        // One shared mirror, like clothes on a single rail, instead of a card per look.
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 rounded-mirror bg-mirror p-5 md:grid-cols-4 md:gap-x-8 md:p-10">
          {looks.map(({ id, look }) => (
            <li key={id}>
              <Link href={`/looks/${id}`} className="group block">
                <LookFigure pieces={look.pieces} decorative className="h-56 w-full md:h-72" />
                <span className="mt-4 block text-center font-medium text-balance underline decoration-transparent underline-offset-4 group-hover:decoration-ink">
                  {look.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
