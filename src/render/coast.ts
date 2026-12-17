import type { Scene } from "phaser";
import { pose } from "./pose";
import { sample } from "../entities/bots";
import { floor } from "../levels/frostfall-coast/section";
import { clamp, plus, diff, type Vec } from "../physics/math";
import type { Run } from "../systems/run";
import type { Preferences } from "../systems/storage";

const colour = [
  "#ebffff",
  "#b5efff",
  "#7bddf0",
  "#56b3da",
  "#327bb8",
  "#245c95",
  "#1e427b",
  "#1a3262",
];
// Precompute the precise surface height and static ice wall once per section.
function cliff(width: number) {
  const land = document.createElement("canvas");
  land.width = width;
  land.height = 480;
  const ctx = land.getContext("2d")!;
  for (let x = 0; x < width; x++) {
    const y = Math.round(floor(x)) + 30;
    const seed = (x * 71) % 103;
    const tooth = Math.round(4 * Math.sin(x / 9) + 2 * Math.sin(x / 4));
    const crack = 14 - Math.abs(14 - (x % 28));
    const depths = [
      0,
      5 + (seed % 2),
      10 + Math.round(tooth / 2),
      18 + tooth,
      27 + tooth + crack,
      38 + crack * 1.6,
      60 + crack * 2,
      115 + tooth,
    ];
    for (let n = 0; n < depths.length; n++) {
      const start = Math.round(depths[n]!),
        end = Math.round(depths[n + 1] ?? 480);
      ctx.fillStyle = colour[n]!;
      ctx.fillRect(x, y + start, 1, end - start);
    }
    if (x % 28 === 8 || x % 28 === 9) {
      ctx.fillStyle = "#95f4f6";
      ctx.fillRect(x, y + 21, 1, 6 + crack);
      ctx.fillStyle = "#3b8bbd";
      ctx.fillRect(x, y + 58, 1, 24 + crack);
    }
    if (x % 21 === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x, y + 9, 5, 2);
    }
  }
  return land;
}
export function createCoast(scene: Scene, game: Run, prefs: Preferences) {
  const backgrounds = ["sky", "peaks", "coast"].map((k) =>
    scene.add.image(0, 0, k).setOrigin(0),
  );
  const canvas = scene.textures.createCanvas("section", 424, 240)!;
  const c = canvas.context;
  c.imageSmoothingEnabled = false;
  const image = scene.textures
    .get("objects")
    .getSourceImage() as HTMLImageElement;
  const ice = cliff(Math.ceil(game.map.finish + 460));
  const water = game.map.world.water[0]!;
  scene.add.image(0, 0, "section").setOrigin(0);
  const sprite = scene.add.sprite(0, 0, "movement");
  let cam = { x: 0, y: 0 },
    last = game.player;
  function draw(frame: number, x: number, y: number, flip = false) {
    if (x < -32 || x > 456 || y < -32 || y > 272) return;
    x = Math.round(x);
    y = Math.round(y);
    if (flip) {
      c.save();
      c.scale(-1, 1);
      x = -x;
    }
    c.drawImage(image, 48 * frame, 0, 48, 48, x - 24, y - 24, 48, 48);
    if (flip) c.restore();
  }
  const decorations = Array.from({ length: 58 }, (_, i) => {
    const x = 122 * i + 40 + ((i * 19) % 43);
    return { x, y: floor(x), frame: (i % 2) + 12 };
  }).filter(
    (d) =>
      !game.map.bots.some((b) => Math.abs(d.x - b.x) < 80) &&
      !game.map.checks.some((b) => Math.abs(d.x - b.x) < 60),
  );
  function render(prior: Vec, alpha: number, delta: number) {
    const p = game.player;
    const pos = plus(prior, diff(p.p, prior), alpha);
    const target = {
      x: clamp(
        pos.x - 198 + clamp(p.v.x * 0.18, -58, 74),
        0,
        game.map.finish - 220,
      ),
      y: pos.y - 148 + clamp(p.v.y * 0.067, -22, 30),
    };
    if (last !== p || !cam.y) cam = target;
    else if (game.status === "playing")
      cam = plus(
        cam,
        diff(target, cam),
        1 - Math.exp(-Math.min(delta, 80) / 97),
      );
    last = p;
    const cx = Math.round(cam.x),
      cy = Math.round(cam.y);
    const time = game.progress.ticks,
      anim = prefs.reduced ? 0 : time;
    backgrounds.forEach((img, i) =>
      img.setX(
        prefs.reduced
          ? -10
          : -12 - Math.round((11 * Math.sin(cx / 550) * i) / 2),
      ),
    );
    c.clearRect(0, 0, 424, 240);
    if (cy > -135) {
      c.fillStyle = "rgba(5,53,97," + clamp((cy + 135) / 260, 0, 0.9) + ")";
      c.fillRect(0, 0, 424, 240);
    }
    for (const d of decorations) draw(d.frame, d.x - cx, d.y - cy - 23);
    for (const x of [282, 1660, 4180, 5650])
      draw(14, x - cx, floor(x) - cy - 24);
    c.drawImage(ice, -cx, -cy - 30);
    for (const b of game.map.world.hazards)
      draw(11, b.x + 18 - cx, b.y + 7 - cy);
    const wx = water.x - cx,
      wy = water.y - cy;
    if (wx < 424 && wx + water.w > 0) {
      c.fillStyle = "#075eaf99";
      c.fillRect(wx, wy, water.w, water.h);
      c.fillStyle = "#c2feff";
      for (let j = 0; j < water.w; j += 6)
        c.fillRect(
          wx + j,
          wy + Math.round(Math.sin(j / 9 + anim * 0.05)),
          6,
          2,
        );
      for (let j = 0; j < 105; j++)
        c.fillRect(
          wx + ((j * 93) % water.w),
          wy + 220 - ((41 * j + Math.floor(anim / 4)) % 220),
          2,
          2,
        );
    }
    for (const flag of game.map.checks)
      draw(
        game.progress.flags.includes(flag.id) ? 6 : 5,
        flag.x - cx,
        -cy - 24,
      );
    draw(7, game.map.finish - cx, -cy - 24);
    for (const item of game.map.gifts) {
      const x = item.x - cx;
      if (x < -20 || x > 444 || game.progress.taken.includes(item.id)) continue;
      const y = item.y - cy + Math.sin(anim * 0.08 + item.x * 0.025);
      draw(item.kind === "gem" ? (item.x / 25) % 4 : 4, x, y);
      if (anim > 0 && (item.x + anim) % 114 < 6) {
        c.fillStyle = "#fff";
        c.fillRect(x - 5, y - 7, 1, 5);
        c.fillRect(x - 7, y - 5, 5, 1);
      }
    }
    for (const b of game.map.bots) {
      if (
        game.progress.defeated.includes(b.id) ||
        Math.abs(b.x - cx - 212) > 365
      )
        continue;
      const bot = sample(b, time, game.mode);
      const x = bot.x - cx,
        y = bot.y - cy;
      draw(
        b.kind === "aqua" ? 10 : b.kind === "frostbot" ? 8 : 9,
        x,
        y,
        bot.facing > 0,
      );
      if (bot.state === "warn") draw(15, x, y - 25);
      if (bot.state === "recover") {
        c.fillStyle = "#fff6c8";
        c.fillRect(x - 3, y - 16, 7, 2);
      }
    }
    canvas.refresh();
    const angle = p.ground
      ? p.ground.surface.angle - p.ground.surface.k * p.ground.s
      : p.dive
        ? 0.72 * p.facing
        : p.swimming
          ? clamp(p.v.y / 500, -0.55, 0.55) * p.facing
          : 0;
    sprite
      .setPosition(Math.round(pos.x) - cx, Math.round(pos.y) - cy)
      .setFrame(pose(p))
      .setFlipX(p.facing < 0)
      .setRotation(angle);
    sprite.setAlpha(
      p.hurt > 0 ? (prefs.reduced ? 0.74 : time % 12 < 5 ? 0.52 : 1) : 1,
    );
  }
  return { render, destroy: () => scene.textures.remove("section") };
}
