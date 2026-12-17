import { at, frame, type Box, type Terrain } from "../physics/surfaces";
import { plus, type Vec } from "../physics/math";
import type { Player } from "../physics/controller";

// Bake an ice ribbon once per course directly from the collision surfaces.
export function bake(world: Terrain) {
  const canvas = document.createElement("canvas");
  canvas.width = 2560;
  canvas.height = 840;
  const c = canvas.getContext("2d")!;
  c.translate(128, 320);
  c.lineCap = "butt";
  c.lineJoin = "round";
  const palettes = {
    ice: ["#13375e", "#246ca9", "#31add2", "#6ee4ec", "#ddffff"],
    snow: ["#15325b", "#3368a0", "#629ada", "#b9e9fc", "#ffffff"],
    rock: ["#182b51", "#344578", "#596d98", "#90a9c9", "#c2e1ef"],
  };
  for (const [j, width] of [33, 29, 22, 14, 5].entries()) {
    for (const e of world.edges) {
      const palette = palettes[e.material];
      c.strokeStyle = palette[j]!;
      c.lineWidth = width;
      c.beginPath();
      const count = Math.ceil(e.length / 2);
      for (let i = 0; i <= count; i++) {
        const f = frame(e, (i * e.length) / count);
        const p = plus(f.point, f.n, -width / 2);
        if (i === 0) c.moveTo(p.x - f.t.x * 0.35, p.y - f.t.y * 0.35);
        else if (i === count) c.lineTo(p.x + f.t.x * 0.35, p.y + f.t.y * 0.35);
        else c.lineTo(p.x, p.y);
      }
      c.stroke();
    }
  }
  for (const e of world.edges) {
    const palette = palettes[e.material];
    for (let s = 9; s < e.length; s += 21) {
      const f = frame(e, s);
      c.save();
      c.translate(f.point.x, f.point.y);
      c.rotate(f.angle);
      c.fillStyle = palette[1]!;
      c.fillRect(-4, 18, 9, 5);
      c.fillRect(-2, 15, 5, 10);
      c.fillStyle = palette[3]!;
      c.fillRect(-2, 18, 5, 3);
      c.fillStyle = palette[4]!;
      c.fillRect(3, 7, 5, 2);
      c.fillRect(5, 8, 2, 3);
      c.restore();
    }
  }
  return canvas;
}
function block(
  c: CanvasRenderingContext2D,
  b: Box,
  hazard: boolean,
  spikes: boolean,
) {
  const x = Math.round(b.x),
    y = Math.round(b.y);
  c.fillStyle = "#162956";
  c.fillRect(x, y, b.w, b.h);
  if (spikes) {
    c.clearRect(x, y, b.w, b.h);
    for (let i = 0; i < b.w; i += 12) {
      c.fillStyle = "#ab274a";
      c.beginPath();
      c.moveTo(x + i, y + 12);
      c.lineTo(x + i + 6, y);
      c.lineTo(x + i + 12, y + 12);
      c.fill();
      c.fillStyle = "#ffd6aa";
      c.fillRect(x + i + 5, y + 5, 2, 4);
    }
    return;
  }
  c.fillStyle = hazard ? "#eb3e59" : "#47739d";
  c.fillRect(x + 1, y + 2, Math.max(1, b.w - 2), b.h - 4);
  c.fillStyle = hazard ? "#ffcc58" : "#a1f3ff";
  c.fillRect(x, y, b.w, 3);
  for (let i = 6; i < b.w - 4; i += 14) {
    c.fillStyle = hazard ? "#ffe367" : "#182f5a";
    c.fillRect(x + i, y + 5, 4, b.h - 8);
    c.fillStyle = "#afe8ff";
    c.fillRect(x + i, y + 5, 2, 2);
  }
}
export function paint(
  c: CanvasRenderingContext2D,
  art: HTMLCanvasElement,
  p: Player,
  cam: Vec,
  point: Vec,
  debug: boolean,
) {
  c.clearRect(0, 0, 424, 240);
  c.save();
  c.translate(-cam.x, -cam.y);
  if (!debug) {
    c.drawImage(art, -128, -320);
    for (const { block: b } of p.world.solids)
      block(c, at(b, p.time), false, false);
    for (const b of p.world.hazards)
      block(c, at(b, p.time), true, b.id === "teeth");
    for (const b of p.world.water) {
      c.fillStyle = "#0076b994";
      c.fillRect(b.x, b.y, b.w, b.h);
      c.fillStyle = "#b5ffff";
      for (let i = 0; i < b.w; i += 6)
        c.fillRect(
          b.x + i,
          b.y + Math.round(Math.sin(i / 8 + p.time * 3)),
          6,
          2,
        );
      for (let i = 1; i <= 40; i++) {
        const x = b.x + ((i * 91) % b.w),
          y = b.y + b.h - ((i * 41 + Math.floor(p.time * 12)) % b.h);
        c.fillRect(x, y, 2, 2);
      }
    }
  }
  if (debug) {
    c.lineWidth = 1;
    c.strokeStyle = "#ffe568";
    c.beginPath();
    c.arc(point.x, point.y, p.radius, 0, Math.PI * 2);
    c.stroke();
    const line = (from: Vec, to: Vec, color: string) => {
      c.strokeStyle = color;
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(to.x, to.y);
      c.stroke();
    };
    const contact = p.ground;
    if (contact) {
      const f = frame(contact.surface, contact.s, p.time);
      line(point, plus(point, f.t, 35), "#fa425b");
      line(point, plus(point, f.n, 38), "#ffea52");
    }
    for (const e of p.world.edges) {
      const parts = e.k ? Math.ceil(e.length / 4) : 1;
      c.beginPath();
      c.strokeStyle = "#f83674";
      c.moveTo(e.start.x, e.start.y);
      for (let i = 1; i <= parts; i++) {
        const v = frame(e, (i * e.length) / parts).point;
        c.lineTo(v.x, v.y);
      }
      c.stroke();
    }
    for (const b of [
      ...p.world.hazards,
      ...p.world.solids.map((s) => s.block),
    ]) {
      const box = at(b, p.time);
      c.strokeStyle = "#ffe568";
      c.strokeRect(box.x, box.y, b.w, b.h);
    }
  }
  c.restore();
}
