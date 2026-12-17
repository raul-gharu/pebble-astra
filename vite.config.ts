import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    // Keep Phaser separate so changes to game code do not invalidate the engine.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: "engine", test: /node_modules\/phaser/ }],
        },
      },
    },
    chunkSizeWarningLimit: 1800,
  },
});
