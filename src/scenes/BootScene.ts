import { Scene } from "phaser";
import { images } from "../assets/registry";
import { SCENE } from "../config/game";
export class BootScene extends Scene {
  constructor() {
    super(SCENE.boot);
  }
  preload() {
    for (const [key, path] of Object.entries(images)) {
      this.load.image(key, import.meta.env.BASE_URL + path);
    }
  }
  create() {
    const status = document.querySelector<HTMLElement>("#status")!;
    const failed = Object.keys(images).filter(
      (id) => !this.textures.exists(id),
    );
    if (failed.length) {
      status.textContent =
        "Could not load " + failed.join(", ") + ". Reload to try again.";
      return;
    }
    status.hidden = true;
    this.scene.start(SCENE.title);
  }
}
