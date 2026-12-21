export type ObbyPlatformKind=
 |'solid'
 |'checkpoint'
 |'moving'
 |'fragile'
 |'bounce'
 |'train'
 |'goal';

export type ObbyPlatform={
 id:string;
 level:number; // 1..10
 kind:ObbyPlatformKind;
 x:number;
 y:number;
 z:number;
 w:number;
 h:number;
 d:number;
 color:string;
 accent?:string;
 // Moving platform params
 moveAxis?:'x'|'y'|'z';
 moveAmp?:number;
 moveSpeed?:number;
 movePhase?:number;
 // Bounce pad impulse
 bounceVel?:number;
 // Spinning sweeper bar anchored to platform center
 sweeper?:{length:number;speed:number;phase:number;height:number};
};

export type ObbyLevelMeta={
 level:number;
 title:string;
 objective:string;
 rewardCoins:number;
 badge?:string;
 spawn:[number,number,number]; // [x, y, z]
};

export type ObbyCoin={
 id:string;
 level:number;
 x:number;
 y:number;
 z:number;
};

export const OBBY_START:[number,number,number]=[20,4.5,24];

export const obbyPlatforms:ObbyPlatform[]=[
 // ===== LEVEL 1: Candy Cane Warmup =====
 {id:'l1-cp',level:1,kind:'checkpoint',x:20,y:4.2,z:24,w:6.0,h:.7,d:6.0,color:'#dc2626',accent:'#fffaf7'},
 {id:'l1-p1',level:1,kind:'solid',x:20,y:4.8,z:17.2,w:4.2,h:.6,d:4.2,color:'#fffaf7',accent:'#ef4444'},
 {id:'l1-p2',level:1,kind:'solid',x:20,y:5.5,z:10.6,w:4.0,h:.6,d:4.0,color:'#ef4444',accent:'#fffaf7'},
 {id:'l1-p3',level:1,kind:'solid',x:20,y:6.2,z:4.0,w:4.0,h:.6,d:4.0,color:'#fffaf7',accent:'#ef4444'},

 // ===== LEVEL 2: Gingerbread Hop =====
 {id:'l2-cp',level:2,kind:'checkpoint',x:20,y:6.8,z:-2.8,w:5.2,h:.7,d:5.2,color:'#b45309',accent:'#fde68a'},
 {id:'l2-p1',level:2,kind:'solid',x:24.8,y:7.4,z:-7.8,w:3.6,h:.6,d:3.6,color:'#c9835b',accent:'#fffaf7'},
 {id:'l2-p2',level:2,kind:'solid',x:19.8,y:8.1,z:-12.8,w:3.6,h:.6,d:3.6,color:'#c9835b',accent:'#f472b6'},
 {id:'l2-p3',level:2,kind:'solid',x:24.8,y:8.8,z:-17.8,w:3.6,h:.6,d:3.6,color:'#c9835b',accent:'#38bdf8'},

 // ===== LEVEL 3: Moving Sleigh Lifts =====
 {id:'l3-cp',level:3,kind:'checkpoint',x:20,y:9.2,z:-24,w:5.2,h:.7,d:5.2,color:'#0f766e',accent:'#fffaf7'},
 {id:'l3-m1',level:3,kind:'moving',x:20,y:9.7,z:-31.2,w:4.2,h:.6,d:3.8,color:'#f59e0b',accent:'#fffaf7',moveAxis:'x',moveAmp:3.6,moveSpeed:1.05,movePhase:0},
 {id:'l3-m2',level:3,kind:'moving',x:20,y:10.4,z:-38.4,w:4.0,h:.6,d:3.8,color:'#ef4444',accent:'#fde68a',moveAxis:'x',moveAmp:4.0,moveSpeed:1.2,movePhase:Math.PI},

 // ===== LEVEL 4: Peppermint Sweeper =====
 {id:'l4-cp',level:4,kind:'checkpoint',x:20,y:10.8,z:-45.8,w:5.2,h:.7,d:5.2,color:'#991b1b',accent:'#fffaf7'},
 {id:'l4-s1',level:4,kind:'solid',x:20,y:11.2,z:-54.2,w:7.4,h:.65,d:7.4,color:'#fffaf7',accent:'#dc2626',sweeper:{length:6.8,speed:1.75,phase:0,height:1.0}},
 {id:'l4-p2',level:4,kind:'solid',x:20,y:11.8,z:-62.2,w:3.4,h:.6,d:3.4,color:'#ef4444',accent:'#fffaf7'},

 // ===== LEVEL 5: Polar Express Rooftops =====
 {id:'l5-cp',level:5,kind:'checkpoint',x:20,y:12.4,z:-68.5,w:4.8,h:.7,d:4.8,color:'#1e3a8a',accent:'#fde047'},
 {id:'l5-t1',level:5,kind:'train',x:12.5,y:13.0,z:-68.5,w:5.6,h:1.1,d:3.2,color:'#7f1d1d',accent:'#fde68a'},
 {id:'l5-t2',level:5,kind:'train',x:4.5,y:13.6,z:-68.5,w:5.6,h:1.1,d:3.2,color:'#1e4b5b',accent:'#fde68a'},
 {id:'l5-t3',level:5,kind:'train',x:-3.5,y:14.2,z:-68.5,w:5.6,h:1.1,d:3.2,color:'#7f1d1d',accent:'#fde68a'},
 {id:'l5-t4',level:5,kind:'train',x:-11.5,y:14.8,z:-68.5,w:5.6,h:1.1,d:3.2,color:'#1e4b5b',accent:'#fde68a'},

 // ===== LEVEL 6: Fragile Frost Bridge =====
 {id:'l6-cp',level:6,kind:'checkpoint',x:-19.5,y:15.0,z:-68.5,w:5.2,h:.7,d:5.2,color:'#0284c7',accent:'#e0f2fe'},
 {id:'l6-f1',level:6,kind:'fragile',x:-25.5,y:15.3,z:-68.5,w:3.4,h:.45,d:3.4,color:'#7dd3fc',accent:'#ffffff'},
 {id:'l6-f2',level:6,kind:'fragile',x:-30.5,y:15.6,z:-66.2,w:3.4,h:.45,d:3.4,color:'#bae6fd',accent:'#ffffff'},
 {id:'l6-f3',level:6,kind:'fragile',x:-35.5,y:15.9,z:-68.5,w:3.4,h:.45,d:3.4,color:'#7dd3fc',accent:'#ffffff'},
 {id:'l6-f4',level:6,kind:'fragile',x:-40.5,y:16.2,z:-66.0,w:3.4,h:.45,d:3.4,color:'#bae6fd',accent:'#ffffff'},

 // ===== LEVEL 7: Springy Snow Bounce =====
 {id:'l7-cp',level:7,kind:'checkpoint',x:-46.5,y:16.4,z:-65.8,w:5.0,h:.7,d:5.0,color:'#0891b2',accent:'#cffafe'},
 {id:'l7-b1',level:7,kind:'bounce',x:-46.5,y:16.8,z:-58.5,w:3.2,h:.65,d:3.2,color:'#22d3ee',accent:'#fffaf7',bounceVel:15.5},
 {id:'l7-p1',level:7,kind:'solid',x:-46.5,y:20.4,z:-49.5,w:4.2,h:.65,d:4.2,color:'#fffaf7',accent:'#06b6d4'},
 {id:'l7-b2',level:7,kind:'bounce',x:-46.5,y:20.8,z:-42.5,w:3.2,h:.65,d:3.2,color:'#22d3ee',accent:'#fffaf7',bounceVel:16},

 // ===== LEVEL 8: Blizzard Sweepers & Moving Lifts =====
 {id:'l8-cp',level:8,kind:'checkpoint',x:-46.5,y:24.2,z:-33.5,w:5.0,h:.7,d:5.0,color:'#7e22ce',accent:'#f3e8ff'},
 {id:'l8-m1',level:8,kind:'moving',x:-46.5,y:24.6,z:-25.5,w:3.4,h:.6,d:3.4,color:'#a855f7',accent:'#fffaf7',moveAxis:'x',moveAmp:4.5,moveSpeed:1.7,movePhase:.5},
 {id:'l8-s1',level:8,kind:'solid',x:-46.5,y:25.0,z:-17.0,w:7.6,h:.65,d:7.6,color:'#fffaf7',accent:'#9333ea',sweeper:{length:7.1,speed:2.25,phase:1.1,height:1.0}},
 {id:'l8-m2',level:8,kind:'moving',x:-46.5,y:25.6,z:-8.0,w:3.4,h:.6,d:3.4,color:'#ec4899',accent:'#fffaf7',moveAxis:'y',moveAmp:1.9,moveSpeed:1.5,movePhase:0},

 // ===== LEVEL 9: Starlight Spire Ascent =====
 {id:'l9-cp',level:9,kind:'checkpoint',x:-46.5,y:26.8,z:-0.5,w:5.6,h:.7,d:5.6,color:'#db2777',accent:'#fce7f3'},
 {id:'l9-p1',level:9,kind:'solid',x:-39.5,y:27.8,z:2.2,w:3.6,h:.55,d:3.6,color:'#fde047',accent:'#fffaf7'},
 {id:'l9-p2',level:9,kind:'solid',x:-32.5,y:28.9,z:0.5,w:3.6,h:.55,d:3.6,color:'#f97316',accent:'#fffaf7'},
 {id:'l9-p3',level:9,kind:'solid',x:-25.5,y:30.0,z:2.4,w:3.6,h:.55,d:3.6,color:'#ef4444',accent:'#fffaf7'},
 {id:'l9-p4',level:9,kind:'solid',x:-18.5,y:31.2,z:0.2,w:3.6,h:.55,d:3.6,color:'#a855f7',accent:'#fffaf7'},

 // ===== LEVEL 10: Grand Polar Citadel Finale =====
 {id:'l10-cp',level:10,kind:'checkpoint',x:-11.5,y:32.2,z:0,w:5.4,h:.7,d:5.4,color:'#ca8a04',accent:'#fef08a'},
 {id:'l10-b1',level:10,kind:'fragile',x:-5.5,y:32.6,z:0,w:3.5,h:.45,d:3.5,color:'#7dd3fc',accent:'#fde047'},
 {id:'l10-goal',level:10,kind:'goal',x:2.5,y:33.2,z:0,w:9.6,h:.85,d:9.6,color:'#f59e0b',accent:'#fffaf7'},
];

