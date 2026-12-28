"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { requestPasswordReset } from "@/server/auth/actions";
import { TextField } from "./fields";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, { status: "idle" });

  if (state.status === "check-email" && state.values) {
    return (
      <div role="status">
        <h2 className="text-2xl font-semibold">בדקו את תיבת המייל</h2>
        <p className="mt-2 max-w-[46ch]">
          אם יש חשבון עם הכתובת <bdi className="font-medium">{state.values.email}</bdi>, נשלח אליה
          קישור לבחירת סיסמה חדשה. הוא תקף לשעה.
        </p>
        <p className="mt-4 text-ink-soft">לא הגיע? בדקו בדואר הזבל, או בקשו שוב בעוד כמה דקות.</p>
      </div>
    );
  }
  return (
    <form action={action} noValidate className="space-y-5">
      <p className="max-w-[46ch]">כתבו את המייל של החשבון, ונשלח אליו קישור לבחירת סיסמה חדשה.</p>
      <TextField
        name="email"
        type="email"
        label="מייל"
        autoComplete="email"
        defaultValue={state.values?.email}
        error={state.fields?.email}
      />
      {state.message && (
        <p role="alert" className="text-thread">
          {state.message}
        </p>
      )}
      <Button size="lg" className="w-full" disabled={pending}>
        {pending ? "שולחים..." : "שליחת קישור"}
      </Button>
    </form>
  );
}
