import { randomUUID } from "node:crypto";
import { expect, test as base, type Page } from "@playwright/test";

const INBOX = "http://127.0.0.1:56324/api/v1";

/** Every test also fails on an uncaught error in the browser. */
export const test = base.extend({
  page: async ({ page }, runTest) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await runTest(page);
    expect(errors).toEqual([]);
  },
});
export { expect };

export type Account = { email: string; password: string };

/** The link in the newest email to this address whose subject contains `subject`. */
export async function emailedLink(email: string, subject: string): Promise<string> {
  let id = "";
  await expect(async () => {
    const { messages } = await (await fetch(`${INBOX}/messages`)).json();
    id = messages.find(
      (message: { Subject: string; To: { Address: string }[] }) =>
        message.To[0].Address === email && message.Subject.includes(subject),
    )?.ID;
    expect(id).toBeTruthy();
  }).toPass({ timeout: 10_000 });
  const { HTML } = await (await fetch(`${INBOX}/message/${id}`)).json();
  return HTML.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&");
}

export async function signUp(page: Page): Promise<Account> {
  const account = { email: `e2e-${randomUUID()}@example.test`, password: `local-${randomUUID()}` };
  await page.goto("/signup");
  await page.getByLabel("מייל").fill(account.email);
  await page.getByLabel("סיסמה").fill(account.password);
  await page.getByLabel("מלאו לי 18").check();
  await page.getByLabel(/יישלחו ל-Gemini/).check();
  await page.getByRole("button", { name: "פתיחת חשבון" }).click();
  await expect(page.getByRole("heading", { name: "בדקו את תיבת המייל" })).toBeVisible();
  return account;
}

export async function join(page: Page): Promise<Account> {
  const account = await signUp(page);
  await page.goto(await emailedLink(account.email, "אישור"));
  await expect(page).toHaveURL("/chat");
  return account;
}

export async function logIn(page: Page, { email, password }: Account) {
  await page.goto("/login");
  await page.getByLabel("מייל").fill(email);
  await page.getByLabel("סיסמה").fill(password);
  await page.getByRole("button", { name: "כניסה" }).click();
}

export async function logOut(page: Page) {
  await page.goto("/settings");
  await page.getByRole("button", { name: "יציאה" }).click();
  await expect(page).toHaveURL("/");
}

export async function ask(page: Page, message: string) {
  await page.getByLabel("הודעה לסטייליסט").fill(message);
  await page.getByRole("button", { name: "שליחה" }).click();
}

/** The pieces on screen, in order. */
export const pieces = (page: Page) => page.getByRole("main").getByRole("heading", { level: 3 });
export const CONVERSATION = /\/chat\/[0-9a-f-]{36}$/;
