import type { Player } from "../physics/controller";
import { brush, flare, white, type Ctx } from "../tour/pixel";
export function coastTrail(
  c: Ctx,
  w: number,
  p: Player,
  charge: number,
  cx: number,
  cy: number,
  t: number,
) {
  const f = brush(c);
  if (!t) return;
  if (p.ground && (p.sliding || p.skidding) && Math.abs(p.speed) > 100) {
    const x = p.p.x - cx,
      y = p.p.y - cy;
    c.save();
    c.translate(x, y);
    c.rotate(p.ground.surface.angle - p.ground.s * p.ground.surface.k);
    c.scale(p.facing, 1);
    const col = w === 1 ? "#ffe987" : w === 4 ? "#ffaf51" : "#a9faff";
    const strength = Math.min(1, Math.abs(p.speed) / 585);
    for (let i = 0; i < 18; i++) {
      const a = (i * 19 + t * 3) % 56;
      const h = Math.sin((a / 56) * Math.PI) * (3 + (i % 9)) * strength;
      f(
        i % 3 ? col : white,
        -13 - a * (0.46 + strength),
        p.radius - h - 2,
        2 + (i % 5),
        1 + (i % 2),
      );
    }
    f("#ffffffbf", -14 - 23 * strength, p.radius - 2, 25 * strength, 2);
    if (charge >= 18) flare(c, -14, 2, 21, "#6dfbff9a");
    c.restore();
  }
}
