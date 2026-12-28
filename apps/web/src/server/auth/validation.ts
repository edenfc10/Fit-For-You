import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 8;

const email = z.email("כתבו כתובת מייל מלאה, למשל name@example.com").max(254);

export const emailSchema = z.object({ email });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "כתבו את הסיסמה"),
});

const newPassword = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `הסיסמה צריכה לפחות ${MIN_PASSWORD_LENGTH} תווים`)
  .max(72, "הסיסמה ארוכה מדי, עד 72 תווים");

export const newPasswordSchema = z.object({ password: newPassword });

export const signupSchema = z.object({
  email,
  password: newPassword,
  adult: z.literal("on", "ההרשמה פתוחה מגיל 18"),
  aiTerms: z.literal("on", "בלי האישור הזה אי אפשר להפעיל את הסטייליסט"),
});

export type Field = "email" | "password" | "adult" | "aiTerms";

export type AuthState = {
  status: "idle" | "error" | "check-email" | "done";
  message?: string;
  /** The account exists but its address was never confirmed, so offer a new link. */
  unconfirmed?: boolean;
  fields?: Partial<Record<Field, string>>;
  values?: { email: string; adult: boolean; aiTerms: boolean };
};

export function fieldErrors(error: z.ZodError): AuthState["fields"] {
  const fields: Partial<Record<Field, string>> = {};
  for (const issue of error.issues) fields[issue.path[0] as Field] ??= issue.message;
  return fields;
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: "המייל או הסיסמה לא נכונים.",
  email_not_confirmed: "המייל עוד לא אושר. פתחו את הקישור ששלחנו, או בקשו קישור חדש.",
  weak_password: "הסיסמה קלה מדי לניחוש. בחרו סיסמה ארוכה יותר.",
  same_password: "זו הסיסמה הנוכחית. בחרו סיסמה אחרת.",
  email_address_invalid: "אי אפשר לשלוח לכתובת הזו. בדקו שאין בה טעות.",
  over_email_send_rate_limit: "נשלחו יותר מדי מיילים. נסו שוב בעוד כמה דקות.",
  over_request_rate_limit: "היו יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.",
};

export function authMessage(code: string | undefined) {
  return MESSAGES[code ?? ""] ?? "החיבור לשרת לא הצליח. נסו שוב בעוד רגע.";
}
