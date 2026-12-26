import { coastTrail } from "./trail";
import type { Scene } from "phaser";
import { drawHarbour, harbourFloor } from "./harbour";
import { AutoDetail } from "./quality";
import { HeroAnimation, frameAt } from "./pose";
import { sample } from "../entities/bots";
import { floor } from "../levels/frostfall-coast/section";
import { plus, diff, type Vec } from "../physics/math";
import type { Run } from "../systems/run";
import type { Preferences } from "../systems/storage";

import { CoastCamera } from "./camera";
import { iceStrips, obstacles } from "./terrain";
import { inlet, pennant, foam, shallows } from "./inlet";
import { scenery } from "./scenery";
import { coast, shelves, pools } from "../levels/frostfall-coast/geometry";
export function createCoast(scene: Scene, game: Run, prefs: Preferences) {
  const sky = scene.add.image(-12, 0, "sky").setOrigin(0);
  const backgrounds = ["peaks", "coast"].map(
    (k) =>
      [
        scene.add.image(0, 0, k).setOrigin(0),
        scene.add.image(0, 0, k).setOrigin(0).setFlipX(true),
      ] as const,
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
  const asset = (id: string) =>
    scene.textures.get(id).getSourceImage() as HTMLImageElement;
  const hero = asset("movement"),
    bots = asset("robots"),
    shore = asset("shore");
  const panorama = inlet(asset("village"), asset("fjord"));
  const ice = iceStrips(asset("cliffs"));
  const quality = new AutoDetail();
  const animator = new HeroAnimation();
  animator.sample(game.player, prefs.reduced);
  let broken = game.progress.defeated.length;
  const sparks: { x: number; y: number; row: number; at: number }[] = [];
  let lossAge = 0;
  function step() {
    animator.sample(game.player, prefs.reduced);
    lossAge = game.status === "defeat" ? lossAge + 1 : 0;
    const { ticks, defeated } = game.progress;
    if (defeated.length < broken || game.encounter) sparks.length = 0;
    for (let i = broken; i < defeated.length; i++) {
      const bot = game.map.bots.find((b) => b.id === defeated[i])!;
      const pos = sample(bot, ticks, game.mode);
      sparks.push({ ...pos, row: robotRow(bot.kind), at: ticks });
    }
    broken = defeated.length;
    while (sparks.length && ticks - sparks[0]!.at >= 16) sparks.shift();
  }
  function robotRow(kind: string) {
    return kind === "frostbot" ? 0 : kind === "snowhopper" ? 1 : 2;
  }
  function robot(row: number, id: number, x: number, y: number, flip = false) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (flip) c.scale(-1, 1);
    c.drawImage(bots, id * 48, row * 48, 48, 48, -24, -24, 48, 48);
    c.restore();
  }

  const vista = scene.textures
    .get("vistas")
    .getSourceImage() as HTMLImageElement;
  scene.add.image(0, 0, "section").setOrigin(0);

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
  // Shore props are static. Resolve their footprint against the pickup grid
  // once per scene, keeping collision and animation independent of detail.
  const gardens = Array.from(
    { length: Math.ceil(game.map.finish / 164) + 1 },
    (_, n) => {
      const x = 164 * n + 40 + ((n * 19) % 43),
        y = floor(x);
      const visible =
        !pools.some((w) => x > w.x - 90 && x < w.x + w.w) &&
        !game.map
          .nearbyGifts(x, 18)
          .some((g) => Math.abs(g.x - x) < 18 && Math.abs(g.y - y) < 42) &&
        !game.map.bots.some((b) => Math.abs(b.x - x) < 65) &&
        !game.map.checks.some((b) => Math.abs(b.x - x) < 50) &&
        !game.map.gateAt(x);
      const rock =
        n % 3 === 1 && !game.map.gateAt(x + 68) ? floor(x + 68) : undefined;
      return { x, y, visible, rock, id: [1, 2, 0, 4, 7, 5, 1, 3][n % 8]! };
    },
  );
  function render(prior: Vec, alpha: number, delta: number) {
    const p = game.player;
    const pos = plus(prior, diff(p.p, prior), alpha);
    const e = game.encounter;
    const detail = quality.measure(
      delta,
      prefs.quality,
      game.status === "playing",
    );
    const reduced = prefs.reduced;
    if (e) {
      c.clearRect(0, 0, 424, 240);
      const cx = drawHarbour(
        c,
        ship,
        asset("harbours"),
        asset("rivals"),
        draw,
        e,
        pos,
        reduced,
        (x, y, age) => animator.draw(c, hero, x, y, p, reduced, age),
      );
      if (e.state !== "defeat")
        animator.draw(c, hero, pos.x - cx, pos.y + harbourFloor, p, reduced);
      canvas.refresh();
      return;
    }
    cam.follow(p, pos, delta, game.status !== "playing");
    const cx = Math.round(cam.x),
      cy = Math.round(cam.y);
    const time = game.progress.ticks,
      anim = prefs.reduced || !detail ? 0 : time;
    backgrounds.forEach(([near, mirror], i) => {
      const x = prefs.reduced ? 12 : Math.round(cx * coast.parallax[i + 1]!);
      const offset = ((x % 896) + 896) % 896;
      near.x = -offset + (offset > 448 ? 896 : 0);
      mirror.x = 448 - offset;
    });
    c.clearRect(0, 0, 424, 240);
    const opacity = panorama(c, cx, cy, anim, reduced, detail);
    scenery(
      c,
      vista,
      cx,
      cy,
      anim,
      prefs.reduced,
      101 + sky.x,
      detail,
      opacity,
    );
    function garden(id: number, x: number, y: number) {
      const f = Math.floor((anim + Math.abs(x)) / 16) % 4;
      c.drawImage(
        shore,
        id * 64,
        64 * f,
        64,
        64,
        Math.round(x - cx) - 32,
        Math.round(y - cy) - 62,
        64,
        64,
      );
    }
    for (let n = Math.floor(cx / 164); n <= Math.ceil((cx + 424) / 164); n++) {
      const patch = gardens[n];
      if (!patch) continue;
      if (patch.visible) garden(patch.id, patch.x, patch.y);
      if (detail && patch.rock !== undefined)
        garden(7, patch.x + 68, patch.rock);
    }
    for (const x of [
      443, 1580, 8100, 15000, 16780, 24800, 27000, 34050, 39100, 44620,
    ])
      if (x >= cx - 32 && x <= cx + 456) draw(14, x - cx, floor(x) - cy - 24);
    for (const shelf of shelves)
      if (!shelf.secret && shelf.x - cx < 480 && shelf.x > cx - 170) {
        garden(1, shelf.x + 33, shelf.y);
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
      if (wx > 460 || wx + w.w < 0) continue;
      if (w.skim) {
        if (wy <= 242) shallows(c, wx, wy, w.w, w.h, anim, detail);
        for (const x of [w.x, coast.lagoon.lip]) {
          if (x >= cx - 40 && x < cx + 440)
            pennant(c, x - cx, Math.round(floor(x)) - cy, anim, x !== w.x);
        }
        continue;
      }
      if (wy > 240) continue;
      for (
        let x = Math.max(w.x, Math.ceil(cx / 118) * 118);
        x < Math.min(cx + 460, w.x + w.w);
        x += 118
      ) {
        const fork = coast.forks.find((f) => x > f.from && x < f.to);
        if (fork) garden(6, x, fork.depth);
      }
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
      for (let j = 0; j < detail * 30; j++)
        c.fillRect(
          (j * 93 - (cx % 430) + 430) % 430,
          wy + 180 - ((41 * j + Math.floor(anim / 4)) % 179),
          2,
          2,
        );
    }
    ice(c, cx, cy);
    obstacles(c, game, cx, cy, image, draw);
    for (const b of game.map.world.hazards)
      draw(11, b.x + 18 - cx, b.y + 7 - cy);
    for (const flag of game.map.checks)
      for (const height of flag.heights)
        draw(
          game.progress.flags.includes(flag.id) ? 6 : 5,
          flag.x - cx,
          height - cy - 24,
        );
    draw(7, game.map.finish - cx, -cy - 24);
    for (const item of game.map.nearbyGifts(cx + 212, 244)) {
      const x = item.x - cx;
      if (x < -20 || x > 444 || game.progress.taken.includes(item.id)) continue;
      const y = item.y - cy + Math.sin(anim * 0.08 + item.x * 0.025);
      const gem = item.id.startsWith("spray-")
        ? 0
        : item.id.startsWith("lagoon-") ||
            item.id.startsWith("arc-" + coast.lagoon.lip + "-")
          ? 1
          : item.x > 6360 && item.x < 7020
            ? 2
            : Math.floor(item.x / 29) % 4;
      draw(item.kind === "gem" ? gem : 4, x, y);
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
      const group = { patrol: 0, warn: 4, attack: 8, recover: 12 }[bot.state];
      robot(
        robotRow(b.kind),
        group + (reduced ? 0 : Math.floor((time + b.x) / 6) % 4),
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
    if (!reduced)
      for (const spark of sparks)
        robot(
          spark.row,
          16 + Math.floor((time - spark.at) / 4),
          spark.x - cx,
          spark.y - cy,
        );
    const px = Math.round(pos.x) - cx,
      py = Math.round(pos.y) - cy;
    if (lossAge) animator.frame = frameAt("defeat", lossAge - 1);
    if (p.skimming && !reduced) foam(c, px, py, p.facing, time);
    if (detail && !reduced) {
      coastTrail(c, 0, p, 0, p.p.x - px, p.p.y - py, time);
      if (Math.abs(p.v.x) > 485)
        for (let k = 0; k < 4; k++) {
          const len = 10 + ((time + 9 * k) % 20);
          c.fillStyle = k % 2 ? "#faffffad" : "#83edffcc";
          c.fillRect(
            px - p.facing * 29 - (p.facing > 0 ? len : 0),
            py - 8 + k * 4,
            len,
            1,
          );
        }
    }
    animator.draw(c, hero, px, py, p, reduced);
    canvas.refresh();
  }
  return { render, step, destroy: () => scene.textures.remove("section") };
}
