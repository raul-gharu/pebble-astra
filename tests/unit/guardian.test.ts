import { expect, it } from "vitest";
import { idle } from "../../src/input/actions.ts";
import { TourRun } from "../../src/tour/run.ts";
import { Progress } from "../../src/tour/progress.ts";
import { intersects, pattern } from "../../src/tour/signatures.ts";
import { duel } from "./duel.ts";
import { pearlAttempt } from "./pearls.ts";

it.each([1, 3, 5, 7, 9, 11])(
  "practice %i: live hazards, two guard resets, no saved progress",
  (act) => {
    const record = new TourRun(0).checkpoint;
    const progress = new Progress(() => JSON.stringify({ resume: record }));
    const g = new TourRun(act, false, undefined, true);
    let prev = idle;
    const warnings = new Set<number>(),
      attacks = new Set<number>();
    for (let tick = 0; tick < 4200 && g.state !== "results"; tick++) {
      const cmd = duel(g, prev);
      prev = cmd.move;
      g.step(cmd);
      const b = g.boss!;
      if (b.transition) {
        expect(b.open).toBe(false);
        expect(g.pad).toBeUndefined();
        if (b.zones.some((z) => !z.live)) warnings.add(b.phase);
        if (b.zones.some((z) => z.live)) {
          expect(warnings.has(b.phase)).toBe(true);
          attacks.add(b.phase);
        }
      }
      if (tick % 120 === 0) progress.save(g);
    }
    expect([...attacks]).toEqual([2, 3]);
    expect(g.state).toBe("results");
    progress.save(g);
    expect(progress.resume).toEqual(record);
    expect(progress.stored).toBe(true);
    expect(progress.records.size).toBe(0);
  },
);
it("phase warnings have no hitbox; crouching fits under the polarity beam", () => {
  const forecast = pattern(5, 2, 111, 32).find((z) => z.y === -136)!;
  expect(intersects(forecast, 110, -13, false)).toBe(false);
  const beam = pattern(5, 2, 136, 32)[0]!;
  expect(intersects(beam, 110, -13, false)).toBe(true);
  expect(intersects(beam, 110, -8, true)).toBe(false);
});
it("practice respawn resets the guardian rather than returning to the campaign", () => {
  const g = new TourRun(5, false, undefined, true);
  for (let i = 0; i < 4500 && !g.falls; i++)
    g.step({ move: idle, fire: false });
  expect(g.falls).toBe(1);
  for (let i = 0; i < 51; i++) g.step({ move: idle, fire: false });
  expect(g.state).toBe("active");
  expect(g.player.hearts).toBe(5);
  expect(g.boss?.hp).toBe(15);
  expect(g.player.p.x).toBeGreaterThan(g.map.finish);
});
it.each([
  [5, 2],
  [7, 3],
  [8, 0],
])("early and late launches work at tight crossing %i/%i", (id, i) => {
  const origin = pearlAttempt(id, i).first;
  for (let d = -2; d <= 2; d++) {
    const attempt = pearlAttempt(id, i, origin + d);
    expect(attempt.first).toBe(origin + d);
    expect(attempt.ok, attempt.a.name + " offset " + d).toBe(true);
  }
});
