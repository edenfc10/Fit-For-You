import type { Metadata } from "next";
import { ChatRoom } from "@/components/chat/chat-room";
import { recentConversations } from "@/server/dal/conversations";
import { requireUser } from "@/server/dal/user";

export const metadata: Metadata = { title: "סטייליסט" };

export default async function ChatPage() {
  await requireUser();
  return <ChatRoom recent={await recentConversations(6)} />;
}