export const obbyLevels:ObbyLevelMeta[]=[
 {level:1,title:'Candy Cane Warmup',objective:'Jump across the peppermint pads to Checkpoint 2!',rewardCoins:10,badge:'Candy Runner',spawn:[20,5.6,24]},
 {level:2,title:'Gingerbread Hop',objective:'Leap the frosted cookie islands without slipping!',rewardCoins:15,spawn:[20,8.2,-2.8]},
 {level:3,title:'Moving Sleigh Lifts',objective:'Time your leaps onto the gliding holiday platforms!',rewardCoins:20,spawn:[20,10.6,-24]},
 {level:4,title:'Peppermint Sweeper',objective:'Jump over the spinning candy bar hazard!',rewardCoins:25,badge:'Agile Elf',spawn:[20,12.2,-45.8]},
 {level:5,title:'Polar Express Rooftops',objective:'Sprint across the train-car roofs in the sky!',rewardCoins:30,badge:'Golden Ticket',spawn:[20,13.8,-68.5]},
 {level:6,title:'Fragile Frost Bridge',objective:'Keep moving! Ice tiles crack & drop after 1 second!',rewardCoins:35,spawn:[-19.5,16.4,-68.5]},
 {level:7,title:'Springy Snow Bounce',objective:'Hit the neon bounce pads to soar upward!',rewardCoins:40,badge:'Sky Jumper',spawn:[-46.5,17.8,-65.8]},
 {level:8,title:'Blizzard Gauntlet',objective:'Clear the fast sweeper and ride the sky lift!',rewardCoins:50,spawn:[-46.5,25.6,-33.5]},
 {level:9,title:'Starlight Spire Ascent',objective:'Climb the rainbow star pads into the aurora!',rewardCoins:60,spawn:[-46.5,28.2,-0.5]},
 {level:10,title:'Polar Citadel Finale',objective:'Cross the final frost tile & claim the Grand Trophy!',rewardCoins:150,badge:'Obby Master',spawn:[-11.5,33.6,0]},
];

