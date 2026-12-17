import { firstLevel } from "../levels/registry";
export function mountMenu(
  title: boolean,
  next: () => void,
  paused: boolean,
  onPause: (value: boolean) => void,
) {
  const root = document.querySelector<HTMLElement>("#interface")!;
  const heading = document.createElement("h1");
  heading.textContent = title ? "Pebble the Penguin" : firstLevel.title;
  const main = document.createElement("button");
  main.className = "primary";
  main.textContent = title ? "View coast" : "Back to title";
  const motion = document.createElement("button");
  motion.className = "motion";
  const update = () => {
    const name = paused ? "Play animation" : "Pause animation";
    motion.setAttribute("aria-label", name);
    motion.title = name;
    motion.dataset.paused = String(paused);
  };
  update();
  motion.onclick = () => {
    paused = !paused;
    onPause(paused);
    update();
  };
  root.dataset.screen = title ? "title" : "coast";
  root.replaceChildren(heading, main, motion);
  main.onclick = next;
  const key = (event: KeyboardEvent) => {
    if (event.repeat) return;
    if (event.key === "Escape" && !title) next();
    else if (event.key === "Enter" && document.activeElement === document.body)
      next();
  };
  window.addEventListener("keydown", key);
  return () => {
    window.removeEventListener("keydown", key);
    root.replaceChildren();
  };
}
