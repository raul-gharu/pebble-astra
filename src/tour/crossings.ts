import type { Block } from "../physics/surfaces.ts";
import type { Player } from "../physics/controller.ts";
import type { Vec } from "../physics/math.ts";

// The illuminated strip is also the trigger. At full running speed an extra
// 21 pixels at either end give a little over two ticks of human tolerance.
export const rail = { start: -165, end: -33 } as const;

// Horizontal runs between steps, then the height of each lip.
// The other line is a sequence of suspended shortcuts above the stairs.
type Device =
  | "ice"
  | "crack"
  | "swing"
  | "orbit"
  | "lift"
  | "float"
  | "balance"
  | "bridge"
  | "blink"
  | "belt";
type Span = [number, number, number, Device];
type Plan = [
  before: number,
  name: string,
  lesson: string,
  steps: number[],
  elevations: number[],
  spans: Span[],
  switchAt?: [number, number] | undefined,
  ventAt?: number,
];
// Per-act terrain silhouettes. Zero elevations are playable gaps between
// pinnacles. Each floor can be climbed on foot without using a timed deck.
// prettier-ignore
const designs:Plan[][]=[
 [
 [1,"Ice Steps","Jump onto the ice shelves",[242,212],[34,79],[[130,61,146,"ice"],[368,116,154,"ice"]]],
 [3,"Split Floes","Cracked ice gives way underfoot",[184,216,163],[46,0,42],[[83,54,147,"crack"],[306,108,142,"ice"],[536,164,123,"crack"]]],
 [5,"Lighthouse","Shoot the lamp for a high bridge",[210,128,202],[40,88,133],[[46,44,116,"ice"],[232,98,121,"bridge"],[417,151,139,"bridge"],[620,194,145,"ice"]],[158,70]],
 [6,"Breakwater","Carry speed across the floes",[251,179],[53,0],[[113,54,111,"ice"],[288,112,118,"crack"],[469,117,156,"crack"]]]],
 [
 [0,"Knife Edge","Jump early onto the thin ice",[162,178,207],[49,0,37],[[60,56,114,"crack"],[248,102,102,"crack"],[431,149,136,"ice"]]],
 [2,"Counterweight","Sink one pan to raise its twin",[230,185,128],[39,84,42],[[80,60,96,"balance"],[358,108,100,"crack"],[565,172,97,"ice"]]],
 [4,"Icefall","Shoot both lamps before the ice breaks",[149,210,161,164],[44,81,42,82],[[35,56,113,"crack"],[225,109,125,"bridge"],[405,152,115,"bridge"],[572,196,119,"crack"],[775,212,135,"ice"]],[175,78]],
 [7,"Storm Shelf","Swing over the steam jet",[142,220,167],[48,0,46],[[66,48,129,"ice"],[261,107,108,"swing"],[465,159,126,"crack"]],undefined,330]],
 [
 [1,"Tide Steps","Ride the rising coral rafts",[238,172],[36,79],[[60,44,152,"float"],[294,101,140,"float"],[529,126,146,"ice"]]],
 [3,"Pearl Divers","Follow the rafts to a hidden pearl",[148,240,150],[42,0,31],[[77,55,132,"ice"],[274,108,134,"float"],[483,152,162,"lift"]]],
 [5,"Reef Bells","Shoot the bell to reveal a shortcut",[202,193,191],[35,84,123],[[67,51,115,"float"],[254,104,124,"bridge"],[450,144,143,"bridge"],[665,182,143,"ice"]],[154,85]],
 [7,"Tidal Arch","Jump from the crest of a raft",[183,134,237],[45,78,39],[[125,54,118,"float"],[334,102,130,"lift"],[510,173,141,"float"]]]],
 [
 [1,"Sunken Pier","Your weight sinks the raft",[157,226,139],[50,0,47],[[46,50,118,"float"],[224,92,99,"float"],[405,154,129,"swing"]]],
 [3,"Sea Organ","Shoot both bells and ride the tide",[179,143,190,177],[45,79,124,165],[[26,55,113,"float"],[214,104,131,"bridge"],[410,158,116,"bridge"],[594,207,117,"lift"]],[101,78]],
 [5,"Twin Pools","Cross on the floating winch",[226,156,179],[54,0,45],[[68,56,93,"balance"],[340,119,129,"float"],[530,160,105,"orbit"]],undefined,273],
 [7,"Undertow","Jump over the geyser",[128,236,171,152],[39,90,50,95],[[27,46,90,"ice"],[202,111,114,"lift"],[412,144,107,"float"],[597,201,165,"float"]],undefined,426]],
 [
 [0,"Dock Six","Jump with the crane swing",[209,238],[43,0],[[84,53,149,"swing"],[326,104,139,"swing"]]],
 [2,"Loading Bay","Shoot the signal to extend the gangway",[159,212,167],[44,79,126],[[75,51,123,"swing"],[273,103,155,"bridge"],[484,157,138,"bridge"]],[133,79]],
 [4,"Cable Cars","Ride the hoist for the high line",[238,147,182],[36,85,47],[[59,49,165,"belt"],[293,112,116,"lift"],[520,168,121,"swing"]]],
 [6,"Night Shift","Watch for the amber warning",[191,196,128],[47,0,51],[[114,49,95,"balance"],[401,123,115,"swing"],[602,174,142,"ice"]],undefined,287]],
 [
 [1,"Express Cargo","Launch from the striped belt",[270,185],[49,101],[[97,51,156,"belt"],[353,107,127,"swing"],[568,145,125,"lift"]]],
 [3,"Signal Box","Shoot both lamps before they dim",[207,159,210],[39,0,44],[[36,46,116,"lift"],[233,95,114,"bridge"],[410,149,108,"bridge"],[601,184,129,"swing"]],[124,75]],
 [5,"Pendulum Pier","Jump between the suspended loads",[146,183,202,134],[45,88,0,48],[[58,55,106,"swing"],[223,90,141,"swing"],[433,138,108,"swing"],[645,204,127,"lift"]],undefined,366],
 [7,"Transfer Tower","Change cranes above the vent",[175,214,143,162],[50,84,132,178],[[21,49,99,"belt"],[217,105,118,"orbit"],[412,151,107,"swing"],[609,192,122,"blink"]],undefined,284]],
 [
 [1,"Snow Load","Step on the left pan to lift the right",[251,184],[35,79],[[91,56,111,"balance"],[412,108,145,"ice"]]],
 [3,"Gondola","Ride the gondola above the snow",[182,188,208],[43,0,38],[[80,48,146,"ice"],[291,106,162,"swing"],[529,158,118,"crack"]]],
 [5,"Rescue Beacon","Fire at the beacon to deploy the bridge",[199,147,191],[37,83,135],[[33,55,140,"ice"],[246,106,119,"bridge"],[445,157,157,"bridge"]],[134,86]],
 [7,"White Ridge","Use the rising pan for a longer jump",[230,140,222],[44,93,42],[[72,54,95,"balance"],[336,127,139,"crack"],[540,174,140,"ice"]],undefined,285]],
 [
 [0,"Wind Gauge","Launch from the swaying basket",[204,135,167],[40,0,41],[[43,57,105,"swing"],[230,87,112,"ice"],[448,143,125,"swing"]]],
 [2,"Snow Bridge","Light both beacons from the ridge",[128,210,170,156],[47,90,122,174],[[23,48,118,"crack"],[214,107,119,"bridge"],[396,150,117,"bridge"],[564,203,116,"swing"]],[125,70]],
 [5,"Split Summit","Tilt the scales to reach the ice",[215,215,146],[50,0,47],[[41,58,86,"balance"],[330,116,87,"balance"],[601,194,124,"crack"]],undefined,312],
 [8,"Last Ascent","Ride the lift past the thin ice",[161,162,168,230],[38,91,46,94],[[40,55,104,"lift"],[221,102,104,"crack"],[407,149,105,"lift"],[602,209,141,"crack"]],undefined,543]],
 [
 [1,"Brass Works","Striped belts carry your momentum",[265,179],[36,82],[[63,55,157,"belt"],[303,99,134,"belt"],[537,141,127,"lift"]]],
 [2,"Steam Press","Jump the vent when it glows amber",[223,174,165],[47,0,43],[[91,52,133,"lift"],[299,101,135,"ice"],[513,159,141,"belt"]],undefined,341],
 [4,"Fuse Box","Shoot the fuse to power the rails",[136,187,234],[41,90,127],[[32,51,123,"ice"],[229,107,125,"bridge"],[416,149,141,"bridge"]],[155,76]],
 [6,"Smelter","Take the piston above the hot plates",[170,244,154],[52,91,50],[[91,53,126,"belt"],[310,117,132,"lift"],[527,165,130,"blink"]],undefined,277]],
 [
 [1,"Flywheel","Catch the moving forge wheel",[191,159,210],[49,0,50],[[64,52,99,"orbit"],[246,99,138,"belt"],[449,161,126,"orbit"]],undefined,287],
 [3,"Blast Doors","Hit two fuses to connect the rails",[149,177,193,180],[42,88,127,178],[[41,46,123,"belt"],[243,110,129,"bridge"],[445,157,123,"bridge"],[645,209,121,"lift"]],[121,74]],
 [5,"Hammerfall","Ride the piston as the vent opens",[177,226,135],[37,0,45],[[28,52,117,"lift"],[227,107,89,"balance"],[523,157,119,"belt"]],undefined,331],
 [7,"Redline","Keep above the exhaust",[235,151,160,190],[50,89,48,89],[[69,53,123,"belt"],[292,107,108,"blink"],[467,151,121,"orbit"],[673,206,121,"lift"]],undefined,493]],
 [
 [0,"Orrery","Ride the orbiting stars",[219,214],[45,84],[[79,52,138,"orbit"],[311,106,115,"orbit"],[531,133,139,"ice"]]],
 [2,"Eclipse","Violet tiles fade after the warning",[167,192,177],[36,0,51],[[61,53,130,"blink"],[266,98,114,"orbit"],[483,155,127,"blink"]]],
 [4,"Star Map","Shoot the star to connect the constellation",[192,148,214],[44,89,128],[[51,50,107,"ice"],[229,91,141,"bridge"],[448,154,135,"bridge"],[657,185,122,"orbit"]],[124,82]],
 [6,"Apogee","Jump at the top of the orbit",[134,197,157,164],[36,85,129,171],[[21,55,117,"lift"],[229,111,120,"orbit"],[427,167,138,"blink"],[650,203,121,"orbit"]],undefined,245]],
 [
 [1,"Binary Stars","Cross between opposite orbits",[183,186,222],[46,0,44],[[46,54,118,"orbit"],[247,94,117,"orbit"],[449,151,115,"blink"]],undefined,265],
 [3,"Dark Matter","Shoot both stars to form the bridge",[166,144,166,207],[43,91,128,178],[[32,53,106,"blink"],[202,96,114,"bridge"],[411,146,103,"bridge"],[592,194,119,"orbit"]],[108,73]],
 [6,"Solar Wind","Ride the scales through the eclipse",[191,166,145,174],[54,0,47,97],[[79,56,90,"balance"],[374,123,104,"orbit"],[581,187,117,"blink"]],undefined,300],
 [9,"Crown of Night","Chain the stars to reach the crown",[135,154,171,151,175],[43,87,133,172,213],[[19,50,113,"orbit"],[206,103,104,"swing"],[396,152,108,"blink"],[581,196,103,"orbit"],[776,248,117,"lift"]],undefined,523]]
];
export type Machine = {
  block: Block;
  kind: Device;
  load: number;
  velocity: number;
  ticks: number;
  partner?: Block;
};
export interface Crossing {
  name: string;
  lesson: string;
  x: number;
  end: number;
  steps: Block[];
  machines: Machine[];
  lights: (Vec & { on: boolean })[];
  power: number;
  duration: number;
  vent?: Vec;
  reward: Vec;
  slot: number;
}
export function buildCrossing(
  id: number,
  index: number,
  origin: number,
  blocks: Block[],
): Crossing | undefined {
  const plan = designs[id]!.find((p) => p[0] === index);
  if (!plan) return;
  const [, name, lesson, runs, profile, spans, lamp, steam] = plan;
  const x = origin + 340;
  const steps: Block[] = [],
    machines: Machine[] = [],
    lights: Crossing["lights"] = [];
  let length = 0;
  for (const [i, width] of runs.entries()) {
    const height = profile[i]!;
    if (!height) {
      length += width;
      continue;
    }
    const b: Block = {
      id: name + i,
      x: x + length,
      y: -height,
      w: width,
      h: height,
      terrace: true,
      material: id < 2 || id === 6 || id === 7 ? "ice" : "rock",
    };
    steps.push(b);
    blocks.push(b);
    length += width;
  }
  function add(dx: number, h: number, width: number, kind: Device) {
    const sway = kind === "orbit" ? 36 : kind === "swing" ? 42 : 0;
    const pad =
      kind === "float" || kind === "balance"
        ? 30
        : kind === "lift" || kind === "orbit"
          ? 26
          : 0;
    const floor = Math.max(
      0,
      ...steps
        .filter((b) => b.x < x + dx + width + sway && b.x + b.w > x + dx - sway)
        .map((b) => -b.y),
    );
    h = Math.max(h + 22, floor + 35 + pad);
    if (machines.length === 0 && h > 105) {
      // Keep a foothold over the first step, even at the bottom of a lift.
      dx = Math.min(dx, runs[0]! - width - sway - 2);
      h = profile[0]! + 37 + pad;
    }
    const b: Block = {
      id: name + "." + machines.length,
      x: x + dx,
      y: -h,
      w: width,
      h: 14,
      oneWay: true,
      material: kind === "ice" || kind === "crack" ? "ice" : "rock",
    };
    const sign = machines.length % 2 ? 1 : -1;
    if (kind === "orbit" || kind === "lift" || kind === "swing")
      b.motion = {
        period: (kind === "swing" ? 2.6 : 3.1) - (id % 2) * 0.36,
        travel: {
          x: kind === "lift" ? 0 : sign * (kind === "orbit" ? 36 : 42),
          y: kind === "swing" ? 12 : sign * 26,
        },
        orbit: kind === "orbit",
        swing: kind === "swing",
      };
    if (kind === "blink") b.cycle = 244;
    if (kind === "bridge") b.broken = true;
    if (kind === "balance" || kind === "float")
      b.motion = {
        period: 1,
        travel: { x: 0, y: 31 },
        ride: { from: 0, to: 0, at: 0 },
      };
    blocks.push(b);
    const m: Machine = { kind, block: b, load: 0, velocity: 0, ticks: 0 };
    machines.push(m);
    return m;
  }
  for (const [dx, h, width, kind] of spans) {
    const m = add(dx, h, width, kind);
    if (kind === "balance") {
      const b = add(dx + width + 14, h, width, kind).block;
      b.y = m.block.y = Math.min(b.y, m.block.y);
      m.partner = b;
    }
  }
  // A line of fish teaches the second jump. The brightest pearl marks
  // the final landing. A lamp reveals the prize along with its bridge.
  if (lamp) {
    lights.push({
      x: x + Math.min(lamp[0], runs[0]! - 31),
      y: -Math.max(lamp[1] + 8, profile[0]! + 36),
      on: false,
    });
    if (id % 2) {
      const deck = machines[1]!.block;
      // Keep the target inside a full takeoff arc. Tall bridge housings
      // need the lamp mounted off the left lip so the deck cannot hide it.
      const tall = deck.y < -155;
      lights.push({
        x: deck.x + (tall ? -20 : 49),
        y: tall ? -148 : Math.min(-lamp[1] - 60, deck.y - 20),
        on: false,
      });
    }
  }
  const section: Crossing = {
    x,
    end: origin + 1560,
    name,
    lesson,
    steps,
    machines,
    lights,
    power: 0,
    duration: id % 2 ? 258 : 330,
    reward: {
      x: machines.at(-1)!.block.x + machines.at(-1)!.block.w * 0.65,
      y: machines.at(-1)!.block.y - 15,
    },
    slot: -1,
  };
  if (steam !== undefined) {
    const base = steps.find((b) => b.x <= x + steam && b.x + b.w > x + steam);
    section.vent = { x: x + steam, y: base?.y ?? 0 };
  }
  return section;
}

