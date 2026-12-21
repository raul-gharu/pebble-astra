import { test, expect } from "vitest";
import { Run } from "../../src/systems/run";
import { section, track } from "../../src/levels/frostfall-coast/section";
import {
  coast,
  basinAt,
  shelves,
  loops,
} from "../../src/levels/frostfall-coast/geometry";
import { idle, actions } from "../../src/input/actions";
import { frame, iceState } from "../../src/physics/surfaces";
import { hazard } from "../../src/entities/machinery";
import { CoastCamera, sunset } from "../../src/render/camera";
import { steer } from "./traverse";

for (const mode of ["standard", "easy"] as const)
  for (const line of ["main", "high", "low", "mix", "secrets"] as const) {
    test(
      mode + " crosses the coast via " + line,
      () => {
        const g = new Run(section, mode, "test");
        const cam = new CoastCamera(),
          visited = new Set<string>(),
          inverted = new Set<number>(),
          secret = new Set<string>();
        let input = idle;
        let margin = Infinity,
          minX = Infinity,
          waterTicks = 0;
        while (
          g.status === "playing" &&
          !g.encounter &&
          g.progress.ticks < 10800
        ) {
          const p = g.player;
          input = steer(g, line, input);
          g.step(input);
          const { x, y } = p.p;
          const f = basinAt(x),
            e = p.ground?.surface;
          if (f && e?.branch === "upper") {
            visited.add(f.id + "-high");
            const s = shelves.find((s) => s.secret && s.path.edges[0] === e);
            if (s) secret.add(s.id);
          }
          if (f && p.swimming) {
            visited.add(f.id + "-low");
            waterTicks++;
          }
          if (e?.branch === "loop" && frame(e, p.ground!.s).n.y > 0.98)
            inverted.add(loops.findIndex((l) => Math.abs(x - l.x) < 90));
          cam.follow(p, p.p, 1000 / 60, false);
          margin = Math.min(margin, y - cam.y, 240 + cam.y - y);
          minX = Math.min(minX, x - cam.x, 424 + cam.x - x);
          if (g.progress.ticks % 360 === 0) {
            const resumed = Run.restore(section, g.snapshot());
            expect(resumed?.progress.score).toBe(g.progress.score);
            expect(resumed?.player.hearts).toBe(p.hearts);
          }
        }
        console.log(
          mode,
          line,
          (g.progress.ticks / 60).toFixed(2),
          "seconds",
          g.progress.gems,
          "stones",
          visited.size,
          "branches",
          inverted.size,
          "rings",
          secret.size,
          "pockets",
        );
        expect(g.phase).toBe("chase");
        expect(g.deaths).toBe(0);
        expect(g.progress.flags).toEqual([
          "flag-1",
          "flag-2",
          "flag-3",
          "flag-4",
        ]);
        expect(g.progress.ticks / 60).toBeGreaterThanOrEqual(120);
        expect(g.progress.ticks / 60).toBeLessThan(180);
        expect(margin).toBeGreaterThan(39);
        expect(minX).toBeGreaterThan(65);
        if (line === "main") expect(inverted.size).toBe(2);
        if (line === "low") expect(waterTicks).toBeGreaterThan(2400);
        if (line === "high" || line === "low" || line === "mix") {
          for (const [i, f] of coast.forks.entries()) {
            const choice =
              line === "mix" ? (i % 2 === 0 ? "high" : "low") : line;
            expect(visited.has(f.id + "-" + choice), f.id).toBe(true);
          }
          expect(inverted.size).toBe(0);
        }
        if (line === "secrets") expect(secret.size).toBeGreaterThanOrEqual(2);
      },
      15000,
    );
  }
