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
import { pearlAttempt } from "./pearls.ts";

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

it.each(ids)(
  "can collect all four individual high pearls in act %i",
  (id) => {
    for (let i = 0; i < 4; i++) {
      const { g, a } = pearlAttempt(id, i);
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
