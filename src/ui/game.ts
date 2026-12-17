import { Run, timer } from "../systems/run";
import { rules } from "../config/rules";
import {
  applyPreferences,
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
 <div class="vitals"><span class="hearts"></span><img src="./assets/ui/icon.png" alt="Lives"><span class="lives"></span></div>
 <div class="score"><span class="gem" role="img" aria-label="Pebbles"></span><span class="count"></span><span class="points" aria-label="Score"></span></div>
 <div class="clock"></div>
 </div>
 <div class="message" role="status"></div>
 <div class="pad"></div>
 <div class="modal"></div>`;
  const pad = root.querySelector<HTMLElement>(".pad")!;
  const modal = root.querySelector<HTMLElement>(".modal")!;
  for (const [action, name] of Object.entries({
    left: "←",
    right: "→",
    up: "↑",
    down: "↓",
    slide: "Slide",
    jump: "Jump",
  })) {
    const el = button(name, () => {});
    el.dataset.action = action;
    el.setAttribute("aria-label", action);
    el.tabIndex = -1;
    pad.append(el);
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
        [
          "Restart attempt",
          () => {
            subpage = true;
            panel(
              modal,
              "Restart attempt?",
              game.mode === "easy"
                ? "Return to the latest checkpoint or the start."
                : "This costs one life and resets the entire attempt.",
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
  function update() {
    const p = game.player,
      g = game.progress;
    set(
      hearts,
      "♥".repeat(p.hearts) + "♡".repeat(rules[game.mode].hearts - p.hearts),
    );
    set(lives, game.lives === null ? "∞" : "×" + game.lives);
    set(gems, String(g.gems));
    set(points, String(g.score).padStart(6, "0"));
    set(clock, timer(g.ticks));
    set(
      message,
      g.ticks < game.noticeUntil
        ? game.notice
        : g.ticks < 155
          ? "Frostfall Coast  ·  Practice run"
          : "",
    );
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
        win ? "Practice complete!" : "Game over",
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
