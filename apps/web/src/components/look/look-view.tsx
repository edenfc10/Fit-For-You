"use client";

import { useState } from "react";
import { ArrowUpLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { retailerLinks } from "@/lib/look/retailers";
import { SLOT_LABELS, type Look, type Piece } from "@/lib/look/schema";
import { Mirror } from "./mirror";

type Props = {
  look: Look;
  running?: boolean;
  saved?: boolean;
  headingLevel?: "h1" | "h2";
  onSave?: () => void;
  onSwap?: (piece: Piece) => void;
};

export function LookView({ look, running, saved, headingLevel, onSave, onSwap }: Props) {
  const Heading = headingLevel ?? "h2";
  const [active, setActive] = useState<Piece | null>(null);

  return (
    <div className="grid items-start gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12">
      <Mirror
        pieces={look.pieces}
        active={active}
        running={running}
        decorative
        className="h-[26rem] md:sticky md:top-6 md:h-[clamp(24rem,calc(100dvh-24rem),36rem)]"
      />
      <div>
        <div className="flex items-start justify-between gap-4">
          <Heading className="text-2xl font-semibold text-balance">{look.title}</Heading>
          {onSave && (
            <Button variant={saved ? "outline" : "primary"} disabled={saved} onClick={onSave}>
              {saved ? "הלוק נשמר" : "שמירת הלוק"}
            </Button>
          )}
        </div>
        <p className="mt-2 max-w-[60ch] text-ink-soft">{look.rationale}</p>

        <ul className="mt-6 divide-y divide-seam border-y border-seam">
          {look.pieces.map((piece) => (
            <li
              key={`${piece.slot}-${piece.garment}`}
              className="py-4"
              onPointerEnter={() => setActive(piece)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(piece)}
              onBlur={() => setActive(null)}
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-4 shrink-0 rounded-full border border-ink/25"
                  style={{ backgroundColor: piece.colorHex }}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">
                    {piece.name}, <span className="font-normal">{piece.colorName}</span>
                  </h3>
                  <p className="text-base text-ink-soft">{piece.reason}</p>
                </div>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-5 ps-7 text-base">
                {retailerLinks(piece.searchQuery).map((link) => (
                  <Button key={link.name} asChild variant="quiet" size="text">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`חיפוש ${piece.name} ב-${link.name}, נפתח בחלון חדש`}
                    >
                      {link.name}
                      <ArrowUpLeft aria-hidden="true" className="size-4" />
                    </a>
                  </Button>
                ))}
                {onSwap && (
                  <Button
                    variant="outline"
                    className="ms-auto"
                    disabled={running}
                    aria-label={`להחליף את ${SLOT_LABELS[piece.slot]}: ${piece.name}`}
                    onClick={() => onSwap(piece)}
                  >
                    להחליף
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>

        {look.tip && <p className="mt-5 max-w-[60ch]">{look.tip}</p>}
        <p className="mt-5 text-sm text-ink-soft">
          הקישורים פותחים חיפוש בחנות. המחיר והמלאי מופיעים שם.
        </p>
      </div>
    </div>
  );
}
