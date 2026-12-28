import { z } from "zod";

export const FIT_LABELS = { women: "נשים", men: "גברים", any: "גם וגם" } as const;

export const preferencesSchema = z.object({
  fit: z.enum(["women", "men", "any"], "בחרו גזרה"),
  favoriteColors: z.string().trim().max(200, "עד 200 תווים"),
  avoid: z.string().trim().max(300, "עד 300 תווים"),
});

export type Preferences = z.infer<typeof preferencesSchema>;
