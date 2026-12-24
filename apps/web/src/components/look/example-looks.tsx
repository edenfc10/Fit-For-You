"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { BEACH_WEDDING, COLD_WEEKEND, TECH_INTERVIEW } from "@/lib/look/demo";
import { Mirror } from "./mirror";

const EXAMPLES = [
  { request: "חתונה בחוף ביום חמישי", look: BEACH_WEDDING },
  { request: "ראיון עבודה בהייטק", look: TECH_INTERVIEW },
  { request: "סוף שבוע קר בירושלים", look: COLD_WEEKEND },
];

export function ExampleLooks() {
  const [index, setIndex] = useState(0);
  const { look } = EXAMPLES[index];

  return (
    <div>
      <Mirror pieces={look.pieces} className="h-[27rem] md:h-[34rem]" />
      <div role="group" aria-label="בקשות לדוגמה" className="mt-4 flex flex-wrap gap-2">
        {EXAMPLES.map((example, position) => (
          <button
            key={example.request}
            type="button"
            aria-pressed={position === index}
            onClick={() => setIndex(position)}
            className={cn(
              "min-h-11 rounded-control border px-3 text-base transition-colors",
              position === index
                ? "border-ink bg-ink text-white"
                : "border-ink/25 hover:border-ink",
            )}
          >
            {example.request}
          </button>
        ))}
      </div>
    </div>
  );
}
