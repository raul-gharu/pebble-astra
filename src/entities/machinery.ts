import type { Box } from "../physics/surfaces.ts";
import type { Mode } from "../config/rules.ts";
export type Trap = { x: number; y: number; id: string; kind: "ice" | "gear" };
export type HazardFrame = Box & {
  warning: boolean;
  live: boolean;
  visible: boolean;
};
// All cycle state follows the active timer, including after checkpoint rollback.
export function hazard(t: Trap, tick: number, mode: Mode): HazardFrame {
  const easy = mode === "easy",
    cycle = easy ? 262 : 188;
  const phase = (tick + t.x) % cycle;
  const wait = easy ? 98 : 62;
  if (t.kind === "ice") {
    const d = Math.max(0, phase - wait);
    const drop = Math.min(1, d / 29);
    return {
      x: t.x - 8,
      y: t.y - 152 + drop * drop * 127,
      w: 16,
      h: 25,
      warning: phase < wait,
      visible: d < 48,
      live: d > 0 && d < 48,
    };
  }
  const f = Math.max(0, Math.min(1, (phase - wait) / 70));
  return {
    x: t.x - 17,
    y: t.y + 6 - Math.sin(Math.PI * f) * 41,
    w: 34,
    h: 34,
    warning: phase < wait,
    live: f > 0 && f < 1,
    visible: true,
  };
}
