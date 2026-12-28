"use client";

import { Button } from "@/components/ui/button";

export default function AppError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 pt-4">
      <h1 className="font-display text-6xl leading-[0.95] md:text-8xl">העמוד לא נטען</h1>
      <p className="mt-4 max-w-[60ch] text-xl text-ink-soft">
        לא הצלחנו להגיע לנתונים שלכם. הם שמורים, ואפשר לנסות שוב.
      </p>
      <Button size="lg" className="mt-6" onClick={() => retry()}>
        לנסות שוב
      </Button>
    </main>
  );
}
