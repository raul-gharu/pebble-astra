import { tuning as P } from "../config/physics.ts";
export const dt = 1 / P.hz;
export class FixedClock {
  private remainder = 0;
  reset() {
    this.remainder = 0;
  }
  // The caller samples input once per tick, including catch-up frames.
  advance(seconds: number, step: () => void) {
    if (!Number.isFinite(seconds) || seconds < 0) return this.remainder / dt;
    this.remainder = Math.min(this.remainder + seconds, P.catchUp * dt);
    while (this.remainder >= dt - 1e-10) {
      this.remainder = Math.max(0, this.remainder - dt);
      step();
    }
    return this.remainder / dt;
  }
}
