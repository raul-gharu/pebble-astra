import { test, expect } from "@playwright/test";
test("boot, keyboard navigation, motion and repeated scene changes", async ({
  page,
}, info) => {
  const faults: string[] = [];
  page.on("pageerror", (err) => faults.push(err.message));
  page.on("console", (m) => {
    if (m.type() === "error") faults.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) faults.push(r.url());
  });
  page.on("request", (r) => {
    if (
      r.url().startsWith("http") &&
      !r.url().startsWith(info.project.use.baseURL + "/")
    )
      faults.push(r.url());
  });
  await page.goto("/");
  const title = page.getByRole("button", { name: "View coast" });
  const coast = page.getByRole("heading", { name: "Frostfall Coast" });
  await expect(title).toBeVisible();
  await expect(page.locator("canvas")).toHaveAttribute("data-phaser", /^4\./);
  await expect(page.locator("canvas")).toHaveAttribute(
    "data-renderer",
    /^(webgl|canvas)$/,
  );
  await expect(page.locator("canvas")).toHaveAttribute("width", "424");
  await expect(page.locator("canvas")).toHaveAttribute("height", "240");
  await page.screenshot({ path: info.outputPath("title.png") });
  await title.focus();
  await page.keyboard.press("Enter");
  await expect(coast).toBeVisible();
  await page.screenshot({ path: info.outputPath("coast.png") });
  await page.getByRole("button", { name: "Pause animation" }).click();
  await page.keyboard.press("Escape");
  await expect(title).toBeVisible();
  const play = page.getByRole("button", { name: "Play animation" });
  await expect(play).toBeVisible();
  const frozen = await page.screenshot();
  await page.waitForTimeout(500);
  expect((await page.screenshot()).equals(frozen)).toBe(true);
  await play.click();
  await expect(
    page.getByRole("button", { name: "Pause animation" }),
  ).toBeVisible();
  for (let n = 0; n < 3; n++) {
    await title.click();
    await expect(coast).toBeVisible();
    await page.getByRole("button", { name: "Back to title" }).click();
  }
  await expect(title).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(1);
  // Include the Jukebox. A raw count alone missed missing or duplicate actions.
  await expect(page.locator("button")).toHaveCount(6);
  for (const name of [
    "World Tour",
    "Classic",
    "View coast",
    "Settings",
    "Jukebox",
    "Pause animation",
  ]) {
    await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
  }
  expect(faults).toEqual([]);
});
test.describe("touch viewport", () => {
  test.use({
    hasTouch: true,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  test("fits both orientations, uses system preference and accepts taps", async ({
    page,
  }, info) => {
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Play animation" }),
    ).toBeVisible();
    for (const [width, height] of [
      [390, 844],
      [844, 390],
    ] as const) {
      await page.setViewportSize({ width, height });
      await expect(
        page.getByRole("button", { name: "View coast" }),
      ).toBeInViewport();
      const box = await page.locator("canvas").boundingBox();
      expect(box!.width / box!.height).toBeCloseTo(424 / 240, 2);
      expect(box!.width).toBeLessThanOrEqual(width + 1);
      expect(box!.height).toBeLessThanOrEqual(height + 1);
      await page.screenshot({
        path: info.outputPath("touch-" + width + ".png"),
      });
      await page.getByRole("button", { name: "View coast" }).tap();
      await page.getByRole("button", { name: "Back to title" }).tap();
    }
  });
});
test("failed image reports a recoverable error", async ({ page }) => {
  await page.route("**/characters/pebble.png", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("pebble");
  await page.unrouteAll();
  await page.reload();
  await expect(page.getByRole("button", { name: "View coast" })).toBeVisible();
});
