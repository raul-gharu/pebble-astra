// Acts are authored sequences of terrain phrases. The start and the arena
// have their own rules. Distances are logical pixels and times are ticks.
export interface Region {
  name: string;
  acts: [string, string];
  routes: [string, string];
  boss: string;
  identity: string;
  home: string;
  colors: [string, string, string, string, string, string, string]; // zenith, horizon, far, near, light, mid, shadow
}
export const regions: Region[] = [
  {
    name: "Frostbite Coast",
    acts: ["Ribbon Bay", "The Cold Front"],
    routes: ["HLFVTBR", "BSDLFHTC"],
    boss: "Tuskbreaker",
    identity: "Magnus Ironjaw",
    home: "Svalbard, Norway",
    colors: [
      "#107cdd",
      "#a0f5ff",
      "#7ec6f2",
      "#396fba",
      "#eaffff",
      "#60d9ff",
      "#163765",
    ],
  },
  {
    name: "Coral Current",
    acts: ["Pearl Shoals", "Riptide Ruins"],
    routes: ["FSLRBVDT", "DBVFSCHR"],
    boss: "Medusa Ray",
    identity: "Aisha Maalika",
    home: "Baa Atoll, Maldives",
    colors: [
      "#037abe",
      "#8dffec",
      "#12b7c7",
      "#137e93",
      "#fff0a5",
      "#e69648",
      "#163e58",
    ],
  },
  {
    name: "Neon Harbour",
    acts: ["Signal Wharf", "Freight Rush"],
    routes: ["RSLBTVHG", "TGDBRLCVS"],
    boss: "Crane Claw",
    identity: "Kenji Kanemori",
    home: "Suruga Bay, Japan",
    colors: [
      "#120c42",
      "#a561bb",
      "#544080",
      "#372962",
      "#64ffed",
      "#ed55c6",
      "#131231",
    ],
  },
  {
    name: "Avalanche Heights",
    acts: ["Powder Run", "Summit Break"],
    routes: ["DSRLCBHD", "RVHDBGDCL"],
    boss: "Drift Fang",
    identity: "Lucas Mercer",
    home: "Ellesmere Island, Canada",
    colors: [
      "#416ca9",
      "#e6ffe7",
      "#729ace",
      "#3f5b97",
      "#f5ffff",
      "#a1d1fc",
      "#243160",
    ],
  },
  {
    name: "Molten Foundry",
    acts: ["Crucible Crossing", "Boiler Row"],
    routes: ["SHBVDLRG", "DGTBCRVSH"],
    boss: "Kiln King",
    identity: "Aurelio Calderón",
    home: "Isabela, Ecuador",
    colors: [
      "#321833",
      "#ff8340",
      "#8d3742",
      "#4d2038",
      "#fff68b",
      "#ff6e26",
      "#241637",
    ],
  },
  {
    name: "Midnight Citadel",
    acts: ["Ion Spires", "Blackout Crown"],
    routes: ["VGBRCHST", "CSVTBGDRCL"],
    boss: "Astral Prime",
    identity: "Valerio Estrella",
    home: "Argentine Antarctic Station",
    colors: [
      "#060d26",
      "#674a99",
      "#433982",
      "#28245e",
      "#67fff7",
      "#9c69ff",
      "#120f34",
    ],
  },
];
export function region(id: number) {
  return regions[Math.floor(id / 2)]!;
}
