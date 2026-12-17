import {
  Path,
  Terrain,
  frame,
  type Contact,
  type Block,
} from "../physics/surfaces.ts";
import { Player } from "../physics/controller.ts";
import type { Material } from "../config/physics.ts";

export interface Course {
  name: string;
  hint: string;
  terrain: Terrain;
  spawn: Contact;
  speed: number;
}
function course(
  name: string,
  hint: string,
  terrain: Terrain,
  index: number,
  s: number,
  speed = 0,
): Course {
  return {
    name,
    hint,
    terrain,
    spawn: { surface: terrain.edges[index]!, s },
    speed,
  };
}
function loops() {
  const track = new Path("runway", 0, 0)
    .line(350)
    .arc(290, -0.57)
    .line(330, "ice")
    .arc(180, 0.57)
    .line(160, "ice")
    .arc(76, Math.PI * 2, "ice", "loop")
    .line(160, "ice", "exit")
    .arc(180, 0.57)
    .line(330, "ice")
    .arc(290, -0.57)
    .line(350);
  const map = new Terrain([track]);
  return [
    course(
      "Loop run",
      "Hold → down the ice slope and through the loop.",
      map,
      0,
      55,
    ),
    course(
      "Slow entry",
      "Release the controls and watch for loss of contact.",
      map,
      4,
      95,
      455,
    ),
    course(
      "Reverse loop",
      "Hold ← from the ridge to run the loop backwards.",
      map,
      13,
      295,
    ),
    course(
      "Loop jump",
      "Hold → and jump from the first wall.",
      map,
      4,
      20,
      655,
    ),
  ];
}
function slope(material: Material) {
  const p = new Path(material, 0, 0)
    .line(440, material)
    .arc(290, -0.35, material)
    .line(110, material)
    .arc(180, -0.36, material)
    .line(140, material)
    .arc(155, 1.42, material)
    .line(140, material)
    .arc(180, -0.36, material)
    .line(110, material)
    .arc(290, -0.35, material)
    .line(440, material);
  return course(
    material[0]!.toUpperCase() + material.slice(1) + " bowl",
    "Compare coasting, skidding and sliding on both slopes.",
    new Terrain([p]),
    0,
    50,
  );
}
const flats = new Terrain([
  new Path("sprint", 0, 0).line(560).line(500, "ice").line(430, "rock"),
]);
const gap: Block = { id: "tunnel", x: 405, y: -76, w: 194, h: 56 };
const passages = new Terrain(
  [new Path("tunnel-floor", 0, 0).line(1200, "ice")],
  [gap, { id: "thin-wall", x: 890, y: -54, w: 2, h: 54 }],
);
const shoal = new Terrain(
  [
    new Path("bank", 0, 0)
      .line(330)
      .arc(82, -1.2)
      .line(95, "ice")
      .arc(82, 1.2)
      .line(425, "rock")
      .arc(82, 1.2)
      .line(95, "ice")
      .arc(82, -1.2)
      .line(320),
  ],
  [],
  [{ x: 315, y: 6, w: 833, h: 245 }],
);
const lifts = new Terrain(
  [new Path("wharf", 0, 0).line(1250)],
  [
    {
      id: "lift",
      x: 255,
      y: -55,
      w: 105,
      h: 11,
      oneWay: true,
      motion: { travel: { x: 0, y: 30 }, period: 3 },
    },
    {
      id: "ferry",
      x: 485,
      y: -78,
      w: 120,
      h: 12,
      oneWay: true,
      motion: { travel: { x: 76, y: 0 }, period: 4 },
    },
    { id: "step", x: 780, y: -54, w: 122, h: 54 },
  ],
  [],
  [
    { id: "teeth", x: 675, y: -12, w: 48, h: 12 },
    {
      id: "press",
      x: 980,
      y: -85,
      w: 30,
      h: 42,
      motion: { travel: { x: 0, y: 45 }, period: 2.4 },
    },
  ],
);
const ramp = new Terrain([
  new Path("launch", 0, 0)
    .line(460)
    .arc(190, 0.5)
    .line(40, "ice")
    .arc(70, -0.5)
    .line(120),
  new Path("landing", 660, 18).line(600),
]);
const pit = new Terrain([
  new Path("pipe", 0, -134, Math.PI / 2).arc(134, Math.PI, "ice"),
]);
const corner = new Terrain(
  [new Path("floor", 0, 0).line(960)],
  [
    { id: "roof", x: 200, y: -78, w: 140, h: 12 },
    { id: "pillar", x: 452, y: -120, w: 3, h: 120 },
  ],
);
export const courses: Course[] = [
  ...loops(),
  course(
    "Sprint",
    "Hold → to run. Reverse to skid. Tap or hold Jump.",
    flats,
    0,
    64,
  ),
  slope("snow"),
  slope("ice"),
  slope("rock"),
  course(
    "Halfpipe",
    "Coast up both walls or jump off the curve.",
    pit,
    0,
    Math.PI * 67,
    459,
  ),
  course("Crest", "Hold → to launch from the convex lip.", ramp, 0, 50),
  course(
    "Slide gap",
    "Hold → and slide under the arch. Jump the thin wall.",
    passages,
    0,
    85,
  ),
  course("Impact", "Test the ceiling and the three-pixel wall.", corner, 0, 90),
  course(
    "Swim",
    "Swim with the arrows. Jump near the surface to breach.",
    shoal,
    0,
    176,
  ),
  course(
    "Machinery",
    "Jump onto the lift. Avoid the spikes and moving press.",
    lifts,
    0,
    125,
  ),
];
export function createPlayer(course: Course) {
  const player = new Player(
    course.terrain,
    frame(course.spawn.surface, course.spawn.s).point,
  );
  player.spawn(course.spawn, course.speed);
  return player;
}
