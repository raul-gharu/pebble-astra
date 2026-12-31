import { button } from "../ui/panels";
import { timer } from "../systems/run";
import { region } from "./atlas";
import { canvas, fish } from "./pixel";
import type { TourRun } from "./run";
import { label, precise } from "./menu";

export function hud(g: TourRun, toggle: () => void) {
  const root = document.querySelector<HTMLElement>("#interface")!;
  root.dataset.screen = "play";
  root.classList.add("tour");
  root.innerHTML = `<div class="stats"><div class="vitals"><span class="hearts" role="img"></span></div>
 <div class="score"><span class="minnow"></span><span class="count"></span><span class="points"></span></div>
 <div class="gear"></div><div class="clock"></div></div>
 <div class="course"><span></span><i></i></div><div class="message" role="status"></div>
 <div class="pad"><div class="stick" role="group" aria-label="Virtual joystick"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M44 15L50 9L56 15 M85 44L91 50L85 56 M56 85L50 91L44 85 M15 56L9 50L15 44"/></svg><i></i></div><div class="dpad" role="group" aria-label="Directional pad"></div></div><div class="modal"></div>`;
  const find = (s: string) => root.querySelector<HTMLElement>(s)!;
  const zone = region(g.map.id);
  const slate = document.createElement("div");
  slate.className = "slate";
  const slug = document.createElement("small"),
    name = document.createElement("strong");
  slate.setAttribute("aria-hidden", "true");
  slate.append(slug, name);
  root.append(slate);
  const icon = canvas(16, 10);
  fish(icon, 8, 5, 80);
  find(".minnow").append(icon.canvas);
  const pad = find(".pad"),
    modal = find(".modal");
  for (const [action, name] of Object.entries({
    left: "",
    right: "",
    up: "",
    down: "",
    slide: "Slide",
    jump: "Jump",
  })) {
    const el = button(name, () => {});
    el.dataset.action = action;
    el.setAttribute("aria-label", action);
    el.tabIndex = -1;
    (name ? pad : find(".dpad")).append(el);
  }
  const fire = document.createElement("button");
  fire.className = "fire";
  fire.textContent = "Fire";
  fire.tabIndex = -1;
  pad.append(fire);
  const pause = button("", toggle, "motion gamepause");
  pause.setAttribute("aria-label", "Pause");
  root.append(pause);
  const hearts = find(".hearts"),
    points = find(".points"),
    count = find(".count"),
    clock = find(".clock"),
    message = find(".message"),
    course = find(".course span"),
    bar = find(".course i"),
    gear = find(".gear");
  const marks = g.map.flags.map((x) => {
    const mark = document.createElement("b");
    mark.className = "flag-mark";
    mark.style.left = (100 * x) / g.map.finish + "%";
    bar.parentElement!.append(mark);
    return mark;
  });
  const pearls = document.createElement("span");
  pearls.className = "high-pearls";
  pearls.setAttribute("role", "img");
  const gems = g.map.crossings.map(({ slot, name }) => {
    const gem = document.createElement("i");
    gem.title = name;
    pearls.append(gem);
    return { gem, slot };
  });
  gear.before(pearls);
  const jets = document.createElement("span");
  jets.className = "jets";
  jets.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 2; i++) jets.append(document.createElement("i"));
  root.append(jets);
  const icons = Array.from({ length: 5 }, () =>
    hearts.appendChild(document.createElement("i")),
  );
  const text = (el: HTMLElement, s: string) => {
    if (el.textContent !== s) el.textContent = s;
  };
  function update() {
    icons.forEach((e, i) => e.classList.toggle("empty", i >= g.player.hearts));
    hearts.setAttribute("aria-label", g.player.hearts + " hearts");
    text(count, String(g.fish));
    text(points, String(g.points).padStart(6, "0"));
    text(clock, g.trial ? precise(g.time) : timer(g.time));
    text(
      gear,
      (g.shield ? "Shield  " : "") +
        (g.power ? g.gun + " " + Math.ceil(g.power / 60) + "s" : ""),
    );
    const b = g.boss;
    pearls.hidden = !!b;
    if (!b && pearls.dataset.count !== String(g.highPearls)) {
      pearls.dataset.count = String(g.highPearls);
      pearls.setAttribute("aria-label", g.highPearls + " of 4 high pearls");
      for (const { gem, slot } of gems)
        gem.classList.toggle("taken", g.taken.has(slot));
    }
    message.classList.toggle("signature", !!b?.transition);
    message.classList.toggle("exposed", !!b?.open);
    const debut = b && b.cycle === 0 && b.age < 50;
    const incoming = !b && !g.flag && g.time < 106 && g.player.p.x < 365;
    slate.hidden = !(incoming || debut);
    if (!slate.hidden) {
      slate.classList.toggle("alert", !!b);
      text(
        slug,
        b
          ? zone.identity + "  /  " + b.move
          : "0" +
              (g.map.w + 1) +
              "  /  " +
              zone.name +
              "  /  Act " +
              ((g.map.id % 2) + 1),
      );
      text(name, b ? zone.boss : label(g.map.id));
    }
    marks.forEach((m, i) => {
      m.hidden = !!b;
      m.classList.toggle("active", i < g.flag);
    });
    jets.hidden =
      !!g.player.ground || g.player.swimming || g.state !== "active";
    if (!jets.hidden) jets.dataset.charges = String(g.kicks);
    text(
      course,
      b
        ? (g.practice ? "Practice · " : "") +
            region(g.map.id).boss +
            "   •   Phase " +
            b.phase
        : (g.crossing?.name ?? (g.trial ? "Trial · " : "") + label(g.map.id)),
    );
    bar.style.width =
      100 * (b ? b.hp / 15 : Math.min(1, g.player.p.x / g.map.finish)) + "%";
    bar.style.backgroundColor = b ? "#ff526b" : "#ffda41";
    let hint = g.info;
    if (hint.startsWith("Fire with X") || hint.startsWith("Fire backwards")) {
      const touch = getComputedStyle(pad).display !== "none";
      if (hint.startsWith("Fire backwards"))
        hint = touch
          ? "Drag Fire backwards to speed up"
          : "Backshot • K or aim behind to boost";
      else if (touch) hint = "Hold Fire  •  Drag to aim";
    }
    text(
      message,
      g.state === "won"
        ? g.practice
          ? "Duel cleared!"
          : "Act clear!"
        : g.state === "respawn"
          ? g.practice
            ? "Try the duel again"
            : "Back to checkpoint"
          : !slate.hidden
            ? ""
            : hint,
    );
  }
  return {
    modal,
    pad,
    fire,
    update,
    destroy() {
      root.classList.remove("tour");
      root.replaceChildren();
    },
  };
}
