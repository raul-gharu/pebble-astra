import { steer } from "./traverse";
import { beds, basinAt } from "../../src/levels/frostfall-coast/geometry";
import { describe, test, expect } from "vitest";
import {
  section,
  track,
  floor,
} from "../../src/levels/frostfall-coast/section";
import { rules, defeatTicks, type Mode } from "../../src/config/rules";
import { actions, idle } from "../../src/input/actions";
import { Run } from "../../src/systems/run";
import { Saves, runKey } from "../../src/systems/storage";
import { validSnapshot } from "../../src/systems/progress";
import { contact, sample, type BotFrame } from "../../src/entities/bots";

const game = (mode: Mode = "standard") => new Run(section, mode, "unit-run");
function at(g: Run, x: number) {
  g.player.spawn(track(x));
}
function wait(g: Run, n: number) {
  for (let i = 0; i < n; i++) g.step(idle);
}
function gems(g: Run, n: number) {
  for (const gem of section.gifts) {
    if (g.progress.gems >= n) return;
    if (gem.kind !== "gem" || g.progress.taken.includes(gem.id)) continue;
    // Isolate collection, including off-ground stones, without disabling the pickup rules.
    const p = g.player;
    p.hurt = 1;
    p.ground = null;
    p.p = { x: gem.x, y: gem.y };
    p.v = { x: 0, y: 0 };
    g.step(idle);
  }
}
class Memory {
  data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}
