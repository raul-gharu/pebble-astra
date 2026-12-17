import { AUTO, Game } from "phaser";
import { VIEW } from "./config/game";
import { BootScene } from "./scenes/BootScene";
import { TitleScene, CoastPreviewScene } from "./scenes/PreviewScenes";
import "./ui/style.css";

const game = new Game({
  type: AUTO,
  ...VIEW,
  parent: "stage",
  backgroundColor: "#58c9ef",
  render: { pixelArt: true },
  audio: { noAudio: true },
  scene: [BootScene, TitleScene, CoastPreviewScene],
  callbacks: {
    postBoot: ({ canvas }) => {
      canvas.setAttribute("aria-hidden", "true");
    },
  },
});
if (import.meta.hot) import.meta.hot.dispose(() => game.destroy(true));
