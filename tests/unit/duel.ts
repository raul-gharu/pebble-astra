import type { TourRun } from "../../src/tour/run.ts";
import { actions, type Actions } from "../../src/input/actions.ts";
// Approach each mechanism, then retreat to fire. Uses only player inputs.
export function duel(g: TourRun, prev: Actions) {
  const b = g.boss!,
    p = g.player,
    x = p.p.x - g.map.finish,
    w = b.w;
  if (b.transition) {
    // Read the same tells as the player. No position, health or timer writes.
    const t = b.transition,
      hit = b.phase === 2 ? 74 : 61;
    const goal =
      w === 2 ? (b.target < 170 ? 222 : 60) : w === 4 ? 72 : w === 1 ? 212 : 41;
    const drift = (p.v.x * Math.abs(p.v.x)) / 1500;
    const dx = Math.abs(goal - x - drift) < 7 ? 0 : Math.sign(goal - x - drift);
    const jumpAt = (time: number) => t >= time - 12 && t < time + 21;
    const jump =
      w === 3
        ? jumpAt(hit + (b.phase === 2 ? 75 : 10))
        : w === 1
          ? x > 88 && t < 120
          : w === 0 || w === 5
            ? jumpAt(hit) ||
              (b.phase === 3 && jumpAt(hit + (w === 5 ? 116 : 81)))
            : false;
    return {
      move: actions(dx, 0, jump, w === 5 && t > hit + 38 && t < hit + 92, prev),
      aim: 0,
      fire: false,
    };
  }
  const target = (g.pad?.x ?? g.map.finish + 35) - g.map.finish;
  const delta = target - x;
  let jump = false,
    slide = false,
    aim = 0;
  let dx = Math.abs(delta) < 10 ? 0 : Math.sign(delta);
  if (!b.unlocked) {
    if (w === 0 || w === 4) {
      slide =
        Math.abs(delta) < 65 && Math.abs(p.speed) > 162 && p.speed * delta > 0;
      if (!slide && b.phase === 2 && b.age < 36 && x < 181) dx = 1;
      else if (!slide && Math.abs(delta) < 42 && Math.abs(p.speed) < 160)
        dx = x > 140 ? -1 : 1;
    } else {
      jump =
        (!p.ground && prev.jump) ||
        (p.ground !== null &&
          Math.abs(delta) < (w === 2 ? 220 : 82) &&
          !prev.jump);
      if (w === 2) aim = delta < 0 ? Math.PI : 0;
      if (w === 5) {
        aim = Math.PI / 2;
        const drift = (p.v.x * Math.abs(p.v.x)) / 1200;
        dx = Math.abs(delta - drift) < 6 ? 0 : Math.sign(delta - drift);
        jump = !!p.ground && Math.abs(delta) < 35 && !prev.jump;
      }
    }
  } else {
    if (b.move === "Laser" && b.age > 54 && b.age < 112) slide = true;
    if (!b.resting && b.move !== "Laser") jump = b.age > 50 && b.age < 83;
  }
  return { move: actions(dx, 0, jump, slide, prev), aim, fire: true };
}
