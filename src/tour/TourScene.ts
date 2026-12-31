import { Scene, Scenes } from "phaser";
import { SCENE } from "../config/game";
import { FixedClock } from "../physics/clock";
import { Controls } from "../input/controls";
import { readPad, keyName } from "../input/bindings";
import { score } from "../audio/score";
import {
  menuPad,
  saves,
  settings,
  panel,
  applyPreferences,
} from "../ui/panels";
import { TourRun } from "./run";
import { tourView } from "./view";
import { octant } from "./combat";
import { travel, label, precise, decorate } from "./menu";
import { regions } from "./atlas";
import { hud } from "./hud";
import type { TourOptions } from "./progress";

export class TourScene extends Scene {
  constructor() {
    super("tour");
  }
  create({ act, trial, resume, practice = false }: TourOptions) {
    applyPreferences();
    const game = new TourRun(act, trial, resume, practice),
      clock = new FixedClock(),
      prefs = saves.settings;
    const view = tourView(this, game, prefs),
      ui = hud(game, () => command("Escape"));
    const { pad, modal, fire } = ui;
    const controls = new Controls(pad, command, prefs);
    const listeners = new AbortController(),
      opts = { signal: listeners.signal };
    const held = new Set<string>();

    let paused = false,
      sub = false,
      edge = false,
      reverseTap = false,
      pointer = -1,
      aim: number | undefined;
    const title = () => this.scene.start(SCENE.title);
    const launch = (id: number) =>
      this.scene.restart({ act: id, trial, practice });
    const retry = () => launch(act);
    const back = () => command("Escape");
    const menus = menuPad(modal, back);
    function reset() {
      controls.clear();
      clock.reset();
      held.clear();
      reverseTap = false;

      edge = false;
      pointer = -1;
      aim = undefined;
      fire.removeAttribute("data-aim");
    }
    function pause() {
      sub = false;
      const keys = prefs.keyboard;
      panel(
        modal,
        "Paused",
        label(act) +
          (practice
            ? " · Practice · No saves"
            : trial
              ? " · Time trial"
              : travel.stored
                ? " · Checkpoint saved"
                : " · Storage unavailable"),
        [
          ["Resume", back],
          [
            "Controls",
            () => {
              sub = true;
              panel(
                modal,
                "Controls",
                "Move with arrows or WASD. Fire with X or J. K fires behind you. Shoot down in the air for two boosts per jump. Jump with " +
                  keyName(keys.jump) +
                  ", including off walls. Hold " +
                  keyName(keys.slide) +
                  " to slide, then release to dash. Use RT and the right stick on a controller, or drag Fire on touch.",
                [["Back", pause]],
              );
            },
          ],
          [
            prefs.stick ? "Use D-pad" : "Use joystick",
            () => {
              saves.configure({ stick: !prefs.stick });
              applyPreferences();
              pause();
            },
          ],
          [
            "Settings",
            () => {
              sub = true;
              settings(modal, pause);
            },
          ],
          [practice ? "Restart duel" : "Restart act", retry],
          [
            practice ? "Leave practice" : trial ? "Quit trial" : "Save & quit",
            title,
          ],
        ],
      );
      decorate(modal, act >> 1);
    }
    function command(key: string) {
      if (
        game.state === "results" ||
        document.querySelector("[data-capture]") ||
        (key === "blur" && paused)
      )
        return;
      if (paused && sub) {
        pause();
        return;
      }
      paused = !paused;
      reset();
      score.pause(paused);
      if (paused) {
        travel.save(game);
        pause();
      } else {
        modal.replaceChildren();
        (document.activeElement as HTMLElement)?.blur?.();
      }
    }
    function results() {
      const best = travel.records.get(act * 2 + Number(trial));
      const pb = trial && (!best || best.ticks > game.time);
      travel.save(game);
      if (practice) {
        panel(
          modal,
          "Duel cleared",
          regions[act >> 1]!.boss +
            "  ·  " +
            precise(game.time) +
            "  ·  " +
            game.damage +
            (game.damage === 1 ? " hit" : " hits"),
          [
            ["Fight again", retry],
            ["Next guardian", () => launch((act + 2) % (regions.length * 2))],
            ["Title", title],
          ],
        );
        decorate(modal, act >> 1);
        return;
      }
      const next = act + 1 < regions.length * 2;
      panel(
        modal,
        (pb ? "Personal best" : next || trial ? "Act clear" : "Tour finale") +
          "  ·  Rank " +
          game.rank,
        label(act) + "  ·  " + precise(game.time) + "  ·  " + game.gradeTip,
        [
          ...(!trial && next
            ? [
                ["Next · " + label(act + 1), () => launch(act + 1)] as [
                  string,
                  () => void,
                ],
              ]
            : []),
          ["Retry", retry],
          ["Title", title],
        ],
      );
      decorate(modal, act >> 1);
      const totals = document.createElement("div");
      totals.className = "totals";
      for (const [key, value] of [
        ["Points", game.points],
        ["Fish", game.fish],
        ["High pearls", game.highPearls + "/4"],
        ["Techniques", game.tricks],
        ["Hits", game.damage],
        ["Falls", game.falls],
      ] as const) {
        const item = document.createElement("div"),
          digit = document.createElement("b");
        digit.textContent = String(value);
        item.append(digit, key);
        totals.append(item);
      }
      modal.querySelector(".options")?.before(totals);
      const medal = document.createElement("b");
      medal.className = "medal";
      medal.setAttribute("aria-hidden", "true");
      medal.textContent = game.rank;
      modal.querySelector("section")?.prepend(medal);
    }
    const blur = () => command("blur");
    window.addEventListener("blur", blur, opts);
    window.addEventListener("orientationchange", reset, opts);
    window.addEventListener("pagehide", blur, opts);
    this.game.canvas.addEventListener("webglcontextlost", blur, opts);
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) blur();
      },
      opts,
    );
    window.addEventListener(
      "keydown",
      (e) => {
        if (
          !paused &&
          !e.repeat &&
          !e.defaultPrevented &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.altKey &&
          ["KeyX", "KeyJ", "KeyK"].includes(e.code) &&
          !Object.values(prefs.keyboard).includes(e.code)
        ) {
          held.add(e.code);
          if (e.code === "KeyK") reverseTap = true;
          edge = true;
        }
      },
      opts,
    );
    window.addEventListener(
      "keyup",
      (e) => {
        held.delete(e.code);
      },
      opts,
    );
    fire.addEventListener(
      "pointerdown",
      (e) => {
        e.preventDefault();
        if (pointer >= 0 || paused || finished()) return;
        fire.setPointerCapture(e.pointerId);
        pointer = e.pointerId;
        edge = true;
      },
      opts,
    );
    fire.addEventListener(
      "pointermove",
      (e) => {
        if (pointer !== e.pointerId) return;
        const r = fire.getBoundingClientRect(),
          x = e.clientX - r.left - r.width / 2,
          y = e.clientY - r.top - r.height / 2;
        aim =
          Math.hypot(x, y) > r.width * (aim === undefined ? 0.24 : 0.16)
            ? octant(x, y, 1)
            : undefined;
        if (aim === undefined) fire.removeAttribute("data-aim");
        else {
          fire.dataset.aim = String(Math.round((aim * 4) / Math.PI));
          fire.style.setProperty("--bearing", aim + "rad");
        }
      },
      opts,
    );
    for (const type of [
      "pointerup",
      "pointercancel",
      "lostpointercapture",
    ] as const)
      fire.addEventListener(
        type,
        (e) => {
          if (pointer === e.pointerId) {
            pointer = -1;
            aim = undefined;
            fire.removeAttribute("data-aim");
            if (type !== "pointerup") edge = false;
          }
        },
        opts,
      );
    function music() {
      if (!game.practice && game.map.id % 2 && game.flag === 2)
        score.warm(
          (["duel0", "duel1", "duel2", "duel3", "duel4", "duel5"] as const)[
            game.map.w
          ]!,
        );
      score.select(
        game.state === "won" || game.state === "results"
          ? "victory"
          : game.boss
            ? `duel${game.map.w}`
            : game.map.id % 2
              ? `reprise${game.map.w}`
              : `tour${game.map.w}`,
      );
      score.skid(
        !paused &&
          !!game.player.ground &&
          game.player.sliding &&
          game.state === "active",
      );
    }
    function step() {
      if (game.state === "results") return;
      const p = readPad(),
        x = p?.axes[2] ?? 0,
        y = p?.axes[3] ?? 0;
      const pointed =
        Math.hypot(x, y) > 0.42
          ? octant(x, y, 1)
          : reverseTap || held.has("KeyK")
            ? game.player.facing > 0
              ? Math.PI
              : 0
            : aim;
      const before = game.flag,
        falls = game.falls;
      const input = {
        move: controls.sample(),
        fire: !!(held.size || pointer >= 0 || edge || p?.buttons[7]?.pressed),
      };
      reverseTap = false;
      edge = false;
      game.step(pointed === undefined ? input : { ...input, aim: pointed });
      for (const event of game.events) score.play(event);
      if (game.flag !== before || game.falls !== falls) travel.save(game);
      view.tick();
      if (finished()) results();
    }
    function finished() {
      return game.state === "results";
    }
    function update(_time: number, ms: number) {
      if (controls.pausePressed() && !document.hidden) command("KeyP");
      if (paused || finished()) {
        menus();
        return;
      }
      clock.advance(ms / 1000, step);
      view.render(ms);
      ui.update();
      music();
    }
    travel.save(game);
    reset();
    view.tick();
    view.render(16);
    ui.update();
    music();
    this.events.on(Scenes.Events.UPDATE, update);
    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.events.off(Scenes.Events.UPDATE, update);
      listeners.abort();
      controls.destroy();
      ui.destroy();
      view.destroy();
      score.reset();
    });
  }
}
