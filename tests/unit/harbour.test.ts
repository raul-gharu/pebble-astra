import { expect, test } from "vitest";
import { steer } from "./traverse";
import { actions, idle, type Actions } from "../../src/input/actions";
import { section } from "../../src/levels/frostfall-coast/section";
import { Run } from "../../src/systems/run";
import { Saves } from "../../src/systems/storage";
import { points, rules, type Mode } from "../../src/config/rules";
import { coreContact, harbour, Harbour, stages } from "../../src/boss/harbour";
import { Player } from "../../src/physics/controller";
import type { Snapshot } from "../../src/systems/progress";
const modes: Mode[] = ["standard", "easy"];
const hazards = [...harbour.chase.grinders, ...harbour.chase.shots];
function pilot(g: Run, a: Actions) {
  const x = g.player.p.x,
    e = g.encounter;
  if (!e) return steer(g, "main", a);
  if (e.phase === "chase")
    return actions(
      1,
      0,
      hazards.some((k) => x > k - 115 && x < k + 60),
      false,
      a,
    );
  const open = e.state === "exposed";
  return actions(
    open ? 1 : x > 34 ? -1 : 0,
    0,
    e.state === "tell" && e.age < 46 && x < 109,
    open && x > 142 && x < 255,
    a,
  );
}
function play(g: Run, until: (r: Run) => boolean, n = 15000) {
  let a = idle;
  for (let i = 0; i < n && !until(g); i++) {
    a = pilot(g, a);
    g.step(a);
  }
  expect(until(g)).toBe(true);
}
function tick(g: Run, n: number) {
  for (let i = 0; i < n; i++) g.step(idle);
}
function restore(s: Snapshot) {
  const g = Run.restore(section, JSON.parse(JSON.stringify(s)))!;
  expect(g.snapshot()).toEqual(s);
  expect(g.player.v.x).toBe(0);
  expect(g.encounter?.missiles).toEqual([]);
  return g;
}
function enter(mode: Mode) {
  const g = new Run(section, mode, "coast-to-core");
  play(g, (r) => r.phase === "chase");
  return g;
}
test.each(modes)(
  "B01 B02 S01 complete %s from spawn using player input, with safe saves at each hit",
  (mode) => {
    const g = enter(mode),
      chase = g.progress.ticks,
      prior = g.progress.score;
    const save = g.snapshot()!;
    const standing = restore(save);
    tick(standing, 60 * 35);
    expect(standing.phase).toBe("chase");
    expect(standing.player.hearts).toBe(save.hearts);
    play(g, (r) => r.phase === "arena", 2400);
    const ring = g.progress.ticks;
    expect((ring - chase) / 60).toBeGreaterThanOrEqual(15);
    expect((ring - chase) / 60).toBeLessThanOrEqual(30);
    const e = g.encounter!;
    tick(g, 300);
    expect(e.state).toBe("tell");
    expect(g.progress.ticks).toBe(ring);
    const patterns = new Set();
    let a = idle,
      windows = 0;
    for (let i = 0; i < 6000 && e.state !== "defeat"; i++) {
      const before = e.state,
        hits = e.hits;
      patterns.add(e.pattern);
      a = pilot(g, a);
      g.step(a);
      if (e.state === "exposed" && before !== "exposed") windows++;
      if (e.hits !== hits) {
        expect(before).toBe("exposed");
        expect(e.hits).toBe(hits + 1);
        expect(windows).toBe(e.hits);
        if (e.hits < 5) {
          expect(e.state).toBe("hurt");
          expect(g.progress.score).toBe(prior);
          const back = restore(g.snapshot()!);
          expect(back.encounter?.state).toBe("entrance");
          expect(back.encounter?.hits).toBe(e.hits);
          if (hits === 3) {
            play(back, (r) => r.status === "finished", 2000);
            expect(back.progress.score).toBe(prior + points.boss);
          }
        }
      }
    }
    expect(patterns).toEqual(new Set(["sweep", "volley", "drill"]));
    expect(e.state).toBe("defeat");
    expect(e.hits).toBe(5);
    expect(e.missiles).toEqual([]);
    expect(g.snapshot()).toBeNull();
    const end = g.progress.ticks;
    expect((end - ring) / 60).toBeGreaterThanOrEqual(45);
    expect((end - ring) / 60).toBeLessThanOrEqual(90);
    g.pause();
    g.restart();
    tick(g, 500);
    expect(e.age).toBe(0);
    g.resume();
    tick(g, 1000);
    expect(g.status).toBe("finished");
    expect(g.progress.ticks).toBe(end);
    expect(g.progress.score).toBe(prior + 1000);
    expect(g.snapshot()).toBeNull();
  },
);
test.each(modes)(
  "S01 %s damage, consumed health, pause, missed windows and death rollback",
  (mode) => {
    const g = enter(mode);
    const p = g.player;
    const right = actions(1, 0, false, false, idle);
    for (let i = 0; i < 160 && p.hearts === rules[mode].hearts; i++)
      g.step(right);
    expect(p.hearts).toBe(rules[mode].hearts - 1);
    play(g, (r) => !!r.encounter?.aid.length, 600);
    expect(g.encounter?.aid).toEqual([harbour.chase.hearts[0]]);
    const back = restore(g.snapshot()!);
    expect(back.player.hearts).toBe(p.hearts);
    play(back, (r) => r.phase === "arena", 2200);
    const s = back.snapshot()!;
    const e = back.encounter!;
    tick(back, 340);
    back.pause();
    const t = back.progress.ticks,
      age = e.age;
    tick(back, 640);
    expect(e.age).toEqual(age);
    expect(back.progress.ticks).toBe(t);
    back.resume();
    tick(back, 730);
    expect(e.cycle).toBeGreaterThan(0);
    expect(e.hits).toBe(0);
    const loss = restore({ ...s, hearts: 1 });
    for (let i = 0; i < 690 && loss.deaths === 0; i++) loss.step(idle);
    expect(loss.deaths).toBe(1);
    expect(loss.phase).toBe("traversal");
    expect(loss.player.hearts).toBe(rules[mode].hearts);
    if (mode === "easy") {
      expect(loss.progress).toEqual(s.checkpoint);
      expect(loss.safe.id).toBe(s.progress.flags.at(-1));
    } else {
      expect(loss.lives).toBe(s.lives! - 1);
      expect(loss.progress.ticks).toBe(0);
      expect(loss.safe).toEqual(section.start);
    }
    expect(Run.restore(section, loss.snapshot())?.snapshot()).toEqual(
      loss.snapshot(),
    );
  },
);
test("B02 attack vectors and overlap immunity", () => {
  const p = new Player(stages.arena, { x: 188, y: -13 });
  const core = { x: 212, y: -24 };
  const move = {
    from: { x: 181, y: -13 },
    velocity: { x: 420, y: 0 },
    slide: true,
    dive: false,
  };
  expect(coreContact(p, move, core)).toBe(true);
  expect(coreContact(p, { ...move, slide: false }, core)).toBe(false);
  for (const x of [-420, 0, 95])
    expect(coreContact(p, { ...move, velocity: { x, y: 0 } }, core)).toBe(
      false,
    );
  expect(
    coreContact(
      p,
      { ...move, slide: false, dive: true, velocity: { x: 300, y: 195 } },
      core,
    ),
  ).toBe(true);
  expect(
    coreContact(
      p,
      { ...move, slide: false, dive: true, velocity: { x: 300, y: -195 } },
      core,
    ),
  ).toBe(false);
  const e = new Harbour("arena", "standard");
  e.craft = core;
  e.state = "tell";
  e.step(p, move);
  expect(e.hits).toBe(0);
  e.craft = core;
  e.state = "exposed";
  e.step(p, move);
  for (let i = 0; i < 80; i++) e.step(p, move);
  expect(e.hits).toBe(1);
  p.p = { x: 212, y: -50 };
  expect(
    coreContact(
      p,
      {
        ...move,
        slide: false,
        from: { x: 212, y: -55 },
        velocity: { x: 0, y: 300 },
      },
      core,
    ),
  ).toBe(true);
});
test("S02 rejects bogus anchors, extra hits and duplicated aid. Legacy settings load with safe levels", () => {
  const g = enter("standard"),
    s = g.snapshot()!;
  for (const change of [
    { anchor: "arena" },
    { bossHits: 1 },
    { aid: [-5] },
    { aid: [2110, 2110] },
    { phase: "arena", anchor: "arena", bossHits: 5 },
  ]) {
    expect(Run.restore(section, { ...s, ...change })).toBeNull();
  }
  let value = JSON.stringify({
    schema: 1,
    reduced: true,
    touch: false,
    contrast: false,
  });
  const load = () =>
    new Saves(
      () => ({
        getItem: (k) => (k.includes("settings") ? value : null),
        setItem: (_, v) => {
          value = v;
        },
        removeItem: () => {},
      }),
      section,
    );
  expect(load().settings).toMatchObject({ reduced: true, music: 75 });
  load().configure({ master: 0, music: 50, sfx: 25 });
  expect(load().settings).toMatchObject({ master: 0, music: 50, sfx: 25 });
  value = JSON.stringify({ schema: 1, music: 500, sfx: -1, master: "no" });
  expect(load().settings).toMatchObject({ master: 75, music: 75, sfx: 75 });
});

test("B02 the same approach can stomp or dive, while a plain run misses", () => {
  const g = enter("standard");
  play(g, (r) => r.phase === "arena", 1600);
  const entry = g.snapshot()!;
  for (const kind of ["jump", "dive", "run"]) {
    const r = restore(entry),
      e = r.encounter!;
    let input = idle,
      diving = false;
    for (let i = 0; i < 945 && e.hits === 0; i++) {
      const x = r.player.p.x,
        open = e.state === "exposed";
      const jump =
        (e.state === "tell" && e.age < 46 && x < 109) ||
        (open && kind !== "run" && x > (kind === "dive" ? 30 : 40));
      input = actions(
        open ? 1 : x > 34 ? -1 : 0,
        0,
        jump,
        open && kind === "dive" && x > 155,
        input,
      );
      diving = r.player.dive;
      r.step(input);
    }
    expect(e.hits).toBe(kind === "run" ? 0 : 1);
    expect(diving).toBe(kind === "dive");
    if (e.hits) expect(r.player.lastEvent).toBe("bounce");
  }
});
