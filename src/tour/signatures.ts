// Guardian transitions. One map of active volumes drives drawing, collisions
// and headless tests. Coordinates are relative to the left edge of the arena.
export const signatures = [
  ["Ice fracture", "Move off the cracks"],
  ["King tide", "Jump onto a ledge"],
  ["Cargo drop", "Leave the marked lane"],
  ["Whiteout", "Jump the snow front"],
  ["Flash furnace", "Stand between the vents"],
  ["Polarity", "Jump the low beam"],
] as const;
export interface Zone {
  x: number;
  y: number;
  w: number;
  h: number;
  live: boolean;
  progress: number;
}

export function pattern(
  world: number,
  phase: number,
  tick: number,
  target: number,
) {
  const zones: Zone[] = [];
  const add = (
    x: number,
    y: number,
    w: number,
    h: number,
    start: number,
    life: number,
    lead = 53,
  ) => {
    const age = tick - start;
    if (age < -lead || age >= life) return;
    zones.push({
      x,
      y,
      w,
      h,
      live: age >= 0,
      progress: age < 0 ? 1 + age / lead : age / life,
    });
  };
  const hard = phase === 3;
  const first = hard ? 61 : 74;
  const age = tick - first;
  const u = Math.max(0, age);
  switch (world) {
    case 0:
      // Alternating lines of ice leave a body-width escape on both sides.
      for (let i = 0; i < 4; i++)
        add(23 + i * 103, -46, 61, 46, first + 9 * i, 24);
      if (hard)
        for (let i = 0; i < 3; i++)
          add(79 + i * 103, -46, 57, 46, first + 81, 22, 38);
      break;
    case 1: {
      const depth = age < 0 ? 45 : Math.min(45, 5 + u * 3);
      add(0, -depth, 424, depth, first, hard ? 74 : 46);
      break;
    }
    case 2: {
      const y = age < 0 ? -174 : Math.min(-46, -174 + u * 9);
      add(target - 36, y, 72, age < 0 ? 174 : 46, first, 41);
      if (hard) {
        const secondAge = age - 59;
        add(
          target > 212 ? 51 : 300,
          secondAge < 0 ? -174 : Math.min(-46, -174 + secondAge * 9),
          72,
          secondAge < 0 ? 174 : 46,
          first + 59,
          34,
        );
      }
      break;
    }
    case 3: {
      const speed = hard ? 6.4 : 5;
      const left = hard ? -62 + u * speed : 424 - u * speed;
      add(
        age < 0 ? (hard ? 0 : 361) : left,
        -35,
        63,
        35,
        first,
        Math.ceil(486 / speed),
      );
      break;
    }
    case 4:
      for (let i = 0; i < 6; i++)
        add(14 + i * 69, -98, 46, 98, first + (i % 2) * 54, 32, 43);
      if (hard)
        for (let i = 0; i < 3; i++)
          add(14 + i * 138, -98, 46, 98, first + 106, 23, 35);
      break;
    case 5:
      // Cross-arena beams: the gap below a high beam really fits a slide.
      add(0, -18, 424, 18, first, 13);
      add(0, -136, 424, 115, first + 59, 24, 42);
      if (hard) add(0, -18, 424, 18, first + 116, 13, 38);
      break;
  }
  return zones;
}

export function intersects(z: Zone, x: number, y: number, low: boolean) {
  const half = low ? 6 : 11;
  return (
    z.live &&
    x + 8 > z.x &&
    x - 8 < z.x + z.w &&
    y + half > z.y &&
    y - half < z.y + z.h
  );
}
