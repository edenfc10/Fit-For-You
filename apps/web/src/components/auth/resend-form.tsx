"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { resendConfirmation } from "@/server/auth/actions";

export function ResendForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(resendConfirmation, { status: "idle" });
  return (
    <form action={action}>
      <input type="hidden" name="email" value={email} />
      <Button variant="outline" disabled={pending}>
        {pending ? "שולחים..." : "שליחת קישור חדש"}
      </Button>
      <p role="status" className="mt-2 text-base">
        {state.status === "check-email" && "קישור חדש בדרך. הוא מחליף את הקודם."}
        {state.status === "error" && <span className="text-thread">{state.message}</span>}
      </p>
    </form>
  );
}
