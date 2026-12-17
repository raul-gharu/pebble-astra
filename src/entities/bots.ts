import { rules, type Mode } from "../config/rules.ts";
import type { Vec } from "../physics/math.ts";
import { diff } from "../physics/math.ts";
import { sweepBox } from "../physics/collision.ts";
import type { Player } from "../physics/controller.ts";
export type Kind = "frostbot" | "snowhopper" | "aqua";
export function isKind(x: unknown): x is Kind {
  return x === "frostbot" || x === "snowhopper" || x === "aqua";
}
export type Bot = Vec & { kind: Kind; id: string };
export type Phase = "patrol" | "warn" | "attack" | "recover";
export interface BotFrame extends Vec {
  state: Phase;
  facing: number;
}

// Pure trajectories let Checkpoint and Continue reconstruct every moving enemy.
export function sample(b: Bot, tick: number, mode: Mode): BotFrame {
  const cfg = rules[mode];
  const cycle = cfg.patrol + cfg.warn + cfg.attack + cfg.recover;
  let t = (tick + b.x) % cycle;
  let state: Phase = "patrol";
  let dx = 0,
    dy = 0,
    facing = -1;
  if (t < cfg.patrol) {
    const a = (2 * Math.PI * t) / cfg.patrol;
    dx = -cfg.reach * 0.52 * Math.sin(a);
    facing = Math.cos(a) > 0 ? -1 : 1;
  } else if ((t -= cfg.patrol) < cfg.warn) {
    state = "warn";
    dy = 1.6 * Math.sin(t * 0.8);
  } else if ((t -= cfg.warn) < cfg.attack) {
    state = "attack";
    const q = t / cfg.attack;
    dx = -cfg.reach * q;
    if (b.kind === "snowhopper")
      dy = -4 * q * (1 - q) * (mode === "easy" ? 43 : 64);
    if (b.kind === "aqua") dx *= 1.9;
  } else {
    state = "recover";
    dx =
      -cfg.reach *
      (b.kind === "aqua" ? 1.9 : 1) *
      (1 - (t - cfg.attack) / cfg.recover);
    facing = 1;
  }
  if (b.kind === "aqua") dy += Math.sin(tick / 37) * 17;
  return { x: b.x + dx, y: b.y + dy, state, facing };
}
export function contact(
  p: Player,
  from: Vec,
  wasDiving: boolean,
  wasSliding: boolean,
  velocity: Vec,
  prev: BotFrame,
  next: BotFrame,
) {
  const relative = diff(diff(p.p, from), diff(next, prev));
  const hit = sweepBox(from, relative, p.radius, {
    x: prev.x - 11,
    y: prev.y - 9,
    w: 22,
    h: 18,
  });
  if (!hit) return "miss";
  const stomp =
    from.y <= prev.y - 9 && relative.y > 0 && velocity.y >= 0 && hit.n.y < -0.4;
  const slide = (p.sliding || wasSliding) && Math.abs(velocity.x) >= 110;
  const dive =
    (wasDiving || p.dive) && Math.hypot(velocity.x, velocity.y) >= 140;
  if (stomp || dive || slide) {
    if (!slide && !p.swimming) p.rebound();
    return "defeated";
  }
  return p.damage() ? "hurt" : "protected";
}
