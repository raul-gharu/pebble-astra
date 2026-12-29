import { soundtrack } from "../tour/music";
type Song = Cue | `reprise${number}` | `tour${number}` | `duel${number}`;
import { localAsset } from "../assets/url";
import { tracks, type Cue } from "../assets/registry";
import { firstLevel } from "../levels/registry";
import type { Run } from "../systems/run";
import type { Preferences } from "../systems/storage";
import { Effects, effectsGain, type Effect } from "./effects";

// One context, one current song. An out-of-order fetch may populate the
// cache but only the currently requested cue can create a source.
class Score {
  private ctx?: AudioContext;
  private music?: GainNode;
  private fx?: GainNode;
  private effects?: Effects;
  private cache = new Map<Song, Promise<AudioBuffer | undefined>>();
  private cue: Song | null = null;
  private source: AudioBufferSourceNode | undefined;
  private envelope: GainNode | undefined;
  private paused = false;
  private away = false;
  private prefs?: Preferences;
  private listeners = new AbortController();
  constructor() {
    const opts = { capture: true, signal: this.listeners.signal };
    for (const event of ["pointerdown", "keydown", "click", "touchend"])
      window.addEventListener(
        event,
        () => {
          if (document.hidden) return;
          this.away = false;
          try {
            if (!this.ctx) {
              const c = (this.ctx = new AudioContext());
              this.music = c.createGain();
              this.fx = c.createGain();
              // Start silent while the saved mix ramps in on the first gesture.
              this.music.gain.value = this.fx.gain.value = 0;
              this.effects = new Effects(c, this.fx);
              this.music.connect(c.destination);
              this.fx.connect(c.destination);
              this.volume();
              this.begin();
            }
            if (!this.paused && this.ctx.state !== "running")
              void this.ctx.resume().catch(() => {});
          } catch {
            /* A missing output device must not block the visual game. */
          }
        },
        opts,
      );
    const hide = () => {
      this.away = true;
      this.suspend();
    };
    // A capturing listener also receives blur from individual menu buttons.
    window.addEventListener("blur", hide, { signal: this.listeners.signal });
    window.addEventListener("pagehide", hide, opts);
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) hide();
      },
      opts,
    );
  }
  private volume() {
    const p = this.prefs,
      c = this.ctx;
    if (!p || !c) return;
    for (const [gain, v] of [
      [this.music!, p.music],
      // Leave the soundtrack in front, including for existing saved settings.
      [this.fx!, p.sfx * effectsGain],
    ] as const) {
      const target = ((p.master * v) / 10000) * 0.72;
      gain.gain.setTargetAtTime(target, c.currentTime, 0.008);
    }
  }
  configure(p: Preferences) {
    this.prefs = p;
    this.volume();
  }
  private load(id: Song): Promise<AudioBuffer | undefined> {
    const c = this.ctx!;
    let task = this.cache.get(id);
    if (!task) {
      task = fetch(localAsset(tracks[id as Cue]))
        .then(async (r) => {
          if (!r.ok) throw Error("Missing cue " + id);
          return c.decodeAudioData(await r.arrayBuffer());
        })
        .catch(() => {
          if (id.startsWith("tour")) return soundtrack(c, Number(id.slice(4)));
          if (id.startsWith("reprise"))
            return this.load(`tour${Number(id.slice(7))}`);
          if (id.startsWith("duel")) return this.load("boss");
          this.cache.delete(id);
          console.warn("Music unavailable", id);
          return undefined;
        });
      this.cache.set(id, task);
      // Limit decoded stereo buffers on mobile when browsing the jukebox.
      for (const key of this.cache.keys()) {
        if (this.cache.size <= 4) break;
        if (key !== this.cue) this.cache.delete(key);
      }
    }
    return task;
  }
  warm(id: Cue) {
    if (this.ctx && !this.cache.has(id)) void this.load(id);
  }
  private begin() {
    const ctx = this.ctx,
      id = this.cue;
    if (!ctx || !id) return;
    void this.load(id).then((clip) => {
      if (!clip || id !== this.cue || this.source || ctx.state === "closed")
        return;
      const s = (this.source = ctx.createBufferSource());
      s.buffer = clip;
      s.loop =
        id.startsWith("tour") ||
        id.startsWith("duel") ||
        id.startsWith("reprise") ||
        id === "title" ||
        id === "boss" ||
        id === firstLevel.music;
      const gain = ctx.createGain();
      this.envelope = gain;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.035);
      s.connect(gain).connect(this.music!);
      s.onended = () => {
        s.disconnect();
        gain.disconnect();
      };
      s.start();
    });
  }
  select(cue: Song | null) {
    if (this.cue === cue) return;
    this.cue = cue;
    if (this.source && this.ctx && this.envelope) {
      const now = this.ctx.currentTime;
      this.envelope.gain.cancelScheduledValues(now);
      this.envelope.gain.setTargetAtTime(0, now, 0.018);
      this.source.stop(now + 0.09);
      this.envelope = undefined;
    }
    this.source = undefined;
    this.begin();
  }
  play(id: Effect) {
    if (!this.away && !this.paused && this.prefs?.master && this.prefs.sfx)
      this.effects?.play(id);
  }
  private suspend() {
    if (!this.ctx) return;
    void (
      this.paused || this.away ? this.ctx.suspend() : this.ctx.resume()
    ).catch(() => {});
  }
  pause(value: boolean) {
    if (this.paused === value) return;
    this.paused = value;
    if (!value && !document.hidden) this.away = false;
    this.suspend();
  }
  sync(g: Run) {
    this.pause(g.status === "paused");
    const e = g.encounter;
    this.select(
      g.status === "finished"
        ? "victory"
        : g.status === "over"
          ? "gameover"
          : e?.state === "defeat"
            ? null
            : e
              ? "boss"
              : firstLevel.music,
    );
    this.effects?.slide(
      g.player.sliding &&
        !!g.player.ground &&
        !e?.locked &&
        g.status === "playing" &&
        !!this.prefs?.sfx &&
        !!this.prefs.master,
    );
  }
  skid(play: boolean) {
    this.effects?.slide(play && !!this.prefs?.master && !!this.prefs.sfx);
  }
  reset() {
    this.select(null);
    this.effects?.clear();
    this.pause(false);
  }
  destroy() {
    this.listeners.abort();
    this.reset();
    void this.ctx?.close().catch(() => {});
  }
}
export const score = new Score();
if (import.meta.hot) import.meta.hot.dispose(() => score.destroy());

