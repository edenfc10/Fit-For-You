import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "החשבון נמחק" };

export default function AccountDeletedPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-6xl px-5 pt-4 pb-16">
        <h1 className="font-display text-6xl leading-[0.95] md:text-8xl">החשבון נמחק</h1>
        <p className="mt-4 max-w-[60ch] text-xl text-ink-soft">
          ההעדפות, השיחות והלוקים השמורים נמחקו יחד איתו. אפשר לפתוח חשבון חדש בכל זמן.
        </p>
        <Button asChild variant="outline" size="lg" className="mt-6">
          <Link href="/">לדף הבית</Link>
        </Button>
      </main>
    </>
  );
}
