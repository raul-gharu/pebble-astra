import type { Scene } from "phaser";
import { drawHarbour, harbourFloor } from "./harbour";
import { pose } from "./pose";
import { sample } from "../entities/bots";
import { floor } from "../levels/frostfall-coast/section";
import { clamp, plus, diff, type Vec } from "../physics/math";
import type { Run } from "../systems/run";
import type { Preferences } from "../systems/storage";

import { CoastCamera } from "./camera";
import { iceStrips, obstacles } from "./terrain";
import { scenery } from "./scenery";
import { coast, shelves } from "../levels/frostfall-coast/geometry";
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
  const ship = scene.textures
    .get("blubber")
    .getSourceImage() as HTMLImageElement;
  const ice = iceStrips();
  const vista = scene.textures
    .get("vistas")
    .getSourceImage() as HTMLImageElement;
  scene.add.image(0, 0, "section").setOrigin(0);
  const sprite = scene.add.sprite(0, 0, "movement");
  const cam = new CoastCamera();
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
  function render(prior: Vec, alpha: number, delta: number) {
    const p = game.player;
    const pos = plus(prior, diff(p.p, prior), alpha);
    const e = game.encounter;
    sprite.setVisible(e?.state !== "defeat");
    if (e) {
      c.clearRect(0, 0, 424, 240);
      const cx = drawHarbour(c, ship, vista, draw, e, pos, prefs.reduced);
      canvas.refresh();
      sprite
        .setPosition(Math.round(pos.x) - cx, Math.round(pos.y) + harbourFloor)
        .setFrame(pose(p))
        .setFlipX(p.facing < 0)
        .setRotation(p.dive ? 0.72 * p.facing : 0)
        .setAlpha(
          p.hurt > 0 ? (prefs.reduced ? 0.74 : e.clock % 12 < 5 ? 0.52 : 1) : 1,
        );
      return;
    }
    cam.follow(p, pos, delta, game.status !== "playing");
    const cx = Math.round(cam.x),
      cy = Math.round(cam.y);
    const time = game.progress.ticks,
      anim = prefs.reduced ? 0 : time;
    backgrounds.forEach((img, i) =>
      img.setX(
        prefs.reduced
          ? -10
          : -12 - Math.round(11 * Math.sin((cx * coast.parallax[i]!) / 48)),
      ),
    );
    c.clearRect(0, 0, 424, 240);
    scenery(c, vista, cx, cy, anim, prefs.reduced, 271 + backgrounds[0]!.x);
    for (let n = Math.floor(cx / 164); n <= Math.ceil((cx + 424) / 164); n++) {
      const x = 164 * n + 40 + ((n * 19) % 43);
      if (
        !game.map.gifts.some(
          (g) => Math.abs(g.x - x) < 18 && Math.abs(g.y - floor(x)) < 42,
        ) &&
        !game.map.bots.some((b) => Math.abs(b.x - x) < 65) &&
        !game.map.checks.some((b) => Math.abs(b.x - x) < 50) &&
        !game.map.gateAt(x)
      )
        draw((n % 2) + 12, x - cx, floor(x) - cy - 23);
    }
    for (const x of [
      443, 1580, 6020, 8370, 15000, 16780, 24800, 27000, 34050, 39100, 44620,
    ])
      draw(14, x - cx, floor(x) - cy - 24);
    for (const shelf of shelves)
      if (!shelf.secret && shelf.x - cx < 480 && shelf.x > cx - 170) {
        draw(12, shelf.x + 33 - cx, shelf.y - cy - 19);
      }
    for (const f of coast.forks) {
      if (f.gate < cx - 140 || f.gate > cx + 590) continue;
      c.save();
      c.translate(f.gate - cx, -cy + 37);
      c.rotate(Math.PI / 2);
      draw(14, 0, 0);
      c.restore();
    }
    for (const w of game.map.world.water) {
      const wx = w.x - cx,
        wy = w.y - cy;
      if (wx > 424 || wx + w.w < 0 || wy > 240) continue;
      c.fillStyle = "#0879c682";
      c.fillRect(wx, wy, w.w, w.h);
      c.fillStyle = "#aaf6ff";
      for (
        let j = Math.max(0, Math.floor(-wx / 6) * 6);
        j < w.w && j + wx < 425;
        j += 6
      )
        c.fillRect(
          wx + j,
          wy + Math.round(Math.sin(j / 9 + anim * 0.05)),
          6,
          2,
        );
      for (let j = 0; j < 60; j++)
        c.fillRect(
          (j * 93 - (cx % 430) + 430) % 430,
          wy + 180 - ((41 * j + Math.floor(anim / 4)) % 179),
          2,
          2,
        );
    }
    ice(c, cx, cy);
    obstacles(c, game, cx, cy, draw);
    for (const b of game.map.world.hazards)
      draw(11, b.x + 18 - cx, b.y + 7 - cy);
    for (const flag of game.map.checks)
      draw(
        game.progress.flags.includes(flag.id) ? 6 : 5,
        flag.x - cx,
        -cy - 24,
      );
    draw(7, game.map.finish - cx, -cy - 24);
    for (const item of game.map.nearbyGifts(cx + 212, 244)) {
      const x = item.x - cx;
      if (x < -20 || x > 444 || game.progress.taken.includes(item.id)) continue;
      const y = item.y - cy + Math.sin(anim * 0.08 + item.x * 0.025);
      draw(item.kind === "gem" ? Math.floor(item.x / 29) % 4 : 4, x, y);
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
