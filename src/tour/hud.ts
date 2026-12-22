import {button} from "../ui/panels";
import {timer} from "../systems/run";
import {region} from "./atlas";
import {canvas,fish} from "./pixel";
import type {TourRun} from "./run";
import {label} from "./menu";

export function precise(ticks:number){return timer(ticks)+"."+String(Math.floor(ticks%60*100/60)).padStart(2,"0")}
export function hud(g:TourRun,toggle:()=>void){
 const root=document.querySelector<HTMLElement>("#interface")!;
 root.dataset.screen="play";root.classList.add("tour");
 root.innerHTML=`<div class="stats"><div class="vitals"><span class="hearts" role="img"></span></div>
 <div class="score"><span class="minnow"></span><span class="count"></span><span class="points"></span></div>
 <div class="gear"></div><div class="clock"></div></div>
 <div class="course"><span></span><i></i></div><div class="message" role="status"></div>
 <div class="pad"><div class="stick" role="group" aria-label="Virtual joystick"><i></i></div></div><div class="modal"></div>`;
 const find=(s:string)=>root.querySelector<HTMLElement>(s)!;
 const icon=canvas(16,10);fish(icon,8,5,80);find(".minnow").append(icon.canvas);
 const pad=find(".pad"),modal=find(".modal");
 for(const [action,name] of Object.entries({left:"←",right:"→",up:"↑",down:"↓",slide:"Slide",jump:"Jump"})){
  const el=button(name,()=>{});el.dataset.action=action;el.setAttribute("aria-label",action);el.tabIndex=-1;pad.append(el)
 }
 const fire=document.createElement("button");fire.className="fire";fire.textContent="Fire";fire.tabIndex=-1;pad.append(fire);
 const pause=button("",toggle,"motion gamepause");pause.setAttribute("aria-label","Pause");root.append(pause);
 const hearts=find(".hearts"),points=find(".points"),count=find(".count"),clock=find(".clock"),message=find(".message"),course=find(".course span"),bar=find(".course i"),gear=find(".gear");
 const icons=Array.from({length:5},()=>hearts.appendChild(document.createElement("i")));
 const text=(el:HTMLElement,s:string)=>{if(el.textContent!==s)el.textContent=s};
 function update(){
  icons.forEach((e,i)=>e.classList.toggle("empty",i>=g.player.hearts));
  hearts.setAttribute("aria-label",g.player.hearts+" hearts");
  text(count,String(g.fish));text(points,String(g.points).padStart(6,"0"));
  text(clock,g.trial?precise(g.time):timer(g.time));
  text(gear,(g.shield?"Shield  ":"")+(g.power?g.gun+" "+Math.ceil(g.power/60)+"s":""));
  const b=g.boss;
  text(course,b?region(g.map.id).boss+"   •   Phase "+b.phase:(g.trial?"Trial · ":"")+label(g.map.id));
  bar.style.width=100*(b?b.hp/15:Math.min(1,g.player.p.x/g.map.finish))+"%";
  bar.style.backgroundColor=b?"#ff526b":"#ffda41";
  text(message,g.state==="won"?"Act clear!":g.state==="respawn"?"Back to checkpoint":g.info);
 }
 return {modal,pad,fire,update,destroy(){root.classList.remove("tour");root.replaceChildren()}}
}
