import { Scene, Scenes } from "phaser";
import { SCENE } from "../config/game";
import { firstLevel } from "../levels/registry";
import { mountMenu } from "../ui/menu";

function showCoast(scene: Scene, title: boolean) {
  const layers = firstLevel.previewLayers.map((id) =>
    scene.add.image(0, 0, id).setOrigin(0),
  );
  const hero = title ? scene.add.image(250, 44, "pebble").setOrigin(0) : null;
  if (title) {
    scene.add.image(0, 0, "ledge").setOrigin(0).setDepth(1);
    hero?.setDepth(2);
    scene.add.image(18, 28, "logo").setOrigin(0).setDepth(3);
  }
  const stars = Array.from({ length: 18 }, (_, i) =>
    scene.add
      .image(
        (i * 137 + 28) % 420,
        i < 6 ? 20 + i * 13 : 162 + ((i * 17) % 76),
        "glint",
      )
      .setDepth(i < 6 ? 4 : 0),
  );
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let paused: boolean = scene.registry.get("motionPaused") ?? media.matches;
  const menu = mountMenu(
    title,
    () => scene.scene.start(title ? SCENE.coast : SCENE.title),
    paused,
    (value) => {
      paused = value;
      scene.registry.set("motionPaused", value);
    },
  );
  let elapsed = 0;
  function animate(_time: number, delta: number) {
    if (!paused && !document.hidden) elapsed += Math.min(delta, 50);
    for (const [i, s] of stars.entries()) {
      s.setAlpha(Math.max(0, Math.cos(elapsed / 580 + i * 2.8)) ** 4);
    }
    if (hero) hero.y = 44 + Math.round(Math.sin(elapsed / 400));
    if (!title)
      layers.forEach((image, index) => {
        image.x = -10 + Math.round((index + 1) * 3 * Math.sin(elapsed / 3000));
      });
  }
  scene.events.on(Scenes.Events.UPDATE, animate);
  scene.events.once(Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Scenes.Events.UPDATE, animate);
    menu();
  });
}
export class TitleScene extends Scene {
  constructor() {
    super(SCENE.title);
  }
  create() {
    showCoast(this, true);
  }
}
export class CoastPreviewScene extends Scene {
  constructor() {
    super(SCENE.coast);
  }
  create() {
    showCoast(this, false);
  }
}
