import { expect, it } from "vitest";
import { actions, idle } from "../../src/input/actions.ts";
import { at, type Block } from "../../src/physics/surfaces.ts";
import {
  advanceCrossings,
  resetCrossings,
  ventPhase,
  powerUp,
} from "../../src/tour/crossings.ts";
import { TourRun } from "../../src/tour/run.ts";
import { Progress } from "../../src/tour/progress.ts";
import { pilot } from "./pilot.ts";

const ids = Array.from({ length: 12 }, (_, i) => i);
it.each(ids)(
  "continues act %i through both saved flags and the finish",
  (id) => {
    let r = new TourRun(id),
      prev = idle,
      flag = 0;
    for (let t = 0; t < 8200 && r.state !== "results"; t++) {
      const cmd = pilot(r, prev);
      prev = cmd.move;
      r.step(cmd);
      if (r.flag > flag) {
        flag = r.flag;
        const save = new Progress(() =>
          JSON.stringify({ resume: r.checkpoint }),
        ).resume;
        expect(save).toEqual(r.checkpoint);
        r = new TourRun(id, false, save);
        expect(r.player.p.x).toBeCloseTo(r.map.flags[flag - 1]!);
        prev = idle;
      }
    }
    expect(flag).toBe(2);
    expect(r.state).toBe("results");
    expect(r.falls).toBe(0);
  },
  30000,
);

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
it.each(ids)(
  "can collect all four individual high pearls in act %i",
  (id) => {
    for (const [i, [start, speed, leap, boost, hold]] of routes[
      id
    ]!.entries()) {
      const g = new TourRun(id),
        p = g.player,
        a = g.map.crossings[i]!,
        last = a.machines.at(-1)!.block;
      p.spawn(g.map.contact(a.x - 266), speed);
      let frames = 0,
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
        const jump = p.ground
          ? !!takeoff && !move.jump
          : move.jump && (x < 210 || frames < hold);
        frames = jump ? frames + 1 : 0;
        move = actions(1, 0, jump, false, move);
        const fire = next
          ? Math.abs(p.p.y + 2 - next.y) <= 14 && p.p.x < next.x
          : !p.ground &&
            p.v.y >= boost &&
            p.v.y < 135 &&
            p.p.x < a.reward.x - 75;
        g.step({ move, fire, aim: next ? 0 : Math.PI / 2 });
      }
      expect(g.taken.has(a.slot), a.name).toBe(true);
      expect(g.highPearls).toBe(1);
      expect(g.points).toBeGreaterThanOrEqual(2500);
      expect(g.falls).toBe(0);
    }
  },
  30000,
);

function stand(g: TourRun, b: Block) {
  const surface = g.map.terrain.solids.find((s) => s.block === b)!.top;
  g.player.spawn({ surface, s: b.w / 2 });
}
it("moves both pans under real player weight and resets the pair", () => {
  const g = new TourRun(6);
  const a = g.map.crossings[0]!,
    m = a.machines.find((m) => m.partner)!;
  const L = m.block,
    R = m.partner!;
  stand(g, L);
  for (let i = 0; i < 16; i++) g.step({ move: idle, fire: false });
  const t = g.player.time;
  expect(at(L, t).y - L.y).toBeGreaterThan(15);
  expect(at(R, t).y - R.y).toBeCloseTo(L.y - at(L, t).y);
  expect(g.player.ground?.surface.block).toBe(L);
  resetCrossings([a]);
  expect(at(L, t).y).toBe(L.y);
  expect(at(R, t).y).toBe(R.y);
});
it("sinks and recovers a raft when the rider jumps off", () => {
  const g = new TourRun(2),
    b = g.map.crossings[0]!.machines[0]!.block;
  stand(g, b);
  for (let t = 0; t < 18; t++) g.step({ move: idle, fire: false });
  expect(at(b, g.player.time).y - b.y).toBeGreaterThan(10);
  for (let t = 0; t < 26; t++)
    g.step({ move: actions(1, 0, true), fire: false });
  expect(Math.abs(at(b, g.player.time).y - b.y)).toBeLessThan(3);
});
it("drops the player from a cracked deck and makes it reusable", () => {
  const g = new TourRun(0),
    b = g.map.crossings[1]!.machines[0]!.block;
  stand(g, b);
  for (let t = 0; t < 35; t++) g.step({ move: idle, fire: false });
  expect(b.broken).toBe(true);
  expect(g.player.ground?.surface.block).not.toBe(b);
  for (let t = 0; t < 80; t++) g.step({ move: idle, fire: false });
  expect(g.player.ground).toBeTruthy();
  expect(b.broken).toBe(false);
});
it("requires both lamps, allows either order and closes the bridge after expiry", () => {
  const g = new TourRun(1),
    a = g.map.crossings.find((a) => a.lights.length)!;
  const deck = a.machines.find((m) => m.kind === "bridge")!.block;
  expect(g.map.hidden(a.slot)).toBe(true);
  expect(powerUp(a, 1)).toBe(false);
  expect(deck.broken).toBe(true);
  expect(powerUp(a, 0)).toBe(true);
  expect(deck.broken).toBe(false);
  expect(g.map.hidden(a.slot)).toBe(false);
  for (let i = 0; i < a.duration; i++) advanceCrossings([a], g.player, i);
  expect(deck.broken).toBe(true);
  expect(g.map.hidden(a.slot)).toBe(true);
  expect(powerUp(a, 0)).toBe(false);
  expect(powerUp(a, 1)).toBe(true);
});
it("warns before the steam jet can hurt a player at the nozzle", () => {
  const g = new TourRun(8),
    a = g.map.crossings.find((a) => a.vent)!;
  const q = a.vent!,
    start = 168 - (a.x % 168);
  g.player.p.x = q.x;
  g.player.p.y = q.y - 14;
  expect(ventPhase(a, start + 89)).toBe("cool");
  expect(ventPhase(a, start + 132)).toBe("warning");
  expect(advanceCrossings([a], g.player, start + 132).fire).toBe(false);
  expect(advanceCrossings([a], g.player, start + 133).fire).toBe(true);
  expect(advanceCrossings([a], g.player, start + 168).fire).toBe(false);
});
