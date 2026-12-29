import type { Cue } from "../assets/registry";
import { score } from "../audio/score";
import { regions } from "../tour/atlas";
import { decorate } from "../tour/menu";
import { panel, saves } from "./panels";

const tracks: [Cue, string][] = [
  ["title", "Scarlet Scarf"],
  ["tour0", "Northbound"],
  ["reprise0", "Icebreaker"],
  ["duel0", "Brass Knuckles"],
  ["tour1", "Reef Runner"],
  ["reprise1", "Moonpool"],
  ["duel1", "Undertow"],
  ["tour2", "Harbour Lights"],
  ["reprise2", "Midnight Freight"],
  ["duel2", "Heavy Machinery"],
  ["tour3", "Whiteout Express"],
  ["reprise3", "Slipstream"],
  ["duel3", "Howl at the Summit"],
  ["tour4", "Full Steam"],
  ["reprise4", "Pressure Drop"],
  ["duel4", "Boiling Point"],
  ["tour5", "Stars Below"],
  ["reprise5", "Perihelion"],
  ["duel5", "The Last Eclipse"],
  ["frostfall", "Frostfall Funk"],
  ["boss", "Seal the Deal"],
];

export function jukebox(root: HTMLElement, back: () => void) {
  let index = 0,
    playing = true;
  panel(root, "Jukebox", "", [
    ["Previous", () => change(-1)],
    [
      "Stop",
      () => {
        playing = !playing;
        render();
      },
    ],
    ["Next", () => change(1)],
    ["Back", back],
  ]);
  const deck = root.querySelector("section")!;
  deck.classList.add("deck");
  const info = deck.querySelector("p")!;
  info.setAttribute("aria-live", "polite");
  const vinyl = document.createElement("span");
  vinyl.className = "vinyl";
  const label = document.createElement("span");
  info.append(vinyl, label);
  const buttons = deck.querySelectorAll("button");
  buttons[0]!.classList.remove("gold");
  buttons[1]!.classList.add("gold");
  buttons[2]!.focus({ preventScroll: true });
  function change(step: number) {
    index = (index + tracks.length + step) % tracks.length;
    playing = true;
    render();
  }
  function render() {
    const [cue, title] = tracks[index]!;
    const world = index > 0 && index < 19 ? Math.floor((index - 1) / 3) : 0;
    const place =
      index === 0
        ? "Title theme"
        : index >= 19
          ? "Classic"
          : index % 3
            ? regions[world]!.acts[(index % 3) - 1]!
            : regions[world]!.boss;
    decorate(root, world);
    const muted = !saves.settings.master || !saves.settings.music;
    label.textContent =
      String(index + 1).padStart(2, "0") +
      " / " +
      tracks.length +
      "   •   " +
      place +
      (muted ? "  (muted)" : "");
    deck.querySelector("h2")!.textContent = title;
    deck.dataset.playing = String(playing && !muted);
    buttons[1]!.textContent = playing ? "Stop" : "Play";
    score.select(playing ? cue : null);
  }
  render();
}
