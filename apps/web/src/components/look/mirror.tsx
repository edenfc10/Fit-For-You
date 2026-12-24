import type { Piece } from "@/lib/look/schema";
import { cn } from "@/lib/cn";
import { LookFigure } from "./look-figure";

type Props = {
  pieces: Piece[];
  active?: Piece | null;
  running?: boolean;
  decorative?: boolean;
  className?: string;
};

export function Mirror({ pieces, active, running, decorative, className }: Props) {
  return (
    <div className={cn("flex overflow-hidden rounded-mirror bg-mirror", className)}>
      <div aria-hidden="true" data-running={running} className="tape w-7 shrink-0" />
      <div className="flex min-w-0 flex-1 items-center justify-center p-5">
        <LookFigure
          pieces={pieces}
          active={active}
          decorative={decorative}
          className={cn("h-full w-full transition-opacity", running && "opacity-40")}
        />
      </div>
    </div>
  );
}
