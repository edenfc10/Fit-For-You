import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { DeleteAccountForm } from "@/components/settings/delete-account-form";
import { PreferencesForm } from "@/components/settings/preferences-form";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { logOut } from "@/server/auth/actions";
import { recentConversations } from "@/server/dal/conversations";
import { getPreferences } from "@/server/dal/profile";
import { requireUser } from "@/server/dal/user";
import { deleteAllConversations, deleteConversation } from "@/server/settings/actions";

export const metadata: Metadata = { title: "הגדרות" };

const LISTED = 50;

export default async function SettingsPage() {
  const user = await requireUser();
  const [preferences, conversations] = await Promise.all([
    getPreferences(),
    recentConversations(LISTED),
  ]);
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 pt-4 pb-16">
      <h1 className="font-display text-6xl leading-[0.95] md:text-8xl">הגדרות</h1>

      <Section
        title="העדפות"
        about="הסטייליסט מתחשב בהן בכל לוק חדש. הן נשלחות אליו יחד עם ההודעה."
      >
        <PreferencesForm preferences={preferences} />
      </Section>

      <Section title="שיחות" about="מחיקת שיחה לא מוחקת לוקים ששמרתם ממנה.">
        {conversations.length === 0 ? (
          <p className="text-ink-soft">אין שיחות שמורות.</p>
        ) : (
          <>
            <ul className="divide-y divide-seam border-y border-seam">
              {conversations.map(({ id, title }) => (
                <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 py-1.5">
                  <Link
                    href={`/chat/${id}`}
                    className="min-w-0 flex-1 basis-40 truncate py-2 underline-offset-4 hover:underline"
                  >
                    {title}
                  </Link>
                  <ConfirmAction
                    quiet
                    label="מחיקה"
                    ariaLabel={`מחיקת השיחה: ${title}`}
                    question="למחוק את השיחה לתמיד?"
                    action={deleteConversation.bind(null, id)}
                  />
                </li>
              ))}
            </ul>
            {conversations.length === LISTED && (
              <p className="mt-3 text-ink-soft">מוצגות {LISTED} השיחות האחרונות.</p>
            )}
            <div className="mt-5">
              <ConfirmAction
                label="מחיקת כל השיחות"
                question="כל השיחות יימחקו, גם אלה שלא מופיעות כאן. אי אפשר לשחזר אותן."
                action={deleteAllConversations}
              />
            </div>
          </>
        )}
      </Section>

      <Section title="חשבון" about={<bdi>{user.email}</bdi>}>
        <div className="flex flex-wrap gap-3">
          <form action={logOut}>
            <Button variant="outline">יציאה</Button>
          </form>
          <Button asChild variant="outline">
            <Link href="/forgot-password">החלפת סיסמה</Link>
          </Button>
        </div>
      </Section>

      <Section
        title="מחיקת חשבון"
        about="החשבון, ההעדפות, השיחות והלוקים השמורים יימחקו מיד. אי אפשר לשחזר אותם."
      >
        <DeleteAccountForm />
      </Section>
    </main>
  );
}

function Section(props: { title: string; about: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-12 grid gap-5 border-t border-seam pt-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12">
      <div>
        <h2 className="text-2xl font-semibold">{props.title}</h2>
        <p className="mt-1 max-w-[38ch] text-base text-ink-soft">{props.about}</p>
      </div>
      <div className="min-w-0">{props.children}</div>
    </section>
  );
}
