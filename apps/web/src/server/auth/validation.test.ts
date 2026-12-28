import { describe, expect, it } from "vitest";
import { authMessage, fieldErrors, newPasswordSchema, signupSchema } from "./validation";

const valid = { email: "a@example.com", password: "long enough", adult: "on", aiTerms: "on" };

describe("sign-up form", () => {
  it("accepts a complete form", () => {
    expect(signupSchema.safeParse(valid).success).toBe(true);
  });
  it.each([
    ["email", { email: "a@" }],
    ["password", { password: "short" }],
    ["adult", { adult: null }],
    ["aiTerms", { aiTerms: null }],
  ])("explains a problem with %s", (field, change) => {
    const result = signupSchema.safeParse({ ...valid, ...change });
    expect(result.success).toBe(false);
    expect(Object.keys(fieldErrors(result.error!)!)).toEqual([field]);
  });
  it("holds a new password to the same rules as sign-up", () => {
    expect(newPasswordSchema.safeParse({ password: "short" }).success).toBe(false);
    expect(newPasswordSchema.safeParse({ password: "a".repeat(73) }).success).toBe(false);
    expect(newPasswordSchema.safeParse({ password: null }).success).toBe(false);
    expect(newPasswordSchema.safeParse({ password: "long enough" }).success).toBe(true);
  });
  it("never shows a raw provider error", () => {
    expect(authMessage("something_new")).toBe(authMessage(undefined));
  });
});
