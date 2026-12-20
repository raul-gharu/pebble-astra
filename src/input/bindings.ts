export const names = [
  "left",
  "right",
  "up",
  "down",
  "jump",
  "slide",
  "pause",
] as const;
export type Binding = (typeof names)[number];
export const keyboard: Record<Binding, string> = {
  left: "KeyA",
  right: "KeyD",
  up: "KeyW",
  down: "KeyS",
  jump: "Space",
  slide: "ShiftLeft",
  pause: "KeyP",
};
export const gamepad: Record<Binding, number> = {
  left: 14,
  right: 15,
  up: 12,
  down: 13,
  jump: 0,
  slide: 2,
  pause: 9,
};
export const fixed: Record<string, Binding> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  Escape: "pause",
};
export function keyName(k: string) {
  return k
    .replace(/^(Key|Digit)/, "")
    .replace(/(Shift|Control)(Left|Right)/, "$1 $2");
}
export function padName(i: number) {
  return (
    [
      "South",
      "East",
      "West",
      "North",
      "LB",
      "RB",
      "LT",
      "RT",
      "Select",
      "Start",
      "L3",
      "R3",
      "D-pad ↑",
      "D-pad ↓",
      "D-pad ←",
      "D-pad →",
    ][i] ?? "Button " + i
  );
}
export function validKey(k: unknown): k is string {
  return (
    typeof k === "string" &&
    /^(Key[A-Z]|Digit[0-9]|Space|Shift(Left|Right)|Comma|Period|Slash|Semicolon|Quote|BracketLeft|BracketRight|Minus|Equal|Numpad[0-9])$/.test(
      k,
    )
  );
}
export function validButton(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n < 32;
}
export function mapping<T extends number | string>(
  raw: unknown,
  defaults: Record<Binding, T>,
  valid: (x: unknown) => x is T,
) {
  const map = { ...defaults };
  if (raw && typeof raw === "object") {
    const values = raw as Record<string, unknown>;
    for (const key of names) {
      const value = values[key];
      if (!valid(value)) return { ...defaults };
      map[key] = value;
    }
  }
  return new Set(Object.values(map)).size === names.length
    ? map
    : { ...defaults };
}
export function bind<T extends number | string>(
  map: Record<Binding, T>,
  action: Binding,
  key: T,
) {
  const other = names.find((a) => map[a] === key);
  const next = { ...map };
  if (other) next[other] = map[action];
  next[action] = key;
  return next;
}
export function readPad() {
  try {
    return navigator.getGamepads?.().find((p) => p?.connected) ?? null;
  } catch {
    return null;
  }
}
