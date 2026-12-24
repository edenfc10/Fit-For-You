import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { logOut } from "@/server/auth/actions";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader>
        <form action={logOut}>
          <Button variant="quiet" size="text">
            יציאה
          </Button>
        </form>
      </SiteHeader>
      {children}
    </div>
  );
}
