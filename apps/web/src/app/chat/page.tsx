import type { Metadata } from "next";
import { ChatRoom } from "@/components/chat/chat-room";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { logOut } from "@/server/auth/actions";
import { requireUser } from "@/server/dal/user";

export const metadata: Metadata = { title: "סטייליסט" };

export default async function ChatPage() {
  await requireUser();
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader>
        <form action={logOut}>
          <Button variant="quiet" size="text">
            יציאה
          </Button>
        </form>
      </SiteHeader>
      <ChatRoom />
    </div>
  );
}
