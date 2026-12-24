import type { StylistAnswer } from "@/lib/stylist/contract";

export const SEND_ERRORS = {
  signed_out: "החיבור לחשבון הסתיים. אחרי כניסה מחדש השיחה תחכה כאן.",
  not_found: "השיחה הזו כבר לא קיימת. אפשר להתחיל לוק חדש.",
  daily_limit: "הגעתם למספר הבקשות המרבי להיום. אפשר להמשיך מחר.",
  failed: "לא הגיעה תשובה. בדקו את החיבור לאינטרנט ונסו שוב.",
} as const;

export type SendError = keyof typeof SEND_ERRORS;

export async function askStylist(
  message: string,
  conversationId: string | null,
): Promise<StylistAnswer | { error: SendError }> {
  try {
    const response = await fetch("/api/stylist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, conversationId }),
    });
    const body = await response.json();
    if (response.ok) return body as StylistAnswer;
    return { error: body.error in SEND_ERRORS ? (body.error as SendError) : "failed" };
  } catch {
    return { error: "failed" };
  }
}
