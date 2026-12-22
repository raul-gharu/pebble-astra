import { writeFileSync } from "node:fs";
import meta from "../src/render/clips.json" with { type: "json" };
import collars from "../src/render/collars.json" with { type: "json" };
const colors = {
  Feathers: [
    "11213f",
    "16345d",
    "235088",
    "4585b2",
    "70afd5",
    "c0e5f1",
    "fffef0",
  ],
  "Scarf & bill": [
    "902244",
    "e63348",
    "ff7867",
    "ad4027",
    "f37b28",
    "ffbe35",
    "ffe990",
  ],
  Glacier: [
    "142756",
    "20549b",
    "2771bd",
    "299ee0",
    "49c6f5",
    "8ce4ff",
    "faffff",
  ],
  Depths: [
    "122759",
    "135488",
    "1578a6",
    "18acbd",
    "25cece",
    "77eded",
    "ecffff",
  ],
  Machines: [
    "172345",
    "40527c",
    "a7e0f7",
    "ffc653",
    "f84059",
    "aa59e4",
    "17c7c0",
  ],
  Sunset: [
    "36166f",
    "622b94",
    "ff7781",
    "ffbc53",
    "fff3ad",
    "3c4575",
    "65739b",
  ],
};
writeFileSync(
  "docs/animation.html",
  `<!doctype html><html lang="en">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pebble · Animation study</title>
<style>
*{box-sizing:border-box}
body{margin:0 auto;padding:36px 5%;max-width:1140px;color:#edfaff;background:#0c2040;font:16px/1.5 system-ui,sans-serif}
h1,h2,p{margin:0}h1{font-size:clamp(32px,5vw,62px);letter-spacing:-.06em}
header{display:flex;align-items:center;gap:18px;margin-bottom:26px}
header img{width:64px;image-rendering:pixelated}
h2{margin:32px 0 12px}p{color:#bedcf5}
main{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:5%}
.stage{position:relative;overflow:hidden;border-radius:14px;background:#92dafa;box-shadow:0 5px #244975}
canvas{display:block;width:100%;image-rendering:pixelated}
.controls{display:flex;flex-wrap:wrap;gap:8px}
button{font:inherit;color:inherit;cursor:pointer;padding:7px 14px;border:1px solid #5a83af;background:#163663;border-radius:8px;font-weight:600}
button:hover{background:#235088}
button:focus-visible{outline:3px solid white}
[aria-pressed=true],#play{color:#152342;background:#ffcf56;border-color:#ffcf56}
aside{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:16px 0}
output{font-variant-numeric:tabular-nums;margin-left:auto;font-weight:700}
#colors{display:grid;grid-template-columns:1fr 1fr;gap:16px 30px}
.swatches{display:flex;gap:4px;font:11px/1.6 monospace}
.swatches span{text-align:center;flex:1}
.swatches i{display:block;height:36px;border:1px solid #ffffff21;border-radius:4px;margin:6px 0}
#strip{display:flex;gap:3px;overflow:auto;padding:8px 0}
#strip button{padding:0;background:#88c7e7;flex:0 0 78px;border-radius:6px;overflow:hidden}
#strip button[aria-pressed=true]{background:#ffd579}
#strip button:focus-visible{outline-offset:-4px}
@media(max-width:820px){main,#colors{grid-template-columns:1fr;gap:20px}body{padding:18px}button{font-size:14px;padding:7px 10px}header img{width:44px}.swatches{font-size:10px}}
</style>
<header><img src="../public/assets/ui/icon.png" alt=""><div><h1>Pebble in motion</h1><p>Frostfall Coast · 22 clips · 144 frames</p></div></header>
<main><div><div class="stage"><canvas width="80" height="58" id="pose" aria-label="Enlarged animation frame"></canvas></div>
<aside><button id="play">Pause</button><button id="flip" aria-pressed="false">Mirror</button><button id="pin" aria-pressed="false">Anchors</button><output></output></aside></div><div class="controls" aria-label="Pose sets"></div></main>
<div id="strip" aria-label="Select a frame"></div>
<p>Select a frame to hold it. Anchors mark the body centre in navy and scarf attachment in gold. This sheet shows the raw drawings. In the game, movement controls the scarf, stride and rotation.</p>
<h2>Colour reference</h2><div id="colors">${Object.entries(colors)
    .map(
      ([title, row]) =>
        "<div>" +
        title +
        '<div class="swatches">' +
        row
          .map(
            (color) =>
              '<span><i style="background:#' +
              color +
              '"></i>' +
              color.toUpperCase() +
              "</span>",
          )
          .join("") +
        "</div></div>",
    )
    .join("")}</div>
<script>
const clips=${JSON.stringify(meta.clips)},collars=${JSON.stringify(collars)};
const labels="Idle|Impatient|Walk|Jog|Sprint|Top speed|Jump|Fall|Land|Tuck|Slide|Dive|Swim|Fast swim|Skid|Balance|Hurt|Defeat|Victory".split("|");
const src=new Image(),get=id=>document.getElementById(id),pose=get('pose'),ctx=pose.getContext("2d"),strip=get("strip"),play=get("play");
let name="sprint",cursor=0,running=!matchMedia("(prefers-reduced-motion: reduce)").matches,last=0;
const pressed=id=>get(id).getAttribute("aria-pressed")==="true";
function frame(c,id,x,y){
 c.save();c.translate(x,y);if(pressed("flip"))c.scale(-1,1);
 c.drawImage(src,id%12*48,Math.floor(id/12)*48,48,48,-24,-24,48,48);
 if(pressed("pin")){
 c.fillStyle="#ffbd36";c.fillRect(...collars[id],2,2);
 c.fillStyle="#09263e";c.fillRect(-2,0,5,1);c.fillRect(0,-2,1,5);
 }c.restore();
}
function paint(){
 const [start,n]=clips[name];
 ctx.fillStyle="#93d8f2";ctx.fillRect(0,0,80,58);
 ctx.fillStyle="#eaffff";ctx.fillRect(0,43,80,15);
 ctx.fillStyle="#5bbdda";ctx.fillRect(0,47,80,11);
 frame(ctx,start+cursor,40,30);
 [...strip.children].forEach((b,i)=>b.setAttribute("aria-pressed",i===cursor));
 document.querySelector("output").value=(cursor+1)+" / "+n;
 play.textContent=running?"Pause":"Play";
}
function choose(key){
 name=key;cursor=0;last=performance.now();
 document.querySelectorAll(".controls button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.key===key));
 strip.replaceChildren();
 for(let i=0;i<clips[key][1];i++){
 const b=document.createElement("button"),c=document.createElement("canvas");
 b.setAttribute("aria-label","Frame "+(i+1));c.width=c.height=48;
 frame(c.getContext("2d"),clips[key][0]+i,24,24);b.append(c);
 b.onclick=()=>{running=false;cursor=i;paint()};strip.append(b);
 }
 paint();
}
function animate(t){
 if(running&&t-last>=1000*clips[name][2]/60){cursor=(cursor+1)%clips[name][1];last=t;paint()}
 requestAnimationFrame(animate);
}
src.onload=()=>{
 Object.keys(clips).forEach((key,i)=>{
 const b=document.createElement("button");b.textContent=labels[i];b.dataset.key=key;b.onclick=()=>choose(key);
 document.querySelector(".controls").append(b);
 });
 play.onclick=()=>{running=!running;paint()};
 for(const id of ["flip","pin"])get(id).onclick=()=>{const keep=cursor;get(id).setAttribute("aria-pressed",!pressed(id));choose(name);cursor=keep;paint()};
 choose(name);requestAnimationFrame(animate);
};
src.src="../src/render/poses.png";
</script></html>`,
);
