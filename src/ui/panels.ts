import { score } from "../audio/score";
import {
  readPad,
  keyboard,
  gamepad,
  names,
  bind,
  keyName,
  padName,
  validKey,
  type Binding,
} from "../input/bindings";
import { modes } from "../render/quality";
import { section } from "../levels/frostfall-coast/section";
import { Run } from "../systems/run";
import { Saves } from "../systems/storage";
import type { Mode } from "../config/rules";

export const saves = new Saves(
  () => localStorage,
  section,
  matchMedia("(prefers-reduced-motion: reduce)").matches,
);
export function newRun(mode: Mode) {
  return new Run(
    section,
    mode,
    globalThis.crypto?.randomUUID?.() ?? "run-" + Date.now(),
  );
}
export function button(text: string, click: () => void, className = "") {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = () => {
    if (!b.dataset.action)
      score.play(
        /^(Back|Cancel|Keep|Save & quit|Title)/.test(text) ? "no" : "yes",
      );
    click();
  };
  b.className = className;
  return b;
}
export type Choice = [string, () => void];
export function panel(
  root: HTMLElement,
  title: string,
  caption: string,
  choices: Choice[],
) {
  const sheet = document.createElement("div");
  sheet.className = "shade";
  const body = document.createElement("section");
  body.setAttribute("aria-label", title);
  const h = document.createElement("h2");
  h.textContent = title;
  const text = document.createElement("p");
  text.textContent = caption;
  body.append(h, text);
  const actions = document.createElement("div");
  actions.className = "options";
  choices.forEach(([label, go], i) =>
    actions.append(button(label, go, i === 0 ? "gold" : "")),
  );
  body.append(actions);
  sheet.append(body);
  root.replaceChildren(sheet);
  actions.querySelector("button")?.focus({ preventScroll: true });
}
export function settings(root: HTMLElement, back: () => void) {
  const p = saves.settings;
  function page(title: string, desc: string, choices: Choice[], focus = 0) {
    panel(root, title, desc, choices);
    root.querySelectorAll("button")[focus]?.focus({ preventScroll: true });
  }
  function toggle(
    key:
      "reduced" | "touch" | "contrast" | "stick" | "swap" | "toggle" | "shake",
    label: string,
    render: (index: number) => void,
    index: number,
  ): Choice {
    return [
      label + " · " + (p[key] ? "On" : "Off"),
      () => {
        saves.configure({ [key]: !p[key] });
        applyPreferences();
        render(index);
      },
    ];
  }
  function audio(focus = 0) {
    function volume(
      key: "master" | "music" | "sfx",
      label: string,
      index: number,
    ): Choice {
      const v = p[key];
      return [
        label + " · " + (v ? v + "%" : "Muted"),
        () => {
          saves.configure({ [key]: v === 0 ? 100 : Math.max(0, v - 25) });
          score.configure(p);
          audio(index);
        },
      ];
    }
    page(
      "Audio",
      "Select to lower by 25%. Select again after mute for full volume.",
      [
        volume("master", "Master", 0),
        volume("music", "Music", 1),
        volume("sfx", "Effects", 2),
        ["Back", () => refresh(4)],
      ],
      focus,
    );
  }
  function device(keys: boolean, focus = 0) {
    const reset = () => {
      saves.configure(
        keys ? { keyboard: { ...keyboard } } : { gamepad: { ...gamepad } },
      );
      device(keys);
    };
    const assign = (k: Binding, i: number) => {
      const done = () => device(keys, i);
      page(
        "Assign " + k,
        keys
          ? "Press a letter, digit, Shift, Space or punctuation key. Escape cancels."
          : "Release the buttons, then press the new gamepad button.",
        [["Cancel", done]],
      );
      const prompt = root.querySelector("section")!;
      prompt.dataset.capture = keys ? "key" : "pad";
      prompt.onkeydown = (e) => {
        if (e.key === "Tab") return;
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat) return;
        if (e.code === "Escape") {
          done();
          return;
        }
        if (!keys || e.metaKey || e.ctrlKey || e.altKey || !validKey(e.code)) {
          prompt.querySelector("p")!.textContent = keys
            ? "That key is reserved. Try a letter, a digit, Shift or Space."
            : "Press a gamepad button or Escape to cancel.";
          return;
        }
        saves.configure({ keyboard: bind(p.keyboard, k, e.code) });
        done();
      };
      prompt.addEventListener("assign", (e) => {
        const value = (e as CustomEvent<number>).detail;
        if (!keys || value === 1) {
          if (!keys) saves.configure({ gamepad: bind(p.gamepad, k, value) });
          done();
        }
      });
    };
    const rows = names.map((k, i): Choice => [
      k[0]!.toUpperCase() +
        k.slice(1) +
        " · " +
        (keys ? keyName(p.keyboard[k]) : padName(p.gamepad[k])),
      () => assign(k, i),
    ]);
    page(
      keys ? "Keyboard" : "Gamepad",
      "Select an action to reassign it. Duplicate bindings swap places. " +
        (keys
          ? "Arrows and Escape always work."
          : "Menus use D-pad, south and east."),
      [
        ...rows,
        ["Reset defaults", reset],
        ["Back", () => controls(keys ? 0 : 1)],
      ],
      focus,
    );
  }
  function controls(focus = 0) {
    const cycle = (
      k: "size" | "opacity",
      label: string,
      values: number[],
      i: number,
    ): Choice => [
      label + " · " + p[k] + "%",
      () => {
        saves.configure({
          [k]: values[(values.indexOf(p[k]) + 1) % values.length]!,
        });
        applyPreferences();
        controls(i);
      },
    ];
    page(
      "Controls",
      "Slide on the ground. Press again in the air to dive. Steer up and down to swim.",
      [
        ["Keyboard", () => device(true)],
        ["Gamepad", () => device(false)],
        [
          "Touch · " + (p.stick ? "Joystick" : "D-pad"),
          () => {
            saves.configure({ stick: !p.stick });
            applyPreferences();
            controls(2);
          },
        ],
        toggle("swap", "Swap sides", controls, 3),
        cycle("size", "Touch size", [90, 100, 110], 4),
        cycle("opacity", "Opacity", [55, 70, 85, 100], 5),
        toggle("toggle", "Toggle slide", controls, 6),
        ["Back", () => refresh(5)],
      ],
      focus,
    );
  }
  function refresh(focus = 0) {
    const rows: Choice[] = [
      toggle("reduced", "Reduce motion", refresh, 0),
      toggle("touch", "Always show touch", refresh, 1),
      toggle("contrast", "High contrast", refresh, 2),
      [
        "Detail · " + p.quality,
        () => {
          saves.configure({
            quality: modes[(modes.indexOf(p.quality) + 1) % modes.length]!,
          });
          refresh(3);
        },
      ],
      ["Audio", () => audio()],
      ["Controls", () => controls()],
      toggle("shake", "Boss shake", refresh, 6),
    ];
    if (document.fullscreenEnabled)
      rows.push([
        document.fullscreenElement ? "Exit fullscreen" : "Fullscreen",
        async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
            refresh(7);
          } catch {
            root.querySelector("p")!.textContent =
              "Fullscreen is unavailable here.";
          }
        },
      ]);
    rows.push(["Back", back]);
    page(
      "Settings",
      "Arrows move. " +
        keyName(p.keyboard.jump) +
        " jumps. " +
        keyName(p.keyboard.slide) +
        " slides or dives. Reduced motion stops shake.",
      rows,
      focus,
    );
  }
  refresh();
}
export function applyPreferences() {
  const p = saves.settings;
  score.configure(p);
  document.body.classList.toggle("still", p.reduced);
  document.body.classList.toggle("joystick", p.stick);
  document.body.classList.toggle("reverse", p.swap);
  document.body.style.setProperty("--size", String(p.size / 100));
  document.body.style.setProperty("--opacity", String(p.opacity / 100));
  document.body.classList.toggle("strong", saves.settings.contrast);
  document.body.classList.toggle("touch", saves.settings.touch);
}
export function warn(root: HTMLElement) {
  if (saves.warning && !root.querySelector(".warning")) {
    const line = document.createElement("div");
    line.className = "warning";
    line.role = "status";
    line.textContent = saves.warning;
    root.append(line);
  }
}
// Prevent a held confirm from immediately activating a newly mounted panel.
export function menuPad(root: HTMLElement, back: () => void) {
  let last = [true, true, true, true];
  let ready = false;
  return () => {
    const pad = readPad();
    if (!pad) return;
    const prompt = root.querySelector("[data-capture]");
    if (prompt) {
      const index = pad.buttons.findIndex((b, i) => b.pressed && i < 32);
      if (index < 0) ready = true;
      else if (ready) {
        ready = false;
        last = [true, true, true, true];
        prompt.dispatchEvent(new CustomEvent("assign", { detail: index }));
      }
      return;
    }
    ready = false;
    const down = (n: number) => !!pad.buttons[n]?.pressed;
    const keys = [
      down(12) || down(14) || (pad.axes[1] ?? 0) < -0.5,
      down(13) || down(15) || (pad.axes[1] ?? 0) > 0.5,
      down(0),
      down(1),
    ];
    const options = [
      ...root.querySelectorAll<HTMLButtonElement>("button:not([disabled])"),
    ].filter((b) => b.getClientRects().length);
    const focus = options.indexOf(document.activeElement as HTMLButtonElement);
    const index = Math.max(0, focus);
    if (options.length) {
      if ((keys[0] && !last[0]) || (keys[1] && !last[1]))
        options[
          (index + (keys[0] ? -1 : 1) + options.length) % options.length
        ]?.focus();
      if (keys[2] && !last[2]) options[index]?.click();
      if (keys[3] && !last[3]) back();
    }
    last = keys;
  };
}
