import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 pt-4">
        <h1 className="font-display text-6xl leading-[0.95] md:text-8xl">אין כאן כלום</h1>
        <p className="mt-4 max-w-[60ch] text-xl text-ink-soft">
          הקישור שגוי, או שהעמוד נמחק. שיחות קודמות מופיעות בעמוד הסטייליסט.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/chat">לסטייליסט</Link>
        </Button>
      </main>
    </div>
  );
}
