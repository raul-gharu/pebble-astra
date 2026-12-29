import { test, expect } from "@playwright/test";
test("World Tour saves the run and keeps time trials separate", async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const click = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).click();
  await page.goto("/");
  await click("World Tour");
  await expect(page.locator(".islands button")).toHaveCount(6);
  await click("Start Act 1");
  await expect(page.locator(".count")).toHaveText("0");
  await page.keyboard.down("ArrowRight");
  await page.keyboard.down("x");
  await expect
    .poll(async () => Number(await page.locator(".count").textContent()), {
      timeout: 15000,
    })
    .toBeGreaterThan(1);
  await page.keyboard.up("x");
  await page.keyboard.up("ArrowRight");
  await page.keyboard.press("Escape");
  await click("Controls");
  await click("Back");
  await click("Save & quit");
  const data = () =>
    page.evaluate(() => localStorage.getItem("pebble.tour.v1"));
  const before = await data();
  expect(before).toContain('"act":0');
  await click("World Tour");
  await click("Time Trial");
  await click(/Midnight Citadel/);
  await click(/Act 2/);
  await expect(page.locator(".course")).toContainText("Blackout Crown");
  await click("Pause");
  await click("Quit trial");
  expect(await data()).toBe(before);
  await page.reload();
  await click("World Tour");
  await click(/Resume · Ribbon Bay/);
  await expect(page.locator(".course")).toHaveText("Ribbon Bay");
  expect(errors).toEqual([]);
});
test("touch can choose a world and pause in both orientations", async ({
  browser,
}) => {
  test.setTimeout(75000);
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  const tap = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).tap();
  await page.goto("/");
  await tap("World Tour");
  await tap(/Coral Current/);
  await tap(/Act 1/);
  for (const [width, height] of [
    [390, 844],
    [844, 390],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const name of ["Fire", "jump", "slide", "Pause"]) {
      const b = page.getByRole("button", { name, exact: true });
      await expect(b).toBeInViewport({ ratio: 0.95 });
    }
    await tap("Fire");
    await tap("Pause");
    await tap("Resume");
  }
  await page.close();
});

test("jukebox plays the selected world and returns to the title", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.goto("/");
  const tap = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await tap("Jukebox");
  await expect(page.locator(".deck h2")).toHaveText("Scarlet Scarf");
  const stage = page.waitForResponse((r) => r.url().endsWith("/tour0.mp3"));
  await tap("Next");
  expect((await stage).ok()).toBe(true);
  await expect(page.locator(".deck h2")).toHaveText("Northbound");
  const second = page.waitForResponse((r) => r.url().endsWith("/reprise0.mp3"));
  await tap("Next");
  expect((await second).ok()).toBe(true);
  await expect(page.locator(".deck h2")).toHaveText("Icebreaker");
  const duel = page.waitForResponse((r) => r.url().endsWith("/duel0.wav"));
  await tap("Next");
  expect((await duel).ok()).toBe(true);
  await tap("Stop");
  await expect(page.locator(".deck")).toHaveAttribute("data-playing", "false");
  await tap("Play");
  await tap("Previous");
  await tap("Previous");
  await expect(page.locator(".deck h2")).toHaveText("Northbound");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "World Tour" })).toBeVisible();
});
