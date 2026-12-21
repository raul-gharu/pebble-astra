import { test, expect, type Page } from "@playwright/test";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const tap = (p: Page, name: string) => button(p, name).click();
type Probe = Window & {
  probe: {
    list: number[];
    ctx?: BaseAudioContext;
    active: number;
    peak: number;
    effects: number;
  };
};
test("opening locks first skip, pauses on blur, then offers replay skip with one song", async ({
  page,
}, info) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const data = ((window as unknown as Probe).probe = {
      list: [],
      active: 0,
      peak: 0,
      effects: 0,
    } as Probe["probe"]);
    const start = AudioBufferSourceNode.prototype.start,
      stop = AudioBufferSourceNode.prototype.stop;
    const live = new Set<AudioBufferSourceNode>();
    AudioBufferSourceNode.prototype.start = function (...args) {
      const duration = this.buffer?.duration ?? 0;
      data.ctx = this.context;
      if (duration >= 2) {
        live.add(this);
        data.active = live.size;
        data.peak = Math.max(data.peak, live.size);
        data.list.push(Math.round(duration));
        this.addEventListener("ended", () => {
          live.delete(this);
          data.active = live.size;
        });
      } else data.effects++;
      start.apply(this, args);
    };
    AudioBufferSourceNode.prototype.stop = function (...args) {
      live.delete(this);
      data.active = live.size;
      stop.apply(this, args);
    };
  });
  const state = () =>
    page.evaluate(() => {
      const p = (window as unknown as Probe).probe;
      return [p.ctx?.state, p.ctx?.currentTime];
    });
  const cues = () =>
    page.evaluate(() => (window as unknown as Probe).probe.list);
  await page.goto("/");
  await expect(button(page, "New Game")).toBeVisible();
  expect(await cues()).toEqual([]);
  await tap(page, "New Game");
  await expect.poll(cues, { timeout: 10000 }).toEqual([32]);
  await expect
    .poll(async () => Number((await state())[1]), { timeout: 10000 })
    .toBeGreaterThan(0.25);
  await page.getByRole("button", { name: /^Easy/ }).click();
  await expect(page.locator("[data-beat='0']")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(button(page, "Skip")).toHaveCount(0);
  await expect.poll(cues, { timeout: 10000 }).toEqual([32, 18]);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(button(page, "Resume story")).toBeVisible();
  await expect.poll(async () => (await state())[0]).toBe("suspended");
  const prior = await state();
  const progress = await page.locator(".caption i").getAttribute("style");
  await page.waitForTimeout(520);
  expect(await state()).toEqual(prior);
  expect(await page.locator(".caption i").getAttribute("style")).toEqual(
    progress,
  );
  expect(
    await page.evaluate(() => [
      localStorage.getItem("pebble.intro.v1"),
      localStorage.getItem("pebble.run.v1"),
    ]),
  ).toEqual([null, null]);
  await tap(page, "Resume story");
  await expect(page.locator("[data-beat='2']")).toBeVisible({ timeout: 18000 });
  await page.screenshot({ path: info.outputPath("lights-out.png") });
  await expect(button(page, "Pause")).toBeVisible({ timeout: 18000 });
  await expect.poll(cues, { timeout: 10000 }).toEqual([32, 18, 77]);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("pebble.intro.v1")!),
    ),
  ).toEqual({ schema: 1, introSeen: true });
  await tap(page, "Pause");
  await expect.poll(async () => (await state())[0]).toBe("suspended");
  const hold = await state();
  await page.waitForTimeout(400);
  expect(await state()).toEqual(hold);
  await tap(page, "Resume");
  await expect
    .poll(async () => (await state())[0], { timeout: 10000 })
    .toBe("running");
  await expect
    .poll(async () => Number((await state())[1]), { timeout: 10000 })
    .toBeGreaterThan(Number(hold[1]) + 0.18);
  expect(await cues()).toEqual([32, 18, 77]);
  expect(
    await page.evaluate(() => (window as unknown as Probe).probe.peak),
  ).toBe(1);
  expect(
    await page.evaluate(() => (window as unknown as Probe).probe.effects),
  ).toBeGreaterThan(0);
  await page.reload();
  await tap(page, "New Game");
  await page.getByRole("button", { name: /^Standard/ }).click();
  await tap(page, "Replace run");
  await tap(page, "Skip");
  await expect(page.locator(".lives")).toHaveText("×5");
  expect(errors).toEqual([]);
});
test("rebind and reset both devices, change touch sides, steer and cancel", async ({
  page,
}, info) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const pad = {
      connected: true,
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
      axes: [0, 0],
    };
    Object.defineProperty(navigator, "getGamepads", { value: () => [pad] });
  });
  const press = (id: number, on: boolean) =>
    page.evaluate(
      ([i, v]) => {
        const b = navigator.getGamepads()[0]!.buttons[i!]!;
        Object.assign(b, { pressed: !!v });
      },
      [id, Number(on)],
    );
  await page.goto("/");
  await tap(page, "Settings");
  await tap(page, "Controls");
  await tap(page, "Keyboard");
  await tap(page, "Jump · Space");
  await page.keyboard.press("a");
  await expect(button(page, "Left · Space")).toBeVisible();
  await tap(page, "Reset defaults");
  await tap(page, "Right · D");
  await page.keyboard.press("k");
  await expect(button(page, "Right · K")).toBeVisible();
  await tap(page, "Back");
  await tap(page, "Gamepad");
  await tap(page, "Jump · South");
  await page.waitForTimeout(500);
  await press(2, true);
  await expect(button(page, "Slide · South")).toBeVisible();
  await press(2, false);
  await tap(page, "Reset defaults");
  await expect(button(page, "Jump · South")).toBeVisible();
  await tap(page, "Back");
  await tap(page, "Swap sides · Off");
  await tap(page, "Touch · Joystick");
  await tap(page, "Touch · D-pad");
  await tap(page, "Touch size · 100%");
  await tap(page, "Opacity · 85%");
  await page.screenshot({ path: info.outputPath("controls.png") });
  await page.reload();
  await tap(page, "New Game");
  await page.getByRole("button", { name: /^Easy/ }).click();
  const stick = page.locator(".stick");
  await expect(stick).toBeVisible({ timeout: 30000 });
  const rect = (await stick.boundingBox())!;
  expect(rect.x).toBeGreaterThan(195);
  await page.screenshot({ path: info.outputPath("joystick.png") });
  await page.mouse.move(
    rect.x + rect.width * 0.79,
    rect.y + rect.height * 0.28,
  );
  await page.mouse.down();
  await expect(stick.locator("i")).toHaveAttribute("style", /translate/);
  await expect
    .poll(async () => Number(await page.locator(".count").innerText()), {
      timeout: 10000,
    })
    .toBeGreaterThan(0);
  await page.mouse.up();
  await expect(stick.locator("i")).not.toHaveAttribute("style", /translate/);
  await page.evaluate(() =>
    window.dispatchEvent(new Event("gamepaddisconnected")),
  );
  await expect(button(page, "Resume")).toBeVisible();
  await tap(page, "Resume");
  const count = Number(await page.locator(".count").innerText());
  await page.keyboard.down("k");
  await expect
    .poll(async () => Number(await page.locator(".count").innerText()), {
      timeout: 10000,
    })
    .toBeGreaterThan(count);
  await page.keyboard.up("k");
  await press(9, true);
  await expect(button(page, "Resume")).toBeVisible();
  await press(9, false);
  await expect(page.locator(".hearts")).toHaveAccessibleName(/of 5 hearts/);
});
