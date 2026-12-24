"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { signUp } from "@/server/auth/actions";
import { CheckField, TextField } from "./fields";
import { ResendForm } from "./resend-form";

export function SignupForm() {
  const [state, action, pending] = useActionState(signUp, { status: "idle" });

  if (state.status === "check-email" && state.values) {
    return (
      <div role="status">
        <h2 className="text-2xl font-semibold">בדקו את תיבת המייל</h2>
        <p className="mt-2 max-w-[46ch]">
          שלחנו קישור אל <bdi className="font-medium">{state.values.email}</bdi>. לחיצה עליו מפעילה
          את החשבון. אם כבר נרשמתם עם הכתובת הזו, פשוט היכנסו.
        </p>
        <p className="mt-4 mb-3 text-ink-soft">לא הגיע? בדקו בדואר הזבל או בקשו קישור חדש.</p>
        <ResendForm email={state.values.email} />
      </div>
    );
  }

  return (
    <form action={action} noValidate className="space-y-5">
      <TextField
        name="email"
        type="email"
        label="מייל"
        autoComplete="email"
        defaultValue={state.values?.email}
        error={state.fields?.email}
      />
      <TextField
        name="password"
        type="password"
        label="סיסמה"
        autoComplete="new-password"
        hint="לפחות 8 תווים"
        error={state.fields?.password}
      />
      <CheckField name="adult" defaultChecked={state.values?.adult} error={state.fields?.adult}>
        מלאו לי 18
      </CheckField>
      <CheckField
        name="aiTerms"
        defaultChecked={state.values?.aiTerms}
        error={state.fields?.aiTerms}
      >
        ההודעות שלי יישלחו ל-Gemini של Google. ידוע לי ש-Google עשויה להשתמש בהן לשיפור מוצריה,
        ושבודקים אנושיים עשויים לקרוא אותן, ולכן לא אכתוב בהן פרטים מזהים.
      </CheckField>
      {state.message && (
        <p role="alert" className="text-thread">
          {state.message}
        </p>
      )}
      <Button size="lg" className="w-full" disabled={pending}>
        {pending ? "פותחים חשבון..." : "פתיחת חשבון"}
      </Button>
    </form>
  );
}
