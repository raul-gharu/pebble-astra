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
  b.onclick = click;
  b.className = className;
  return b;
}
type Choice = [string, () => void];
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
  function refresh() {
    const prefs = saves.settings;
    const toggle = (key: keyof typeof prefs, label: string): Choice => [
      label + (prefs[key] ? " · On" : " · Off"),
      () => {
        saves.configure({ [key]: !prefs[key] });
        applyPreferences();
        const prev = [...root.querySelectorAll("button")].indexOf(
          document.activeElement as HTMLButtonElement,
        );
        refresh();
        root.querySelectorAll("button")[prev]?.focus({ preventScroll: true });
      },
    ];
    panel(
      root,
      "Settings",
      "Move with arrows or WASD. Space jumps. Hold Shift to slide, or press it in the air to dive.",
      [
        toggle("reduced", "Reduce motion"),
        toggle("touch", "Always show touch"),
        toggle("contrast", "High contrast"),
        ["Back", back],
      ],
    );
  }
  refresh();
}
export function applyPreferences() {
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
  return () => {
    let pad;
    try {
      pad = navigator.getGamepads?.().find((p) => p?.connected);
    } catch {
      return;
    }
    if (!pad) return;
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