// Compare adjacent fixed steps, so several steps per display frame cannot
// swallow a pickup or duplicate a response during pause.
export function gameSounds(game: Run) {
  let p = game.player,
    g = game.progress,
    event = p.lastEvent,
    wet = p.swimming || p.skimming,
    dive = p.dive,
    health = p.hearts,
    deaths = game.deaths,
    hits = game.encounter?.hits ?? 0,
    flags = g.flags.length,
    bots = g.defeated.length,
    stones = g.gems,
    earned = game.earned;
  let warmed = false;
  return () => {
    const old = p;
    p = game.player;
    g = game.progress;
    const e = game.encounter;
    if (!warmed && p.p.x > 40000) {
      warmed = true;
      score.warm("boss");
    }
    if (game.deaths > deaths || p.hearts < health) score.play("hurt");
    if (g.flags.length > flags) score.play("flag");
    else if (p.hearts > health && old === p) score.play("heal");
    if (g.gems > stones) score.play("gem");
    if (game.earned > earned) score.play("life");
    if (g.defeated.length > bots) score.play("clatter");
    if (p === old) {
      if (event !== "jump" && p.lastEvent === "jump") score.play("jump");
      if (!dive && p.dive) score.play("dive");
      if (wet !== (p.swimming || p.skimming)) score.play("splash");
      if (p.swimming && p.tick % 72 === 0) score.play("bubbles");
    }
    if (e && e.hits > hits)
      score.play(e.state === "defeat" ? "break" : "impact");
    if (e?.state === "defeat" && e.age === 96) score.play("cheer");
    deaths = game.deaths;
    hits = e?.hits ?? 0;
    health = p.hearts;
    flags = g.flags.length;
    bots = g.defeated.length;
    stones = g.gems;
    earned = game.earned;
    event = p.lastEvent;
    dive = p.dive;
    wet = p.swimming || p.skimming;
  };
}
