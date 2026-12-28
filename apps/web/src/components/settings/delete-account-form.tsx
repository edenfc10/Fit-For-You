"use client";

import { useActionState } from "react";
import { TextField } from "@/components/auth/fields";
import { Button } from "@/components/ui/button";
import { deleteAccount } from "@/server/settings/actions";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState(deleteAccount, {});
  return (
    <form action={action} noValidate className="max-w-sm space-y-4">
      <TextField
        name="password"
        type="password"
        label="הסיסמה שלכם"
        autoComplete="current-password"
        error={state.error}
      />
      <Button variant="danger" disabled={pending}>
        {pending ? "מוחקים..." : "מחיקת החשבון לתמיד"}
      </Button>
    </form>
  );
}
