import { courses } from "./courses";
import { reaction, type Player } from "../physics/controller";
import { frame } from "../physics/surfaces";
import "./lab.css";

export function makeUI(
  initial: number,
  select: (n: number) => void,
  command: (cmd: string) => void,
) {
  document.body.classList.add("lab");
  document.title = "Physics lab · Pebble the Penguin";
  const main = document.querySelector("main")!;
  const root = document.createElement("div");
  root.id = "bench";
  const stats = [
    "State",
    "Velocity X / Y",
    "Ground speed",
    "Angle",
    "Contact",
    "Reaction",
    "FPS",
  ];
  root.innerHTML = `
 <header>
 <div class="labbrand"><img src="./assets/ui/icon.png" alt=""><b>Physics lab</b></div>
 <div class="tools">
 <select aria-label="Course">${courses.map((c, i) => '<option value="' + i + '">' + String(i + 1).padStart(2, "0") + "  ·  " + c.name + "</option>").join("")}</select>
 <button data-cmd="KeyR" title="Reset (R)">Reset</button>
 <button data-cmd="KeyP" title="Pause or resume (P)">Pause</button>
 <button data-cmd="Period" title="Advance one tick (.)">Step</button>
 <button data-cmd="KeyH" aria-pressed="false" title="Show collision shapes (H)">Hitboxes</button>
 </div>
 </header>
 <div id="window"></div>
 <div class="touchpad">${["left", "right", "up", "down", "slide", "jump"].map((v, i) => '<button data-action="' + v + '" aria-label="' + v + '">' + ["←", "→", "↑", "↓", "Slide", "Jump"][i] + "</button>").join("")}</div>
 <section class="readout">${stats.map((v) => "<div><small>" + v + "</small><output>—</output></div>").join("")}</section>
 <footer><span id="tip"></span><span class="legend"><kbd>← →</kbd> Move <kbd>Space</kbd> Jump <kbd>Shift</kbd> Slide / dive</span></footer>`;
  document.body.append(root);
  root.querySelector("#window")!.append(main);
  const ui = main.querySelector<HTMLElement>("#interface")!;
  ui.innerHTML =
    '<div class="lab-hud"><span class="hearts"></span><span class="lives">× 5</span></div><div class="notice" hidden></div><div class="tick"></div>';
  const buttons = root.querySelectorAll<HTMLButtonElement>("[data-cmd]");
  const menu = root.querySelector("select")!;
  menu.value = String(initial);
  menu.onchange = () => {
    menu.blur();
    select(Number(menu.value));
  };
  for (const b of buttons)
    b.onclick = () => {
      b.blur();
      command(b.dataset.cmd!);
    };
  const fields = root.querySelectorAll("output");
  const tip = root.querySelector("#tip")!;
  const lives = ui.querySelector(".lives")!;
  const hearts = ui.querySelector(".hearts")!;
  const notice = ui.querySelector<HTMLDivElement>(".notice")!;
  const tick = ui.querySelector(".tick")!;
  const pause = root.querySelector<HTMLButtonElement>("[data-cmd=KeyP]")!;
  const debug = root.querySelector<HTMLButtonElement>("[data-cmd=KeyH]")!;
  return {
    pad: root.querySelector<HTMLElement>(".touchpad")!,
    update(
      p: Player,
      index: number,
      paused: boolean,
      show: boolean,
      fps: number,
      remaining: number,
    ) {
      const course = courses[index]!;
      const c = p.ground;
      const angle = c ? frame(c.surface, c.s).angle : 0;
      const values = [
        p.pose,
        Math.round(p.v.x) + " / " + Math.round(p.v.y),
        c ? Math.round(p.speed) + " px/s" : "—",
        c
          ? Math.round(
              (Math.atan2(Math.sin(angle), Math.cos(angle)) * 180) / Math.PI,
            ) + "°"
          : "—",
        c ? c.surface.id : "Free",
        c ? Math.round(reaction(c, p.radius, p.speed)) + " px/s²" : "—",
        String(Math.round(fps)),
      ];
      fields.forEach((el, i) => {
        if (el.value !== values[i]) el.value = values[i]!;
      });
      const hit = "♥".repeat(p.hearts) + "♡".repeat(3 - p.hearts);
      if (hearts.textContent !== hit) hearts.textContent = hit;
      const lifeText = "× " + remaining;
      if (lives.textContent !== lifeText) lives.textContent = lifeText;
      const message = !remaining ? "Reset to retry" : paused ? "Paused" : "";
      if (notice.textContent !== message) notice.textContent = message;
      notice.hidden = !message;
      const label = paused ? "Resume" : "Pause";
      if (pause.textContent !== label) pause.textContent = label;
      debug.setAttribute("aria-pressed", String(show));
      if (tip.textContent !== course.hint) tip.textContent = course.hint;
      const status =
        (show || paused ? "Tick " + p.tick + "  ·  " : "") +
        (c
          ? c.surface.branch + " / " + c.surface.material
          : p.swimming
            ? "Water"
            : "Air");
      if (tick.textContent !== status) tick.textContent = status;
      root.dataset.tick = String(p.tick);
      root.dataset.event = p.lastEvent;
      root.dataset.branch = c?.surface.branch ?? "air";
    },
    destroy() {
      document.body.append(main);
      ui.replaceChildren();
      root.remove();
      document.body.classList.remove("lab");
    },
  };
}
