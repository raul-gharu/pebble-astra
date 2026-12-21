import { actions, idle, type Actions } from "./actions";
import {
  fixed,
  keyboard,
  gamepad,
  names,
  readPad,
  type Binding,
} from "./bindings";
import type { Preferences } from "../systems/storage";
export class Controls {
  private held = new Map<string, Binding>();
  private previous: Actions = idle;
  private jumpEdge = false;
  private slideEdge = false;
  private latched = false;
  private slideDown = false;
  private controller = new AbortController();
  private startHeld = true;
  private neutralRequired = false;
  private prefs: Pick<Preferences, "keyboard" | "gamepad" | "toggle">;
  private stick:
    { id: number; touch: boolean; x: number; y: number } | undefined;
  private directions = new Set<number>();
  private arrows: HTMLButtonElement[] = [];
  private knob: HTMLElement | null;
  pausePressed() {
    const pressed = !!readPad()?.buttons[this.prefs.gamepad.pause]?.pressed;
    const edge = pressed && !this.startHeld;
    this.startHeld = pressed;
    return edge;
  }
  constructor(
    pad: HTMLElement,
    command: (key: string) => void,
    prefs?: Preferences,
  ) {
    this.prefs = prefs ?? { keyboard, gamepad, toggle: false };
    const opts = { signal: this.controller.signal };
    this.knob = pad.querySelector(".stick i");
    window.addEventListener(
      "keydown",
      (e) => {
        if (
          e.defaultPrevented ||
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          e.target instanceof HTMLSelectElement
        )
          return;
        if (e.code === "Space" && e.target instanceof HTMLButtonElement) return;
        const key =
          fixed[e.code] ??
          names.find((k) => this.prefs.keyboard[k] === e.code) ??
          (e.code === "ShiftRight" &&
          this.prefs.keyboard.slide === "ShiftLeft" &&
          !Object.values(this.prefs.keyboard).includes("ShiftRight")
            ? "slide"
            : undefined);
        if (key) {
          e.preventDefault();
          if (!e.repeat) {
            if (key === "pause")
              command(e.code === "Escape" ? "Escape" : "KeyP");
            else this.press(e.code, key);
          }
        } else if (
          !prefs &&
          !e.repeat &&
          ["KeyR", "KeyH", "Period"].includes(e.code)
        ) {
          e.preventDefault();
          command(e.code);
        }
      },
      opts,
    );
    window.addEventListener("keyup", (e) => this.held.delete(e.code), opts);
    const dpad = pad.querySelector<HTMLElement>(".dpad");
    if (dpad) this.bindDirections(dpad, opts);
    for (const b of pad.querySelectorAll("button[data-action]")) {
      if (dpad?.contains(b)) continue;
      b.addEventListener(
        "pointerdown",
        (ev) => {
          const e = ev as PointerEvent;
          e.preventDefault();
          b.setPointerCapture(e.pointerId);
          this.press(
            "tap" + e.pointerId,
            (b as HTMLElement).dataset.action as Binding,
          );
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
          (ev) => {
            const id = "tap" + (ev as PointerEvent).pointerId;
            if (type !== "pointerup" && this.held.has(id)) {
              const action = this.held.get(id);
              if (action === "slide") this.latched = this.slideEdge = false;
              if (action === "jump") this.jumpEdge = false;
            }
            this.held.delete(id);
          },
          opts,
        );
    }
    const stick = pad.querySelector<HTMLElement>(".stick");
    if (stick) {
      const move = (e: PointerEvent) => {
        if (e.pointerId !== this.stick?.id) return;
        const r = stick.getBoundingClientRect(),
          dx = (e.clientX - r.left - r.width / 2) / (r.width * 0.35),
          dy = (e.clientY - r.top - r.height / 2) / (r.height * 0.35);
        const m = Math.max(1, Math.hypot(dx, dy)),
          x = dx / m,
          y = dy / m;
        this.stick.x = Math.abs(x) > 0.2 ? x : 0;
        this.stick.y = Math.abs(y) > 0.2 ? y : 0;
        this.knob!.style.transform =
          "translate(" + x * 78 + "%," + y * 78 + "%)";
      };
      stick.addEventListener(
        "pointerdown",
        (e) => {
          e.preventDefault();
          // A new primary contact can recover from a completely missed release.
          if (this.stick && !e.isPrimary) return;
          stick.setPointerCapture(e.pointerId);
          this.stick = {
            id: e.pointerId,
            touch: e.pointerType === "touch",
            x: 0,
            y: 0,
          };
          move(e);
        },
        opts,
      );
      stick.addEventListener("pointermove", move, opts);
      for (const name of [
        "pointerup",
        "pointercancel",
        "lostpointercapture",
      ] as const)
        window.addEventListener(
          name,
          (e) => {
            if (this.stick?.id === e.pointerId) this.centre();
          },
          { ...opts, capture: true },
        );
      // Touch targets stay fixed at the element where each finger landed.
      // A finger on Jump or Slide must neither keep steering alive nor cancel it.
      for (const name of ["touchend", "touchcancel"] as const)
        window.addEventListener(
          name,
          (e) => {
            if (!this.stick?.touch) return;
            for (const touch of Array.from(e.touches)) {
              if (touch.target instanceof Node && stick.contains(touch.target))
                return;
            }
            this.centre();
          },
          { ...opts, capture: true, passive: true },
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
    window.addEventListener("orientationchange", () => this.clear(), opts);
  }
  private bindDirections(pad: HTMLElement, opts: AddEventListenerOptions) {
    this.arrows = Array.from(pad.querySelectorAll("button"));
    const move = (e: PointerEvent) => {
      const id = e.pointerId;
      if (!this.directions.has(id)) return;
      const rect = pad.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      // Eight equal sectors, with a neutral spot under the centre of the thumb.
      const threshold = Math.max(
        0.09,
        Math.sin(Math.PI / 8) * Math.hypot(x, y),
      );
      if (Math.abs(x) > threshold)
        this.held.set("horizontal" + id, x > 0 ? "right" : "left");
      else this.held.delete("horizontal" + id);
      if (Math.abs(y) > threshold)
        this.held.set("vertical" + id, y > 0 ? "down" : "up");
      else this.held.delete("vertical" + id);
      this.lightDirections();
    };
    pad.addEventListener(
      "pointerdown",
      (e) => {
        e.preventDefault();
        pad.setPointerCapture(e.pointerId);
        this.directions.add(e.pointerId);
        move(e);
      },
      opts,
    );
    pad.addEventListener("pointermove", move, opts);
    const release = (e: PointerEvent) => {
      if (!this.directions.delete(e.pointerId)) return;
      this.held.delete("horizontal" + e.pointerId);
      this.held.delete("vertical" + e.pointerId);
      this.lightDirections();
    };
    for (const type of [
      "pointerup",
      "pointercancel",
      "lostpointercapture",
    ] as const)
      pad.addEventListener(type, release, opts);
  }
  private lightDirections() {
    for (const arrow of this.arrows)
      arrow.classList.toggle(
        "pressed",
        this.down(arrow.dataset.action as Binding),
      );
  }
  private centre() {
    this.stick = undefined;
    if (this.knob) this.knob.style.transform = "";
  }
  private down(key: Binding) {
    for (const v of this.held.values()) if (v === key) return true;
    return false;
  }
  private press(id: string, b: Binding) {
    if (!this.down(b)) {
      if (b === "jump") this.jumpEdge = true;
      if (b === "slide") this.slideEdge = true;
    }
    this.held.set(id, b);
  }
  sample() {
    let pad = readPad();
    if (this.neutralRequired) {
      if (
        pad &&
        (pad.buttons.some((b) => b.pressed) ||
          pad.axes.slice(0, 2).some((v) => Math.abs(v) > 0.22))
      )
        pad = null;
      else this.neutralRequired = false;
    }
    const down = (k: Binding) =>
      this.down(k) || !!pad?.buttons[this.prefs.gamepad[k]]?.pressed;
    const axis = (neg: Binding, pos: Binding, i: number, s = 0) => {
      if (down(pos) || down(neg)) return Number(down(pos)) - Number(down(neg));
      const v = s || pad?.axes[i] || 0;
      return Math.abs(v) > 0.22 ? v : 0;
    };
    const raw = down("slide"),
      edge = this.slideEdge || (raw && !this.slideDown);
    if (this.prefs.toggle && edge) this.latched = !this.latched;
    this.slideDown = raw;
    const next = actions(
      axis("left", "right", 0, this.stick?.x),
      axis("up", "down", 1, this.stick?.y),
      down("jump"),
      this.prefs.toggle ? this.latched : raw,
      this.previous,
    );
    next.pressJump ||= this.jumpEdge;
    next.pressSlide ||= edge;
    this.jumpEdge = this.slideEdge = false;
    this.previous = next;
    return next;
  }
  clear() {
    this.held.clear();
    this.directions.clear();
    this.lightDirections();
    this.centre();
    this.neutralRequired = true;
    this.jumpEdge = this.slideEdge = this.slideDown = this.latched = false;
    this.previous = idle;
  }
  destroy() {
    this.controller.abort();
    this.clear();
  }
}
