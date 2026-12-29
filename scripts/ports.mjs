// Render the six battle arrangements offline. No main-thread synthesis on entry.
import { arrange } from "../src/tour/music.ts";
import { writeFileSync } from "node:fs";
for (let i = 0; i < 6; i++) {
  const samples = arrange(i, true),
    bytes = Buffer.alloc(44 + samples.length * 2);
  bytes.write("RIFF");
  bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(24000, 24);
  bytes.writeUInt32LE(48000, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36);
  bytes.writeUInt32LE(bytes.length - 44, 40);
  samples.forEach((x, j) =>
    bytes.writeInt16LE(Math.round(x * 32767), 44 + j * 2),
  );
  writeFileSync("public/assets/music/duel" + i + ".wav", bytes);
}
