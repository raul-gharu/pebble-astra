import { harbour, requiredHits, type Phase } from "../boss/harbour.ts";
import { points, rules, type Mode } from "../config/rules.ts";
import type { Section } from "../levels/frostfall-coast/section.ts";

export interface Progress {
  ticks: number;
  score: number;
  gems: number;
  awards: number;
  taken: string[];
  defeated: string[];
  flags: string[];
}
export interface Snapshot {
  schema: 1;
  level: string;
  content: string;
  runId: string;
  phase: "traversal" | Phase;
  bossHits?: number;
  aid?: number[];
  mode: Mode;
  hearts: number;
  lives: number | null;
  deaths: number;
  refills?: number;
  peakAwards?: number;
  earned: number;
  anchor: string;
  progress: Progress;
  checkpoint: Progress | null;
}
export function emptyProgress(): Progress {
  return {
    ticks: 0,
    score: 0,
    gems: 0,
    awards: 0,
    taken: [],
    defeated: [],
    flags: [],
  };
}
export function copyProgress(p: Progress): Progress {
  return {
    ...p,
    taken: [...p.taken],
    defeated: [...p.defeated],
    flags: [...p.flags],
  };
}
const record = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x);
function integer(x: unknown, max = Number.MAX_SAFE_INTEGER): x is number {
  return typeof x === "number" && Number.isSafeInteger(x) && x >= 0 && x <= max;
}
function ids(
  x: unknown,
  limit: number,
  valid: (id: string, i: number) => boolean,
): x is string[] {
  return (
    Array.isArray(x) &&
    x.length <= limit &&
    new Set(x).size === x.length &&
    x.every((id, i) => typeof id === "string" && valid(id, i))
  );
}
function progress(p: unknown, map: Section, mode: Mode): p is Progress {
  if (
    !record(p) ||
    !integer(p.ticks, 2 ** 40) ||
    !ids(p.taken, map.items.size, (id) => map.items.has(id)) ||
    !ids(p.defeated, map.enemies.size, (id) => map.enemies.has(id)) ||
    !ids(p.flags, map.checks.length, (id, i) => map.checks[i]?.id === id)
  )
    return false;
  const count = p.taken.filter(
    (id) => map.items.get(id)?.kind === "gem",
  ).length;
  return (
    count === p.gems &&
    p.score === count * points.pebble + p.defeated.length * points.enemy &&
    p.awards === (mode === "standard" ? Math.floor(count / points.extraAt) : 0)
  );
}
// Reconstruct the previous two-flag course and validate against it before
// translating old IDs. Never infer a checkpoint from an unchecked position.
export function upgradeCoastSave(raw: unknown, map: Section): unknown {
  if (
    !record(raw) ||
    map.version !== "coast-skim.2" ||
    raw.level !== map.level ||
    (raw.content !== "coast-p4.1" && raw.content !== "coast-skim.1")
  )
    return raw;
  const oldFlags = map.checks
    .slice(2)
    .map((f, i) => ({ ...f, id: "flag-" + (i + 1) }));
  const anchors = new Map(map.anchors);
  for (const flag of map.checks) anchors.delete(flag.id);
  for (const flag of oldFlags) anchors.set(flag.id, flag);
  const remap = (p: unknown) => {
    if (!record(p) || !Array.isArray(p.defeated)) return p;
    return {
      ...p,
      defeated: p.defeated.map((id: unknown) =>
        id === "snowhopper-6160" ? "snowhopper-8370" : id,
      ),
    };
  };
  let anchor = raw.anchor;
  if (
    anchor === "land-8230" ||
    anchor === "land-8360" ||
    anchor === "land-8490"
  )
    anchor = "land-7840";
  if (anchor === "high-8235" || anchor === "high-8455") anchor = "high-8015";
  const old = {
    ...raw,
    anchor,
    progress: remap(raw.progress),
    checkpoint: remap(raw.checkpoint),
  };
  if (
    !validSnapshot(old, {
      ...map,
      anchors,
      checks: oldFlags,
      version: raw.content,
    })
  )
    return raw;
  const index = oldFlags.findIndex((f) => f.id === old.anchor);
  const location = anchors.get(old.anchor);
  const n = old.progress.flags.length
    ? old.progress.flags.length + 2
    : map.checks.filter((f) => location && f.x <= location.x).length;
  const flags = map.checks.slice(0, n).map((f) => f.id);
  return {
    ...old,
    content: map.version,
    anchor: index < 0 ? old.anchor : map.checks[index + 2]!.id,
    progress: { ...old.progress, flags },
    checkpoint: n
      ? { ...(old.checkpoint ?? old.progress), flags: [...flags] }
      : null,
  };
}
export function validSnapshot(x: unknown, map: Section): x is Snapshot {
  if (
    !record(x) ||
    x.schema !== 1 ||
    x.level !== map.level ||
    x.content !== map.version ||
    (x.phase !== "traversal" && x.phase !== "chase" && x.phase !== "arena") ||
    typeof x.runId !== "string" ||
    !/^[-a-zA-Z0-9_]{1,80}$/.test(x.runId) ||
    (x.mode !== "standard" && x.mode !== "easy") ||
    !integer(x.hearts, rules[x.mode].hearts) ||
    x.hearts < 1 ||
    typeof x.anchor !== "string" ||
    !progress(x.progress, map, x.mode) ||
    !integer(x.earned, 1000000) ||
    !integer(x.deaths, 1000000)
  )
    return false;
  const p = x.progress;
  const next = map.checks[p.flags.length];
  if (x.phase === "traversal") {
    const location = map.anchors.get(x.anchor);
    if (
      !location ||
      (next && location.x >= next.x) ||
      x.bossHits !== undefined ||
      x.aid !== undefined
    )
      return false;
  } else {
    if (
      p.flags.length !== map.checks.length ||
      x.anchor !== x.phase ||
      !integer(x.bossHits, requiredHits - 1) ||
      (x.phase === "chase" && x.bossHits !== 0) ||
      !Array.isArray(x.aid) ||
      x.aid.length > harbour.chase.hearts.length ||
      new Set(x.aid).size !== x.aid.length ||
      !x.aid.every((k) => harbour.chase.hearts.includes(k))
    )
      return false;
  }
  // Older saves predate checkpoint life refills and reward tracking.
  const refills = x.refills === undefined ? 0 : x.refills;
  const peak = x.peakAwards === undefined ? p.awards : x.peakAwards;
  if (!integer(refills) || !integer(peak)) return false;
  if (x.mode === "standard") {
    const maxAwards = Math.floor(
      map.gifts.filter((g) => g.kind === "gem").length / points.extraAt,
    );
    if (
      !integer(x.lives) ||
      x.lives < 1 ||
      (refills > 0 && !p.flags.length) ||
      refills * rules.standard.lives > x.deaths ||
      x.lives !== (1 + refills) * rules.standard.lives + x.earned - x.deaths ||
      peak < p.awards ||
      peak > maxAwards ||
      x.earned < peak ||
      x.earned > p.awards + x.deaths * maxAwards
    )
      return false;
  } else if (x.lives !== null || x.earned !== 0 || refills !== 0 || peak !== 0)
    return false;
  const saved = x.checkpoint;
  if (!p.flags.length) return saved === null;
  return (
    progress(saved, map, x.mode) &&
    saved.ticks <= p.ticks &&
    saved.flags.length === p.flags.length &&
    saved.taken.every((id) => p.taken.includes(id)) &&
    saved.defeated.every((id) => p.defeated.includes(id))
  );
}
