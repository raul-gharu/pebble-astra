import { expect, test } from "@playwright/test";
import { section } from "../../src/levels/frostfall-coast/section.ts";
import { Run } from "../../src/systems/run.ts";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

test("mobile steering switches, slides across directions and remembers the layout", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await page.addInitScript(
    (save) => {
      localStorage.setItem("pebble.run.v1", JSON.stringify(save));
    },
    new Run(section, "easy", "mobile").snapshot(),
  );
  const tap = (name: string) =>
    page.getByRole("button", { name, exact: true }).tap();
  const dpad = page.locator(".dpad");
  const stick = page.locator(".stick");
  const jump = page.locator("[data-action=jump]");
  const slide = page.locator("[data-action=slide]");
  const pressed = dpad.locator("button.pressed");
  await page.goto("/");
  await tap("Continue");
  await expect(stick).toBeVisible();
  await expect(dpad).toBeHidden();
  expect((await stick.boundingBox())!.width).toBeCloseTo(108, 0);
  await page.screenshot({ path: info.outputPath("mobile-stick.png") });
  await tap("Pause");
  await tap("Use D-pad");
  await expect(
    page.getByRole("button", { name: "Use joystick" }),
  ).toBeVisible();
  await page.screenshot({ path: info.outputPath("mobile-pause.png") });
  await tap("Resume");
  await expect(dpad).toBeVisible();
  await expect(stick).toBeHidden();
  for (const [width, height] of [
    [320, 568],
    [768, 1024],
    [844, 390],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const control of [dpad, jump, slide])
      await expect(control).toBeInViewport({ ratio: 0.999 });
    const box = (await dpad.boundingBox())!;
    expect(box.x + box.width).toBeLessThan((await slide.boundingBox())!.x);
    for (const [direction, x, y] of [
      ["left", 0, 1],
      ["right", 2, 1],
      ["up", 1, 0],
      ["down", 1, 2],
    ] as const) {
      const arrow = (await dpad
        .locator("[data-action=" + direction + "]")
        .boundingBox())!;
      expect(
        Math.abs(
          arrow.x + arrow.width / 2 - box.x - ((x + 0.5) * box.width) / 3,
        ),
      ).toBeLessThan(3);
      expect(
        Math.abs(
          arrow.y + arrow.height / 2 - box.y - ((y + 0.5) * box.height) / 3,
        ),
      ).toBeLessThan(3);
    }
    if (width === 390 || width === 844)
      await page.screenshot({
        path: info.outputPath("mobile-pad-" + width + ".png"),
      });
  }
  const r = (await dpad.boundingBox())!;
  const move = (x: number, y: number) =>
    page.mouse.move(r.x + x * r.width, r.y + y * r.height);
  await move(0.85, 0.5);
  await page.mouse.down();
  await expect(pressed).toHaveAttribute("data-action", "right");
  await expect
    .poll(async () => Number(await page.locator(".count").textContent()))
    .toBeGreaterThan(0);
  await move(0.81, 0.19);
  await expect(pressed).toHaveCount(2);
  await expect(dpad.locator("[data-action=up]")).toHaveClass(/pressed/);
  await move(0.5, 0.5);
  await expect(pressed).toHaveCount(0);
  await move(0.13, 0.5);
  await expect(pressed).toHaveAttribute("data-action", "left");
  await move(0.5, 0.9);
  await expect(pressed).toHaveAttribute("data-action", "down");
  await page.mouse.up();
  await expect(pressed).toHaveCount(0);
  if (info.project.name === "chromium") {
    const session = await page.context().newCDPSession(page);
    const right = { id: 1, x: r.x + 0.84 * r.width, y: r.y + 0.5 * r.height };
    for (const action of [jump, slide]) {
      const b = (await action.boundingBox())!;
      const press = { id: 2, x: b.x + b.width / 2, y: b.y + b.height / 2 };
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [right],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [right, press],
      });
      await expect(pressed).toHaveAttribute("data-action", "right");
      await session.send("Input.dispatchTouchEvent", {
        type: "touchCancel",
        touchPoints: [],
      });
      await expect(pressed).toHaveCount(0);
    }
  }
  await page.reload();
  await tap("Continue");
  await expect(dpad).toBeVisible();
  await tap("Pause");
  await tap("Use joystick");
  await tap("Resume");
  await expect(stick).toBeVisible();
});
