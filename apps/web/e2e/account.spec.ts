import { randomUUID } from "node:crypto";
import { emailedLink, expect, join, logIn, logOut, signUp, test } from "./fixtures";

test("signing up needs both confirmations and a confirmed email", async ({ page }) => {
  await page.goto("/chat");
  await expect(page).toHaveURL("/login");

  await page.goto("/signup");
  await page.getByLabel("מייל").fill("someone@example.test");
  await page.getByRole("button", { name: "פתיחת חשבון" }).click();
  await expect(page.getByText("ההרשמה פתוחה מגיל 18")).toBeVisible();
  await expect(page.getByText("בלי האישור הזה")).toBeVisible();
  await expect(page.getByLabel("מייל")).toHaveValue("someone@example.test");

  const account = await signUp(page);
  await logIn(page, account);
  await expect(page.getByText("המייל עוד לא אושר")).toBeVisible();

  const link = await emailedLink(account.email, "אישור");
  await page.goto(link);
  await expect(page).toHaveURL("/chat");
  await logOut(page);
  await page.goto(link);
  await expect(page).toHaveURL("/login?link=expired");
  await logIn(page, account);
  await expect(page).toHaveURL("/chat");
});

test("a forgotten password can be replaced once per link", async ({ page }) => {
  const account = await join(page);
  await logOut(page);
  await page.goto("/reset-password");
  await expect(page).toHaveURL("/forgot-password?link=expired");

  const answerFor = async (email: string) => {
    await page.goto("/forgot-password");
    await page.getByLabel("מייל").fill(email);
    await page.getByRole("button", { name: "שליחת קישור" }).click();
    await expect(page.getByRole("status")).toContainText("אם יש חשבון");
    return (await page.getByRole("status").innerText()).replace(email, "");
  };
  const unknown = await answerFor(`nobody-${randomUUID()}@example.test`);
  expect(await answerFor(account.email), "must not reveal who has an account").toBe(unknown);

  const link = await emailedLink(account.email, "סיסמה");
  await page.goto(link);
  await expect(page).toHaveURL("/reset-password");
  const password = `new-${randomUUID()}`;
  await page.getByLabel("סיסמה חדשה").fill(password);
  await page.getByRole("button", { name: "שמירת הסיסמה" }).click();
  await expect(page.getByRole("heading", { name: "הסיסמה הוחלפה" })).toBeVisible();

  await logOut(page);
  await page.goto(link);
  await expect(page).toHaveURL("/forgot-password?link=expired");
  await logIn(page, account);
  await expect(page.getByText("המייל או הסיסמה לא נכונים.")).toBeVisible();
  await logIn(page, { ...account, password });
  await expect(page).toHaveURL("/chat");
  await page.goto("/reset-password");
  await expect(page, "a password login is not an emailed link").toHaveURL(/forgot-password/);
});

test("deleting an account asks for the password and is final", async ({ page }) => {
  const account = await join(page);
  await page.goto("/settings");
  await page.getByLabel("הסיסמה שלכם").fill("wrong-password");
  await page.getByRole("button", { name: "מחיקת החשבון לתמיד" }).click();
  await expect(page.getByText("הסיסמה לא נכונה.")).toBeVisible();

  await page.getByLabel("הסיסמה שלכם").fill(account.password);
  await page.getByRole("button", { name: "מחיקת החשבון לתמיד" }).click();
  await expect(page).toHaveURL("/account-deleted");
  await page.goto("/chat");
  await expect(page).toHaveURL("/login");
  await logIn(page, account);
  await expect(page.getByText("המייל או הסיסמה לא נכונים.")).toBeVisible();
});
