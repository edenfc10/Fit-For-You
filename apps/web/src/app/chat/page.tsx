import type { Metadata } from "next";
import { ChatRoom } from "@/components/chat/chat-room";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "סטייליסט" };

export default function ChatPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <ChatRoom />
    </div>
  );
}
