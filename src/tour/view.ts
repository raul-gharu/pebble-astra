import { warden } from "./wardens";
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
import { at, iceState } from "../physics/surfaces.ts";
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
  const [, , , near, lite, mid, dark] = region(map.id).colors;
  const f = brush(c);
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
  function tick() {
    const p = g.player,
      reset = last !== p;
    last = p;
    hero.sample(p, prefs.reduced);
    const ring = map.loops.find((l) => Math.abs(l.x - p.p.x) < 260);
    const turn = ring ? clamp((260 - Math.abs(p.p.x - ring.x)) / 135, 0, 1) : 0;
    const vx = clamp(p.v.x * 0.22, -104, 104);
    const aim = g.boss
      ? map.finish + 212
      : (p.p.x + vx) * (1 - turn) + (ring?.x ?? 0) * turn;
    const vertical = g.boss
      ? -62
      : (p.p.y - 31 + clamp(p.v.y * 0.075, -20, 34)) * (1 - turn) +
        (ring ? ring.y - ring.r - 8 : 0) * turn;
    cam = reset
      ? aim
      : clamp(
          cam + (aim - cam) * 0.103,
          p.p.x - (g.boss ? 203 : 140),
          p.p.x + (g.boss ? 212 : 142),
        );
    if (g.boss) cam = Math.min(aim, cam + (aim - cam) * 0.12);
    cam = Math.max(212 / zoom, cam);
    y = reset
      ? vertical
      : clamp(y + (vertical - y) * 0.108, p.p.y - 91, p.p.y + 67);
    zoom +=
      ((prefs.reduced
        ? 1
        : g.boss
          ? 0.94
          : 1 -
            0.16 * Math.max(turn, clamp((Math.abs(p.v.x) - 360) / 300, 0, 1))) -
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
    land(c, cx, cy, t);
    for (const deck of map.blocks) {
      if (
        deck.x > cx + 512 ||
        deck.x + deck.w < cx ||
        deck.broken ||
        map.features.some((o) => o.block === deck)
      )
        continue;
      const state = iceState(deck, p.time);
      if (state === "open") continue;
      const m = at(deck, p.time),
        x = m.x - cx,
        v = m.y - cy;
      box(c, x, v, m.w, m.h, near, state === "cracking" ? red : lite);
      for (let i = 9; i < m.w - 8; i += 12) {
        f(mid, x + i, v + 5, 6, 2);
        f(dark, x + i + 4, v + 8, 5, 3);
        if (state === "cracking")
          for (let j = 1; j <= 6; j++) f(ink, x + i + (j % 3), v + 2 * j, 2, 2);
      }
      if (deck.motion)
        for (const dx of [15, m.w - 25])
          f("#48f4ff", x + dx, v + m.h, 10, 3 + (t % 4));
    }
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
      if (b.type === "guard") {
        box(c, -19, -14, 10, 27, "#3051a1", "#adffff");
        f("#54e7ff", -17, -9, 3, 17);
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
    if (boss && boss.hp > 0) {
      const x = Math.round(boss.x - cx),
        v = Math.round(boss.y - cy);
      if (boss.laser || (boss.move === "Laser" && boss.age < 78)) {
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
        stamp(15, x, v - 47);
        if (boss.move === "Dive")
          f(
            "#ff456489",
            map.finish + boss.target - cx - 16,
            -cy - 165,
            32,
            165,
          );
      }
      warden(c, boss, x, v, t);
    }
    const px = Math.round(p.p.x - cx),
      py = Math.round(p.p.y - cy);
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
          f("#f97e4388", -21, -1, 23, 3);
          f("#fb690f", -10, -2, 13, 5);
          f("#fffbc4", -7, -1, 11, 3);
          c.restore();
        }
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
    if (g.state === "active")
      pistol(
        c,
        asset("tour-pistol"),
        px,
        py,
        g.aim,
        g.flash,
        g.gun !== "standard",
        p.sliding,
      );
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
