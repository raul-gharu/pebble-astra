export const modes = ["auto", "high", "medium", "low"] as const;
export type Quality = (typeof modes)[number];
export const detail = { low: 0, medium: 1, high: 2 };
// Require two slow windows to step down and six fast windows to step up.
export class AutoDetail {
  level = 2;
  private total = 0;
  private samples = 0;
  private streak = 0;
  measure(ms: number, quality: Quality, active: boolean) {
    if (quality !== "auto") return detail[quality];
    if (!active || ms <= 0 || ms > 250) return this.level;
    this.total += ms;
    if (++this.samples >= 60) {
      const mean = this.total / this.samples;
      this.total = this.samples = 0;
      this.streak =
        mean > 22
          ? Math.min(0, this.streak) - 1
          : mean < 18
            ? Math.max(0, this.streak) + 1
            : 0;
      if (this.streak <= -2 || this.streak >= 6) {
        this.level = Math.max(
          0,
          Math.min(2, this.level + Math.sign(this.streak)),
        );
        this.streak = 0;
      }
    }
    return this.level;
  }
}
