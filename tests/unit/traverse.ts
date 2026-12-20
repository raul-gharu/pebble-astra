import {
  coast,
  basinAt,
  shelves,
} from "../../src/levels/frostfall-coast/geometry.ts";
import { actions, type Actions } from "../../src/input/actions.ts";
import type { Run } from "../../src/systems/run.ts";
export type Line = "main" | "high" | "low" | "mix" | "secrets";
const obstacles = [...coast.spikes, ...coast.machines, ...coast.icicles];
// React to distances and terrain using only the same inputs available to a player.
export function steer(g: Run, line: Line, a: Actions): Actions {
  const p = g.player,
    x = p.p.x,
    y = p.p.y,
    branch = p.ground?.surface.branch;
  const f = basinAt(x);
  const high =
    line === "high" ||
    line === "secrets" ||
    (line === "mix" && !!f && coast.forks.indexOf(f) % 2 === 0);
  const low = line === "low" || (line === "mix" && !high);
  const jump =
    !high || !f
      ? branch !== "upper" &&
        !p.swimming &&
        obstacles.some((k) => x >= k - 123 && x < k + 50)
      : branch === "main" &&
        coast.spikes.some((k) => x >= k - 115 && x < k + 50);
  const ledge = shelves.find((t) => t.path.edges[0] === p.ground?.surface);
  const hop =
    high &&
    !!f &&
    (ledge
      ? x > ledge.end - 58
      : (branch === "main" &&
          x > f.shelves[0]![0]! - 125 &&
          x < f.shelves[0]![0]! + 260) ||
        (!branch && a.jump));
  const secret =
    line === "secrets" &&
    branch === "upper" &&
    shelves.some((t) => t.secret && x > t.x - 94 && x < t.x + 60);
  const slide =
    g.map.bots.some(
      (b) => Math.abs(b.y - y) < 45 && x >= b.x - 127 && x < b.x + 73,
    ) &&
    !jump &&
    !hop &&
    !secret;
  const vertical =
    low && g.map.gateAt(x)
      ? 1
      : p.swimming && f
        ? y < f.water + 107
          ? 0.55
          : y > f.water + 127
            ? -0.55
            : 0
        : 0;
  return actions(1, vertical, hop || jump || secret, slide, a);
}
