import { duel } from "./duel";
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
      const input = b
        ? duel(r, move)
        : { move: actions(1, 0, jump, wall, move), fire: true, aim: 0 };
      move = input.move;
      r.step(input);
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
it.each(Array.from({ length: 12 }, (_, i) => i))(
  "returns from each lower channel in act %i",
  (id) => {
    const r = new TourRun(id),
      lakes = r.map.lakes,
      gates = r.map.features.filter((e) => e.kind === "grate"),
      last = lakes.at(-1)!,
      visits = lakes.map(() => ({ wet: 0, low: 0 }));
    let move = idle;
    for (let t = 0; t < 5600 && r.player.p.x < last.end + 100; t++) {
      const x = r.player.p.x;
      const down = gates.some((gate) => x >= gate.x - 10 && x < gate.x + 180);
      const wall = r.map.blocks.some(
        (b) => !b.oneWay && b.h === 35 && x > b.x - 55 && x < b.x + b.w + 12,
      );
      const jump = r.map.features.some(
        (f) =>
          (f.kind === "spikes" || f.kind === "beam") &&
          x >= f.x - 92 &&
          x < f.x + 50,
      );
      move = actions(1, down ? 1 : 0, jump, wall, move);
      r.step({ move, fire: true, aim: 0 });
      lakes.forEach((lake, i) => {
        if (x < lake.start || x > lake.end) return;
        const visit = visits[i]!;
        if (r.player.swimming) visit.wet++;
        visit.low = Math.max(visit.low, r.player.p.y);
      });
    }
    visits.forEach(({ low, wet }, i) => {
      expect(low).toBeGreaterThan(90);
      expect(wet > 60).toBe(lakes[i]!.wet);
    });
    expect(r.falls).toBe(0);
    expect(r.player.swimming).toBe(false);
    expect(r.player.p.x).toBeGreaterThan(last.end);
  },
  20000,
);
it("stops a downward shot at the track with a visible, audible impact", () => {
  const r = new TourRun(0);
  r.step({ move: idle, fire: true, aim: Math.PI / 2 });
  expect(r.bullets).toHaveLength(1);
  expect(r.bullets[0]!.age).toBe(0);
  expect(r.echoes.some((e) => e.kind === "hit")).toBe(true);
  expect(r.events).toContain("ping");
});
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

it.each(
  regions.flatMap((_, w) =>
    [w * 2, w * 2 + 1].flatMap((id) =>
      new TourRun(id).map.galleries.map((_, channel) => ({ id, channel })),
    ),
  ),
)(
  "uses the bullseye and lands on pearl gallery $channel in act $id",
  ({ id, channel }) => {
    const r = new TourRun(id),
      lake = r.map.lakes[channel]!,
      relay = r.map.galleries[channel]!;
    expect(relay.decks.every((d) => d.broken)).toBe(true);
    let a = idle,
      jump = -100,
      landed = false;
    for (let tick = 0; tick < 5200 && !r.taken.has(relay.prize); tick++) {
      const x = r.player.p.x;
      if (jump < 0 && x > lake.start + 218) jump = tick;
      const slide = r.map.blocks.some(
        (b) => !b.oneWay && b.h === 35 && x > b.x - 55 && x < b.x + b.w + 12,
      );
      const obstacle = r.map.features.some(
        (f) =>
          (f.kind === "spikes" || f.kind === "beam") &&
          x >= f.x - 92 &&
          x < f.x + 50,
      );
      a = actions(1, 0, tick - jump < 32 || obstacle, slide, a);
      r.step({ move: a, fire: true, aim: 0 });
      if (r.player.ground?.surface.block === relay.decks[0]) landed = true;
    }
    expect(relay.lit).toBe(true);
    expect(landed).toBe(true);
    expect(r.taken.has(relay.prize)).toBe(true);
    expect(r.falls).toBe(0);
  },
  15000,
);

it("rear fire preserves direction and down fire cannot sustain flight", () => {
  const r = new TourRun(0);
  for (let i = 0; i < 20; i++) r.step({ move: actions(1), fire: false });
  const before = r.player.speed;
  r.step({ move: actions(1), fire: true, aim: Math.PI });
  expect(r.player.speed).toBeGreaterThan(before + 30);
  expect(r.player.facing).toBe(1);
  expect(r.bullets.some((s) => s.dx < 0)).toBe(true);
  const jump = new TourRun(0);
  jump.gun = "rapid";
  jump.power = 300;
  let prev = idle,
    volleys = 0,
    impulses = 0,
    land = false;
  for (let tick = 0; tick < 115; tick++) {
    prev = actions(0, 1, true, false, prev);
    jump.step({ move: prev, fire: true, aim: Math.PI / 2 });
    if (jump.events.includes("fire")) volleys++;
    if (jump.events.includes("kick")) impulses++;
    if (jump.player.ground) {
      land = true;
      break;
    }
  }
  expect(land).toBe(true);
  expect(impulses).toBe(2);
  expect(volleys).toBeGreaterThan(3);
  expect(jump.kicks).toBe(2);
});

it("buffers jump and fire during impact freeze without stopping the trial clock", () => {
  const r = new TourRun(0, true);
  r.stop = 2;
  const a = actions(0, 0, true);
  r.step({ move: a, fire: true, aim: Math.PI });
  r.step({ move: actions(0, 0, true, false, a), fire: false });
  expect(r.player.ground).toBeTruthy();
  r.step({ move: actions(0, 0, true, false, a), fire: false });
  expect(r.player.ground).toBeFalsy();
  expect(r.time).toBe(3);
  expect(r.bullets.some((s) => s.dx < 0)).toBe(true);
});

it.each([1, 3, 5, 7, 9, 11])(
  "denies the fire-only clear in act %i",
  (id) => {
    const g = new TourRun(id);
    let prev = idle;
    for (let i = 0; i < 6200 && !g.boss; i++) {
      const x = g.player.p.x;
      const jump = g.map.features.some(
        (f) =>
          ["spikes", "beam"].includes(f.kind) && x >= f.x - 92 && x < f.x + 50,
      );
      const slide = g.map.blocks.some(
        (k) => !k.oneWay && k.h === 35 && x > k.x - 55 && x < k.x + k.w + 12,
      );
      prev = actions(1, 0, jump, slide, prev);
      g.step({ move: prev, fire: true });
    }
    expect(g.boss?.hp).toBe(15);
    for (let i = 0; i < 1400 && g.state === "active"; i++)
      g.step({ move: idle, fire: true });
    expect(g.boss?.hp).toBe(15);
    expect(g.rank).not.toBe("S");
  },
  30000,
);
it("requires skill, pace and clean play for S and validates the saved counters", () => {
  const g = new TourRun(0, true);
  expect(g.rank).not.toBe("S");
  g.moves = 3;
  g.fast = 90;
  expect(g.rank).toBe("S");
  g.damage = 1;
  expect(g.rank).toBe("A");
  const resume = { ...g.checkpoint, moves: 3, fast: 90, damage: 1 };
  const again = new Progress(() => JSON.stringify({ resume }));
  expect(new TourRun(0, true, again.resume).rank).toBe("A");
  for (const bad of [{ moves: 32 }, { fast: -1 }, { damage: 1.5 }])
    expect(
      new Progress(() => JSON.stringify({ resume: { ...resume, ...bad } }))
        .resume,
    ).toBeUndefined();
});