describe("G01 attacks and damage", () => {
  const bot: BotFrame = { x: 0, y: 0, state: "patrol", facing: 1 };
  test("ordinary impacts, knockback and exactly two seconds of immunity", () => {
    const g = game(),
      p = g.player;
    at(g, 380);
    expect(p.damage()).toBe(true);
    expect(p.hearts).toBe(2);
    wait(g, 119);
    expect(p.damage()).toBe(false);
    wait(g, 1);
    expect(p.damage()).toBe(true);
    expect(p.hearts).toBe(1);
  });
  test.each(["stomp", "slide", "dive", "slow", "side"])(
    "resolves %s before contact damage",
    (kind) => {
      const p = game().player,
        past = kind === "stomp" ? { x: 0, y: -23 } : { x: -25, y: 0 };
      p.p = kind === "stomp" ? { x: 0, y: -20 } : { x: -20, y: 0 };
      const hit = contact(
        p,
        past,
        kind === "dive",
        kind === "slide" || kind === "slow",
        { x: kind === "slow" ? 70 : 250, y: 180 },
        bot,
        bot,
      );
      expect(hit).toBe(["side", "slow"].includes(kind) ? "hurt" : "defeated");
      if (kind === "stomp") expect(p.v.y).toBeLessThan(0);
    },
  );
  test("kills once, including after restore", () => {
    const g = game();
    const b = section.bots[0]!;
    const start = sample(b, 0, g.mode);
    g.player.spawn(track(start.x - 21), 260);
    g.step(actions(1, 0, false, true));
    expect(g.progress.defeated).toEqual([b.id]);
    const again = Run.restore(section, g.snapshot())!;
    at(again, start.x);
    again.step(idle);
    expect(again.progress.score - again.progress.gems * 100).toBe(200);
    expect(again.player.hearts).toBe(3);
  });
  test("hearts are capped and used once", () => {
    const g = game();
    const item = section.gifts.find((i) => i.kind === "heart")!;
    at(g, item.x);
    g.step(idle);
    expect(g.progress.taken).not.toContain(item.id);
    g.player.hearts = 1;
    wait(g, 3);
    expect(g.player.hearts).toBe(2);
  });
  test("all three enemies telegraph, attack and recover in each mode", () => {
    for (const m of ["standard", "easy"] as const) {
      for (const b of section.bots) {
        const frames = Array.from({ length: 400 }, (_, i) => sample(b, i, m));
        expect(new Set(frames.map((f) => f.state)).size).toBe(4);
      }
    }
    expect(rules.easy.warn).toBeGreaterThan(rules.standard.warn);
    expect(rules.easy.reach).toBeLessThan(rules.standard.reach);
  });
});
describe("G02–G04 attempts, lives and flags", () => {
  test("Standard refills once per flag and returns to that flag at death", () => {
    const g = game();
    expect(g.lives).toBe(5);
    g.player.hearts = 1;
    at(g, section.checks[0]!.x);
    wait(g, 1);
    expect(g.player.hearts).toBe(3);
    g.player.hearts = 2;
    wait(g, 1);
    expect(g.player.hearts).toBe(2);
    g.player.hearts = 0;
    wait(g, 1);
    expect(g.status).toBe("defeat");
    expect(g.lives).toBe(4);
    expect(g.progress).toEqual(g.checkpoint);
    expect(g.safe).toBe(section.checks[0]);
    expect(g.player.hearts).toBe(3);
    expect(g.snapshot()?.lives).toBe(4);
    wait(g, defeatTicks);
    expect(g.progress.ticks).toBe(1);
  });
  test("before a checkpoint, the fifth fatal fall ends the run and clears its save", () => {
    const g = game();
    for (let n = 0; n < 5; n++) {
      g.player.ground = null;
      g.player.p.y = section.bottom + 30;
      wait(g, defeatTicks + 1);
    }
    expect(g.lives).toBe(0);
    expect(g.status).toBe("over");
    expect(g.snapshot()).toBeNull();
  });
  test("awards each threshold once across checkpoint retries and reloads", () => {
    const g = game();
    gems(g, 99);
    expect(g.lives).toBe(5);
    gems(g, 100);
    expect(g.lives).toBe(6);
    const resumed = Run.restore(section, g.snapshot())!;
    gems(resumed, 199);
    expect(resumed.lives).toBe(6);
    gems(resumed, 200);
    expect(resumed.lives).toBe(7);
    const first = section.gifts.find((i) => i.kind === "gem")!;
    at(resumed, first.x);
    wait(resumed, 2);
    expect(resumed.progress.gems).toBe(200);
    expect(resumed.lives).toBe(7);
    resumed.restart();
    expect(resumed.lives).toBe(6);
    expect(resumed.progress).toEqual(resumed.checkpoint);
    expect(resumed.progress.gems).toBeLessThan(200);
    wait(resumed, defeatTicks);
    const retry = Run.restore(section, resumed.snapshot())!;
    gems(retry, 200);
    expect(retry.lives).toBe(6);
    gems(retry, 300);
    expect(retry.lives).toBe(7);
    expect(validSnapshot(retry.snapshot(), section)).toBe(true);
  });
  test("Easy rolls back all progress to any checkpoint or start", () => {
    const g = game("easy");
    for (let n = 0; n < 6; n++) {
      g.restart();
      wait(g, defeatTicks);
    }
    expect(g.status).toBe("playing");
    expect(g.player.hearts).toBe(5);
    expect(g.lives).toBeNull();
    for (const flag of section.checks) {
      at(g, flag.x);
      g.step(idle);
      const saved = g.snapshot()!;
      at(g, flag.x + 145);
      wait(g, 7);
      expect(g.progress.ticks).toBeGreaterThan(saved.progress.ticks);
      g.restart();
      wait(g, defeatTicks);
      expect(g.progress).toEqual(saved.progress);
      expect(g.safe.id).toBe(flag.id);
      expect(g.player.hearts).toBe(5);
      expect(g.progress.awards).toBe(0);
    }
  });
  test("pause freezes timer, pose, immunity and collection", () => {
    const g = game();
    g.player.damage();
    g.step(idle);
    g.pause();
    const saved = g.snapshot(),
      hurt = g.player.hurt;
    wait(g, 50);
    expect(g.snapshot()).toEqual(saved);
    expect(g.player.hurt).toBe(hurt);
    g.resume();
    wait(g, 1);
    expect(g.player.hurt).toBeLessThan(hurt);
  });
});
describe("S01–S02 saves", () => {
  test("safe reload preserves difficulty, health and progress, then rollback", () => {
    const mem = new Memory(),
      store = new Saves(() => mem, section);
    const g = game("easy");
    at(g, section.checks[0]!.x + 1);
    g.step(idle);
    g.player.hearts = 2;
    g.player.ground = null;
    g.player.p.y = -140;
    store.save(g);
    const resumed = Run.restore(section, new Saves(() => mem, section).saved)!;
    expect(resumed.mode).toBe("easy");
    expect(resumed.player.hearts).toBe(2);
    expect(resumed.safe.id).toBe("flag-1");
    expect(resumed.player.p.y).toBeCloseTo(-13);
    resumed.restart();
    store.save(resumed);
    expect(new Saves(() => mem, section).saved?.hearts).toBe(5);
  });
  test("safe water anchor resumes stationary underwater", () => {
    const g = game();
    const a = section.safe.find((a) => a.waterY !== undefined)!;
    g.player.ground = null;
    g.player.p = { x: a.x + 1, y: a.waterY! };
    g.step(idle);
    const resumed = Run.restore(section, g.snapshot())!;
    expect(resumed.player.swimming).toBe(true);
    expect(resumed.player.v).toEqual({ x: 0, y: 0 });
  });
  test.each([
    null,
    {},
    { schema: 2 },
    { content: "old" },
    { phase: "defeat" },
    { mode: "easy" },
    { hearts: 4 },
    { lives: -1 },
    { anchor: "loop" },
    { earned: 5 },
    { refills: 1, lives: 10 },
    { peakAwards: 1 },
    { progress: { ticks: NaN } },
  ])("rejects invalid fields %j", (fields) => {
    const data =
      fields && Object.keys(fields).length
        ? { ...game().snapshot(), ...fields }
        : fields;
    expect(Run.restore(section, data)).toBeNull();
  });
  test("rejects duplicate IDs, invented rewards and inconsistent rollback", () => {
    const g = game();
    gems(g, 20);
    at(g, section.checks[0]!.x + 1);
    g.step(idle);
    for (const patch of [
      { taken: ["stone-175", "stone-175"] },
      { defeated: ["fake"] },
      { score: 9999 },
      { awards: 5 },
      { flags: ["flag-2"] },
      { ticks: NaN },
    ]) {
      const d = g.snapshot()!;
      Object.assign(d.progress, patch);
      expect(Run.restore(section, d)).toBeNull();
    }
    const d = g.snapshot()!;
    d.checkpoint!.ticks += 5;
    expect(Run.restore(section, d)).toBeNull();
  });
  test("handles corrupt and blocked stores, evicts stale life after quota error", () => {
    const m = new Memory();
    m.setItem(runKey, "{");
    const s = new Saves(() => m, section);
    expect(s.saved).toBeNull();
    expect(s.warning).toBeTruthy();
    const g = game();
    s.save(g);
    m.setItem = () => {
      throw Error("quota");
    };
    g.restart();
    s.save(g);
    expect(m.getItem(runKey)).toBeNull();
    expect(s.saved?.lives).toBe(4);
    expect(s.warning).toBeTruthy();
    const missing = new Saves(() => {
      throw Error("denied");
    }, section);
    missing.save(g);
    expect(missing.warning).toBeTruthy();
    expect(missing.saved?.lives).toBe(4);
  });
});
describe("ordinary simulated routes", () => {
  test.each(["standard", "easy"] as const)(
    "finishes %s on the main line with only player actions",
    (mode) => {
      const g = game(mode),
        m = new Memory(),
        s = new Saves(() => m, section);
      s.configure({ contrast: true });
      let input = idle;
      for (
        let n = 0;
        n < 10800 && g.status === "playing" && !g.encounter;
        n++
      ) {
        input = steer(g, "main", input);
        g.step(input);
      }
      expect(g.phase).toBe("chase");
      expect(g.progress.flags.length).toBe(4);
      expect(g.progress.gems).toBeGreaterThan(100);
      s.save(g);
      const reloaded = new Saves(() => m, section);
      expect(reloaded.saved?.phase).toBe("chase");
      expect(reloaded.settings.contrast).toBe(true);
    },
  );
});
test("all declared resume anchors are outside hazards and above the seabed", () => {
  for (const a of section.safe) {
    const g = game();
    for (const check of section.checks) {
      if (check.x <= a.x) {
        at(g, check.x);
        g.step(idle);
      }
    }
    const save = g.snapshot()!;
    save.anchor = a.id;
    const restored = Run.restore(section, save)!;
    if (a.waterY !== undefined)
      expect(a.waterY + 13).toBeLessThan(
        floor(a.x, beds.find((b) => b.id === basinAt(a.x)?.id)!.edges),
      );
    expect(section.bots.every((b) => Math.abs(b.x - a.x) > 125)).toBe(true);
    expect(
      section.world.hazards.every((b) => Math.abs(b.x + b.w / 2 - a.x) > 65),
    ).toBe(true);
    wait(restored, 1);
    expect(restored.player.hearts).toBe(3);
  }
});

