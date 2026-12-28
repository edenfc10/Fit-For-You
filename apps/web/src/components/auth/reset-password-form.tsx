"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { setNewPassword } from "@/server/auth/actions";
import { TextField } from "./fields";

export function ResetPasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(setNewPassword, { status: "idle" });

  if (state.status === "done") {
    return (
      <div role="status">
        <h2 className="text-2xl font-semibold">הסיסמה הוחלפה</h2>
        <p className="mt-2 max-w-[46ch]">
          אתם מחוברים כאן. מכשירים אחרים יתנתקו בתוך שעה, ושם נכנסים עם הסיסמה החדשה.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/chat">לסטייליסט</Link>
        </Button>
      </div>
    );
  }
  return (
    <form action={action} noValidate className="space-y-5">
      <p>
        החשבון: <bdi className="font-medium">{email}</bdi>
      </p>
      {/* Lets password managers update the right entry. */}
      <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
      <TextField
        name="password"
        type="password"
        label="סיסמה חדשה"
        autoComplete="new-password"
        hint="לפחות 8 תווים"
        error={state.fields?.password}
      />
      {state.message && (
        <p role="alert" className="text-thread">
          {state.message}
        </p>
      )}
      <Button size="lg" className="w-full" disabled={pending}>
        {pending ? "שומרים..." : "שמירת הסיסמה"}
      </Button>
    </form>
  );
}
