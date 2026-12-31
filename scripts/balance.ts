import { pearlAttempt } from "../tests/unit/pearls.ts";
import { pilot } from "../tests/unit/pilot.ts";
import { TourRun } from "../src/tour/run.ts";
import { idle } from "../src/input/actions.ts";
import { region } from "../src/tour/atlas.ts";
import assert from "node:assert/strict";

const offsets = [-3, -2, -1, 0, 1, 2, 3];
const wins = offsets.map(() => 0);
const records = [];
for (let id = 0; id < 12; id++) {
  const act = region(id).acts[id % 2]!;
  for (let i = 0; i < 4; i++) {
    const base = pearlAttempt(id, i);
    assert(base.ok && base.first >= 0, base.a.name);
    const gap = offsets.map((d, index) => {
      const attempt = pearlAttempt(id, i, base.first + d);
      assert.equal(attempt.first, base.first + d);
      if (attempt.ok) wins[index]!++;
      return attempt.ok ? "+" : Math.round(attempt.nearest);
    });
    if (gap.some((x) => x !== "+")) console.log(base.a.name, gap.join(" "));
  }
  if (process.argv.includes("--jumps")) continue;
  const r = new TourRun(id);
  let prev = idle,
    arena = 0;
  for (let i = 0; i < 10000 && r.state !== "results"; i++) {
    if (r.boss && !arena) arena = r.time;
    const cmd = pilot(r, prev);
    prev = cmd.move;
    r.step(cmd);
  }
  assert.equal(r.state, "results", act);
  records.push({
    act,
    seconds: +(r.time / 60).toFixed(2),
    duel: arena ? +((r.time - arena) / 60).toFixed(2) : 0,
    falls: r.falls,
    hits: r.damage,
    pearls: r.highPearls,
    rank: r.rank,
  });
}
console.log(
  "Takeoff offsets:",
  offsets.join(", "),
  "\nSuccessful routes (out of 48):",
  wins.join(", "),
);
if (records.length) console.table(records);