export const obbyCoins:ObbyCoin[]=obbyPlatforms
 .filter(p=>p.kind!=='checkpoint'&&p.kind!=='goal')
 .map((p,i)=>({
  id:`coin-${i}`,
  level:p.level,
  x:p.x,
  y:p.y+p.h*.5+1.35,
  z:p.z,
 }));

export function getObbyPlatformPosition(p:ObbyPlatform,t:number):{x:number;y:number;z:number;dx:number;dy:number;dz:number}{
 let ox=0,oy=0,oz=0;
 if(p.kind==='moving'&&p.moveAxis&&p.moveAmp&&p.moveSpeed){
  const v=Math.sin(t*p.moveSpeed+(p.movePhase??0))*p.moveAmp;
  if(p.moveAxis==='x')ox=v;
  else if(p.moveAxis==='y')oy=v;
  else oz=v;
 }
 return {x:p.x+ox,y:p.y+oy,z:p.z+oz,dx:ox,dy:oy,dz:oz};
}

export type ObbyProgress={
 currentLevel:number;
 unlockedLevel:number;
 completedLevels:number[];
 coins:number;
 collectedCoins:string[];
 badges:string[];
 falls:number;
 bestTotalMs:number|null;
 champion:boolean;
};

export const defaultObbyProgress:ObbyProgress={
 currentLevel:1,
 unlockedLevel:1,
 completedLevels:[],
 coins:0,
 collectedCoins:[],
 badges:[],
 falls:0,
 bestTotalMs:null,
 champion:false,
};

