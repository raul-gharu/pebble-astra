import { Scene, Scenes } from "phaser";
import { FixedClock } from "../physics/clock";
import { plus, diff, type Vec, clamp } from "../physics/math";
import { frame } from "../physics/surfaces";
import type { Player } from "../physics/controller";
import { LabInput } from "../input/labInput";
import { courses, createPlayer } from "./courses";
import { bake, paint } from "./paint";
import { makeUI } from "./ui";
import poses from "./poses.png";

function cameraTarget(p: Player, pos: Vec) {
  const loop = p.world.edges.find((e) => e.branch === "loop");
  const anchor = loop?.start;
  const weight = anchor
    ? clamp((260 - Math.abs(anchor.x - pos.x)) / 165, 0, 1)
    : 0;
  const look = clamp(p.v.x * 0.17, -73, 73);
  const x = pos.x + look,
    y = pos.y + clamp(p.v.y * 0.065, -20, 35);
  return {
    x: x - 212 + ((anchor?.x ?? x) - x) * weight,
    y: y - 144 + ((anchor?.y ?? y) - 60 - y) * weight,
  };
}
function pose(p: Player) {
  if (p.pose === "hurt" || p.pose === "defeat") return 9;
  if (p.swimming) return p.tick % 18 < 9 ? 7 : 8;
  if (p.dive || p.sliding) return 6;
  if (!p.ground) return p.v.y < 0 ? 4 : 5;
  if (p.skidding) return 4;
  return Math.abs(p.speed) > 1
    ? 1 +
        (Math.floor(
          p.tick / Math.max(3, Math.round(1700 / Math.abs(p.speed))),
        ) %
          3)
    : 0;
}

export class LabScene extends Scene {
  constructor() {
    super("lab");
  }
  preload() {
    this.load.spritesheet("poses", poses, { frameWidth: 48, frameHeight: 48 });
  }
  create() {
    const params = new URLSearchParams(location.search);
    let index = courses[Number(params.get("lab"))]
      ? Number(params.get("lab"))
      : 0;
    let p = createPlayer(courses[index]!),
      prior = p.p;
    let terrain = bake(p.world),
      cam = cameraTarget(p, p.p);
    let paused = false,
      debug = false,
      lives = 5;
    const clock = new FixedClock();
    const back = ["sky", "peaks", "coast"].map((id) =>
      this.add.image(0, 0, id).setOrigin(0),
    );
    const layer = this.textures.createCanvas("lab-map", 424, 240)!;
    this.add.image(0, 0, "lab-map").setOrigin(0);
    const hero = this.add.sprite(0, 0, "poses");
    const overlay = this.textures.createCanvas("lab-debug", 424, 240)!;
    this.add.image(0, 0, "lab-debug").setOrigin(0);
    const ui = makeUI(index, reset, command);
    const input = new LabInput(ui.pad, command);
    const game = this.game;
    function reset(n: number) {
      lives = 5;
      index = n;
      p = createPlayer(courses[n]!);
      prior = p.p;
      cam = cameraTarget(p, p.p);
      terrain = bake(p.world);
      input.clear();
      clock.reset();
      paused = false;
    }
    function step() {
      if (!lives) return;
      prior = p.p;
      p.step(input.sample());
      if (!p.hearts || p.p.y > 530 || p.p.x < -160 || p.p.x > 2520) {
        lives--;
        input.clear();
        if (lives) {
          p = createPlayer(courses[index]!);
          prior = p.p;
          cam = cameraTarget(p, p.p);
        } else p.hearts = 0;
      }
    }
    function command(key: string) {
      if (key === "KeyR") {
        reset(index);
        return;
      }
      if (key === "KeyH") {
        debug = !debug;
        return;
      }
      if (key === "Period") {
        paused = true;
        step();
        prior = p.p;
        clock.reset();
        return;
      }
      paused = key === "blur" || !paused;
      input.clear();
      clock.reset();
      prior = p.p;
    }
    const blur = () => command("blur");
    const visibility = () => {
      if (document.hidden) blur();
    };
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", visibility);
    let oldPose = -1,
      wasDebug = false;
    function update(_time: number, delta: number) {
      if (input.pausePressed() && !document.hidden) command("KeyP");
      const alpha = paused ? 1 : clock.advance(delta / 1000, step);
      const point = plus(prior, diff(p.p, prior), alpha);
      const target = cameraTarget(p, point);
      cam = plus(
        cam,
        diff(target, cam),
        paused ? 1 : 1 - Math.exp(-Math.min(delta, 65) / 80),
      );
      const view = { x: Math.round(cam.x), y: Math.round(cam.y) };
      back.forEach((image, i) => {
        image.x = -12 - Math.round((11 * Math.sin(view.x / 520) * i) / 2);
      });
      const current = pose(p);
      const a = p.ground
        ? frame(p.ground.surface, p.ground.s).angle
        : p.dive
          ? 0.72 * p.facing
          : p.swimming
            ? clamp(p.v.y / 500, -0.6, 0.6) * p.facing
            : 0;
      if (current !== oldPose) hero.setFrame(current);
      oldPose = current;

      hero
        .setPosition(Math.round(point.x) - view.x, Math.round(point.y) - view.y)
        .setRotation(a)
        .setFlipX(p.facing < 0);
      hero.setAlpha(p.hurt > 0 && p.tick % 12 < 5 ? 0.5 : 1);
      paint(layer.context, terrain, p, view, point, false);
      layer.refresh();
      const ctx = overlay.context;
      if (debug) paint(ctx, terrain, p, view, point, true);
      else if (wasDebug) ctx.clearRect(0, 0, 424, 240);
      if (debug || wasDebug) overlay.refresh();
      wasDebug = debug;
      ui.update(p, index, paused, debug, game.loop.actualFps, lives);
    }
    this.events.on(Scenes.Events.UPDATE, update);
    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.events.off(Scenes.Events.UPDATE, update);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", visibility);
      input.destroy();
      ui.destroy();
      this.textures.remove("lab-map");
      this.textures.remove("lab-debug");
    });
  }
}
