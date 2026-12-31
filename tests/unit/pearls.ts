import { actions, idle } from "../../src/input/actions.ts";
import { TourRun } from "../../src/tour/run.ts";
// Isolate each optional high route with a reproducible running start.
// Each line gives the takeoff relative to the lip, approach speed, fraction
// of deck before jumping, vertical speed for a recoil shot and jump hold.
type Line = [number, number, number, number, number];
const normal: Line = [-120, 340, 0.49, 999, 99];
const fast: Line = [-120, 530, 0.49, 999, 99];
const lift: Line = [-120, 340, 0.49, -165, 99];
const early: Line = [-141, 340, 0.49, 999, 99];
const short: Line = [-141, 340, 0.49, 999, 13];
// prettier-ignore
const routes:Line[][]=[
[fast,normal,[-84,530,0.49,999,99],[-120,340,0.49,999,13]],
[short,normal,[-141,340,0.49,-165,99],short],
[normal,early,fast,normal],
[[-141,340,0.76,-165,99],fast,[-120,340,0.76,999,99],lift],
[normal,normal,lift,lift],
[normal,[-84,340,0.76,-165,99],[-61,530,0.19,999,99],normal],
[normal,normal,normal,normal],
[[-61,530,0.49,999,99],fast,[-141,530,0.49,999,99],[-61,340,0.76,999,99]],
[early,normal,normal,normal],
[[-120,340,0.19,-90,99],normal,[-141,340,0.19,999,99],[-120,530,0.76,999,99]],
[[-141,340,0.49,-165,99],[-84,340,0.49,-165,13],lift,normal],
[[-120,340,0.49,-165,13],fast,[-61,340,0.49,999,99],fast]
];

export function pearlAttempt(id: number, i: number, shiftTo?: number) {
  const [start, speed, leap, boost, hold] = routes[id]![i]!;
  const g = new TourRun(id),
    p = g.player,
    a = g.map.crossings[i]!,
    last = a.machines.at(-1)!.block;
  p.spawn(g.map.contact(a.x - 266), speed);
  let first = -1,
    nearest = Infinity,
    frames = 0,
    move = idle;
  for (
    let n = 0;
    n < 250 && !g.taken.has(a.slot) && p.p.x < a.reward.x + 28;
    n++
  ) {
    const x = p.p.x - a.x,
      foot = p.ground?.surface.block;
    const next = a.lights.find((l) => !l.on);
    const takeoff =
      x < -8
        ? x >= start
        : !foot ||
          foot.terrace ||
          (p.p.x > foot.x + foot.w * leap && foot !== last);
    const trigger =
      shiftTo !== undefined && first === -1 ? n >= shiftTo : takeoff;
    const jump = p.ground
      ? !!trigger && !move.jump
      : move.jump && (x < 210 || frames < hold);
    if (jump && first < 0) first = n;
    frames = jump ? frames + 1 : 0;
    move = actions(1, 0, jump, false, move);
    const fire = next
      ? Math.abs(p.p.y + 2 - next.y) <= 14 && p.p.x < next.x
      : !p.ground && p.v.y >= boost && p.v.y < 135 && p.p.x < a.reward.x - 75;
    g.step({ move, fire, aim: next ? 0 : Math.PI / 2 });
    nearest = Math.min(
      nearest,
      Math.max(Math.abs(p.p.x - a.reward.x), Math.abs(p.p.y - a.reward.y)),
    );
  }

  return { g, a, first, nearest, ok: g.taken.has(a.slot) };
}
