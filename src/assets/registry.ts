// Paths are relative to the site base, including when hosted under a subdirectory.
export const images = {
  vistas: "assets/backgrounds/vistas.png",
  sky: "assets/backgrounds/sky.png",
  peaks: "assets/backgrounds/peaks.png",
  coast: "assets/backgrounds/coast.png",
  ledge: "assets/backgrounds/ledge.png",
  pebble: "assets/characters/pebble.png",
  logo: "assets/ui/logo.png",
  glint: "assets/ui/glint.png",
  icon: "assets/ui/icon.png",
  objects: "assets/ui/coast.png",
} as const;
export type ImageId = keyof typeof images;

// Reserved identifiers. No audio files are loaded until the audio milestone.
export const musicIds = [
  "title",
  "intro",
  "frostfall",
  "boss",
  "victory",
  "gameover",
] as const;
