import { test, expect } from "@playwright/test";
import { Run } from "../../src/systems/run.ts";
import { section } from "../../src/levels/frostfall-coast/section.ts";
import { idle, actions } from "../../src/input/actions.ts";
import { harbour } from "../../src/boss/harbour.ts";
import { steer } from "../unit/traverse.ts";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
test("Continue at the arena, rotate, pause and change audio", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  const game = new Run(section, "easy", "touch-arena");
  let input = idle;
  for (let i = 0; i < 12500 && game.phase !== "arena"; i++) {
    const x = game.player.p.x;
    input = game.encounter
      ? actions(
          1,
          0,
          [...harbour.chase.grinders, ...harbour.chase.shots].some(
            (k) => x > k - 115 && x < k + 60,
          ),
          false,
          input,
        )
      : steer(game, "main", input);
    game.step(input);
  }
  expect(game.phase).toBe("arena");
  await page.addInitScript(
    (save) => localStorage.setItem("pebble.run.v1", JSON.stringify(save)),
    game.snapshot(),
  );
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("/");
  const track = page.waitForResponse((r) =>
    r.url().endsWith("/music/boss.wav"),
  );
  await button("Continue").tap();
  expect((await track).ok()).toBe(true);
  await expect(page.locator(".course")).toContainText(
    "Captain Blubber · 0 / 5",
  );
  await page.screenshot({ path: info.outputPath("arena-portrait.png") });
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(button("jump")).toBeInViewport();
  await page.screenshot({ path: info.outputPath("arena-landscape.png") });
  await button("Pause").tap();
  await button("Settings").tap();
  await expect(page.locator(".hearts")).toHaveAccessibleName("5 of 5 hearts");
  await button("Detail · auto").tap();
  await button("Detail · high").tap();
  await button("Detail · medium").tap();
  await page.screenshot({ path: info.outputPath("detail-settings.png") });
  await button("Audio").tap();
  for (const v of [75, 50, 25]) await button("Music · " + v + "%").tap();
  await expect(button("Music · Muted")).toBeVisible();
  await button("Back").tap();
  await button("Back").tap();
  await button("Resume").tap();
  await page.reload();
  await button("Settings").tap();
  await expect(button("Detail · low")).toBeVisible();
  await button("Audio").tap();
  await expect(button("Music · Muted")).toBeVisible();
  expect(errors).toEqual([]);
});
