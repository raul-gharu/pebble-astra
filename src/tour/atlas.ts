// Acts are authored sequences of terrain phrases. The start and the arena
// have their own rules. Distances are logical pixels and times are ticks.
export interface Region {
 name:string; acts:[string,string]; routes:[string,string]; boss:string;
 colors:[string,string,string,string,string,string,string]; // zenith, horizon, far, near, light, mid, shadow
}
export const regions:Region[]=[
 {name:"Frostbite Coast",acts:["Ribbon Bay","The Cold Front"],routes:["HLFVTBR","BSDLFHTC"],boss:"Tuskbreaker",colors:["#107cdd","#a0f5ff","#7ec6f2","#396fba","#eaffff","#60d9ff","#163765"]},
];
export function region(id:number){return regions[Math.floor(id/2)]!}
