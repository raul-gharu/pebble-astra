import { test, expect } from "@playwright/test";
import { Run } from "../../src/systems/run.ts";
import { section } from "../../src/levels/frostfall-coast/section.ts";

test.use({ hasTouch: true, viewport: { width: 768, height: 1024 } });
test("large swapped joystick fits the tablet, rotates and releases on cancel", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  const save = new Run(section, "easy", "tablet").snapshot();
  await page.addInitScript((save) => {
    localStorage.setItem("pebble.run.v1", JSON.stringify(save));
    localStorage.setItem(
      "pebble.settings.v1",
      JSON.stringify({ schema: 1, stick: true, size: 110, swap: true }),
    );
  }, save);
  await page.goto("/");
  await page.getByRole("button", { name: "Continue" }).tap();
  const stick = page.locator(".stick");
  const jump = page.getByRole("button", { name: "jump", exact: true });
  await expect(stick).toBeVisible();
  for (const [width, height] of [
    [768, 1024],
    [844, 390],
    [320, 568],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const target of [
      stick,
      jump,
      page.locator(".course"),
      page.locator(".gamepause"),
    ]) {
      await expect(target).toBeInViewport({ ratio: 0.999 });
    }
    expect((await stick.boundingBox())!.x).toBeGreaterThan(width / 2);
    if (width === 844)
      expect((await stick.boundingBox())!.width).toBeCloseTo(102, 0);
    if (width === 768 || width === 390)
      await page.screenshot({
        path: info.outputPath("stick-" + width + ".png"),
      });
  }
  if (info.project.name === "chromium") {
    const session = await page.context().newCDPSession(page);
    const r = (await stick.boundingBox())!;
    const j = (await jump.boundingBox())!;
    const move = { id: 1, x: r.x + 0.9 * r.width, y: r.y + r.height / 2 };
    const leap = { id: 2, x: j.x + j.width / 2, y: j.y + j.height / 2 };
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [move],
    });
    await expect(stick.locator("i")).toHaveAttribute("style", /translate/);
    await expect
      .poll(async () => Number(await page.locator(".count").textContent()))
      .toBeGreaterThan(0);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [move, leap],
    });
    await page.waitForTimeout(200);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchCancel",
      touchPoints: [],
    });
    await expect(stick.locator("i")).not.toHaveAttribute("style", /translate/);
  }
});

test("joystick releases when pointer events are lost or end outside the control", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "chromium", "Uses Chromium touch injection");
  await page.addInitScript(
    (save) => {
      localStorage.setItem("pebble.run.v1", JSON.stringify(save));
      // Simulate a browser dropping both pointer release notifications.
      for (const type of ["pointerup", "lostpointercapture"]) {
        window.addEventListener(
          type,
          (e) => {
            if ((e.target as Element)?.closest?.(".stick"))
              e.stopImmediatePropagation();
          },
          true,
        );
      }
    },
    new Run(section, "easy", "release").snapshot(),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue" }).tap();
  const stick = page.locator(".stick");
  const knob = stick.locator("i");
  await expect(stick).toBeVisible();
  const r = (await stick.boundingBox())!;
  const right = { x: r.x + r.width * 0.9, y: r.y + r.height / 2 };
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [right],
  });
  await expect(knob).toHaveAttribute("style", /translate\(7[78]/);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(knob).not.toHaveAttribute("style", /translate/);
  // With two fingers, dropping Jump must keep movement, and the reverse
  // must release movement even when Jump is still held.
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [right],
  });
  const remaining = (selector: string) =>
    page.locator(selector).evaluate((target) => {
      window.dispatchEvent(
        new TouchEvent("touchend", {
          touches: [new Touch({ identifier: 1, target })],
        }),
      );
    });
  await remaining(".stick");
  await expect(knob).toHaveAttribute("style", /translate/);
  await remaining("[data-action=jump]");
  await expect(knob).not.toHaveAttribute("style", /translate/);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await stick.evaluate((el) =>
    el.addEventListener(
      "pointerdown",
      (e) => {
        document.body.dispatchEvent(
          new PointerEvent("pointerup", {
            pointerId: (e as PointerEvent).pointerId,
            bubbles: true,
          }),
        );
      },
      { once: true },
    ),
  );
  await page.mouse.move(right.x, right.y);
  await page.mouse.down();
  await expect(knob).not.toHaveAttribute("style", /translate/);
  await page.mouse.up();
});
