"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { logIn } from "@/server/auth/actions";
import { TextField } from "./fields";
import { ResendForm } from "./resend-form";

export function LoginForm() {
  const [state, action, pending] = useActionState(logIn, { status: "idle" });
  return (
    <>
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
          autoComplete="current-password"
          error={state.fields?.password}
        />
        {state.message && (
          <p role="alert" className="text-thread">
            {state.message}
          </p>
        )}
        <Button size="lg" className="w-full" disabled={pending}>
          {pending ? "נכנסים..." : "כניסה"}
        </Button>
      </form>
      {state.unconfirmed && state.values && (
        <div className="mt-4">
          <ResendForm email={state.values.email} />
        </div>
      )}
    </>
  );
}
