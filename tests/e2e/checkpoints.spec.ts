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