test("collapsing bridges crack before opening, catch falls and reset", () => {
  for (const s of section.world.solids.filter((s) => s.block.cycle)) {
    const b = s.block;
    const g = new Run(section, "easy", "test");
    g.player.spawn({ surface: s.top, s: b.w / 2 });
    const states = new Set<string>();
    let dropped = false;
    for (let i = 0; i < b.cycle! + 1; i++) {
      const state = iceState(b, g.player.time);
      states.add(state);
      g.step(idle);
      if (g.player.p.y > 15) dropped = true;
    }
    expect(states.size).toBe(3);
    expect(dropped).toBe(true);
    expect(g.player.ground?.surface.branch).toBe("main");
    expect(g.deaths).toBe(0);
  }
});
test("warning windows and recovery are distinct from active harm", () => {
  for (const t of section.threats) {
    const cycle = Array.from({ length: 188 }, (_, n) =>
      hazard(t, n, "standard"),
    );
    expect(cycle.some((h) => h.warning && !h.live)).toBe(true);
    expect(cycle.some((h) => h.live)).toBe(true);
    expect(cycle.some((h) => !h.warning && !h.live)).toBe(true);
  }
  expect(sunset(0)).toBe(0);
  expect(sunset(40000)).toBeGreaterThan(sunset(36000));
  expect(sunset(45600)).toBe(1);
});
test("after knockback Pebble can start uphill from a small negative speed", () => {
  const g = new Run(section, "standard", "test");
  g.player.spawn(track(42144), -0.2);
  for (let n = 0; n < 90; n++) g.step(actions(1));
  expect(g.player.p.x).toBeGreaterThan(42200);
});

test("Continue during a loop returns to the bank without losing stones or farming rewards", () => {
  const game = new Run(section, "standard", "ice-ring");
  let input = idle;
  for (let t = 0; t < 3000; t++) {
    input = steer(game, "main", input);
    game.step(input);
    const support = game.player.ground;
    if (
      support?.surface.branch !== "loop" ||
      frame(support.surface, support.s).n.y < 0.9
    )
      continue;
    const stopped = Run.restore(section, game.snapshot())!;
    expect(stopped.player.ground?.surface.branch).toBe("main");
    expect(stopped.player.speed).toBe(0);
    expect(stopped.progress).toEqual(game.progress);
    expect(stopped.player.hearts).toBe(game.player.hearts);
    const target = loops[0]!.x + 260;
    for (let n = 0; n < 720 && stopped.player.p.x < target; n++)
      stopped.step(actions(1));
    expect(stopped.player.p.x).toBeGreaterThanOrEqual(target);
    expect(stopped.deaths).toBe(0);
    expect(new Set(stopped.progress.taken).size).toBe(
      stopped.progress.taken.length,
    );
    return;
  }
  throw Error("No inverted contact on the approach");
});

test.each([
  { name: "Frozen Hills", start: 15510 },
  { name: "pre-boss slope", start: 39120 },
])(
  "$name has a flat approach and one clean jump over the grinder and spikes",
  ({ start }) => {
    const gear = section.threats.find((t) => t.kind === "gear" && t.x > start)!;
    const spike = coast.spikes.find((x) => x > gear.x)!;
    const ridge = track(gear.x).surface;
    expect(gear.x - ridge.start.x).toBeGreaterThan(90);
    expect(ridge.k).toBe(0);
    expect(Math.cos(ridge.angle)).toBeCloseTo(1);
    expect(spike - gear.x).toBeGreaterThan(60);
    for (const mode of ["standard", "easy"] as const) {
      for (const lead of [90, 105, 120]) {
        const g = new Run(section, mode, "ridge");
        const p = g.player,
          hearts = p.hearts;
        p.spawn(track(start), 360);
        let input = idle;
        for (let i = 0; i < 250 && p.p.x < spike + 90; i++) {
          input = actions(1, 0, p.p.x >= gear.x - lead, false, input);
          g.step(input);
          // Clear the full extension at every phase, even if the blade is down.
          if (Math.abs(p.p.x - gear.x) < 17 + p.radius)
            expect(p.p.y + p.radius).toBeLessThan(gear.y - 35);
        }
        expect(p.p.x).toBeGreaterThanOrEqual(spike + 90);
        expect(p.hearts).toBe(hearts);
      }
    }
  },
);
