"use client";

import { useState } from "react";
import { LookFigure } from "@/components/look/look-figure";
import { LookView } from "@/components/look/look-view";
import { Mirror } from "@/components/look/mirror";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { demoReply } from "@/lib/look/demo";
import { SLOT_LABELS, type Look, type StylistReply } from "@/lib/look/schema";
import { Composer } from "./composer";

type Fitting = { id: number; request: string; reply: StylistReply; saved: boolean };

const STARTERS = ["חתונה בחוף ביום חמישי", "ראיון עבודה בהייטק", "סוף שבוע קר בירושלים"];
const REFINEMENTS = ["יותר אלגנטי", "יותר נוח", "בצבעים אחרים"];

export function ChatRoom() {
  const [fittings, setFittings] = useState<Fitting[]>([]);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const current = fittings.find((fitting) => fitting.id === currentId) ?? null;
  const looks = fittings.filter((fitting) => fitting.reply.type === "look");
  const currentLook = current?.reply.type === "look" ? current.reply.look : null;
  const lastLook: Look | null = currentLook ?? lookOf(looks.at(-1));

  async function send(request: string) {
    if (pending) return;
    setPending(request);
    const reply = await demoReply(request, lastLook);
    const id = fittings.length + 1;
    setFittings((all) => [...all, { id, request, reply, saved: false }]);
    setCurrentId(id);
    setPending(null);
  }

  // The opening request stays the title; later messages are changes made to it.
  const opening = fittings[0]?.request ?? pending;
  const heading = opening ?? "לאן הולכים?";
  const latest = pending ?? current?.request;
  const change = latest !== opening ? latest : null;
  const running = pending !== null;

  function startOver() {
    setFittings([]);
    setCurrentId(null);
  }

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
              {running ? "מרכיבים לוק..." : currentLook ? `הלוק מוכן: ${currentLook.title}` : ""}
            </p>
          </div>
          {looks.length > 1 && (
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
                      onClick={() => setCurrentId(fitting.id)}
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

        <div className="mt-6">
          {currentLook && current ? (
            <LookView
              key={current.id}
              look={currentLook}
              running={running}
              saved={current.saved}
              onSave={() =>
                setFittings((all) =>
                  all.map((item) => (item.id === current.id ? { ...item, saved: true } : item)),
                )
              }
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
          ) : (
            <div>
              <p className="max-w-[60ch] text-xl text-ink-soft">
                כתבו את האירוע, מזג האוויר ומה נוח לכם. אפשר גם להתחיל מאחד מאלה:
              </p>
              <Choices options={STARTERS} onChoose={send} />
            </div>
          )}
        </div>
      </main>

      <div className="sticky bottom-0 bg-white pt-3 pb-5">
        {currentLook && (
          <div className="mb-3 flex gap-2 overflow-x-auto p-1">
            <Button variant="quiet" className="px-2" disabled={running} onClick={startOver}>
              לוק חדש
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

function lookOf(fitting: Fitting | undefined): Look | null {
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
