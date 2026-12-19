import { modes, type Quality } from "../render/quality.ts";
import type { Section } from "../levels/frostfall-coast/section.ts";
import { validSnapshot, type Snapshot } from "./progress.ts";
import type { Run } from "./run.ts";

export const runKey = "pebble.run.v1";
const settingsKey = "pebble.settings.v1";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export interface Preferences {
  reduced: boolean;
  touch: boolean;
  contrast: boolean;
  quality: Quality;
  master: number;
  music: number;
  sfx: number;
}
export class Saves {
  private store: Store | null;
  private data: Snapshot | null = null;
  settings: Preferences;
  warning = "";
  constructor(access: () => Store, map: Section, reduced = false) {
    this.settings = {
      reduced,
      touch: false,
      contrast: false,
      quality: "auto",
      master: 75,
      music: 75,
      sfx: 75,
    };
    try {
      this.store = access();
    } catch {
      this.store = null;
      this.unavailable();
    }
    const settings = this.read(settingsKey);
    if (
      settings &&
      typeof settings === "object" &&
      "schema" in settings &&
      settings.schema === 1 &&
      "reduced" in settings &&
      typeof settings.reduced === "boolean" &&
      "touch" in settings &&
      typeof settings.touch === "boolean" &&
      "contrast" in settings &&
      typeof settings.contrast === "boolean"
    )
      this.settings = {
        ...this.settings,
        reduced: settings.reduced,
        touch: settings.touch,
        contrast: settings.contrast,
      };
    if (
      settings &&
      typeof settings === "object" &&
      "schema" in settings &&
      settings.schema === 1
    ) {
      if ("quality" in settings)
        this.settings.quality =
          modes.find((q) => q === settings.quality) ?? "auto";
      for (const key of ["master", "music", "sfx"] as const) {
        const volume = (settings as Record<string, unknown>)[key];
        if (
          typeof volume === "number" &&
          Number.isInteger(volume) &&
          volume >= 0 &&
          volume <= 100
        )
          this.settings[key] = volume;
      }
    }
    const value = this.read(runKey);
    if (validSnapshot(value, map)) this.data = value;
    else if (value !== null)
      this.warning = "Saved run is damaged or from an older course.";
  }
  get saved() {
    return this.data;
  }
  private unavailable() {
    this.warning = "Storage unavailable. Progress may be lost on reload.";
  }
  private read(key: string): unknown {
    let raw;
    try {
      raw = this.store?.getItem(key);
    } catch {
      this.unavailable();
      return null;
    }
    if (raw === null || raw === undefined) return null;
    try {
      return raw.length < 200000 ? JSON.parse(raw) : false;
    } catch {
      return false;
    }
  }
  private write(key: string, value: unknown) {
    try {
      if (!this.store) throw Error();
      if (value === null) this.store.removeItem(key);
      else this.store.setItem(key, JSON.stringify(value));
    } catch {
      // A previous life must not reappear if a replacement write exceeds quota.
      if (key === runKey)
        try {
          this.store?.removeItem(key);
        } catch {
          /* Reads may also be blocked. */
        }
      this.unavailable();
    }
  }
  save(game: Run) {
    this.data = game.snapshot();
    if (this.store && this.warning.startsWith("Saved run")) this.warning = "";
    this.write(runKey, this.data);
  }
  configure(change: Partial<Preferences>) {
    Object.assign(this.settings, change);
    this.write(settingsKey, { schema: 1, ...this.settings });
  }
}
