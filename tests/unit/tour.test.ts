import { it, expect } from "vitest";
import { actions, idle } from "../../src/input/actions.ts";
import { Player } from "../../src/physics/controller.ts";
import { TourRun } from "../../src/tour/run.ts";
import { regions } from "../../src/tour/atlas.ts";
import { octant } from "../../src/tour/combat.ts";
import { Progress } from "../../src/tour/progress.ts";
import { soundtrack } from "../../src/tour/music.ts";

// No position writes, shortcuts or damage exemptions. Use the same actions
// as the player, through both checkpoints and all three shield cycles.
it.each(Array.from({ length: 12 }, (_, i) => i))(
  "completes act %i by input",
  (id) => {
    const r = new TourRun(id);
    let move = idle,
      loops = 0;
    const phases = new Set<number>();
    for (let i = 0; i < 6500 && r.state !== "results"; i++) {
      const p = r.player,
        x = p.p.x;
      const wall = r.map.blocks.some(
        (b) => !b.oneWay && b.h === 35 && x > b.x - 55 && x < b.x + b.w + 12,
      );
      const jump = r.map.features.some(
        (f) =>
          (f.kind === "spikes" || f.kind === "beam") &&
          x >= f.x - 92 &&
          x < f.x + 50,
      );
      const b = r.boss;
      if (b) phases.add(b.phase);
      move = actions(
        b ? (x - r.map.finish > 42 ? -1 : 0) : 1,
        0,
        b ? (b.age > 42 && b.age < 60) || (b.age > 120 && b.age < 145) : jump,
        wall,
        move,
      );
      r.step({ move, fire: true, aim: 0 });
      if (p.ground?.surface.branch === "loop") loops++;
    }
    expect(r.state).toBe("results");
    expect(r.flag).toBe(2);
    expect(r.fish).toBeGreaterThan(40);
    expect(loops).toBeGreaterThan(25);
    expect(r.falls).toBe(0);
    expect([...phases]).toEqual(id % 2 ? [1, 2, 3] : []);
    if (id % 2) expect(r.boss?.hp).toBe(0);
    const old = new Progress(() => JSON.stringify({ resume: r.checkpoint }));
    expect(old.resume).toEqual(r.checkpoint);
    const restored = new TourRun(id, false, old.resume);
    expect(restored.taken.size).toBe(r.checkpoint.collected.length);
    expect(restored.player.p.x).toBeCloseTo(r.map.flags[1]!);
  },
  30000,
);
it.each([0, 2, 4])(
  "returns from the lower channel in act %i",
  (id) => {
    const r = new TourRun(id),
      lake = r.map.lakes[0]!,
      gate = r.map.features.find((e) => e.kind === "grate")!;
    let wet = 0,
      low = 0;
    for (let t = 0; t < 3200 && r.player.p.x < lake.end + 100; t++) {
      const x = r.player.p.x;
      const down = x >= gate.x - 10 && x < gate.x + 180;
      r.step({ move: actions(1, down ? 1 : 0), fire: true, aim: 0 });
      if (r.player.swimming) wet++;
      low = Math.max(low, r.player.p.y);
    }
    expect(low).toBeGreaterThan(90);
    expect(wet > 60).toBe(lake.wet);
    expect(r.player.swimming).toBe(false);
    expect(r.player.p.x).toBeGreaterThan(lake.end);
  },
  20000,
);
it("launches from a vertical surface", () => {
  const g = new TourRun(0).map,
    b = g.blocks.find((b) => b.h === 122)!;
  const p = new Player(g.terrain, { x: b.x - 19, y: b.y + 34 });
  p.wallJumps = true;
  p.v.x = 355;
  p.step(actions(1));
  p.step(actions(1));
  p.step(actions(1, 0, true));
  expect(p.v.x).toBeLessThan(-180);
  expect(p.v.y).toBeLessThan(-370);
});
it("fires into each octant, charges, dashes and fires in mid-air", () => {
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    expect(Math.cos(octant(Math.cos(a), Math.sin(a), 1) - a)).toBeCloseTo(1);
  }
  const g = new TourRun(0);
  let move = idle;
  for (let i = 0; i < 40; i++) {
    move = actions(1, 0, false, i >= 7, move);
    g.step({ move, fire: true });
  }
  expect(g.charge).toBeGreaterThan(18);
  expect(g.bullets.length).toBeGreaterThan(0);
  g.step({ move: actions(1, 0, false, false, move), fire: true });
  expect(g.player.speed).toBeGreaterThan(500);
  expect(g.dash).toBeGreaterThan(0);
  for (let i = 0; i < 12; i++)
    g.step({ move: actions(1, -1, true), fire: true });
  expect(g.player.ground).toBeFalsy();
  expect(g.bullets.some((b) => b.dy < 0)).toBe(true);
});
it("rejects corrupt data and rolls a death back to the last snapshot", () => {
  const bad = new TourRun(0).checkpoint;
  expect(
    new Progress(() => JSON.stringify({ resume: { ...bad, broken: [9999] } }))
      .resume,
  ).toBeUndefined();
  expect(new Progress(() => "{").resume).toBeUndefined();
  const game = new TourRun(0);
  for (let i = 0; i < 42; i++) game.step({ move: actions(1), fire: false });
  expect(game.fish).toBeGreaterThan(0);
  game.player.hearts = 1;
  for (let t = 0; t < 150 && game.state === "active"; t++)
    game.step({ move: actions(1), fire: false });
  expect(game.state).toBe("respawn");
  for (let i = 0; i < 52; i++) game.step({ move: idle, fire: false });
  expect([game.player.hearts, game.fish, game.falls, game.state]).toEqual([
    5,
    0,
    1,
    "active",
  ]);
});
it("produces six distinct finite music loops with headroom", () => {
  const signatures = new Set<string>();
  const ctx = {
    createBuffer: (_n: number, size: number) => {
      const data = new Float32Array(size);
      return { getChannelData: () => data };
    },
  } as unknown as AudioContext;
  for (const [i] of regions.entries()) {
    const a = soundtrack(ctx, i).getChannelData(0);
    let peak = 0;
    for (const x of a) peak = Math.max(peak, Math.abs(x));
    expect(peak).toBeGreaterThan(0.18);
    expect(peak).toBeLessThan(1);
    signatures.add(a.slice(100, 111).join(","));
  }
  expect(signatures.size).toBe(6);
}, 15000);

