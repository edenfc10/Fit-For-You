import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth/auth-page";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { COLD_WEEKEND } from "@/lib/look/demo";
import { getUser } from "@/server/dal/user";

export const metadata: Metadata = { title: "בחירת סיסמה חדשה" };

export default async function ResetPasswordPage() {
  const user = await getUser();
  if (!user?.mayResetPassword) redirect("/forgot-password?link=expired");
  return (
    <AuthPage title="סיסמה חדשה" look={COLD_WEEKEND}>
      <ResetPasswordForm email={user.email} />
    </AuthPage>
  );
}
