// Only the self-contained edition supplies an embedded asset table.
declare const __PEBBLE_FILES__: Readonly<Record<string, string>>;
export function localAsset(path: string) {
  return import.meta.env.MODE === "portable"
    ? __PEBBLE_FILES__[path]!
    : import.meta.env.BASE_URL + path;
}
