import { ask, CONVERSATION, expect, join, pieces, test } from "./fixtures";

test("preferences shape the look, and a saved look outlives its conversation", async ({ page }) => {
  await join(page);
  await page.goto("/settings");
  await page.getByLabel("נשים").check();
  await page.getByLabel("ממה להימנע").fill("עקבים");
  await page.getByRole("button", { name: "שמירת ההעדפות" }).click();
  await expect(page.getByText("ההעדפות נשמרו")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("נשים")).toBeChecked();
  await expect(page.getByLabel("ממה להימנע")).toHaveValue("עקבים");

  await page.goto("/chat");
  await ask(page, "חתונה בקיץ");
  await expect(pieces(page).first()).toContainText("שמלת");
  const look = await pieces(page).allInnerTexts();
  expect(look.join()).not.toContain("עקב");
  await expect(page).toHaveURL(CONVERSATION);
  const conversation = page.url();
  await page.getByRole("button", { name: "שמירת הלוק" }).click();
  await expect(page.getByRole("button", { name: "הלוק נשמר" })).toBeVisible();

  await page.getByRole("link", { name: "לוקים" }).click();
  await expect(page.getByRole("heading", { name: "לוקים שמורים" })).toBeVisible();
  await page.goBack();
  await expect(pieces(page), "Back returns to the conversation").toHaveText(look);
  await expect(page.getByRole("button", { name: "הלוק נשמר" })).toBeVisible();

  await page.goto("/settings");
  await page.getByRole("button", { name: "מחיקת השיחה: חתונה בקיץ" }).click();
  await page.getByRole("button", { name: "למחוק" }).click();
  await expect(page.getByText("אין שיחות שמורות.")).toBeVisible();
  await page.goto(conversation);
  await expect(page.getByRole("heading", { name: "אין כאן כלום" })).toBeVisible();

  await page.goto("/looks");
  await page.getByRole("main").getByRole("listitem").getByRole("link").click();
  await expect(pieces(page)).toHaveText(look);
  await expect(page.getByRole("link", { name: /ב-ASOS/ }).first()).toHaveAttribute(
    "href",
    /^https:\/\/www\.asos\.com\/search\//,
  );
  await page.getByRole("button", { name: "מחיקת הלוק" }).click();
  await page.getByRole("button", { name: "למחוק" }).click();
  await expect(page.getByText("עוד לא שמרתם לוק")).toBeVisible();
});

test("what to avoid is never shown, and the page says what is missing", async ({ page }) => {
  await join(page);
  await page.goto("/settings");
  await page.getByLabel("נשים").check();
  await page.getByLabel("ממה להימנע").fill("עקבים, מוקסינים");
  await page.getByRole("button", { name: "שמירת ההעדפות" }).click();
  await expect(page.getByText("ההעדפות נשמרו")).toBeVisible();

  await page.goto("/chat");
  await ask(page, "חתונה בקיץ");
  const missing = page.getByRole("paragraph").filter({ hasText: "לא נשארו נעליים" });
  await expect(missing).toBeVisible();
  await expect(page.getByText("ביקשתם להימנע מ: עקבים, מוקסינים.")).toBeVisible();
  await expect(pieces(page)).toHaveCount(0);
  await expect(page).toHaveURL(CONVERSATION);
  await page.reload();
  await expect(page.getByText("ביקשתם להימנע מ: עקבים, מוקסינים.")).toBeVisible();

  await ask(page, "סוף שבוע קר, בלי מעיל");
  await expect(pieces(page).first()).toBeVisible();
  expect((await pieces(page).allInnerTexts()).join()).not.toContain("מעיל");

  await ask(page, "בעצם כן, עם מעיל");
  await expect(pieces(page).filter({ hasText: "מעיל" })).toHaveCount(1);
});

test("no page scrolls sideways on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const fits = async (path: string) => {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(390);
  };
  for (const path of ["/", "/signup", "/login", "/forgot-password"]) await fits(path);
  await join(page);
  await ask(page, "סוף שבוע קר");
  await expect(pieces(page).first()).toBeVisible();
  for (const path of [new URL(page.url()).pathname, "/chat", "/looks", "/settings"])
    await fits(path);
});
