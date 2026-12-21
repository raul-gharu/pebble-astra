import { test, expect, type Page } from "@playwright/test";
import type { Snapshot } from "../../src/systems/progress";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const saved = (page: Page): Promise<Snapshot | null> =>
  page.evaluate(() =>
    JSON.parse(localStorage.getItem("pebble.run.v1") ?? "null"),
  );
test("Standard pause, save, reload, cancel replacement and Continue", async ({
  page,
}, info) => {
  test.setTimeout(100000);
  const faults: string[] = [];
  page.on("pageerror", (err) => faults.push(err.message));
  await page.goto("/");
  await button(page, "New Game").click();
  await page.getByRole("button", { name: /^Standard/ }).click();
  await expect(page.locator(".lives")).toHaveText("×5", { timeout: 30000 });
  await page.keyboard.down("ArrowRight");
  await page.waitForFunction(
    () => Number(document.querySelector(".count")?.textContent) > 7,
    undefined,
    { timeout: 15000 },
  );
  await page.keyboard.press("Escape");
  await page.keyboard.up("ArrowRight");
  await expect(button(page, "Resume")).toBeVisible();
  const before = await saved(page);
  expect(before?.progress.gems).toBeGreaterThan(7);
  await page.waitForTimeout(400);
  expect(await saved(page)).toEqual(before);
  await page.screenshot({ path: info.outputPath("pause.png") });
  await button(page, "Save & quit").click();
  await button(page, "Save & quit").click();
  await expect(button(page, "Continue")).toBeVisible();
  await page.reload();
  await button(page, "New Game").click();
  await page.getByRole("button", { name: /^Easy/ }).click();
  await button(page, "Keep saved run").click();
  await button(page, "Continue").click();
  await expect(page.locator(".count")).toHaveText(
    String(before!.progress.gems),
  );
  await expect(page.locator(".points")).toHaveText(
    String(before!.progress.score).padStart(6, "0"),
  );
  await page
    .locator("canvas")
    .dispatchEvent("webglcontextlost", { cancelable: true });
  await expect(button(page, "Resume")).toBeVisible();
  await button(page, "Resume").click();
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await button(page, "Restart attempt").click();
  await button(page, "Restart").click();
  await expect(page.locator(".lives")).toHaveText("×4");
  expect((await saved(page))?.progress.gems).toBe(0);
  await page.reload();
  await button(page, "Continue").click();
  await expect(page.locator(".lives")).toHaveText("×4");
  expect(faults).toEqual([]);
});

test("game over clears Continue and offers a fresh attempt", async ({
  page,
}) => {
  test.setTimeout(100000);
  await page.goto("/");
  await button(page, "New Game").click();
  await page.getByRole("button", { name: /^Standard/ }).click();
  await expect(button(page, "Pause")).toBeVisible({ timeout: 30000 });
  for (let n = 0; n < 5; n++) {
    await button(page, "Pause").click();
    await button(page, "Restart attempt").click();
    await button(page, "Restart").click();
  }
  await expect(page.getByRole("heading", { name: "Game over" })).toBeVisible();
  expect(await saved(page)).toBeNull();
  await button(page, "Restart").click();
  await expect(page.locator(".lives")).toHaveText("×5", { timeout: 30000 });
  await button(page, "Pause").click();
  await button(page, "Save & quit").click();
  await button(page, "Save & quit").click();
  await button(page, "New Game").click();
  await page.getByRole("button", { name: /^Easy/ }).click();
  await button(page, "Replace run").click();
  await button(page, "Skip").click();
  await expect(page.locator(".lives")).toHaveText("∞");
  expect((await saved(page))?.mode).toBe("easy");
});

test.describe("touch gameplay", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("Easy survives rotation with working pause and controls", async ({
    page,
  }, info) => {
    test.setTimeout(100000);
    await page.goto("/");
    await button(page, "New Game").tap();
    await page.getByRole("button", { name: /^Easy/ }).tap();
    await expect(page.locator(".hearts")).toHaveText("♥♥♥♥♥", {
      timeout: 30000,
    });
    for (const [width, height] of [
      [390, 844],
      [844, 390],
    ] as const) {
      await page.setViewportSize({ width, height });
      await expect(page.locator(".stick")).toBeInViewport();
      await button(page, "jump").tap();
      await page.screenshot({
        path: info.outputPath("touch-" + width + ".png"),
      });
      await button(page, "Pause").tap();
      await button(page, "Resume").tap();
    }
    expect((await saved(page))?.mode).toBe("easy");
  });
});
for (const blocked of [false, true])
  test(
    blocked
      ? "blocked storage keeps play available"
      : "damaged save hides Continue",
    async ({ page }) => {
      test.setTimeout(55000);
      await page.addInitScript((deny) => {
        if (deny)
          Object.defineProperty(window, "localStorage", {
            get() {
              throw new DOMException("Denied", "SecurityError");
            },
          });
        else localStorage.setItem("pebble.run.v1", "{");
      }, blocked);
      await page.goto("/");
      await expect(page.locator(".warning")).toContainText(
        blocked ? "unavailable" : "damaged",
      );
      await expect(button(page, "Continue")).toHaveCount(0);
      await button(page, "New Game").click();
      await page.getByRole("button", { name: /^Easy/ }).click();
      await expect(page.locator(".lives")).toHaveText("∞", { timeout: 30000 });
    },
  );