const OBBY_KEY='wonderlaand-obby-v1';

export function loadObbyProgress():ObbyProgress{
 if(typeof window==='undefined')return defaultObbyProgress;
 try{
  const raw=JSON.parse(localStorage.getItem(OBBY_KEY)||'{}');
  return {
   currentLevel:typeof raw.currentLevel==='number'?Math.max(1,Math.min(10,raw.currentLevel)):1,
   unlockedLevel:typeof raw.unlockedLevel==='number'?Math.max(1,Math.min(10,raw.unlockedLevel)):1,
   completedLevels:Array.isArray(raw.completedLevels)?raw.completedLevels.filter((n:unknown)=>typeof n==='number'):[],
   coins:typeof raw.coins==='number'&&Number.isFinite(raw.coins)?Math.max(0,raw.coins):0,
   collectedCoins:Array.isArray(raw.collectedCoins)?raw.collectedCoins.filter((s:unknown)=>typeof s==='string'):[],
   badges:Array.isArray(raw.badges)?raw.badges.filter((s:unknown)=>typeof s==='string'):[],
   falls:typeof raw.falls==='number'?Math.max(0,raw.falls):0,
   bestTotalMs:typeof raw.bestTotalMs==='number'&&raw.bestTotalMs>0?raw.bestTotalMs:null,
   champion:!!raw.champion,
  };
 }catch{return defaultObbyProgress;}
}

export function saveObbyProgress(p:ObbyProgress){
 if(typeof window==='undefined')return;
 try{localStorage.setItem(OBBY_KEY,JSON.stringify(p));}catch{}
}
