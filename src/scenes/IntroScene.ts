import { Scene, Scenes } from "phaser";
import { SCENE } from "../config/game";
import { firstLevel } from "../levels/registry";
import type { Run } from "../systems/run";
import { button, saves } from "../ui/panels";
import { readPad } from "../input/bindings";
import { score } from "../audio/score";
import { storyArt, captions } from "../render/story";

export class IntroScene extends Scene {
  constructor() {
    super(SCENE.intro);
  }
  create({ game }: { game: Run }) {
    const root = document.querySelector<HTMLElement>("#interface")!;
    root.dataset.screen = "story";
    root.innerHTML =
      '<section class="caption" aria-live="polite"><b></b><span></span><i></i></section>';
    const who = root.querySelector("b")!,
      words = root.querySelector("span")!,
      line = root.querySelector("i")!;
    const art = storyArt(this),
      canSkip = saves.introSeen;
    const abort = new AbortController(),
      opts = { signal: abort.signal };
    let elapsed = 0,
      last = performance.now(),
      paused = false,
      done = false,
      beat = -1,
      held = true;
    const finish = () => {
      if (done) return;
      done = true;
      if (!canSkip) saves.finishIntro();
      this.scene.start(SCENE.run, { game });
    };
    const skip = button(
      "Skip",
      () => {
        if (!paused && canSkip) finish();
      },
      "story-skip",
    );
    function pause(value: boolean) {
      if (done || value === paused || (!value && document.hidden)) return;
      paused = value;
      score.pause(value);
      last = performance.now();
      control.textContent = paused ? "Resume" : "Pause";
      control.setAttribute(
        "aria-label",
        paused ? "Resume story" : "Pause story",
      );
      root.classList.toggle("still", paused);
      skip.hidden = paused;
    }
    const control = button("Pause", () => pause(!paused), "story-pause");
    control.setAttribute("aria-label", "Pause story");
    root.append(control);
    if (canSkip) root.append(skip);
    const confirm = () => {
      if (paused) pause(false);
      else if (canSkip) finish();
    };
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.repeat || e.altKey || e.metaKey || e.ctrlKey) return;
        if (e.code === "Escape" || e.code === saves.settings.keyboard.pause) {
          e.preventDefault();
          pause(!paused);
        } else if (
          ["Space", "Enter"].includes(e.code) &&
          !(e.target instanceof HTMLButtonElement)
        ) {
          e.preventDefault();
          confirm();
        }
      },
      opts,
    );
    for (const name of ["blur", "pagehide", "gamepaddisconnected"])
      window.addEventListener(name, () => pause(true), opts);
    this.game.canvas.addEventListener(
      "webglcontextlost",
      () => pause(true),
      opts,
    );
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) pause(true);
      },
      opts,
    );
    score.select("intro");
    score.warm(firstLevel.music);
    const tick = () => {
      const pad = readPad(),
        pressed = !!pad?.buttons[saves.settings.gamepad.pause]?.pressed,
        ok = !!pad?.buttons[0]?.pressed;
      if (!held) {
        if (pressed) pause(!paused);
        else if (ok) confirm();
      }
      held = pressed || ok;
      if (done || paused) return;
      const now = performance.now();
      elapsed += Math.max(0, now - last);
      last = now;
      if (elapsed >= 18000) {
        finish();
        return;
      }
      const index = Math.floor(elapsed / 4500);
      if (index !== beat) {
        beat = index;
        const text = captions[index]!;
        who.textContent = text[0];
        words.textContent = text[1];
        root.dataset.beat = String(beat);
      }
      art.render(index, (elapsed % 4500) / 4500, saves.settings.reduced);
      line.style.width = elapsed / 180 + "%";
    };
    tick();
    if (document.hidden) pause(true);
    this.events.on(Scenes.Events.UPDATE, tick);
    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.events.off(Scenes.Events.UPDATE, tick);
      abort.abort();
      art.destroy();
      score.pause(false);
      root.replaceChildren();
      root.classList.remove("still");
      delete root.dataset.beat;
      delete root.dataset.screen;
    });
  }
}
