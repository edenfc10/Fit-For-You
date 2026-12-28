import type { ComponentProps } from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const button = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium transition-colors disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-tape text-ink hover:bg-tape-deep",
        outline: "border border-ink/25 bg-white text-ink hover:border-ink",
        danger: "bg-thread text-white hover:bg-thread/90",
        quiet: "text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink",
      },
      size: {
        lg: "min-h-13 px-6 text-lg",
        md: "min-h-11 px-4",
        text: "min-h-11 px-1",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = ComponentProps<"button"> & VariantProps<typeof button> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Component = asChild ? Slot.Root : "button";
  return <Component className={cn(button({ variant, size }), className)} {...props} />;
}
