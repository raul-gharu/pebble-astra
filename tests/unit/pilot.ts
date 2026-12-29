import { actions, type Actions } from "../../src/input/actions.ts";
import type { TourRun } from "../../src/tour/run.ts";
import { duel } from "./duel.ts";
// Drive the public movement API. React to terrain ahead, never edit sim state.
export function approachRun(r: TourRun, prev: Actions, lower = false) {
  const p = r.player,
    x = p.p.x;
  const a = r.crossing;
  const b = r.map.blocks;
  const duck =
    b.some(
      (k) =>
        !k.oneWay &&
        k.h === 35 &&
        !k.terrace &&
        x > k.x - 55 &&
        x < k.x + k.w + 12,
    ) ||
    r.bots.some(
      (k) =>
        k.type === "guard" &&
        k.base.x > 1200 &&
        k.life &&
        k.x > x - 12 &&
        k.x < x + 96 &&
        Math.abs(k.y - p.p.y) < 37,
    );
  const avoid = r.map.features.some(
    (f) =>
      (f.kind === "spikes" || f.kind === "beam") &&
      x >= f.x - 92 &&
      x < f.x + 50,
  );
  const up = a?.steps.some(
    (s) =>
      s.x - x >= 0 &&
      s.x - x <= Math.max(49, p.v.x * 0.24) &&
      p.p.y + p.radius > s.y + 1,
  );
  const hop =
    a &&
    (up || (a.vent && Math.abs(x - a.vent.x) < 83 && a.vent.y - p.p.y < 25));
  const jump = avoid || !!(a && (p.ground ? hop && !prev.jump : prev.jump));
  let vy = 0,
    dx = 1;
  if (lower) {
    if (
      r.map.features.some(
        (f) => f.kind === "grate" && x >= f.x - 10 && x < f.x + 180,
      )
    )
      vy = 1;
    if (p.swimming) {
      const reef = b.find((k) => k.reef && x < k.x + k.w + 22 && x > k.x - 240);
      if (reef) {
        const err = (reef.y > 100 ? 85 : 154) - p.p.y - p.v.y * 0.27;
        vy = Math.abs(err) < 6 ? 0 : Math.sign(err);
        if (x > reef.x - 115 && x < reef.x - 20 && Math.abs(err) > 29) dx = 0.2;
      }
    }
  }
  return { move: actions(dx, vy, jump, !!duck, prev), aim: 0, fire: true };
}
export function pilot(r: TourRun, prev: Actions, lower = false) {
  return r.boss ? duel(r, prev) : approachRun(r, prev, lower);
}
