import { images } from "../assets/registry";
import { localAsset } from "../assets/url";
import { button, panel } from "../ui/panels";
import { timer } from "../systems/run";
import { regions, region } from "./atlas";
import { Progress, type TourOptions } from "./progress";

export function precise(ticks: number) {
  return (
    timer(ticks) +
    "." +
    String(Math.floor(((ticks % 60) * 100) / 60)).padStart(2, "0")
  );
}
export const travel = new Progress();
export const label = (i: number) => region(i).acts[i % 2]!;
export function tourMenu(
  root: HTMLElement,
  back: () => void,
  start: (o: TourOptions) => void,
) {
  let trial = false;
  function go(act: number) {
    const play = () => start({ act, trial });
    if (!trial && travel.resume?.flag)
      panel(
        root,
        "Start a fresh run?",
        "This will replace your World Tour checkpoint.",
        [
          ["Keep checkpoint", show],
          ["Start again", play],
        ],
      );
    else play();
  }
  function pick(i: number) {
    const r = regions[i]!;
    const act = (n: number): [string, () => void] => {
      const best = travel.records.get(n * 2 + Number(trial));
      return [
        "Act " +
          (1 + (n % 2)) +
          " · " +
          label(n) +
          (best
            ? "  ·  " +
              best.rank +
              "  " +
              precise(best.ticks) +
              "  ·  " +
              best.pearls +
              "/4"
            : ""),
        () => go(n),
      ];
    };
    panel(
      root,
      r.name,
      trial
        ? "Time trial  •  Set a personal best"
        : r.home + "  •  Act 2 – " + r.boss,
      [
        act(i * 2),
        act(i * 2 + 1),
        [
          "Guardian practice",
          () => start({ act: i * 2 + 1, trial: false, practice: true }),
        ],
        ["Worlds", show],
      ],
    );
    decorate(root, i);
  }
  function show() {
    const c = trial ? undefined : travel.resume;
    panel(root, trial ? "Time Trial" : "World Tour", "", [
      c
        ? [
            "Resume · " + label(c.act),
            () => start({ act: c.act, trial: false, resume: c }),
          ]
        : ["Start Act 1", () => go(0)],
      [
        trial ? "World Tour" : "Time Trial",
        () => {
          trial = !trial;
          show();
        },
      ],
      ["Back", back],
    ]);
    const body = root.querySelector("section")!;
    body.className = "worlds";
    const grid = document.createElement("div");
    grid.className = "islands";
    for (const [i, r] of regions.entries()) {
      const b = button("", () => pick(i));
      const name = document.createElement("span");
      name.textContent = r.name;
      const tag = document.createElement("b");
      tag.textContent = "0" + (i + 1);
      b.style.backgroundColor = r.colors[0];
      b.style.setProperty("--tone", r.colors[5]);
      const wins = [0, 1].map(
        (k) => travel.records.get(4 * i + k * 2 + Number(trial))?.rank ?? "",
      );
      const medals = document.createElement("small");
      medals.textContent = wins.join(" ");
      const portrait = document.createElement("i");
      portrait.style.backgroundImage =
        'url("' + localAsset(images.rivals) + '")';
      portrait.style.backgroundPosition = "0 " + (100 * i) / 6 + "%";
      b.append(portrait, tag, name, medals);
      grid.append(b);
    }
    body.querySelector("p")!.replaceWith(grid);
  }
  show();
}

export function decorate(root: HTMLElement, i: number) {
  const panel = root.querySelector("section");
  if (!panel) return;
  panel.classList.add("postcard");
  panel.style.setProperty("--xx", i % 2 ? "100%" : "0%");
  panel.style.setProperty("--yy", 10 + Math.floor(i / 2) * 40 + "%");
  panel.style.setProperty("--line", regions[i]!.colors[4]);
}
