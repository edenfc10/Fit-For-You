import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const limit = z.coerce.number().int().min(0);

/** Takes one stylist request from today's allowance, or says which limit was reached. */
export async function consumeAiQuota(userId: string) {
  const { data, error } = await createAdminClient().rpc("consume_ai_quota", {
    p_user_id: userId,
    p_user_limit: limit.parse(process.env.AI_DAILY_LIMIT_PER_USER || 20),
    p_site_limit: limit.parse(process.env.AI_DAILY_LIMIT_SITE || 200),
  });
  if (error) throw new Error(`Checking the AI allowance failed: ${error.message}`);
  return z.enum(["ok", "user_limit", "site_limit"]).parse(data);
}
