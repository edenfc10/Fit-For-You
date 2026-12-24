import { useId, type CSSProperties } from "react";
import type { Piece, Slot } from "@/lib/look/schema";
import { cn } from "@/lib/cn";
import { GARMENT_ART } from "./garments";

const DRAW_ORDER: Slot[] = ["shoes", "bottom", "onepiece", "top", "outer", "accessory"];

/** Shorter hems pull the shoes up so the outfit still reads as one figure. */
const SHOE_LIFT: Partial<Record<Piece["garment"], number>> = { shorts: 118, skirt: 50, dress: 36 };

type Props = {
  pieces: Piece[];
  /** The piece being pointed at in the list; the others step back. */
  active?: Piece | null;
  className?: string;
  /** Leave out the text alternative where the pieces are already listed beside it. */
  decorative?: boolean;
};

export function LookFigure({ pieces, active, className, decorative }: Props) {
  const underLayer = useId();
  const layered = pieces.some((piece) => piece.slot === "outer");
  const ordered = [...pieces].sort(
    (a, b) => DRAW_ORDER.indexOf(a.slot) - DRAW_ORDER.indexOf(b.slot),
  );
  const lift = Math.max(0, ...pieces.map((piece) => SHOE_LIFT[piece.garment] ?? 0));
  const label = pieces.map((piece) => `${piece.name}, ${piece.colorName}`).join("; ");

  return (
    <svg
      viewBox={`4 0 316 ${540 - lift}`}
      className={cn("block", className)}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
    >
      {layered && (
        // Keeps sleeves and straps from poking out around a jacket.
        <clipPath id={underLayer}>
          <path d="M134 48 L186 48 L215 82 L215 440 L105 440 L105 82 Z" />
        </clipPath>
      )}
      {ordered.map((piece) => (
        <g
          key={`${piece.slot}-${piece.garment}`}
          className={cn("garment", active && active !== piece && "opacity-25")}
          style={{ "--garment": piece.colorHex } as CSSProperties}
          transform={piece.slot === "shoes" && lift ? `translate(0 ${-lift})` : undefined}
        >
          {layered && (piece.slot === "top" || piece.slot === "onepiece") ? (
            <g clipPath={`url(#${underLayer})`}>{GARMENT_ART[piece.garment]}</g>
          ) : (
            GARMENT_ART[piece.garment]
          )}
        </g>
      ))}
    </svg>
  );
}
