import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth/auth-page";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { COLD_WEEKEND } from "@/lib/look/demo";

export const metadata: Metadata = { title: "איפוס סיסמה" };

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  const { link } = await searchParams;
  return (
    <AuthPage
      title="סיסמה חדשה"
      look={COLD_WEEKEND}
      footer={
        <>
          נזכרתם בסיסמה?{" "}
          <Link href="/login" className="font-medium underline underline-offset-4">
            כניסה
          </Link>
        </>
      }
    >
      {link === "expired" && (
        <p role="alert" className="mb-6 rounded-control bg-mirror p-4">
          הקישור כבר נוצל או שפג תוקפו. בקשו כאן קישור חדש.
        </p>
      )}
      <ForgotPasswordForm />
    </AuthPage>
  );
}
