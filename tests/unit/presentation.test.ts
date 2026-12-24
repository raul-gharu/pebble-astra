import { expect, test, vi } from "vitest";
import {
  Effects,
  effectsGain,
  renderSound,
  type Effect,
} from "../../src/audio/effects";
import {
  gamepad,
  keyboard,
  validKey,
  bind,
  mapping,
  validButton,
} from "../../src/input/bindings";
import { Controls } from "../../src/input/controls";
import { Saves } from "../../src/systems/storage";
import { section } from "../../src/levels/frostfall-coast/section";
import { Harbour } from "../../src/boss/harbour";

test("intro completion survives run deletion, rejects forged flags and stays in memory without storage", () => {
  const m = new Map<string, string>();
  const load = () =>
    new Saves(
      () => ({
        getItem: (k) => m.get(k) ?? null,
        setItem: (k, v) => {
          m.set(k, v);
        },
        removeItem: (k) => {
          m.delete(k);
        },
      }),
      section,
    );
  const saves = load();
  expect(saves.introSeen).toBe(false);
  saves.finishIntro();
  saves.configure({
    toggle: true,
    swap: true,
    opacity: 55,
    stick: false,
    size: 110,
    keyboard: bind(keyboard, "jump", "KeyW"),
  });
  m.delete("pebble.run.v1");
  expect(load().introSeen).toBe(true);
  expect(load().settings).toMatchObject({
    toggle: true,
    swap: true,
    opacity: 55,
    stick: false,
    size: 110,
    keyboard: { jump: "KeyW", up: "Space" },
  });
  m.set("pebble.intro.v1", '{"schema":1,"introSeen":"true"}');
  m.set(
    "pebble.settings.v1",
    '{"schema":1,"opacity":0,"size":-20,"toggle":1,"stick":"yes"}',
  );
  expect(load().introSeen).toBe(false);
  expect(load().settings).toMatchObject({
    opacity: 85,
    size: 100,
    toggle: false,
    stick: true,
  });
  const locked = new Saves(() => {
    throw new Error("denied");
  }, section);
  locked.finishIntro();
  expect(locked.introSeen).toBe(true);
  expect(locked.warning).toContain("unavailable");
});
test("bindings swap in both directions and reject duplicated, missing, reserved or out of range inputs", () => {
  expect(bind(keyboard, "jump", "KeyD")).toMatchObject({
    right: "Space",
    jump: "KeyD",
  });
  expect(bind(gamepad, "pause", 0)).toMatchObject({ jump: 9, pause: 0 });
  for (const raw of [
    { ...keyboard, left: "KeyD" },
    { ...keyboard, right: "Enter" },
    { up: "KeyB" },
  ])
    expect(mapping(raw, keyboard, validKey)).toEqual(keyboard);
  for (const raw of [
    { ...gamepad, pause: 0 },
    { ...gamepad, jump: 32 },
    { ...gamepad, left: 1.5 },
  ])
    expect(mapping(raw, gamepad, validButton)).toEqual(gamepad);
});
test("standard pad deadzone, digital cancellation, toggle edges and neutral after pause", () => {
  const pad = {
    connected: true,
    buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    axes: [0.19, -0.21],
  };
  vi.stubGlobal("navigator", { getGamepads: () => [pad] });
  vi.stubGlobal("window", new EventTarget());
  try {
    const config = new Saves(() => {
      throw Error();
    }, section).settings;
    config.toggle = true;
    const controls = new Controls(
      {
        querySelector: () => null,
        querySelectorAll: () => [],
      } as unknown as HTMLElement,
      () => {},
      config,
    );
    expect(controls.sample()).toMatchObject({ x: 0, y: 0 });
    pad.axes = [0.78, -0.6];
    expect(controls.sample()).toMatchObject({ x: 0.78, y: -0.6 });
    pad.buttons[14]!.pressed = pad.buttons[15]!.pressed = true;
    pad.buttons[2]!.pressed = true;
    expect(controls.sample()).toMatchObject({
      x: 0,
      slide: true,
      pressSlide: true,
    });
    expect(controls.sample().pressSlide).toBe(false);
    pad.buttons[2]!.pressed = false;
    expect(controls.sample().slide).toBe(true);
    pad.buttons[2]!.pressed = true;
    expect(controls.sample()).toMatchObject({ slide: false, pressSlide: true });
    controls.clear();
    expect(controls.sample()).toMatchObject({
      x: 0,
      y: 0,
      slide: false,
      pressSlide: false,
    });
    pad.buttons.forEach((b) => (b.pressed = false));
    pad.axes = [0, 0];
    controls.sample();
    pad.buttons[12]!.pressed = true;
    pad.buttons[15]!.pressed = true;
    expect(controls.sample()).toMatchObject({ x: 1, y: -1 });
    controls.destroy();
  } finally {
    vi.unstubAllGlobals();
  }
});
test("all effect buffers have finite, bounded signals and quiet endpoints", () => {
  const ids: Effect[] = [
    "kick",
    "relay",
    "snow",
    "sand",
    "metal",
    "ping",
    "chain",
    "land",
    "fire",
    "boost",
    "surf",
    "wind",
    "power",
    "spring",
    "charge",
    "gem",
    "jump",
    "splash",
    "dive",
    "bubbles",
    "clatter",
    "hurt",
    "heal",
    "flag",
    "life",
    "impact",
    "break",
    "cheer",
    "yes",
    "no",
    "scrape",
  ];
  for (const id of ids) {
    const samples = renderSound(id);
    let peak = 0;
    for (const n of samples) peak = Math.max(peak, Math.abs(n));
    expect(peak).toBeGreaterThan(0.025);
    expect(peak).toBeLessThan(0.9);
    expect(samples[0]).toBeCloseTo(0);
    expect(samples.at(-1)).toBeCloseTo(0);
  }
});
test("effects respect cooldown, one scrape and an eight-source ceiling", () => {
  let started = 0,
    ended = 0;
  const ctx = {
    currentTime: 0,
    createBuffer: () => ({ getChannelData: () => new Float32Array(72000) }),
    createBufferSource: () => ({
      connect() {},
      disconnect() {},
      start() {
        started++;
      },
      stop() {
        ended++;
      },
    }),
  };
  const fx = new Effects(ctx as unknown as AudioContext, {} as GainNode);
  fx.slide(true);
  fx.slide(true);
  fx.play("gem");
  fx.play("gem");
  expect(started).toBe(2);
  for (let k = 0; k < 12; k++) {
    ctx.currentTime += 0.1;
    fx.play("gem");
  }
  expect(started).toBe(8);
  fx.play("fire");
  fx.play("fire");
  ctx.currentTime += 5 / 60;
  fx.play("fire");
  expect(started).toBe(10);
  expect(ended).toBe(2);
  fx.clear();
  expect(ended).toBe(10);
  fx.play("gem");
  expect(started).toBe(11);
});
test("boss confirms advance only the introduction", () => {
  const e = new Harbour("arena", "easy");
  e.advanceLine();
  expect(e.age).toBe(149);
  e.age++;
  e.advanceLine();
  expect(e.age).toBe(e.duration - 1);
  e.state = "attack";
  e.age = 0;
  e.advanceLine();
  expect(e.age).toBe(0);
  const chase = new Harbour("chase", "standard");
  chase.advanceLine();
  expect(chase.age).toBe(0);
});

