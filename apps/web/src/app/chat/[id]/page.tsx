import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/chat/chat-room";
import { getConversation } from "@/server/dal/conversations";
import { requireUser } from "@/server/dal/user";

export const metadata: Metadata = { title: "סטייליסט" };

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const conversation = await getConversation((await params).id);
  if (!conversation) notFound();
  return <ChatRoom key={conversation.id} conversation={conversation} />;
}
