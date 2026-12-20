import { idle } from "../../src/input/actions.ts";
import { expect, test } from "@playwright/test";
import { Run } from "../../src/systems/run.ts";
import { section } from "../../src/levels/frostfall-coast/section.ts";

for (const [anchor, number] of [
  ["land-5370", 1],
  ["land-11090", 2],
] as const) {
  test(
    "Continue from the old course and restart at checkpoint " + number,
    async ({ page }, info) => {
      test.setTimeout(45000);
      const legacy = new Run(section, "easy", "old-course").snapshot()!;
      legacy.content = "coast-p4.1";
      legacy.anchor = anchor;
      await page.addInitScript(
        (save) => localStorage.setItem("pebble.run.v1", JSON.stringify(save)),
        legacy,
      );
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      await page.goto("/");
      await button("Continue").click();
      await expect(page.locator(".flag-mark")).toHaveCount(4);
      const active = page.locator(".flag-mark.active");
      await expect(active).toHaveCount(number - 1);
      await page.keyboard.down("ArrowRight");
      await page.keyboard.down("ShiftLeft");
      await expect(active).toHaveCount(number, { timeout: 15000 });
      await page.keyboard.up("ArrowRight");
      await page.keyboard.up("ShiftLeft");
      await page.screenshot({
        path: info.outputPath("checkpoint-" + number + ".png"),
      });
      await button("Pause").click();
      await button("Restart attempt").click();
      await button("Restart").click();
      await expect(page.locator(".message")).toContainText(
        "Back at checkpoint " + number,
      );
      await expect(active).toHaveCount(number);
      await button("Pause").click();
      expect(
        await page.evaluate(
          () => JSON.parse(localStorage.getItem("pebble.run.v1")!).anchor,
        ),
      ).toBe("flag-" + number);
    },
  );
}

test("a last-life Standard death keeps the Frozen Hills checkpoint on reload", async ({
  page,
}, info) => {
  test.setTimeout(45000);
  const game = new Run(section, "standard", "last-life");
  for (const flag of section.checks.slice(0, 2)) {
    game.player.spawn(flag.contact);
    game.step(idle);
  }
  const save = game.snapshot()!;
  save.anchor = "land-15510";
  save.deaths = 4;
  save.lives = 1;
  save.hearts = 1;
  await page.setViewportSize({ width: 393, height: 852 });
  delete save.peakAwards;
  delete save.refills;
  await page.addInitScript((data) => {
    if (!localStorage.getItem("pebble.run.v1"))
      localStorage.setItem("pebble.run.v1", JSON.stringify(data));
  }, save);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await button("Continue").click();
  await expect(page.locator(".lives")).toHaveText("×1");
  await page.keyboard.down("ArrowRight");
  await expect(page.locator(".course i")).toHaveAttribute(
    "style",
    /width: 35%/,
  );
  // Capture the approach before running into the grinder or spikes.
  await page.waitForTimeout(340);
  await page.screenshot({ path: info.outputPath("hill.png") });
  await expect(page.locator(".lives")).toHaveText("×5", { timeout: 10000 });
  await page.keyboard.up("ArrowRight");
  await expect(page.locator(".flag-mark.active")).toHaveCount(2);
  await page.reload();
  await button("Continue").click();
  await expect(page.locator(".lives")).toHaveText("×5");
  await expect(page.locator(".flag-mark.active")).toHaveCount(2);
  await expect(page.locator(".hearts")).toHaveText("♥♥♥");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("pebble.run.v1")!).anchor,
    ),
  ).toBe("flag-2");
});
