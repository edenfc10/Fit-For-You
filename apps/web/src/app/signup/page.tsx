import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth/auth-page";
import { SignupForm } from "@/components/auth/signup-form";
import { COLD_WEEKEND } from "@/lib/look/demo";

export const metadata: Metadata = { title: "פתיחת חשבון" };

export default function SignupPage() {
  return (
    <AuthPage
      title="פתיחת חשבון"
      look={COLD_WEEKEND}
      footer={
        <>
          כבר יש חשבון?{" "}
          <Link href="/login" className="font-medium underline underline-offset-4">
            כניסה
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthPage>
  );
}
