import { ask, CONVERSATION, expect, join, logOut, pieces, test } from "./fixtures";

test("a conversation: question, look, swap, refresh, daily limit", async ({ page }) => {
  await join(page);
  await ask(page, "משהו יפה");
  await expect(page.getByText("ועד כמה חגיגי האירוע?")).toBeVisible();
  await expect(page).toHaveURL(CONVERSATION);

  await page.getByRole("button", { name: "קר ויומיומי" }).click();
  await expect(pieces(page).first()).toContainText("מעיל");
  const before = await pieces(page).allInnerTexts();
  await page.getByRole("button", { name: /^להחליף את הנעליים/ }).click();
  await expect(pieces(page)).not.toHaveText(before);
  const after = await pieces(page).allInnerTexts();
  expect(after.filter((piece, i) => piece !== before[i])).toHaveLength(1);

  await page.reload();
  await expect(pieces(page)).toHaveText(after);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("משהו יפה");

  const notice = page.getByText("הגעתם למכסה היומית של הסטייליסט");
  await page.getByRole("button", { name: "יותר אלגנטי" }).click();
  await expect(page.getByRole("heading", { name: "חגיגי, בלי להתאמץ" })).toBeVisible();
  await expect(notice).toBeHidden();
  await page.getByRole("button", { name: "יותר נוח" }).click();
  await expect(notice).toBeVisible();
  await page.reload();
  await expect(notice, "a refresh still says who answered").toBeVisible();
});

test("a lost connection keeps the look and can be retried", async ({ page, context }) => {
  await join(page);
  await ask(page, "ראיון עבודה");
  await expect(pieces(page).first()).toBeVisible();
  const look = await pieces(page).allInnerTexts();
  await context.setOffline(true);
  await page.getByRole("button", { name: "יותר אלגנטי" }).click();
  await expect(page.getByText("לא הגיעה תשובה")).toBeVisible();
  await expect(pieces(page)).toHaveText(look);
  await context.setOffline(false);
  await page.getByRole("button", { name: "לנסות שוב" }).click();
  await expect(page.getByRole("heading", { name: "חגיגי, בלי להתאמץ" })).toBeVisible();
});

test("without a model the site says so and still dresses", async ({ page }) => {
  await join(page);
  await page.goto("http://localhost:3101/chat");
  await ask(page, "ראיון עבודה");
  await expect(page.getByText("הסטייליסט לא זמין כרגע")).toBeVisible();
  await expect(pieces(page).first()).toBeVisible();
});

test("conversations and the API are private", async ({ page, browser }) => {
  const post = (data: object) => page.request.post("/api/stylist", { data });
  expect((await post({ message: "חתונה" })).status()).toBe(401);

  await join(page);
  expect((await post({ message: "  " })).status()).toBe(400);
  expect((await post({ message: "x".repeat(501) })).status()).toBe(400);
  await ask(page, "חתונה בחוף");
  await expect(page).toHaveURL(CONVERSATION);
  const url = page.url();

  const stranger = await (await browser.newContext()).newPage();
  await join(stranger);
  await stranger.goto(url);
  await expect(stranger.getByRole("heading", { name: "אין כאן כלום" })).toBeVisible();
  const conversationId = url.split("/").at(-1);
  const write = await stranger.request.post("/api/stylist", {
    data: { message: "x", conversationId },
  });
  expect(write.status()).toBe(404);

  await logOut(page);
  await page.goto(url);
  await expect(page).toHaveURL("/login");
});
