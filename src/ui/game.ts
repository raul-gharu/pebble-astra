import { localAsset } from "../assets/url";
import { harbour, requiredHits } from "../boss/harbour";
import { coast, pools, routeAt } from "../levels/frostfall-coast/geometry";
import { firstLevel } from "../levels/registry";
import { Run, timer } from "../systems/run";
import { rules } from "../config/rules";
import {
  applyPreferences,
  type Choice,
  button,
  panel,
  settings,
  warn,
  menuPad,
  saves,
  newRun,
} from "./panels";

export function gameUI(
  game: Run,
  goTitle: () => void,
  retry: (r: Run) => void,
  command: (cmd: string) => void,
) {
  applyPreferences();
  const root = document.querySelector<HTMLElement>("#interface")!;
  root.dataset.screen = "play";
  root.innerHTML = `
 <div class="stats" aria-label="Run statistics">
 <div class="vitals"><span class="hearts" role="img"></span><img src="${localAsset("assets/ui/icon.png")}" alt="Lives"><span class="lives"></span></div>
 <div class="score"><span class="gem" role="img" aria-label="Pebbles"></span><span class="count"></span><span class="points" aria-label="Score"></span></div>
 <div class="clock"></div>
 </div>
 <div class="course"><span></span><i></i></div><div class="message" role="status"></div>
 <div class="pad">
   <div class="stick" role="group" aria-label="Virtual joystick">
     <svg viewBox="0 0 100 100" aria-hidden="true">
       <path d="M44 15L50 9L56 15 M85 44L91 50L85 56 M56 85L50 91L44 85 M15 56L9 50L15 44"/>
     </svg>
     <i></i>
   </div>
   <div class="dpad" role="group" aria-label="Directional pad"></div>
 </div>
 <div class="modal"></div>`;
  const pad = root.querySelector<HTMLElement>(".pad")!;
  const modal = root.querySelector<HTMLElement>(".modal")!;
  const dpad = pad.querySelector<HTMLElement>(".dpad")!;
  for (const [action, name] of Object.entries({
    left: "",
    right: "",
    up: "",
    down: "",
    slide: "Slide",
    jump: "Jump",
  })) {
    const el = button(name, () => {});
    el.dataset.action = action;
    el.setAttribute("aria-label", action);
    el.tabIndex = -1;
    (action === "slide" || action === "jump" ? pad : dpad).append(el);
  }
  const pause = button("", () => command("Escape"), "motion gamepause");
  pause.title = "Pause";
  pause.setAttribute("aria-label", "Pause");
  root.append(pause);
  const hearts = root.querySelector(".hearts")!,
    lives = root.querySelector(".lives")!,
    gems = root.querySelector(".count")!,
    points = root.querySelector(".points")!,
    clock = root.querySelector(".clock")!,
    message = root.querySelector<HTMLElement>(".message")!;
  let status = "",
    subpage = false;
  const toTitle = () => {
    saves.save(game);
    goTitle();
  };
  function pauseMenu() {
    subpage = false;
    if (game.encounter?.state === "defeat") {
      panel(modal, "Paused", "The stones are safe.", [
        ["Resume", () => command("Escape")],
      ]);
      return;
    }
    const layout: Choice[] = [];
    if (
      saves.settings.touch ||
      matchMedia(
        "(pointer: coarse), (orientation: portrait) and (max-width: 960px)",
      ).matches
    ) {
      layout.push([
        saves.settings.stick ? "Use D-pad" : "Use joystick",
        () => {
          saves.configure({ stick: !saves.settings.stick });
          applyPreferences();
          pauseMenu();
        },
      ]);
    }
    panel(
      modal,
      "Paused",
      game.mode === "easy"
        ? "Easy · Unlimited lives"
        : "Standard · " + game.lives + " lives",
      [
        ["Resume", () => command("Escape")],
        [
          "Settings",
          () => {
            subpage = true;
            settings(modal, pauseMenu);
          },
        ],
        ...layout,
        [
          "Restart attempt",
          () => {
            subpage = true;
            panel(
              modal,
              "Restart attempt?",
              game.mode === "easy"
                ? "Return to the latest checkpoint or the start."
                : !game.checkpoint
                  ? "This costs one life and restarts the level."
                  : game.lives === 1
                    ? "Return to the last checkpoint with five fresh lives."
                    : "Spend one life to return to the last checkpoint.",
              [
                ["Cancel", pauseMenu],
                ["Restart", () => command("restart")],
              ],
            );
          },
        ],
        [
          "Save & quit",
          () => {
            subpage = true;
            panel(
              modal,
              "Return to title?",
              saves.warning ||
                "Continue resumes at a nearby safe point on this device.",
              [
                ["Save & quit", toTitle],
                ["Cancel", pauseMenu],
              ],
            );
          },
        ],
      ],
    );
  }
  function set(el: Element, value: string) {
    if (el.textContent !== value) el.textContent = value;
  }
  const bar = root.querySelector<HTMLElement>(".course i")!;
  const route = root.querySelector<HTMLElement>(".course span")!;
  const markers = game.map.checks.map((flag) => {
    const mark = document.createElement("b");
    mark.className = "flag-mark";
    mark.style.left = (100 * flag.x) / game.map.finish + "%";
    mark.setAttribute("aria-hidden", "true");
    bar.after(mark);
    return mark;
  });
  let lastCount = -2;
  function update() {
    const p = game.player,
      g = game.progress;
    const max = rules[game.mode].hearts;
    if (hearts.getAttribute("data-value") !== String(p.hearts)) {
      hearts.setAttribute("data-value", String(p.hearts));
      hearts.setAttribute("aria-label", p.hearts + " of " + max + " hearts");
      hearts.innerHTML = Array.from({ length: max }, (_, i) =>
        i < p.hearts ? "<i>♥</i>" : '<i class="empty">♡</i>',
      ).join("");
    }
    set(lives, game.lives === null ? "∞" : "×" + game.lives);
    set(gems, String(g.gems));
    set(points, String(g.score).padStart(6, "0"));
    set(clock, timer(g.ticks));
    const x = p.p.x;
    const e = game.encounter;
    const count = e ? -1 : g.flags.length;
    if (count !== lastCount) {
      markers.forEach((mark, i) => {
        mark.hidden = !!e;
        mark.classList.toggle("active", i < count);
      });
      lastCount = count;
    }
    message.classList.toggle("combat", e?.phase === "arena");
    message.classList.toggle("dialogue", !!e?.locked);
    message.classList.toggle("open", e?.state === "exposed");
    if (e) {
      const chase = e.phase === "chase";
      set(
        route,
        chase
          ? "Harbour chase"
          : "Captain Blubber · " + e.hits + " / " + requiredHits,
      );
      const progress = chase
        ? (x - harbour.chase.start) / (harbour.chase.end - harbour.chase.start)
        : e.hits / requiredHits;
      bar.style.width = Math.round(100 * Math.max(0, progress)) + "%";
      set(
        message,
        chase && g.ticks < game.noticeUntil
          ? game.notice
          : chase && e.age > 150
            ? ""
            : e.title,
      );
    } else {
      const lane = routeAt(x, p.p.y);
      const lagoon = x >= pools[0]!.x && x < coast.lagoon.shelf[1]!;
      const lip = coast.lagoon.lip;
      const zone =
        coast.triggers.findLast((t) => x >= t.x) ?? coast.triggers[0]!;
      set(
        route,
        lagoon && !lane
          ? "Skipper Bay"
          : lane || coast.forks.some((f) => x > f.from && x < f.to)
            ? firstLevel.routes[lane]!
            : zone.name,
      );
      bar.style.width =
        Math.round(100 * Math.max(0, Math.min(1, x / game.map.finish))) + "%";
      const fork = coast.forks.find(
        (f) => x >= f.gate - 480 && x < f.gate + 132,
      );
      const hint = coast.hints.find(
        ([a, b]) => x >= Number(a) && x < Number(b),
      );
      set(
        message,
        g.ticks < game.noticeUntil
          ? game.notice
          : lagoon &&
              (p.skimming ||
                (x >= lip - 190 && x < lip + 50 && p.sliding && p.ground))
            ? "Jump at the red flag"
            : lagoon && p.swimming
              ? "Swim up the far bank"
              : fork && lane === 0
                ? "Jump for Heights  ·  ↓ for Depths"
                : p.swimming && x < 3100
                  ? "Steer up or down to swim"
                  : lane === 0 && hint
                    ? hint[0] === 130
                      ? saves.settings.toggle
                        ? "Tap Slide to tackle bots"
                        : "Slide into bots to tackle them"
                      : String(hint[2])
                    : "",
      );
    }
    warn(root);
    if (status === game.status) return;
    status = game.status;
    const active = status === "playing";
    pause.hidden = !active;
    pad.hidden = !active;
    modal.replaceChildren();
    if (status === "paused") pauseMenu();
    else if (status === "defeat") {
      const banner = document.createElement("div");
      banner.className = "defeat";
      banner.textContent =
        game.mode === "easy" ? "Back on the ice!" : "Life lost";
      modal.append(banner);
    } else if (status === "over" || status === "finished") {
      const win = status === "finished";
      panel(
        modal,
        win ? "Island saved!" : "Game over",
        win
          ? timer(g.ticks) +
              "  ·  " +
              g.gems +
              " pebbles  ·  " +
              g.score +
              " points"
          : "Out of lives. Start again with five lives.",
        [
          [win ? "Retry" : "Restart", () => retry(newRun(game.mode))],
          ["Title", goTitle],
        ],
      );
    }
  }
  const padNavigation = menuPad(modal, () => command("Escape"));
  return {
    pad,
    update,
    padNavigation,
    back() {
      if (subpage) {
        pauseMenu();
        return true;
      }
      return false;
    },
    destroy() {
      root.replaceChildren();
      delete root.dataset.screen;
    },
  };
}
