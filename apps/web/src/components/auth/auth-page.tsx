import type { ReactNode } from "react";
import { Mirror } from "@/components/look/mirror";
import { SiteHeader } from "@/components/site-header";
import type { Look } from "@/lib/look/schema";

type Props = { title: string; look: Look; children: ReactNode; footer?: ReactNode };

export function AuthPage({ title, look, children, footer }: Props) {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="mx-auto grid max-w-6xl items-start gap-14 px-5 pt-6 pb-16 md:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]"
      >
        <div>
          <h1 className="font-display text-6xl leading-none md:text-7xl">{title}</h1>
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-6">{footer}</p>}
        </div>
        <Mirror pieces={look.pieces} decorative className="hidden h-[36rem] md:flex" />
      </main>
    </>
  );
}
