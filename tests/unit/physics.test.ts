import { describe, it, expect } from "vitest";
import { actions, idle, type Actions } from "../../src/input/actions";
import { Player, reaction } from "../../src/physics/controller";
import {
  Path,
  Terrain,
  at,
  frame,
  centre,
  type Contact,
} from "../../src/physics/surfaces";
import { dt, FixedClock } from "../../src/physics/clock";
import { sweepBox, sweepEdge, distance } from "../../src/physics/collision";
import { diff, dot, length } from "../../src/physics/math";
import { courses, createPlayer } from "../../src/lab/courses";
import { tuning as P, type Material } from "../../src/config/physics";
const right = actions(1);
const player = (id: number) => createPlayer(courses[id]!);
function run(p: Player, n: number, a: Actions = idle) {
  for (let i = 0; i < n; i++)
    p.step(i === 0 ? a : { ...a, pressJump: false, pressSlide: false });
}
function flat(v = 0, m: Material = "snow") {
  const path = new Path("ground", -2000, 0).line(4000, m);
  const p = new Player(new Terrain([path]), { x: 0, y: 0 });
  p.spawn({ surface: path.edges[0]!, s: 2000 }, v);
  return p;
}
describe("P01 momentum", () => {
  it("accelerates gradually, skids, reverses and never charges", () => {
    const p = flat();
    run(p, 100, actions(0, 0, false, true));
    expect(p.speed).toBe(0);
    p.step(right);
    expect(p.speed).toBeCloseTo(8);
    run(p, 90, right);
    expect(p.speed).toBe(P.run);
    p.step(actions(-1));
    expect(p.pose).toBe("skid");
    run(p, 55, actions(-1));
    expect(p.speed).toBeLessThan(0);
  });
  it("coasts by material and retains earned speed", () => {
    const ice = flat(510, "ice"),
      snow = flat(510),
      rock = flat(510, "rock");
    for (const p of [ice, snow, rock]) run(p, 30, actions(1, 0, false, true));
    expect(ice.speed).toBeCloseTo(500);
    expect(snow.speed).toBeLessThan(ice.speed);
    expect(rock.speed).toBeLessThan(snow.speed);
    ice.step(right);
    expect(ice.speed).toBeGreaterThan(498);
  });
});
describe("P02 slope frames", () => {
  it.each([5, 6, 7])(
    "joins both directions and gains then spends energy, course %i",
    (n) => {
      const p = player(n);
      for (const e of p.world.edges) {
        if (e.next) {
          for (const r of [8, 13]) {
            const a = centre({ surface: e, s: e.length }, r),
              b = centre({ surface: e.next, s: 0 }, r);
            expect(length(diff(a, b))).toBeLessThan(1e-7);
          }
        }
      }
      run(p, 85, right);
      let peak = 0;
      for (let i = 0; i < 100; i++) {
        p.step();
        peak = Math.max(peak, p.speed);
      }
      expect(peak).toBeGreaterThan(400);
      expect(p.speed).toBeLessThan(peak - 60);
    },
  );
  it("reverses in a halfpipe and launches on a convex crest", () => {
    const p = player(8);
    run(p, 60);
    expect(p.speed).toBeLessThan(0);
    const q = player(9);
    run(q, 115, right);
    expect(q.lastEvent).toBe("detach");
    expect(q.ground).toBeNull();
    expect(q.v.y).toBeLessThan(0);
  });
});
describe("P03 loop contact", () => {
  it.each([
    [0, 1],
    [2, -1],
  ] as const)(
    "follows all four quadrants with continuous speed on course %i",
    (n, x) => {
      const p = player(n),
        seen = new Set<string>();
      let top = false;
      for (let i = 0; i < 205; i++) {
        const before = p.p;
        p.step(actions(x));
        expect(length(diff(before, p.p))).toBeLessThanOrEqual(
          P.limit * dt + 0.001,
        );
        const c = p.ground!;
        expect(c).toBeTruthy();
        if (c.surface.branch === "loop") {
          seen.add(c.surface.id);
          const f = frame(c.surface, c.s);
          expect(dot(diff(p.p, f.point), f.n)).toBeCloseTo(p.radius);
          if (f.n.y > 0.99) top = true;
          expect(reaction(c, p.radius, p.speed)).toBeGreaterThan(0);
        }
      }
      expect(top).toBe(true);
      expect([...seen]).toEqual(
        (n === 0 ? [5, 6, 7, 8] : [8, 7, 6, 5]).map((i) => "runway-" + i),
      );
      expect(p.ground?.surface.id).toBe(n === 0 ? "runway-9" : "runway-4");
    },
  );
  it("detaches at low speed and recovers on the approach", () => {
    const p = player(1);
    run(p, 34);
    expect(p.lastEvent).toBe("detach");
    expect(p.ground).toBeNull();
    run(p, 40);
    expect(p.ground?.surface.id).toBe("runway-4");
  });
  it("can jump away along the local normal", () => {
    const p = player(0);
    run(p, 160, right);
    const c = p.ground!,
      f = frame(c.surface, c.s);
    const v = p.v;
    p.step(actions(1, 0, true));
    expect(p.ground).toBeNull();
    expect(dot(diff(p.v, v), f.n)).toBeGreaterThan(315);
  });
  it("changes reaction sign at the physical top threshold", () => {
    const c: Contact = { surface: player(0).world.edges[7]!, s: 0 };
    expect(reaction(c, 13, Math.sqrt(P.gravity * 63))).toBeCloseTo(0);
    expect(reaction(c, 13, 250)).toBeLessThan(0);
  });
});
describe("P04 collision", () => {
  it("sweeps a thin obstacle, rounded corner and initial penetration", () => {
    const b = { x: 20, y: 0, w: 1, h: 30 };
    expect(sweepBox({ x: 0, y: 10 }, { x: 800, y: 0 }, 8, b)?.u).toBeCloseTo(
      12 / 800,
    );
    const hit = sweepBox({ x: 0, y: -20 }, { x: 40, y: 40 }, 8, b)!;
    expect(hit.n.x).toBeCloseTo(-Math.SQRT1_2);
    expect(sweepBox({ x: 20, y: 10 }, { x: 0, y: 0 }, 8, b)?.push).toBe(8);
    const edge = new Path("floor", 0, 0).line(80).edges[0]!;
    expect(
      sweepEdge(edge, { x: 20, y: -60 }, { x: 0, y: 200 }, 13)?.u,
    ).toBeCloseTo(47 / 200);
  });
  it("stops at the wall at safety cap and holds position", () => {
    const p = player(11);
    p.spawn({ surface: p.ground!.surface, s: 430 }, 720);
    run(p, 90, right);
    expect(p.p.x).toBeCloseTo(439, 2);
    expect(p.speed).toBe(0);
  });
  it("does not cross a thin ceiling or jitter after landing", () => {
    const p = player(11);
    p.spawn({ surface: p.ground!.surface, s: 250 });
    for (let i = 0; i < 70; i++) {
      p.step(actions(0, 0, true, false, i ? idleHeld : idle));
      expect(p.p.y).toBeGreaterThanOrEqual(-53.001);
    }
    expect(p.p.y).toBe(-13);
  });
  it("stays tucked until clearance and can move out from a stop", () => {
    const p = player(10);
    run(p, 55, right);
    run(p, 35, actions(1, 0, false, true));
    run(p, 10, right);
    expect(p.sliding).toBe(true);
    p.speed = 0;
    run(p, 120, right);
    expect(p.p.x).toBeGreaterThan(612);
    expect(p.sliding).toBe(false);
  });
  it("lands on the moving one-way lift and rides a full cycle", () => {
    const p = new Player(player(13).world, { x: 300, y: -150 });
    run(p, 45);
    expect(p.ground?.surface.id).toBe("lift");
    for (let i = 0; i < 190; i++) {
      p.step();
      expect(p.p.y).toBeCloseTo(at(p.world.solids[0]!.block, p.time).y - 13);
    }
  });
  it("allows upward passage through the lift", () => {
    const p = player(13);
    p.spawn({ surface: p.ground!.surface, s: 295 });
    run(p, 17, idleHeld);
    expect(p.p.y).toBeLessThan(-64);
  });
});
const idleHeld = actions(0, 0, true);
describe("P05 aerial actions", () => {
  it("supports variable height, held slide lockout, one fresh dive and landing", () => {
    const p = flat(240),
      q = flat(240);
    run(p, 15, idleHeld);
    q.step(idleHeld);
    run(q, 14);
    expect(p.p.y).toBeLessThan(q.p.y - 25);
    const z = flat(300);
    const slide = actions(1, 0, false, true);
    z.step(slide);
    run(z, 8, actions(1, 0, true, true, slide));
    expect(z.dive).toBe(false);
    z.step(right);
    z.step(slide);
    expect(z.dive).toBe(true);
    const x = z.v.x;
    z.step(right);
    z.step(slide);
    expect(z.v.x).toBeCloseTo(x);
    run(z, 15, slide);
    expect(z.pose).toBe("slide");
  });
  it("accepts a late jump and rejects an expired coyote window", () => {
    for (const n of [4, 9]) {
      const p = flat(260);
      p.spawn({ surface: p.ground!.surface, s: 3999 }, 260);
      run(p, n, right);
      p.step(idleHeld);
      expect(p.v.y < 0).toBe(n === 4);
    }
  });
  it("buffers a jump shortly before contact", () => {
    const p = new Player(flat().world, { x: 0, y: -29 });
    p.v.y = 200;
    run(p, 6, idleHeld);
    expect(p.v.y).toBeLessThan(-300);
  });
});
describe("P06 water", () => {
  it("supports diagonal swim, unlimited time, drag, hysteresis and a breach", () => {
    const p = player(12);
    run(p, 70, right);
    expect(p.swimming).toBe(true);
    run(p, 20, actions(1, 1));
    expect(p.v.y).toBeGreaterThan(80);
    expect(length(p.v)).toBeLessThanOrEqual(300.001);
    run(p, 3600);
    expect(p.hearts).toBe(3);
    expect(p.swimming).toBe(true);
    for (let i = 0; i < 100 && p.swimming; i++) p.step(actions(0, -1));
    expect(p.swimming).toBe(false);
    expect(p.v.y).toBeLessThan(-290);
    run(p, 10);
    expect(p.swimming).toBe(false);
  });
});
describe("P07 timing and stress", () => {
  it("produces identical snapshots at 30/60/120 Hz and bounds backlog", () => {
    const results = [30, 60, 120].map((hz) => {
      const p = player(0),
        clock = new FixedClock();
      for (let i = 0; i < 4 * hz; i++)
        clock.advance(1 / hz, () => p.step(right));
      expect(p.tick).toBe(240);
      const pos = p.p;
      clock.advance(10, () => p.step(right));
      expect(p.tick).toBe(245);
      clock.reset();
      clock.advance(0, () => p.step());
      expect(p.tick).toBe(245);
      return pos;
    });
    expect(results[0]).toEqual(results[1]);
    expect(results[1]).toEqual(results[2]);
  });
  it("stays finite under seeded direction changes on every fixture", () => {
    let seed = 124;
    for (const c of courses) {
      const p = createPlayer(c);
      let a = idle;
      for (let i = 0; i < 700; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        a = actions(
          Math.round(Math.sin(i / 68)),
          Math.round(Math.cos(i / 65)),
          seed % 44 < 2,
          seed % 27 < 12,
          a,
        );
        p.step(a);
        if (!Number.isFinite(p.p.x + p.p.y + p.v.x + p.v.y))
          throw Error(c.name);
      }
    }
  });
  it("hits moving hazards and respects two seconds of protection", () => {
    const danger = {
      id: "press",
      x: 60,
      y: -90,
      w: 40,
      h: 35,
      motion: { travel: { x: 0, y: 42 }, period: 1 },
    };
    const p = new Player(
      new Terrain([new Path("test", 0, 0).line(400)], [], [], [danger]),
      { x: 80, y: -13 },
    );
    expect(distance(p.p, danger)).toBeGreaterThan(13);
    run(p, 16);
    expect(p.hearts).toBe(2);
    run(p, 90);
    expect(p.hearts).toBe(2);
  });
});
describe("additional contact regressions", () => {
  it("does not creep while stationary on a gentle grade", () => {
    const path = new Path("mild", 0, 0, 0.08).line(200);
    const p = new Player(new Terrain([path]), { x: 0, y: 0 });
    p.spawn({ surface: path.edges[0]!, s: 50 });
    run(p, 600);
    expect(p.ground!.s).toBe(50);
  });
  it("holds a slide around the loop without losing the contact offset", () => {
    const p = player(0);
    run(p, 50, right);
    run(p, 130, actions(1, 0, false, true));
    expect(p.sliding).toBe(true);
    expect(p.ground?.surface.branch).toBe("loop");
    expect(p.radius).toBe(8);
    expect(p.p.y).toBeLessThan(112);
    run(p, 30, actions(1, 0, false, true));
    expect(p.ground?.surface.branch).toBe("exit");
  });
  it("swims in each cardinal direction and can launch by jumping near the surface", () => {
    const world = new Terrain([], [], [{ x: 0, y: 0, w: 500, h: 500 }]);
    for (const [x, y] of [
      [1, 0],
      [-1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      const p = new Player(world, { x: 250, y: 250 });
      run(p, 30, actions(x, y));
      expect(dot(p.v, { x, y })).toBeGreaterThan(175);
    }
    const p = new Player(world, { x: 100, y: 10 });
    p.step();
    p.step(idleHeld);
    expect(p.swimming).toBe(false);
    expect(p.v.y).toBeLessThan(-290);
  });
  it("carries the player sideways and adds ferry velocity to the jump", () => {
    const p = new Player(player(13).world, { x: 550, y: -110 });
    run(p, 20);
    const c = p.ground!;
    expect(c.surface.id).toBe("ferry");
    const start = p.p.x;
    // Relative landing speed decays under rock friction before matching the deck.
    expect(p.speed).toBeLessThan(0);
    run(p, 20);
    expect(p.speed).toBe(0);
    expect(p.p.x).toBeGreaterThan(start + 10);
    const deck = p.world.solids[1]!.block;
    const before = at(deck, p.time);
    const dx = at(deck, p.time + dt).x - before.x;
    const x = p.p.x;
    p.step();
    expect(p.p.x - x).toBeCloseTo(dx, 7);
    const inherited = p.v.x;
    expect(inherited).toBeGreaterThan(50);
    p.step(idleHeld);
    expect(p.v.x).toBeCloseTo(inherited, 6);
  });
});
