import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader>
        <Button asChild variant="quiet" size="text">
          {/* A full load: a running chat changes the address without the router knowing. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/chat">סטייליסט</a>
        </Button>
        <Button asChild variant="quiet" size="text">
          <Link href="/looks">לוקים</Link>
        </Button>
        <Button asChild variant="quiet" size="text">
          <Link href="/settings">הגדרות</Link>
        </Button>
      </SiteHeader>
      {children}
    </div>
  );
}
