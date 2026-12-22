import { score } from "../audio/score";
import { saves } from "../ui/panels";
import { Scene, Scenes } from "phaser";
import { SCENE } from "../config/game";
import { firstLevel } from "../levels/registry";
import { mountMenu } from "../ui/menu";

function showCoast(scene: Scene, title: boolean) {
  score.select("title");
  const layers = firstLevel.previewLayers.map((id) =>
    scene.add.image(0, 0, id).setOrigin(0),
  );
  const portrait = scene.textures.get("pebble");
  if (title && !portrait.has("wind0"))
    for (let f = 0; f < 8; f++)
      portrait.add("wind" + f, 0, f * 174, 0, 174, 156);
  const hero = title
    ? scene.add.image(250, 44, "pebble", "wind0").setOrigin(0)
    : null;
  const logo = title
    ? scene.add.image(18, 28, "logo").setOrigin(0).setDepth(3)
    : null;
  if (title) {
    scene.add.image(0, 0, "ledge").setOrigin(0).setDepth(1);
    hero?.setDepth(2);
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
  const menu = mountMenu(
    title,
    () => scene.scene.start(title ? SCENE.coast : SCENE.title),
    (game, intro) =>
      scene.scene.start(intro ? SCENE.intro : SCENE.run, { game }),
    (options) => scene.scene.start("tour", options),
  );
  let elapsed = 0;
  function animate(_time: number, delta: number) {
    menu.pad();
    if (!saves.settings.reduced && !document.hidden)
      elapsed += Math.min(delta, 50);
    for (const [i, s] of stars.entries()) {
      s.setAlpha(Math.max(0, Math.cos(elapsed / 580 + i * 2.8)) ** 4);
    }
    if (logo && !saves.settings.reduced) {
      const lift = 2 * Math.sin(elapsed * 0.0028);
      const entrance =
        -34 * Math.exp(-elapsed * 0.006) * Math.cos(elapsed * 0.015);
      logo.y = Math.round(28 + lift + entrance);
      layers
        .slice(1)
        .forEach(
          (image, i) =>
            (image.x = -6 + Math.round(5 * Math.sin(elapsed * 0.00029 + i))),
        );
    }
    if (hero) {
      const frame = Math.floor(elapsed / 125);
      hero.setFrame("wind" + (frame % 32 === 31 ? 7 : frame % 7));
    }
    if (!title)
      layers.forEach((image, index) => {
        image.x = -10 + Math.round((index + 1) * 3 * Math.sin(elapsed / 3000));
      });
  }
  scene.events.on(Scenes.Events.UPDATE, animate);
  scene.events.once(Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Scenes.Events.UPDATE, animate);
    menu.destroy();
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
