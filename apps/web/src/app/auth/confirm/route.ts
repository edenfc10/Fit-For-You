import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Where each kind of emailed link leads. Always a fixed page of this site. */
const LINKS = {
  email: { ok: "/chat", failed: "/login?link=expired" },
  recovery: { ok: "/reset-password", failed: "/forgot-password?link=expired" },
} as const;

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") === "recovery" ? "recovery" : "email";

  let confirmed = false;
  if (tokenHash) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    confirmed = !error;
  }
  return NextResponse.redirect(new URL(LINKS[type][confirmed ? "ok" : "failed"], request.url));
}
