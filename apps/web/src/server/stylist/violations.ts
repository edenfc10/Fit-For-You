import type { Look, Piece } from "@/lib/look/schema";
import type { Ban } from "./avoid";

/** A piece that must not be shown, and the customer's own words that rule it out. */
export type Violation = { piece: Piece; said: string };

/**
 * Every piece in the look that the customer asked to avoid, once for each ban it breaks.
 * An empty list means the look may be shown.
 */
export function findViolations(look: Look, bans: Ban[]): Violation[] {
  const violations: Violation[] = [];
  for (const piece of look.pieces) {
    for (const ban of bans) {
      if (ban.covers(piece)) violations.push({ piece, said: ban.said });
    }
  }
  return violations;
}
