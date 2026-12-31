"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LookFigure } from "@/components/look/look-figure";
import { LookView } from "@/components/look/look-view";
import { Mirror } from "@/components/look/mirror";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { SLOT_LABELS, type Look } from "@/lib/look/schema";
import { FALLBACK_NOTICES, IMPOSSIBLE_NOTICES, type Exchange } from "@/lib/stylist/contract";
import { saveLook } from "@/server/looks/actions";
import { askStylist, SEND_ERRORS, type SendError } from "./ask-stylist";
import { Composer } from "./composer";

type Props = {
  conversation?: { id: string; title: string; exchanges: Exchange[] };
  recent?: { id: string; title: string }[];
};

const STARTERS = ["חתונה בחוף ביום חמישי", "ראיון עבודה בהייטק", "סוף שבוע קר בירושלים"];
const REFINEMENTS = ["יותר אלגנטי", "יותר נוח", "בצבעים אחרים"];

export function ChatRoom({ conversation, recent = [] }: Props) {
  const [conversationId, setConversationId] = useState(conversation?.id ?? null);
  const [fittings, setFittings] = useState<Exchange[]>(conversation?.exchanges ?? []);
  const [currentId, setCurrentId] = useState<number | null>(fittings.at(-1)?.id ?? null);
  const [pending, setPending] = useState<string | null>(null);
  const [failed, setFailed] = useState<{ request: string; error: SendError } | null>(null);

  const [saveFailed, setSaveFailed] = useState(false);

  // Back from another page can restore the empty chat under a conversation's address,
  // because `send` moved the address without the router. Load the real page instead.
  useEffect(() => {
    if (!conversation && window.location.pathname !== "/chat") window.location.reload();
  }, [conversation]);

  const current = fittings.find((fitting) => fitting.id === currentId) ?? null;
  const looks = fittings.filter((fitting) => fitting.reply.type === "look");
  const currentLook = current?.reply.type === "look" ? current.reply.look : null;

  async function send(request: string) {
    if (pending) return;
    setPending(request);
    setFailed(null);
    const result = await askStylist(request, conversationId);
    setPending(null);
    if ("error" in result) {
      setFailed({ request, error: result.error });
      return;
    }
    const { messageId: id, reply, fallback } = result;
    setFittings((all) => [...all, { id, request, reply, fallback, saved: false }]);
    setCurrentId(id);
    if (!conversationId) {
      setConversationId(result.conversationId);
      // A refresh or a bookmark now returns to this conversation.
      window.history.replaceState(null, "", `/chat/${result.conversationId}`);
    }
  }

  async function save(id: number) {
    const mark = (saved: boolean) =>
      setFittings((all) => all.map((item) => (item.id === id ? { ...item, saved } : item)));
    setSaveFailed(false);
    mark(true);
    const saved = await saveLook(id).then(
      (result) => result.saved,
      () => false,
    );
    if (saved) return;
    mark(false);
    setSaveFailed(true);
  }

  // The opening request stays the title; later messages are changes made to it.
  const opening = conversation?.title ?? fittings[0]?.request ?? pending ?? failed?.request;
  const heading = opening ?? "לאן הולכים?";
  const latest = pending ?? current?.request;
  const change = latest !== opening ? latest : null;
  const running = pending !== null;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5">
      <main id="main" className="flex-1 pt-4 pb-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1
              className={cn(
                "max-w-4xl font-display leading-[0.95] text-balance",
                heading.length > 70 ? "text-4xl md:text-5xl" : "text-6xl md:text-8xl",
              )}
            >
              {heading}
            </h1>
            {change && <p className="mt-3 text-xl">{change}</p>}
            <p role="status" className={cn("mt-3 text-ink-soft", !running && "sr-only")}>
              {running
                ? "מרכיבים לוק..."
                : currentLook
                  ? `הלוק מוכן: ${currentLook.title}`
                  : current?.reply.type === "impossible"
                    ? IMPOSSIBLE_NOTICES[current.reply.slot]
                    : ""}
            </p>
          </div>
          {looks.length > (currentLook ? 1 : 0) && (
            <nav aria-label="לוקים קודמים בשיחה" className="min-w-0 md:max-w-md">
              <ul className="flex gap-3 overflow-x-auto p-1">
                {looks.map((fitting) => (
                  <li key={fitting.id}>
                    <button
                      type="button"
                      aria-current={fitting.id === currentId ? "true" : undefined}
                      aria-label={fitting.request}
                      title={fitting.request}
                      disabled={running}
                      onClick={() => {
                        setCurrentId(fitting.id);
                        setFailed(null);
                      }}
                      className="h-24 w-18 rounded-control border-2 border-transparent bg-mirror p-1.5 hover:border-ink/40 aria-[current]:border-ink"
                    >
                      <LookFigure
                        pieces={lookOf(fitting)?.pieces ?? []}
                        decorative
                        className="size-full"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        {failed && (
          <div role="alert" className="mt-6 flex flex-wrap items-center gap-4">
            <p className="font-medium text-thread">{SEND_ERRORS[failed.error]}</p>
            {failed.error === "signed_out" ? (
              <Button asChild variant="outline">
                <Link href="/login">כניסה</Link>
              </Button>
            ) : (
              failed.error === "failed" && (
                <Button variant="outline" onClick={() => send(failed.request)}>
                  לנסות שוב
                </Button>
              )
            )}
          </div>
        )}
        {saveFailed && (
          <p role="alert" className="mt-6 font-medium text-thread">
            הלוק לא נשמר. בדקו את החיבור לאינטרנט ונסו שוב.
          </p>
        )}
        {current?.fallback && !running && !failed && (
          <p role="note" className="mt-6 max-w-[70ch] border-s-4 border-tape ps-4">
            {FALLBACK_NOTICES[current.fallback]}
          </p>
        )}

        <div className="mt-6">
          {currentLook && current ? (
            <LookView
              key={current.id}
              look={currentLook}
              running={running}
              saved={current.saved}
              onSave={() => save(current.id)}
              onSwap={(piece) => send(`להחליף את ${SLOT_LABELS[piece.slot]}`)}
            />
          ) : running ? (
            <Mirror
              pieces={[]}
              running
              decorative
              className="h-[26rem] md:h-[clamp(24rem,calc(100dvh-24rem),36rem)] md:w-5/12"
            />
          ) : current?.reply.type === "question" ? (
            <div>
              <p className="max-w-[60ch] text-2xl">{current.reply.text}</p>
              <Choices options={current.reply.quickReplies} onChoose={send} />
            </div>
          ) : current?.reply.type === "impossible" ? (
            <div className="max-w-[60ch]">
              <p className="text-2xl">{IMPOSSIBLE_NOTICES[current.reply.slot]}</p>
              {current.reply.because.length > 0 && (
                <p className="mt-3 text-lg">ביקשתם להימנע מ: {current.reply.because.join(", ")}.</p>
              )}
              <p className="mt-3 text-lg text-ink-soft">
                אפשר לתאר אירוע אחר, או לשנות את &quot;ממה להימנע&quot;{" "}
                <Link href="/settings" className="underline underline-offset-4">
                  בהגדרות
                </Link>
                .
              </p>
            </div>
          ) : (
            <div>
              <p className="max-w-[60ch] text-xl text-ink-soft">
                כתבו את האירוע, מזג האוויר ומה נוח לכם. אפשר גם להתחיל מאחד מאלה:
              </p>
              <Choices options={STARTERS} onChoose={send} />
              {recent.length > 0 && (
                <section className="mt-12 max-w-2xl">
                  <h2 className="text-lg font-semibold">שיחות קודמות</h2>
                  <ul className="mt-2 divide-y divide-seam border-y border-seam">
                    {recent.map(({ id, title }) => (
                      <li key={id}>
                        <Link
                          href={`/chat/${id}`}
                          className="block truncate py-3 underline-offset-4 hover:underline"
                        >
                          {title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </div>
      </main>

      <div className="sticky bottom-0 bg-white pt-3 pb-5">
        {currentLook && (
          <div className="mb-3 flex gap-2 overflow-x-auto p-1">
            <Button asChild variant="quiet" className="px-2">
              {/* A full load: the address bar moved without the router, so its cache is stale. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/chat">לוק חדש</a>
            </Button>
            {REFINEMENTS.map((text) => (
              <Button key={text} variant="outline" disabled={running} onClick={() => send(text)}>
                {text}
              </Button>
            ))}
          </div>
        )}
        <Composer
          label="הודעה לסטייליסט"
          placeholder={currentLook ? "מה לשנות?" : "למשל: ארוחת ערב משפחתית, חם בחוץ, בלי עקבים"}
          busy={running}
          onSend={send}
        />
      </div>
    </div>
  );
}

function lookOf(fitting: Exchange | undefined): Look | null {
  return fitting?.reply.type === "look" ? fitting.reply.look : null;
}

function Choices({ options, onChoose }: { options: string[]; onChoose: (text: string) => void }) {
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      {options.map((option) => (
        <Button key={option} variant="outline" size="lg" onClick={() => onChoose(option)}>
          {option}
        </Button>
      ))}
    </div>
  );
}
