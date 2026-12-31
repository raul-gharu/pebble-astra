import { test, expect } from "@playwright/test";
test("practice is isolated and restart retains the selected boss", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const button = (s: string) =>
    page.getByRole("button", { name: s, exact: true });
  await page.goto("/");
  await button("World Tour").click();
  await button("Start Act 1").click();
  await expect(page.locator(".high-pearls i")).toHaveCount(4);
  await button("Pause").click();
  await button("Save & quit").click();
  const read = () =>
    page.evaluate(() => localStorage.getItem("pebble.tour.v1"));
  const before = await read();
  expect(before).toContain('"act":0');
  await button("World Tour").click();
  await page.locator(".islands button").nth(5).click();
  await button("Guardian practice").click();
  await expect(page.locator(".course")).toContainText(
    "Practice · Astral Prime",
  );
  await button("Pause").click();
  await button("Restart duel").click();
  await expect(page.locator(".modal")).toBeEmpty();
  await expect(page.locator(".course")).toContainText(
    "Practice · Astral Prime",
  );
  await button("Pause").click();
  await button("Leave practice").click();
  await expect(button("World Tour")).toBeVisible();
  expect(await read()).toBe(before);
  expect(errors).toEqual([]);
});
test("steer, jump, drag Fire, cancel and rotate without stuck input", async ({
  browser,
  browserName,
  baseURL,
}) => {
  test.skip(
    browserName !== "chromium",
    "CDP multi-contact injection is Chromium only.",
  );
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 375, height: 812 },
  });
  await page.goto(baseURL!);
  await page.getByRole("button", { name: "World Tour", exact: true }).tap();
  await page.getByRole("button", { name: "Start Act 1", exact: true }).tap();
  const point = async (selector: string, id: number) => {
    const el = page.locator(selector);
    await expect(el).toBeVisible();
    const b = (await el.boundingBox())!;
    return { id, x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  const cdp = await page.context().newCDPSession(page);
  const right = await point(".stick", 1),
    jump = await point("[data-action=jump]", 2),
    fire = await point("button.fire", 3);
  right.x += 26;
  for (const touchPoints of [[right], [right, jump], [right, jump, fire]]) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints,
    });
  }
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [right, jump, { ...fire, y: fire.y + 34 }],
  });
  await expect(page.locator("button.fire")).toHaveAttribute("data-aim", "2");
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchCancel",
    touchPoints: [],
  });
  await expect(page.locator("button.fire")).not.toHaveAttribute(
    "data-aim",
    /.+/,
  );
  await page.setViewportSize({ width: 812, height: 375 });
  await expect(page.locator("button.fire")).toBeInViewport();
  await expect(page.locator(".pad .pressed")).toHaveCount(0);
  await page.close();
});
