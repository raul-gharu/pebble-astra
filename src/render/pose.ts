import type { Player } from "../physics/controller";
export function pose(p: Player) {
  if (p.pose === "hurt" || p.pose === "defeat") return 9;
  if (p.swimming) return p.tick % 18 < 9 ? 7 : 8;
  if (p.dive || p.sliding) return 6;
  if (!p.ground) return p.v.y < 0 ? 4 : 5;
  if (p.skidding) return 4;
  return Math.abs(p.speed) > 1
    ? 1 +
        (Math.floor(
          p.tick / Math.max(3, Math.round(1700 / Math.abs(p.speed))),
        ) %
          3)
    : 0;
}
