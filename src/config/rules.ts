// Combat and animation timings below are simulation ticks at 60 Hz.
export const rules = {
  standard: {
    hearts: 3,
    lives: 5,
    patrol: 112,
    warn: 44,
    attack: 44,
    recover: 50,
    reach: 48,
  },
  easy: {
    hearts: 5,
    lives: null,
    patrol: 154,
    warn: 76,
    attack: 57,
    recover: 89,
    reach: 28,
  },
} as const;
export type Mode = keyof typeof rules;
export const points = {
  pebble: 100,
  enemy: 200,
  boss: 1000,
  extraAt: 100,
} as const;
export const defeatTicks = 42;
