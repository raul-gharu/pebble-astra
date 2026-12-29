import { score } from "../audio/score";
import { jukebox } from "./jukebox";
import { tourMenu } from "../tour/menu";
import type { TourOptions } from "../tour/progress";
import { firstLevel } from "../levels/registry";
import { section } from "../levels/frostfall-coast/section";
import type { Mode } from "../config/rules";
import { Run } from "../systems/run";
import {
  saves,
  newRun,
  button,
  panel,
  settings,
  warn,
  applyPreferences,
  menuPad,
} from "./panels";

export function mountMenu(
  title: boolean,
  next: () => void,
  start: (game: Run, intro?: boolean) => void,
  tour: (options: TourOptions) => void,
) {
  const root = document.querySelector<HTMLElement>("#interface")!;
  let page: "main" | "mode" | "confirm" | "tour" | "jukebox" | "settings" =
    "main";
  function choose() {
    page = "mode";
    const begin = (mode: Mode) => {
      if (!saves.saved) return start(newRun(mode), true);
      page = "confirm";
      panel(
        root,
        "Replace saved run?",
        "Starting again erases your unfinished run on this device.",
        [
          ["Keep saved run", show],
          ["Replace run", () => start(newRun(mode), true)],
        ],
      );
    };
    panel(
      root,
      "Choose your mode",
      "Frostfall Coast  ·  Three connected routes",
      [
        ["Standard · 3 hearts, 5 lives", () => begin("standard")],
        ["Easy · 5 hearts, unlimited lives", () => begin("easy")],
        ["Back", show],
      ],
    );
  }
  function show() {
    if (page === "jukebox") score.select("title");
    page = "main";
    applyPreferences();
    const heading = document.createElement("h1");
    heading.textContent = title ? "Pebble the Penguin" : firstLevel.title;
    root.dataset.screen = title ? "title" : "coast";
    root.replaceChildren(heading);
    if (title) {
      const nav = document.createElement("nav");
      nav.className = "title-nav";
      if (saves.saved)
        nav.append(
          button(
            "Continue",
            () => {
              const game = Run.restore(section, saves.saved);
              if (game) start(game);
            },
            "primary",
          ),
        );
      nav.append(
        button(
          "World Tour",
          () => {
            page = "tour";
            tourMenu(root, show, tour);
          },
          saves.saved ? "link" : "primary",
        ),
      );
      const more = document.createElement("div");
      more.className = "more";
      more.append(
        button("Classic", choose, "link"),
        button("View coast", next, "link"),
        button(
          "Settings",
          () => {
            page = "settings";
            settings(root, show);
          },
          "link",
        ),
      );
      nav.append(more);
      root.append(nav);
      root.append(
        button(
          "Jukebox",
          () => {
            page = "jukebox";
            jukebox(root, show);
          },
          "listen",
        ),
      );
    } else root.append(button("Back to title", next, "primary"));
    const motion = button(
      "",
      () => {
        saves.configure({ reduced: !saves.settings.reduced });
        update();
        warn(root);
      },
      "motion",
    );
    function update() {
      const name = saves.settings.reduced
        ? "Play animation"
        : "Pause animation";
      motion.setAttribute("aria-label", name);
      motion.title = name;
      document.body.classList.toggle("still", saves.settings.reduced);
      motion.dataset.paused = String(saves.settings.reduced);
    }
    update();
    root.append(motion);
    warn(root);
  }
  show();
  function back() {
    if (page !== "main") show();
    else if (!title) next();
  }
  const key = (event: KeyboardEvent) => {
    if (event.repeat) return;
    if (event.key === "Escape") back();
    if (event.key === "Enter" && document.activeElement === document.body)
      root.querySelector("button")?.click();
  };
  window.addEventListener("keydown", key);
  const pad = menuPad(root, back);
  return {
    pad,
    destroy() {
      window.removeEventListener("keydown", key);
      root.replaceChildren();
    },
  };
}
