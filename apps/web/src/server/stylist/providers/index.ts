import "server-only";
import type { Provider } from "../turn";
import { fakeProvider } from "./fake";
import { geminiProvider } from "./gemini";

/**
 * Production without a key gets no provider, so visitors are told the stylist is
 * unavailable instead of being shown sample answers as if they were real.
 */
export function stylistProvider(): Provider | null {
  if (process.env.STYLIST_PROVIDER === "fake") return fakeProvider;
  const key = process.env.GEMINI_API_KEY;
  if (key) return geminiProvider(key);
  return process.env.NODE_ENV === "production" ? null : fakeProvider;
}
