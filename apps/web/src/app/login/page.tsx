import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth/auth-page";
import { LoginForm } from "@/components/auth/login-form";
import { TECH_INTERVIEW } from "@/lib/look/demo";

export const metadata: Metadata = { title: "כניסה" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { link } = await searchParams;
  return (
    <AuthPage
      title="כניסה"
      look={TECH_INTERVIEW}
      footer={
        <>
          עוד אין חשבון?{" "}
          <Link href="/signup" className="font-medium underline underline-offset-4">
            פתיחת חשבון
          </Link>
        </>
      }
    >
      {link === "expired" && (
        <p role="alert" className="mb-6 rounded-control bg-mirror p-4">
          הקישור כבר נוצל או שפג תוקפו. אם המייל אושר, אפשר להיכנס כרגיל. אם לא, היכנסו ונציע קישור
          חדש.
        </p>
      )}
      <LoginForm />
      <p className="mt-4">
        <Link href="/forgot-password" className="underline underline-offset-4">
          שכחתי סיסמה
        </Link>
      </p>
    </AuthPage>
  );
}