it.each(Array.from({ length: 12 }, (_, i) => i))(
  "paces temporary powers across act %i",
  (id) => {
    const { loot, flags } = new TourRun(id).map;
    const powers = loot
      .filter((o) => ["triple", "rapid", "shield"].includes(o.kind))
      .sort((a, b) => a.x - b.x);
    expect(powers.map((o) => o.kind).sort()).toEqual([
      "rapid",
      "shield",
      "triple",
    ]);
    expect(powers[0]!.x).toBeGreaterThan(flags[0]!);
    expect(powers[1]!.kind).toBe("shield");
    expect(powers[2]!.x).toBeGreaterThan(flags[1]!);
    for (let i = 1; i < powers.length; i++)
      expect(powers[i]!.x - powers[i - 1]!.x).toBeGreaterThanOrEqual(3000);
    expect(loot.filter((o) => o.x < 1200)).toHaveLength(id ? 10 : 6);
  },
);
it("keeps collected IDs for retired v1 pickups without consuming a new upgrade", () => {
  const r = new TourRun(0);
  const resume = { ...r.checkpoint, flag: 1, fish: 1, collected: [0, 6] };
  const restored = new Progress(() => JSON.stringify({ resume }));
  expect(restored.resume).toEqual(resume);
  const current = new TourRun(0, false, restored.resume);
  expect(current.map.loot.some((o) => o.slot === 6)).toBe(false);
  expect(
    current.taken.has(current.map.loot.find((o) => o.kind === "rapid")!.slot),
  ).toBe(false);
});
