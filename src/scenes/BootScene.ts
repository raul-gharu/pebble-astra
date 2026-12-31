import fjord from "../tour/fjord.webp";
import pistol from "../tour/pistol.png";
import resonance from "../tour/resonance.png";
import harbours from "../render/harbours.webp";
import worlds from "../tour/worlds.webp";
import { localAsset } from "../assets/url";
import meta from "../render/clips.json";
import poses from "../render/poses.png";
import { Scene } from "phaser";
import { images } from "../assets/registry";
import { SCENE } from "../config/game";
export class BootScene extends Scene {
  constructor() {
    super(SCENE.boot);
  }
  preload() {
    this.load.image("harbours", harbours);
    this.load.image("worlds", worlds);
    this.load.image("tour-fjord", fjord);
    this.load.image("tour-pistol", pistol);
    this.load.image("resonance", resonance);
    this.load.spritesheet("movement", poses, {
      frameWidth: meta.cell,
      frameHeight: meta.cell,
    });
    for (const [key, path] of Object.entries(images)) {
      this.load.image(key, localAsset(path));
    }
  }
  create() {
    const status = document.querySelector<HTMLElement>("#status")!;
    const failed = [
      ...Object.keys(images),
      "movement",
      "harbours",
      "worlds",
      "tour-fjord",
      "tour-pistol",
      "resonance",
    ].filter((id) => !this.textures.exists(id));
    if (failed.length) {
      status.textContent =
        "Could not load " + failed.join(", ") + ". Reload to try again.";
      return;
    }
    status.hidden = true;
    if (
      (import.meta.env.DEV &&
        new URLSearchParams(location.search).has("lab")) ||
      import.meta.env.MODE === "lab"
    ) {
      import("../lab/LabScene")
        .then(({ LabScene }) => this.scene.add("lab", LabScene, true))
        .catch(() => {
          status.hidden = false;
          status.textContent = "Lab failed to load. Reload to try again.";
        });
      return;
    }
    this.scene.start(SCENE.title);
  }
}
