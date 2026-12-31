import { machinery, armour } from "./signals";
import { reef, roadside } from "./living";
import { warden, signatureArt } from "./wardens";
import type { Scene } from "phaser";
import type { TourRun } from "./run.ts";
import { HeroAnimation } from "../render/pose.ts";
import {
  brush,
  box,
  cache,
  flare,
  ink,
  fish,
  gold,
  white,
  red,
  relic,
  pistol,
} from "./pixel.ts";
import { backcloth, groundArt } from "./backdrop.ts";
import { coastTrail } from "../render/trail";
import { decks, feedback } from "./finish";
import { clamp } from "../physics/math.ts";
import { region } from "./atlas.ts";
import { AutoDetail } from "../render/quality.ts";
import type { Preferences } from "../systems/storage.ts";

export function tourView(scene: Scene, g: TourRun, prefs: Preferences) {
  const tex = scene.textures.createCanvas("tour-view", 512, 290)!;
  const c = tex.context;
  c.imageSmoothingEnabled = false;
  const layer = scene.add.image(212, 120, "tour-view");
  const asset = (id: string) =>
    scene.textures.get(id).getSourceImage() as HTMLImageElement;
  const hero = new HeroAnimation(),
    map = g.map,
    sky = backcloth(map, asset),
    land = groundArt(map, asset),
    detail = new AutoDetail();
  const [, , , , lite, mid, dark] = region(map.id).colors;
  const f = brush(c);
  let lookAhead = 0;
  let last = g.player,
    cam = Math.max(212, last.p.x),
    y = last.p.y - 28,
    zoom = 1;
  hero.sample(last, prefs.reduced);
  function stamp(id: number, x: number, y: number) {
    c.drawImage(
      asset("objects"),
      id * 48,
      0,
      48,
      48,
      Math.round(x) - 24,
      Math.round(y) - 24,
      48,
      48,
    );
  }
  const ghosts: { x: number; y: number; frame: number; dir: number }[] = [];
  function tick() {
    const p = g.player,
      reset = last !== p;
    last = p;
    hero.sample(p, prefs.reduced, g.gaze, g.charge);
    if (reset) ghosts.length = 0;
    if (!prefs.reduced && p.tick % 3 === 0 && !g.stop) {
      if (ghosts.length === 3) ghosts.shift();
      ghosts.push({ ...p.p, frame: hero.frame, dir: p.facing });
    }
    const climbing = g.crossing;
    const ring = map.loops.find((l) => Math.abs(l.x - p.p.x) < 260);
    const turn = ring ? clamp((260 - Math.abs(p.p.x - ring.x)) / 135, 0, 1) : 0;
    // Cap the amount of view stolen by a single frame of recoil or a wall
    // jump. Keep the landing visible on approach to an elevated route.
    const lead = clamp(p.v.x * (climbing ? 0.29 : 0.235), -112, 112);
    lookAhead =
      reset || g.boss ? 0 : lookAhead + clamp(lead - lookAhead, -13, 13);
    const vx = prefs.reduced ? lookAhead * 0.7 : lookAhead;
    const aim = g.boss
      ? map.finish + 212
      : (p.p.x + vx) * (1 - turn) + (ring?.x ?? 0) * turn;
    const vertical = g.boss
      ? -62
      : (p.p.y -
          (climbing ? 17 : 31) +
          g.gaze * 30 +
          clamp(p.v.y * 0.075, -20, 34)) *
          (1 - turn) +
        (ring ? ring.y - ring.r - 8 : 0) * turn;
    cam =
      reset || (g.practice && g.time <= 1)
        ? aim
        : clamp(
            cam + (aim - cam) * 0.103,
            p.p.x - (g.boss ? 203 : 140),
            p.p.x + (g.boss ? 212 : 142),
          );
    if (g.boss) cam = Math.min(aim, cam + (aim - cam) * 0.12);
    cam = Math.max(212 / zoom, cam);
    y =
      reset || (g.practice && g.time <= 1)
        ? vertical
        : clamp(y + (vertical - y) * 0.108, p.p.y - 91, p.p.y + 67);
    zoom +=
      ((prefs.reduced
        ? 1
        : g.boss
          ? 0.94
          : climbing
            ? 0.875
            : 1 -
              0.16 *
                Math.max(turn, clamp((Math.abs(p.v.x) - 360) / 300, 0, 1))) -
        zoom) *
      0.085;
  }
  function render(ms: number) {
    const p = g.player;
    const high = detail.measure(ms, prefs.quality, true),
      t = prefs.reduced || !high ? 0 : g.time;
    const shake =
      prefs.shake && !prefs.reduced
        ? Math.sin(g.shake * 4) * g.shake * 0.39
        : 0;
    const cx = Math.round(cam - 256 + shake),
      cy = Math.round(y - 145);
    layer.setScale(zoom);
    sky(c, cx, cy, t);
    reef(c, map, cx, cy, t);
    roadside(c, map, p, cx, cy, t);
    land(c, cx, cy, t);
    decks(c, g, cx, cy, t);
    for (const o of map.features) {
      const x = o.x - cx,
        v = o.y - cy;
      if (x > 512 || x + o.w < 0) continue;
      if (o.block) {
        if (!o.block.broken) cache(c, x, v, o.w, o.h);
        continue;
      }
      switch (o.kind) {
        case "arch":
          f("#07163488", x, v, o.w, o.h);
          for (let j = 0; j < o.w; j += 45) {
            f(ink, x + j, v, 7, o.h);
            f(mid, x + j, v, 3, o.h);
            f(lite, x + j - 3, v + 4, 12, 3);
          }
          break;
        case "grate":
          f("#146581", x, v, o.w, 20);
          f("#2effed", x, v, o.w, 3);
          for (let j = 0; j < o.w - 11; j += 18)
            for (let i = -5; i <= 5; i++)
              f(lite, x + 6 + j + i, v + 12 - Math.abs(i), 1, 3);
          break;
        case "spring":
          for (let j = 1; j <= 3; j++)
            f(j % 2 ? white : ink, x + 6, v + 3 * j, 20, 3);
          box(c, x, v - 3, 32, 8, red, white);
          f(gold, x + 11, v - 4, 10, 3);
          f(ink, x, v + 9, 32, 3);
          for (let n = -5; n < 6; n++)
            f(
              "#ffdb4c",
              x + 16 + n,
              v - 14 + Math.abs(n) - (Math.floor(t / 5) % 5),
              1,
              3,
            );
          break;
        case "beam":
          box(c, x, v, o.w, 10, red, white);
          f(g.time % 155 > 90 ? red : "#ff428759", x, v - 21, o.w, 3);
          for (const dx of [0, o.w - 5]) f(ink, x + dx, v - 22, 5, 22);
          break;
        case "spikes":
          for (let j = 0; j < 3; j++)
            for (let k = 0; k < 7; k++)
              f(
                k < 3 ? white : red,
                x + 5 + j * 11 - k,
                v + k * 2,
                1 + 2 * k,
                2,
              );
          break;
        default: {
          if (o.kind === "jet" && o.y > 0) {
            for (let j = 0; j < 15; j++) {
              const u = Math.round((t * 3 + j * 31) % 540) - 15;
              if (u < x || u > x + o.w) continue;
              const h = v + 12 + ((j * 37) % 96);
              for (let k = -4; k <= 4; k++)
                f("#adffffab", u - Math.abs(k), h + k, 2, 1);
            }
            break;
          }
          box(c, x, v, o.w, 11, dark, mid);
          const up = o.kind === "fan" || o.kind === "jet";
          for (let j = 0; j < o.w - 9; j += 12)
            for (let i = -3; i <= 3; i++)
              if (up)
                f(
                  lite,
                  x + j + 6 + i,
                  v - (Math.floor(t / 3) % 32) + Math.abs(i),
                  1,
                  3,
                );
              else
                f(
                  gold,
                  x + j + 6 - Math.abs(i) + (Math.floor(t / 4) % 5),
                  v + 5 + i,
                  3,
                  1,
                );
        }
      }
    }
    map.flags.forEach((x, j) => stamp(j < g.flag ? 6 : 5, x - cx, -cy - 24));
    if (!g.boss) stamp(7, map.finish - cx, -cy - 24);
    map.loot.forEach((o) => {
      const i = o.slot;
      if (map.hidden(i)) return;
      if (map.galleries.some((r) => !r.lit && i >= r.prize && i < r.prize + 6))
        return;
      if (o.kind === "heart" && p.hearts === 5) return;
      if (o.x < cx - 20 || o.x > cx + 532 || g.taken.has(i)) return;
      const x = o.x - cx,
        v = Math.round(o.y - cy + Math.sin(t / 12 + o.x / 60) * 1.7);
      if (o.kind === "fish") fish(c, x, v, (t + i * 7) % 96);
      else if (o.kind === "heart") stamp(4, x, v);
      else relic(c, x, v, o.kind, t);
    });
    for (const b of g.bots) {
      if (!b.life || Math.abs(b.x - cam) > 286) continue;
      const x = Math.round(b.x - cx),
        v = Math.round(b.y - cy);
      const row =
        b.type === "sub" ? 2 : b.type === "wing" || b.type === "hunter" ? 1 : 0;
      c.save();
      c.translate(x, v);
      if (p.p.x > b.x) c.scale(-1, 1);
      const frame = (Math.floor(t / 6) % 4) + (b.wind < 24 ? 4 : 0);
      if (b.flash > 0) c.filter = "brightness(3)";
      c.drawImage(
        asset("robots"),
        frame * 48,
        row * 48,
        48,
        48,
        -24,
        -24,
        48,
        48,
      );
      // A pulsating sensor signals an armed machine before its shot.
      const primed = b.wind < 24 && ["sentry", "wing", "sub"].includes(b.type);
      if (primed) flare(c, -9, -5, 18, "#ff7040b8");
      if (b.type === "guard") {
        box(c, -19, -14, 10, 27, "#3051a1", b.base.x > 1200 ? gold : "#adffff");
        f("#54e7ff", -17, -9, 3, 17);
        for (let k = 0; k < 3; k++)
          f(k < b.life ? white : ink, -17, -8 + k * 6, 4, 3);
      }
      if (b.type === "sentry") {
        box(c, -16, -18, 24, 12, "#8a3551", "#ffaa4d");
        f("#ff5034", -23, -15, 12, 4);
      }
      if (b.type === "wing")
        for (const j of [-1, 1]) {
          f(ink, j * 13 - 4, -11, 9, 3);
          f(gold, j * 13 - 5, -14, 11, 2);
          f("#4df7ff", j * 14 - 2, 1, 4, 4 + (t % 6));
        }
      if (b.type === "hunter")
        for (let j = 0; j < 4; j++) f(red, 10 + j * 3, -6 + j, 3, 8 - j * 2);
      c.restore();
      if (b.wind < 23 && ["sentry", "wing", "sub"].includes(b.type))
        stamp(15, x, v - 26);
    }
    const boss = g.boss;
    machinery(c, g, cx, cy, t);
    if (boss && boss.hp > 0) {
      const x = Math.round(boss.x - cx),
        v = Math.round(boss.y - cy);
      if (boss.transition) signatureArt(c, boss, map.finish - cx, -cy, t);
      if (
        !boss.transition &&
        (boss.laser || (boss.move === "Laser" && boss.age < 78))
      ) {
        f(
          boss.laser ? red : "#ff5c8388",
          map.finish - cx,
          -cy - 28,
          x - map.finish + cx,
          boss.laser ? 6 : 2,
        );
        if (boss.laser)
          f(white, map.finish - cx, -cy - 26, x - map.finish + cx, 2);
      }
      if (boss.warning) {
        stamp(15, x, v - 56);
        if (boss.move === "Dive")
          f(
            "#ff456489",
            map.finish + boss.target - cx - 16,
            -cy - 165,
            32,
            165,
          );
      }
      warden(c, boss, x, v, t, asset("rivals"));
      if (!boss.transition) armour(c, boss, x, v);
    }
    const px = Math.round(p.p.x - cx),
      py = Math.round(p.p.y - cy);
    if (t) {
      for (const q of g.echoes)
        if (q.kind === "nova" && q.age > 0) {
          const size = g.boss ? 82 : 52;
          c.drawImage(
            asset("resonance"),
            (q.age - 1) * 64,
            map.w * 66,
            64,
            66,
            Math.round(q.x - cx - size / 2),
            Math.round(q.y - cy - size / 2),
            size,
            size,
          );
        }
    }
    if (g.shield) {
      flare(c, px, py, 26, "#58ffffaf");
      c.strokeStyle = "#adffff";
      c.beginPath();
      c.arc(px, py, 21, 0, Math.PI * 2);
      c.stroke();
    }
    if (t && Math.abs(p.v.x) > 420)
      for (let j = 0; j < 5; j++) {
        const len = 15 + ((t + j * 5) % 33);
        f(
          j % 2 ? "#aaffffbb" : "#fff8",
          px - p.facing * (28 + len / 2) - len / 2,
          py + 4 * j - 9,
          len,
          1,
        );
      }
    for (const b of g.bullets)
      if (b.age && (b.hostile || b.age <= 46)) {
        const x = b.x - cx,
          v = b.y - cy;
        if (b.hostile) {
          stamp(16, x, v);
          f(ink, x - 6, v - 5, 12, 10);
          f(red, x - 5, v - 4, 10, 8);
          f(white, x - 3, v - 3, 5, 4);
          flare(c, x, v, 14, "#ff7340bb");
        } else {
          c.save();
          c.translate(Math.round(x), Math.round(v));
          c.rotate(Math.atan2(b.dy, b.dx));
          f("#ffae403c", -31, 0, 28);
          f("#f97e4388", -21, -1, 23, 3);
          f("#fb690f", -10, -2, 13, 5);
          f("#fffbc4", -7, -1, 11, 3);
          c.restore();
        }
      }
    if (t && Math.abs(p.v.x) > 515 && !p.ground?.surface.k) {
      ghosts.forEach((q, i) => {
        c.save();
        c.translate(Math.round(q.x - cx), Math.round(q.y - cy));
        c.scale(q.dir, 1);
        c.globalAlpha = 0.09 + i * 0.095;
        c.drawImage(
          asset("movement"),
          (q.frame % 12) * 48,
          Math.floor(q.frame / 12) * 48,
          48,
          48,
          -24,
          -24,
          48,
          48,
        );
        c.restore();
      });
    }
    coastTrail(c, map.w, p, g.charge, cx, cy, t);
    if (g.respawnGlow && t) {
      for (let i = 0; i < 14; i++) {
        const a = g.respawnGlow * 0.12 + (Math.PI * i) / 7;
        f(
          white,
          px + Math.cos(a) * g.respawnGlow,
          py + Math.sin(a) * g.respawnGlow,
          2,
          2,
        );
      }
      flare(c, px, py, g.respawnGlow + 8, "#8dfffab5");
    }
    hero.draw(
      c,
      asset("movement"),
      px,
      py,
      p,
      prefs.reduced,
      g.state === "won" ? 90 - g.wait : undefined,
    );
    if (g.state === "active") {
      const spin =
        t && g.idle % 420 >= 157 && g.idle % 420 < 203
          ? ((g.idle % 420) - 157) / 46
          : 0;
      const twirl = Math.sin(spin * Math.PI);
      pistol(
        c,
        asset("tour-pistol"),
        px + p.facing * twirl * 10,
        py - twirl * 23 + (g.gaze < 0 ? -3 : g.gaze ? 2 : 0),
        g.aim + p.facing * (spin * 2 * Math.PI),
        g.flash,
        g.gun !== "standard",
        p.sliding,
      );
    }
    feedback(c, g, cx, cy, !!t);
    if (g.charge > 0) {
      f(ink, px - 18, py - 29, 36, 6);
      f(g.charge >= 18 ? gold : mid, px - 17, py - 28, (g.charge * 34) / 48, 4);
    }
    if (high && !prefs.reduced)
      for (const q of g.dust)
        if (q.life) f(q.color, q.x - cx, q.y - cy, q.size, q.size);
    tex.refresh();
  }
  return {
    tick,
    render,
    destroy() {
      scene.textures.remove("tour-view");
    },
  };
}
