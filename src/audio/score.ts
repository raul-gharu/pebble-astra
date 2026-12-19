import { tracks } from "../assets/registry";
import type { Run } from "../systems/run";
import type { Preferences } from "../systems/storage";

// A single transport spans the chase and arena. Suspending the context freezes
// both the source cursor and scheduled effects without rebuilding the graph.
class Score {
  private ctx?: AudioContext;
  private music?: GainNode;
  private fx?: GainNode;
  private clip?: AudioBuffer;
  private loading = false;
  private source: AudioBufferSourceNode | undefined;
  private voices = new Set<OscillatorNode>();
  private hits: number | undefined;
  private paused = false;
  private listeners = new AbortController();
  constructor() {
    for (const event of ["keydown", "pointerdown", "click"]) {
      window.addEventListener(
        event,
        () => {
          try {
            if (!this.ctx) {
              const ctx = (this.ctx = new AudioContext());
              this.music = ctx.createGain();
              this.fx = ctx.createGain();
              this.music.connect(ctx.destination);
              this.fx.connect(ctx.destination);
            }
            if (!this.paused && this.ctx.state !== "running")
              void this.ctx.resume().catch(() => {});
          } catch {
            /* Visual cues remain available without a supported audio device. */
          }
        },
        { capture: true, signal: this.listeners.signal },
      );
    }
  }
  private async load(ctx: AudioContext) {
    this.loading = true;
    try {
      const response = await fetch(import.meta.env.BASE_URL + tracks.boss);
      if (!response.ok) throw new Error("Unable to fetch boss theme");
      this.clip = await ctx.decodeAudioData(await response.arrayBuffer());
    } catch (error) {
      console.warn("Boss music unavailable", error);
    }
  }
  private stopMusic() {
    this.source?.stop();
    this.source?.disconnect();
    this.source = undefined;
  }
  private chime(win: boolean) {
    const ctx = this.ctx!;
    const notes = win ? [147, 110, 73, 587, 740, 880, 1175] : [185, 554, 880];
    notes.forEach((freq, i) => {
      if (this.voices.size >= 8) return;
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      const t = ctx.currentTime + i * (win ? 0.145 : 0.065);
      o.type = i === 0 ? "sawtooth" : "triangle";
      o.frequency.setValueAtTime(freq, t);
      if (freq < 200) o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.19, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);
      o.connect(g).connect(this.fx!);
      this.voices.add(o);
      o.onended = () => {
        this.voices.delete(o);
        o.disconnect();
        g.disconnect();
      };
      o.start(t);
      o.stop(t + 0.47);
    });
  }
  sync(game: Run, prefs: Preferences) {
    const ctx = this.ctx;
    if (!ctx) return;
    const e = game.encounter;
    if (!this.loading && (e || game.player.p.x > 40000)) void this.load(ctx);
    const pause = game.status === "paused";
    if (this.paused !== pause) {
      this.paused = pause;
      void (pause ? ctx.suspend() : ctx.resume()).catch(() => {});
    }
    this.music!.gain.value = (prefs.master * prefs.music) / 10000;
    this.fx!.gain.value = (prefs.master * prefs.sfx) / 10000;
    if (!e || e.state === "defeat") this.stopMusic();
    else if (!pause && this.clip && !this.source) {
      const s = (this.source = ctx.createBufferSource());
      s.buffer = this.clip;
      s.loop = true;
      s.connect(this.music!);
      s.start();
    }
    if (e && this.hits !== undefined && e.hits > this.hits)
      this.chime(e.state === "defeat");
    this.hits = e?.hits;
  }
  reset() {
    this.stopMusic();
    this.hits = undefined;
    for (const v of this.voices) {
      v.stop();
      v.disconnect();
    }
    this.voices.clear();
    if (this.paused && this.ctx) void this.ctx.resume().catch(() => {});
    this.paused = false;
    if (!this.clip) this.loading = false;
  }
  destroy() {
    this.listeners.abort();
    this.reset();
    void this.ctx?.close().catch(() => {});
  }
}
export const score = new Score();
if (import.meta.hot) import.meta.hot.dispose(() => score.destroy());
