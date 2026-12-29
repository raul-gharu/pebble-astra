import type { Player } from "../physics/controller.ts";
import type { Shot } from "./combat.ts";

// The same hardware appears on the approach and aboard the boss stage.
export const lessons = [
  "Slide fast through the anchor",
  "Jump through the pearl ring",
  "Jump and shoot the hanging latch",
  "Catch the moving flag in midair",
  "Slide across the steam valve",
  "Jump and fire down at the star",
];
export function station(w: number, x: number, t: number, phase: number) {
  const swing = Math.sin(t / 36);
  return {
    x: x + (w === 3 ? swing * (32 + phase * 6) : 0),
    y: [-17, -67, -65, -54, -12, -10][w]!,
  };
}
export function cross(w: number, dx: number, dy: number, p: Player) {
  if (Math.abs(dx) > 27 || Math.abs(dy) > 29) return false;
  switch (w) {
    case 0:
      return p.sliding && Math.abs(p.v.x) >= 140;
    case 1:
      return !p.ground && p.p.y < -42;
    case 3:
      return !p.ground;
    case 4:
      return p.sliding || p.dive;
    default:
      return false;
  }
}
export function canShoot(w: number, s: Shot) {
  return w === 2 || (w === 5 && s.dy > 6);
}
