import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";

const now = new Date("2026-12-07T20:00:00Z");
const saved = (id: string, at: string, seconds: number, completed = true, goal = "Ship the little idea") => ({ id, at, seconds, completed, goal, room: "Tokyo rain" });
const sessions = [
  saved("today", "2026-12-07T19:00:00Z", 1500),
  saved("early", "2026-12-07T18:00:00Z", 300, false),
  saved("yesterday", "2026-12-06T21:00:00Z", 3000),
  saved("first", "2026-12-01T09:00:00Z", 600),
  saved("older", "2026-11-30T09:00:00Z", 5400, false, '=HYPERLINK("https://example.com","café")\nNext step'),
];

async function open(page: Page, state: Record<string, unknown> = {}, showHistory = true) {
  await page.clock.install({ time: now });
  // Only initialize once per browser context, so reloads exercise real persistence.
  await page.addInitScript(data => {
    if (!localStorage.getItem("test-initialized")) {
      localStorage.setItem("after-hours:v1", JSON.stringify(data));
      localStorage.setItem("test-initialized", "true");
    }
  }, state);
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Your sessions", exact: true })).toBeEnabled();
  if (showHistory) await page.getByRole("button", { name: "Your sessions", exact: true }).click();
}

test("legacy history shows a seven-day view, persists optional targets and downloads all sessions", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await open(page, { sessions, goal: "Keep the existing intention", room: "cabin", motion: false });
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Daily focus time").getByRole("listitem")).toHaveCount(7);
  await expect(dialog.locator(".week-total")).toContainText("1h 30m");
  await expect(dialog.locator(".week-total")).toContainText("4 sessions saved");
  await expect(dialog.locator('[aria-current="date"]')).toContainText("30 min, 2 sessions");
  await expect(dialog.getByText("Target off", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Based on your last 100 saved focus sessions.", { exact: false })).toBeVisible();
  const input = dialog.getByLabel("Daily target (minutes)");
  for (const invalid of ["0", "721", "1.5", ""]) {
    await input.fill(invalid);
    await dialog.getByRole("button", { name: "Set target", exact: true }).click();
    expect(await input.evaluate((element: HTMLInputElement) => element.validity.valid)).toBe(false);
    await expect(dialog.getByText("Target off", { exact: true })).toBeVisible();
  }
  await input.fill("60");
  await dialog.getByRole("button", { name: "Set target", exact: true }).click();
  await expect(dialog.getByLabel("Today's daily target")).toHaveAttribute("value", "1800");
  await expect(dialog.getByText("30 min of 60 min today", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Your sessions", exact: true }).click();
  await expect(input).toHaveValue("60");
  await input.fill("20");
  await dialog.getByRole("button", { name: "Save target", exact: true }).click();
  await expect(dialog.getByText("A little intention, met.", { exact: true })).toBeVisible();
  await expect(dialog.getByLabel("Today's daily target")).toHaveAttribute("value", "1200");
  expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  const downloadPromise = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Export sessions", exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("after-hours-sessions-2026-12-07.csv");
  const downloadedPath = await download.path();
  expect(downloadedPath).not.toBeNull();
  const csv = await readFile(downloadedPath!, "utf8");
  expect(csv.startsWith('\uFEFF"saved_at","intention","focused_seconds","room","outcome"')).toBe(true);
  expect(csv).toContain('"2026-11-30T09:00:00Z","\'=HYPERLINK(""https://example.com"",""café"")\nNext step","5400"');
  expect(csv).toContain('"300","Tokyo rain","Finished early"');
  await dialog.getByRole("button", { name: "Turn off", exact: true }).click();
  await page.reload();
  await expect(page.getByLabel("What’s on your mind tonight?")).toHaveValue("Keep the existing intention");
  await expect(page.getByRole("button", { name: "Forest cabin", exact: false })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Your sessions", exact: true }).click();
  await expect(dialog.getByText("Target off", { exact: true })).toBeVisible();
  await expect(dialog.locator(".session-list li")).toHaveCount(5);
  await expect(dialog).toHaveJSProperty("scrollWidth", await dialog.evaluate(element => element.clientWidth));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("weekly-focus.png") });
});

test("empty history and invalid stored target remain usable and accessible", async ({ page }) => {
  await open(page, { dailyTarget: 2.5, sessions: [{ id: "invalid" }] });
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator(".week-total")).toContainText("0 min");
  await expect(dialog.getByRole("button", { name: "Export sessions" })).toBeDisabled();
  await expect(dialog.getByText("Target off", { exact: true })).toBeVisible();
  await expect(dialog.getByLabel("Daily focus time").getByRole("listitem")).toHaveCount(7);
  expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  await dialog.getByLabel("Daily target (minutes)").fill("1");
  await dialog.getByRole("button", { name: "Set target", exact: true }).click();
  expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Your sessions", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  for (let index = 0; index < 10; index++) {
    await page.keyboard.press("Tab");
    // Chromium may briefly focus the document between the last and first control.
    const focus = await dialog.evaluate(element => ({ inside: element.contains(document.activeElement), document: document.activeElement === document.body }));
    expect(focus.inside || focus.document).toBe(true);
    await expect(dialog).toHaveJSProperty("open", true);
  }
});

test("an open weekly view advances at local midnight and starts fresh target progress", async ({ page }) => {
  await open(page, { dailyTarget: 60, sessions });
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("30 min of 60 min today", { exact: true })).toBeVisible();
  await page.clock.setSystemTime(new Date("2026-12-08T00:00:01Z"));
  await page.clock.runFor(300);
  await expect(dialog.getByText("0 min of 60 min today", { exact: true })).toBeVisible();
  await expect(dialog.locator(".week-total")).toContainText("1h 20m");
  await expect(dialog.locator('[aria-current="date"]')).toContainText("0 min, 0 sessions");
});

test("completed focus and early finishes update insights while breaks do not add sessions", async ({ page }) => {
  await open(page, { timer: { duration: 1500, remaining: 1, deadline: now.getTime() + 1000, mode: "focus" }, dailyTarget: 25, motion: false }, false);
  await page.clock.runFor(1500);
  await page.clock.resume();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "That time was yours." })).toBeVisible();
  await dialog.getByRole("button", { name: "Take a breath", exact: true }).click();
  await page.getByRole("button", { name: "Start your break", exact: true }).click();
  await page.clock.runFor(300500);
  await page.clock.resume();
  await expect(page.getByRole("status")).toContainText("Break complete");
  await page.getByRole("button", { name: "Deep focus", exact: true }).click();
  await page.getByRole("button", { name: "Start your session", exact: true }).click();
  await page.clock.runFor(2000);
  await page.clock.resume();
  await page.getByRole("button", { name: "Finish and save session", exact: true }).click();
  await expect(dialog.getByText("A small step still counts.", { exact: false })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Your sessions", exact: true }).click();
  await expect(dialog.locator(".week-total")).toContainText("2 sessions saved");
  await expect(dialog.getByText("A little intention, met.", { exact: true })).toBeVisible();
  await expect(dialog.locator(".session-list li")).toHaveCount(2);
});

test("a storage failure is visible inside the dialog and keeps the target usable for this session", async ({ page }) => {
  await open(page);
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException("Storage blocked", "QuotaExceededError"); }; });
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Daily target (minutes)").fill("60");
  await dialog.getByRole("button", { name: "Set target", exact: true }).click();
  await expect(dialog.getByRole("status")).toContainText("Your latest changes may not be saved");
  await expect(dialog.getByText("0 min of 60 min today", { exact: true })).toBeVisible();
});
