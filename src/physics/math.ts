export interface Vec {
  x: number;
  y: number;
}
export const plus = (a: Vec, b: Vec, k = 1): Vec => ({
  x: a.x + b.x * k,
  y: a.y + b.y * k,
});
export const diff = (a: Vec, b: Vec) => plus(a, b, -1);
export const scale = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k });
export const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;
export const length = (a: Vec) => Math.hypot(a.x, a.y);
export const clamp = (x: number, min: number, max: number) =>
  Math.min(max, Math.max(min, x));
export function cap(a: Vec, max: number) {
  const m = length(a);
  return m > max ? scale(a, max / m) : a;
}
export const approach = (x: number, target: number, step: number) =>
  x + clamp(target - x, -step, step);
