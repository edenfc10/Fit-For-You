"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import * as looks from "@/server/dal/looks";
import { requireUser } from "@/server/dal/user";

const idSchema = z.number().int().positive();

export async function saveLook(messageId: number): Promise<{ saved: boolean }> {
  const user = await requireUser();
  const id = idSchema.safeParse(messageId);
  return { saved: id.success && (await looks.saveLook(user.id, id.data)) };
}

export async function deleteLook(lookId: number) {
  await requireUser();
  await looks.deleteSavedLook(idSchema.parse(lookId));
  redirect("/looks");
}
