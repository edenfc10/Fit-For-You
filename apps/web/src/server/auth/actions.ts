"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/server/dal/user";
import {
  authMessage,
  emailSchema,
  fieldErrors,
  loginSchema,
  newPasswordSchema,
  signupSchema,
  type AuthState,
} from "./validation";

function submitted(form: FormData): NonNullable<AuthState["values"]> {
  return {
    email: String(form.get("email") ?? "").trim(),
    adult: form.get("adult") === "on",
    aiTerms: form.get("aiTerms") === "on",
  };
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const values = submitted(form);
  const input = signupSchema.safeParse({
    email: values.email,
    password: form.get("password"),
    adult: form.get("adult"),
    aiTerms: form.get("aiTerms"),
  });
  if (!input.success) return { status: "error", fields: fieldErrors(input.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: input.data.email,
    password: input.data.password,
    options: { data: { adult_confirmed: true, ai_terms_accepted: true } },
  });
  // Same answer for a new and an already registered address, so neither is revealed.
  if (error && error.code !== "user_already_exists") {
    return { status: "error", message: authMessage(error.code), values };
  }
  return { status: "check-email", values };
}

export async function logIn(_: AuthState, form: FormData): Promise<AuthState> {
  const values = submitted(form);
  const input = loginSchema.safeParse({ email: values.email, password: form.get("password") });
  if (!input.success) return { status: "error", fields: fieldErrors(input.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(input.data);
  if (error) {
    return {
      status: "error",
      message: authMessage(error.code),
      unconfirmed: error.code === "email_not_confirmed",
      values,
    };
  }
  redirect("/chat");
}

export async function resendConfirmation(_: AuthState, form: FormData): Promise<AuthState> {
  const values = submitted(form);
  const input = emailSchema.safeParse(values);
  if (!input.success) return { status: "error", fields: fieldErrors(input.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email: input.data.email });
  if (error) return { status: "error", message: authMessage(error.code), values };
  return { status: "check-email", values };
}

export async function requestPasswordReset(_: AuthState, form: FormData): Promise<AuthState> {
  const values = submitted(form);
  const input = emailSchema.safeParse(values);
  if (!input.success) return { status: "error", fields: fieldErrors(input.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(input.data.email);
  // Only a registered address can hit the email limit, so saying so would reveal the account.
  if (error && error.code !== "over_email_send_rate_limit") {
    return { status: "error", message: authMessage(error.code), values };
  }
  return { status: "check-email", values };
}

export async function setNewPassword(_: AuthState, form: FormData): Promise<AuthState> {
  const user = await getUser();
  if (!user?.mayResetPassword) redirect("/forgot-password?link=expired");
  const input = newPasswordSchema.safeParse({ password: form.get("password") });
  if (!input.success) return { status: "error", fields: fieldErrors(input.error) };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: input.data.password });
  if (error) return { status: "error", message: authMessage(error.code) };
  // Whoever else was signed in with the old password is out.
  await supabase.auth.signOut({ scope: "others" });
  return { status: "done" };
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