export function resetCrossings(areas: Crossing[]) {
  for (const area of areas) {
    area.power = 0;
    for (const light of area.lights) light.on = false;
    for (const m of area.machines) {
      m.ticks = m.velocity = m.load = 0;
      m.block.broken = m.kind === "bridge";
      if (m.block.motion?.ride) m.block.motion.ride = { at: 0, from: 0, to: 0 };
    }
  }
}

export function ventPhase(area: Crossing, tick: number) {
  const clock = (tick + area.x) % 168;
  return clock < 90 ? "cool" : clock < 133 ? "warning" : "fire";
}
export function powerUp(area: Crossing, index: number) {
  area.lights[index]!.on = true;
  area.power = area.duration;
  const ready = area.lights.every((l) => l.on);
  for (const m of area.machines)
    if (m.kind === "bridge") m.block.broken = !ready;
  return ready;
}
// Integrate the loads once per physics tick. offset() interpolates the actual
// endpoints throughout the four collision substeps, including takeoff velocity.
export function advanceCrossings(areas: Crossing[], p: Player, tick: number) {
  let fire = false,
    cracked = false;
  for (const a of areas) {
    if (a.power && !--a.power) {
      a.lights.forEach((l) => (l.on = false));
      for (const m of a.machines)
        if (m.kind === "bridge") m.block.broken = true;
    }
    const q = a.vent;
    if (
      q &&
      Math.abs(p.p.x - q.x) < 21 &&
      p.p.y <= q.y &&
      p.p.y > q.y - 46 &&
      ventPhase(a, tick) === "fire"
    )
      fire = true;
    for (const m of a.machines) {
      const b = m.block;
      const riding = p.ground?.surface.block === b;
      if (m.kind === "crack") {
        if (!m.ticks && riding) m.ticks = 111;
        if (m.ticks && --m.ticks === 77) {
          b.broken = true;
          cracked = true;
        }
        if (!m.ticks) b.broken = false;
      }
      if (m.kind === "belt" && riding) p.speed = Math.min(700, p.speed + 11);
      if (!b.motion?.ride) continue;
      const other = m.partner;
      if (!other && m.kind === "balance") continue;
      const down = riding
        ? 1
        : other && p.ground?.surface.block === other
          ? -1
          : 0;
      const target = down * (other ? 23 : 18);
      if (down && !m.ticks) {
        m.velocity += down * Math.min(4, Math.abs(p.v.x) / 110);
        m.ticks = 1;
      }
      if (!down) m.ticks = 0;
      m.velocity = (m.velocity + (target - m.load) * 0.046) * 0.82;
      const prev = m.load;
      m.load = Math.min(30, Math.max(-30, m.load + m.velocity));
      b.motion.ride = { at: p.time, from: prev, to: m.load };
      if (other?.motion)
        other.motion.ride = { at: p.time, from: -prev, to: -m.load };
    }
  }
  return { fire, cracked };
}
