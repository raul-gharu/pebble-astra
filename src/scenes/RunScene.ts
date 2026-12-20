import { score, gameSounds } from "../audio/score";
import { Scene, Scenes } from "phaser";
import { SCENE } from "../config/game";
import { Controls } from "../input/controls";
import { FixedClock } from "../physics/clock";
import { createCoast } from "../render/coast";
import type { Run } from "../systems/run";
import { gameUI } from "../ui/game";
import { saves } from "../ui/panels";

export class RunScene extends Scene {
  constructor() {
    super(SCENE.run);
  }
  create({ game }: { game: Run }) {
    const canvas = this.game.canvas;
    const clock = new FixedClock();
    const view = createCoast(this, game, saves.settings);
    const ui = gameUI(
      game,
      () => this.scene.start(SCENE.title),
      (next) => this.scene.restart({ game: next }),
      command,
    );
    const controls = new Controls(ui.pad, command, saves.settings);
    const sounds = gameSounds(game);
    let shake = 0;
    controls.clear(); // Require a released gamepad confirm before the first jump.
    let prior = game.player.p,
      revision = -1;
    function sync() {
      if (revision !== game.revision) {
        saves.save(game);
        revision = game.revision;
      }
      score.sync(game);
      ui.update();
    }
    function command(key: string) {
      if (key === "blur") {
        game.pause();
        saves.save(game);
      } else if (key === "restart") game.restart();
      else if (["Escape", "KeyP"].includes(key)) {
        if (game.status === "paused") {
          if (ui.back()) return;
          game.resume();
        } else game.pause();
      } else return;
      prior = game.player.p;
      controls.clear();
      clock.reset();
      sync();
    }
    const blur = () => command("blur");
    const visibility = () => {
      if (document.hidden) blur();
    };
    const listeners = new AbortController();
    for (const name of ["blur", "pagehide"])
      window.addEventListener(name, blur, { signal: listeners.signal });
    canvas.addEventListener("webglcontextlost", blur, {
      signal: listeners.signal,
    });
    document.addEventListener("visibilitychange", visibility, {
      signal: listeners.signal,
    });
    function step() {
      const before = game.player,
        status = game.status;
      prior = before.p;
      const hits = game.encounter?.hits ?? 0;
      const a = controls.sample();
      if (game.encounter?.locked && a.pressJump) game.encounter.advanceLine();
      game.step(a);
      if ((game.encounter?.hits ?? 0) > hits) shake = 10;
      if (shake > 0) shake--;
      sounds();
      view.step();
      if (before !== game.player) prior = game.player.p;
      if (status !== game.status) controls.clear();
    }
    let frozen = false;
    function update(_time: number, ms: number) {
      if (
        controls.pausePressed() &&
        !document.hidden &&
        !document.querySelector("[data-capture]")
      )
        command("KeyP");
      if (game.status !== "playing" && game.status !== "defeat")
        ui.padNavigation();
      // Menu input stays live. Keep the last canvas texture until play resumes.
      const active = game.status === "playing" || game.status === "defeat";
      if (!active && frozen) return;
      frozen = !active;
      const alpha = active ? clock.advance(ms / 1000, step) : 1;
      const moving =
        shake &&
        saves.settings.shake &&
        !saves.settings.reduced &&
        game.status === "playing";
      const style = canvas.style;
      if (moving)
        style.transform =
          "scale(1.012) translateX(" + (shake % 2 ? -0.31 : 0.31) + "%)";
      else if (style.transform) style.transform = "";
      view.render(prior, alpha, ms);
      sync();
    }
    sync();
    this.events.on(Scenes.Events.UPDATE, update);
    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.events.off(Scenes.Events.UPDATE, update);
      listeners.abort();
      controls.destroy();
      canvas.style.transform = "";
      score.reset();
      view.destroy();
      ui.destroy();
    });
  }
}
