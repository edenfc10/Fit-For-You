import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// The landing page is public and static, so it never waits for a session check.
export const config = {
  matcher: ["/chat/:path*", "/looks/:path*", "/settings/:path*", "/login", "/signup"],
};
