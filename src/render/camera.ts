import { approach, clamp, type Vec } from "../physics/math.ts";
import { coast, loops } from "../levels/frostfall-coast/geometry.ts";
import type { Player } from "../physics/controller.ts";

export function sunset(x: number) {
  const [dusk, end] = coast.sunset as [number, number];
  const t = clamp((x - dusk) / (end - dusk), 0, 1);
  return t * t * (3 - 2 * t);
}
// Upright framing. Reduce look-ahead as a ring comes into view, then hold
// its centre across the reversal at the crown.
export class CoastCamera {
  x = 0;
  y = 0;
  private last?: Player;
  private vx = 0;
  private vy = 0;
  follow(p: Player, pos: Vec, ms: number, frozen: boolean) {
    const reset = this.last !== p;
    if (frozen && !reset) return;
    const dt = clamp(ms / 1000, 0, 0.08);
    const loop = loops.find(
      (l) => Math.abs(pos.x - l.x) < 345 && Math.abs(pos.y - l.y) < 188,
    );
    const weight = loop
      ? clamp((345 - Math.abs(pos.x - loop.x)) / 235, 0, 1)
      : 0;
    const look = clamp(p.v.x * 0.24, -98, 98);
    const tx = (pos.x + look) * (1 - weight) + (loop?.x ?? 0) * weight - 212;
    const lead = clamp(p.v.y * 0.105, -22, 43);
    const ty =
      (pos.y + lead - (p.swimming ? 119 : 146)) * (1 - weight) +
      ((loop?.y ?? 0) - 196) * weight;
    if (reset) {
      this.x = tx;
      this.y = ty;
      this.vx = this.vy = 0;
      this.last = p;
    } else {
      const dead = 12 * (1 - weight);
      const dy = ty - this.y;
      this.vx = approach(
        this.vx,
        clamp(13 * (tx - this.x), -910, 910),
        dt * 7300,
      );
      this.vy = approach(
        this.vy,
        clamp(14 * (dy - clamp(dy, -dead, dead)), -780, 780),
        dt * 6600,
      );
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }
    this.x = clamp(
      clamp(this.x, pos.x - 351, pos.x - 73),
      0,
      coast.bounds[2]! - 424,
    );
    this.y = clamp(
      clamp(this.y, pos.y - 196, pos.y - 57),
      coast.bounds[1]!,
      coast.bounds[3]! - 240,
    );
  }
}
