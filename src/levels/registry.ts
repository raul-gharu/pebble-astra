import data from "./frostfall-coast/level.json" with { type: "json" };
import { images, musicIds, type ImageId } from "../assets/registry.ts";

export interface LevelHeader {
  schemaVersion: 1;
  id: string;
  title: string;
  music: (typeof musicIds)[number];
  previewLayers: ImageId[];
  routes: string[];
}

function isUniqueList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "string" && item.trim().length > 0) &&
    new Set(value).size === value.length
  );
}

export function validateHeader(value: unknown): asserts value is LevelHeader {
  if (!value || typeof value !== "object")
    throw new Error("Expected level metadata");
  const h = value as Record<string, unknown>;
  if (h.schemaVersion !== 1) throw new Error("Unsupported schema version");
  if (typeof h.id !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(h.id))
    throw new Error("Invalid level ID");
  if (typeof h.title !== "string" || !h.title.trim())
    throw new Error("Missing title");
  if (!musicIds.some((id) => id === h.music))
    throw new Error("Unknown music ID");
  if (
    !isUniqueList(h.previewLayers) ||
    !h.previewLayers.every((id) => Object.hasOwn(images, id))
  )
    throw new Error("Invalid preview layers");
  if (!isUniqueList(h.routes) || h.routes.length !== 3)
    throw new Error("Expected three distinct routes");
}
export function registerLevels(
  entries: unknown[],
): ReadonlyMap<string, LevelHeader> {
  const index = new Map<string, LevelHeader>();
  for (const entry of entries) {
    validateHeader(entry);
    if (index.has(entry.id)) throw new Error("Duplicate level ID");
    index.set(entry.id, entry);
  }
  return index;
}
export const levels = registerLevels([data]);
const initial = levels.get("frostfall-coast");
if (!initial) throw new Error("Missing Frostfall Coast");
export const firstLevel = initial;
