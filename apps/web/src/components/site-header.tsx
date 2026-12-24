import Link from "next/link";
import type { ReactNode } from "react";

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="mx-auto flex min-h-18 w-full max-w-6xl items-center justify-between gap-4 px-5">
      <Link href="/" dir="ltr" className="text-lg font-semibold tracking-tight">
        Fit For You
      </Link>
      <nav aria-label="ניווט ראשי" className="flex items-center gap-4">
        {children}
      </nav>
    </header>
  );
}
