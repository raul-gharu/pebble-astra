import { test, expect } from "@playwright/test";
const dev = process.env.TEST_DEV === "1";
if (!dev) {
  test("production excludes the lab even with the query parameter", async ({
    page,
  }) => {
    await page.goto("/?lab");
    await expect(
      page.getByRole("button", { name: "View coast" }),
    ).toBeVisible();
    await expect(page.locator("#bench")).toHaveCount(0);
  });
} else {
  test("run through the loop, reverse it, then detach at low speed", async ({
    page,
  }, info) => {
    test.setTimeout(60000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/?lab");
    const bench = page.locator("#bench");
    const menu = page.getByRole("combobox");
    await expect(menu).toBeVisible();
    await page.getByRole("button", { name: "Hitboxes" }).click();
    const fields = page.locator("output");
    for (const [id, key, end] of [
      ["0", "ArrowRight", "runway-9"],
      ["2", "ArrowLeft", "runway-4"],
    ] as const) {
      if (id !== "0") await menu.selectOption(id);
      await page.keyboard.down(key);
      await page.waitForFunction(
        () =>
          document.querySelector<HTMLElement>("#bench")!.dataset.branch ===
          "loop",
        undefined,
        { timeout: 12000 },
      );
      await page.waitForFunction(
        () =>
          Math.abs(parseFloat(document.querySelectorAll("output")[3]!.value)) >
          125,
      );
      // The short exit segment can pass while a software-rendered screenshot is encoding.
      // Observe its actual contact ID from the same frame that starts the capture.
      await Promise.all([
        page.waitForFunction(
          (id) => document.querySelectorAll("output")[4]!.value === id,
          end,
          { timeout: 6000 },
        ),
        page.screenshot({ path: info.outputPath("loop-" + id + ".png") }),
      ]);
      await page.keyboard.up(key);
    }
    await menu.selectOption("1");
    await page.waitForFunction(
      () =>
        document.querySelector<HTMLElement>("#bench")!.dataset.event ===
        "detach",
    );
    await page.screenshot({ path: info.outputPath("detach.png") });
    await expect(bench).toHaveAttribute("data-event", "land");
    await expect(fields.nth(4)).toHaveText("runway-4");
    expect(errors).toEqual([]);
  });
  test("pause, single tick, reset, dive and auto-pause", async ({ page }) => {
    await page.goto("/?lab=4");
    const bench = page.locator("#bench");
    await page.getByRole("button", { name: "Pause" }).click();
    const n = Number(await bench.getAttribute("data-tick"));
    await page.keyboard.down("ArrowRight");
    await page.keyboard.press(".");
    await expect(bench).toHaveAttribute("data-tick", String(n + 1));
    await page.waitForTimeout(180);
    expect(await bench.getAttribute("data-tick")).toBe(String(n + 1));
    await page.keyboard.up("ArrowRight");
    await page.keyboard.press("r");
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
    await page.keyboard.down("Space");
    await page.waitForFunction(
      () => document.querySelector("output")!.value === "rise",
    );
    await page.keyboard.down("Shift");
    await page.waitForFunction(
      () =>
        document.querySelector<HTMLElement>("#bench")!.dataset.event === "dive",
    );
    await page.keyboard.up("Space");
    await page.keyboard.up("Shift");
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  });
  test.describe("lab multi-touch", () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
    test("touch movement cancels and layout rotates", async ({
      page,
    }, info) => {
      await page.goto("/?lab=4");
      const right = page.locator("[data-action=right]");
      await expect(right).toBeVisible();
      await page.screenshot({ path: info.outputPath("lab-portrait.png") });
      await right.tap();
      await page.setViewportSize({ width: 844, height: 390 });
      await expect(right).toBeInViewport();
      await page.screenshot({ path: info.outputPath("lab-landscape.png") });
      if (info.project.name === "chromium") {
        const session = await page.context().newCDPSession(page);
        const coords = async (id: string) => {
          const b = (await page
            .locator("[data-action=" + id + "]")
            .boundingBox())!;
          return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
        };
        const move = await coords("right"),
          jump = await coords("jump");
        await session.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [move],
        });
        await page.waitForFunction(
          () => document.querySelector("output")!.value === "run",
        );
        await session.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [move, jump],
        });
        await page.waitForFunction(
          () => document.querySelector("output")!.value === "rise",
        );
        await session.send("Input.dispatchTouchEvent", {
          type: "touchCancel",
          touchPoints: [],
        });
        await expect(page.locator("output").first()).toHaveText("idle", {
          timeout: 7000,
        });
      }
    });
  });
}