test("pistol has a sharp transient and a fading tail", () => {
  const samples = renderSound("fire");
  const rms = (from: number, to: number) =>
    Math.sqrt(
      samples.slice(from, to).reduce((sum, x) => sum + x * x, 0) / (to - from),
    );
  expect(rms(0, 240)).toBeGreaterThan(0.2);
  expect(rms(240, 720)).toBeGreaterThan(rms(3600, 4800) * 8);
});

test("Desert Eagle bursts stay below the quietest Tour track at equal settings", () => {
  const shot = renderSound("fire");
  expect(shot.length).toBe(8064);
  const rate = 24000;
  // Run the rapid pickup's 5-tick fire interval through a full second
  // of overlapping tails. All six tracks measure above -19 dBFS RMS.
  const burst = new Float32Array(rate * 2);
  for (let start = 0; start < burst.length; start += (rate * 5) / 60) {
    for (let i = 0; i < shot.length && start + i < burst.length; i++)
      burst[start + i] = burst[start + i]! + shot[i]! * effectsGain;
  }
  const energy = burst.slice(rate).reduce((a, v) => a + v * v, 0) / rate;
  expect(10 * Math.log10(energy)).toBeLessThan(-21);
  expect(10 * Math.log10(energy)).toBeGreaterThan(-28);
});
