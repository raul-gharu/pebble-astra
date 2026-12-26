// Paths are relative to the site base, including when hosted under a subdirectory.
export const images = {
  rivals: "assets/characters/rivals.png",
  robots: "assets/characters/robots.png",
  cliffs: "assets/backgrounds/cliffs.png",
  shore: "assets/backgrounds/shore.png",
  vistas: "assets/backgrounds/vistas.png",
  blubber: "assets/characters/blubber.png",
  sky: "assets/backgrounds/sky.png",
  village: "assets/backgrounds/pan.png",
  fjord: "assets/backgrounds/hills.png",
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

export const tracks = {
  tour0: "assets/music/tour0.wav",
  tour1: "assets/music/tour1.wav",
  tour2: "assets/music/tour2.wav",
  tour3: "assets/music/tour3.wav",
  tour4: "assets/music/tour4.wav",
  tour5: "assets/music/tour5.wav",
  title: "assets/music/title.wav",
  intro: "assets/music/intro.wav",
  frostfall: "assets/music/frostfall.wav",
  boss: "assets/music/boss.wav",
  victory: "assets/music/victory.wav",
  gameover: "assets/music/gameover.wav",
} as const;
export type Cue = keyof typeof tracks;
export const musicIds = [
  "title",
  "intro",
  "frostfall",
  "boss",
  "victory",
  "gameover",
] as const;
