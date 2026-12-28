import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LookView } from "@/components/look/look-view";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { getSavedLook } from "@/server/dal/looks";
import { requireUser } from "@/server/dal/user";
import { deleteLook } from "@/server/looks/actions";

export const metadata: Metadata = { title: "לוק שמור" };

export default async function LookPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const saved = await getSavedLook((await params).id);
  if (!saved) notFound();
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 pt-4 pb-16">
      <Button asChild variant="quiet" size="text">
        <Link href="/looks">כל הלוקים השמורים</Link>
      </Button>
      <div className="mt-4">
        <LookView look={saved.look} headingLevel="h1" />
      </div>
      <div className="mt-10 flex flex-wrap items-start gap-4">
        {saved.conversationId && (
          <Button asChild variant="outline">
            <Link href={`/chat/${saved.conversationId}`}>לשיחה שבה נוצר</Link>
          </Button>
        )}
        <ConfirmAction
          label="מחיקת הלוק"
          question="הלוק יימחק מהשמורים, ואי אפשר לשחזר אותו."
          action={deleteLook.bind(null, saved.id)}
        />
      </div>
    </main>
  );
}
