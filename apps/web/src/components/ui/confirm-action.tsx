"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "./button";

type Props = {
  label: string;
  /** Says what will be gone, so the second click is an informed one. */
  question: string;
  /** Tells apart identical buttons in a list for screen readers. */
  ariaLabel?: string;
  quiet?: boolean;
  action: () => Promise<void>;
};

/** A permanent deletion always takes two clicks, the second one next to its consequence. */
export function ConfirmAction({ label, question, ariaLabel, quiet, action }: Props) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <Button
        variant={quiet ? "quiet" : "outline"}
        aria-label={ariaLabel}
        onClick={() => setAsking(true)}
      >
        {label}
      </Button>
    );
  }
  return (
    <form
      action={action}
      role="group"
      aria-label={ariaLabel ?? label}
      className="flex flex-wrap items-center gap-3"
    >
      <p role="alert" className="max-w-[50ch]">
        {question}
      </p>
      <Pending />
      <Button type="button" variant="outline" autoFocus onClick={() => setAsking(false)}>
        ביטול
      </Button>
    </form>
  );
}

function Pending() {
  const { pending } = useFormStatus();
  return (
    <Button variant="danger" disabled={pending}>
      {pending ? "מוחקים..." : "למחוק"}
    </Button>
  );
}