test("a blur during life loss freezes the transition and keeps the new life count", () => {
  const g = game();
  g.restart();
  g.pause();
  wait(g, 100);
  expect(g.status).toBe("paused");
  expect(Run.restore(section, g.snapshot())?.lives).toBe(4);
  g.resume();
  wait(g, defeatTicks);
  expect(g.status).toBe("playing");
  expect(g.progress.ticks).toBe(0);
});
test("rejects a safe location beyond an unclaimed checkpoint", () => {
  const data = game().snapshot()!;
  data.anchor = "flag-2";
  expect(Run.restore(section, data)).toBeNull();
});

test.each(["standard", "easy"] as const)(
  "movement alone earns 200 stones on %s",
  (mode) => {
    const g = game(mode);
    let input = idle;
    while (g.status === "playing" && !g.encounter && g.progress.ticks < 10800) {
      input = steer(g, "low", input);
      g.step(input);
    }
    expect(g.phase).toBe("chase");
    expect(g.progress.gems).toBeGreaterThanOrEqual(200);
    expect(g.progress.defeated.length).toBeGreaterThan(0);
    expect(g.lives).toBe(mode === "standard" ? 7 : null);
  },
);
test("losing the final life keeps the latest checkpoint through repeated continues", () => {
  let g = game();
  for (const flag of section.checks.slice(0, 2)) {
    at(g, flag.x);
    g.step(idle);
  }
  const flag = section.checks[1]!;
  const saved = g.snapshot()!.checkpoint!;
  for (let death = 1; death <= 11; death++) {
    g.player.hearts = 0;
    g.step(idle);
    expect(g.safe.id).toBe(flag.id);
    expect(g.lives).toBe(5 - (death % 5));
    expect(g.player.hearts).toBe(3);
    expect(g.progress).toEqual(saved);
    expect(g.status).toBe("defeat");
    const retry = g.snapshot()!;
    expect(retry.refills).toBe(Math.floor(death / 5));
    g = Run.restore(section, retry)!;
    expect(g.player.p.x).toBeCloseTo(flag.x);
    expect(g.status).toBe("playing");
  }
});
