import { TourScene } from "./tour/TourScene";
import { IntroScene } from "./scenes/IntroScene";
import { RunScene } from "./scenes/RunScene";
import { AUTO, Game } from "phaser";
import { VIEW } from "./config/game";
import { BootScene } from "./scenes/BootScene";
import { TitleScene, CoastPreviewScene } from "./scenes/PreviewScenes";
import "./ui/style.css";
import "./ui/game.css";
import "./tour/tour.css";
import "./ui/floe.css";

const game = new Game({
  type: AUTO,
  ...VIEW,
  parent: "stage",
  backgroundColor: "#58c9ef",
  render: { pixelArt: true },
  audio: { noAudio: true },
  scene: [
    BootScene,
    TitleScene,
    CoastPreviewScene,
    IntroScene,
    RunScene,
    TourScene,
  ],
  callbacks: {
    postBoot: ({ canvas }) => {
      canvas.setAttribute("aria-hidden", "true");
    },
  },
});
if (import.meta.hot) import.meta.hot.dispose(() => game.destroy(true));
