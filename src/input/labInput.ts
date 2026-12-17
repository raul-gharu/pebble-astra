import { actions, idle, type Actions } from "./actions";
type Button = "left" | "right" | "up" | "down" | "jump" | "slide";
const keys: Record<string, Button> = {
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  Space: "jump",
  ShiftLeft: "slide",
  ShiftRight: "slide",
};
export class LabInput {
  private held = new Map<string, Button>();
  private previous: Actions = idle;
  private jumpEdge = false;
  private slideEdge = false;
  private controller = new AbortController();
  private connected = false;
  private startHeld = false;
  private neutralRequired = false;
  private readPad() {
    try {
      return navigator.getGamepads?.().find((p) => p?.connected) ?? null;
    } catch {
      return null;
    }
  }
  pausePressed() {
    const pressed = !!(this.connected && this.readPad()?.buttons[9]?.pressed);
    const edge = pressed && !this.startHeld;
    this.startHeld = pressed;
    return edge;
  }
  constructor(pad: HTMLElement, command: (key: string) => void) {
    const opts = { signal: this.controller.signal };
    window.addEventListener(
      "keydown",
      (e) => {
        if (
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          e.target instanceof HTMLSelectElement
        )
          return;
        if (e.code === "Space" && e.target instanceof HTMLButtonElement) return;
        if (keys[e.code]) {
          e.preventDefault();
          if (!e.repeat) this.press(e.code, keys[e.code]!);
        } else if (
          !e.repeat &&
          ["KeyR", "KeyP", "KeyH", "Period", "Escape"].includes(e.code)
        ) {
          e.preventDefault();
          command(e.code);
        }
      },
      opts,
    );
    window.addEventListener("keyup", (e) => this.held.delete(e.code), opts);
    for (const b of pad.querySelectorAll("button")) {
      b.addEventListener(
        "pointerdown",
        (e) => {
          e.preventDefault();
          b.setPointerCapture(e.pointerId);
          this.press("tap" + e.pointerId, b.dataset.action as Button);
        },
        opts,
      );
      for (const type of [
        "pointerup",
        "pointercancel",
        "lostpointercapture",
      ] as const)
        b.addEventListener(
          type,
          (e) => this.held.delete("tap" + e.pointerId),
          opts,
        );
    }
    window.addEventListener(
      "gamepaddisconnected",
      () => {
        this.clear();
        command("blur");
      },
      opts,
    );
    window.addEventListener(
      "gamepadconnected",
      () => {
        this.connected = true;
      },
      opts,
    );
    this.connected = !!this.readPad();
  }
  private down(key: Button) {
    for (const value of this.held.values()) if (value === key) return true;
    return false;
  }
  private press(id: string, b: Button) {
    if (!this.down(b)) {
      if (b === "jump") this.jumpEdge = true;
      if (b === "slide") this.slideEdge = true;
    }
    this.held.set(id, b);
  }
  sample() {
    let pad = this.connected ? this.readPad() : null;
    if (pad && this.neutralRequired) {
      if (
        pad.buttons.some((b) => b.pressed) ||
        pad.axes.some((v) => Math.abs(v) > 0.22)
      )
        pad = null;
      else this.neutralRequired = false;
    }
    const button = (n: number) => !!pad?.buttons[n]?.pressed;
    const axis = (i: number) => {
      const v = pad?.axes[i] ?? 0;
      return Math.abs(v) > 0.22 ? v : 0;
    };
    const x =
      Number(this.down("right") || button(15)) -
      Number(this.down("left") || button(14));
    const y =
      Number(this.down("down") || button(13)) -
      Number(this.down("up") || button(12));
    const next = actions(
      x || axis(0),
      y || axis(1),
      this.down("jump") || button(0),
      this.down("slide") || button(2),
      this.previous,
    );
    next.pressJump ||= this.jumpEdge;
    next.pressSlide ||= this.slideEdge;
    this.jumpEdge = this.slideEdge = false;
    this.previous = next;
    return next;
  }
  clear() {
    this.held.clear();
    this.neutralRequired = true;
    this.jumpEdge = this.slideEdge = false;
    this.previous = idle;
  }
  destroy() {
    this.controller.abort();
    this.clear();
  }
}
