import type { VehicleType } from './vehicles';

export type VillageZoneId='plaza'|'workshop'|'market'|'lake'|'forest'|'park'|'street'|'shrine'|'ridge'|'castle'|'observatory'|'gingerbread'|'festival'|'resort'|'church'|'tunnel'|'gardens'|'chapel';

export type VillageZone={
 id:VillageZoneId;
 name:string;
 subtitle:string;
 icon:string;
 x:number;
 z:number;
 radius:number;
 teleport:[number,number,number]; // [x, z, yaw]
 color:string;
 secret?:boolean;
};

export const WORLD_RADIUS=162;
export const LAKE_CENTER={x:48,z:-10};
export const LAKE_RADII={rx:22,rz:16};

export function isOnFrozenLake(x:number,z:number){
 const dx=(x-LAKE_CENTER.x)/LAKE_RADII.rx;
 const dz=(z-LAKE_CENTER.z)/LAKE_RADII.rz;
 return dx*dx+dz*dz<1;
}

export const villageZones:VillageZone[]=[
 {id:'plaza',name:'Grand Christmas Plaza',subtitle:'Giant tree, bells & countdown clock',icon:'🎄',x:0,z:0,radius:24,teleport:[0,21,0],color:'#f4c95d'},
 {id:'workshop',name:"Santa's Workshop",subtitle:'Toy bench, elves & gift deliveries',icon:'🎅',x:0,z:-48,radius:20,teleport:[0,-31,0],color:'#e63946'},
 {id:'market',name:'Christmas Market',subtitle:'Hot cocoa, gingerbread & cozy stalls',icon:'☕',x:-45,z:-6,radius:20,teleport:[-27,-6,Math.PI/2],color:'#ff9f43'},
 {id:'lake',name:'Frozen Lake',subtitle:'Ice skating, snowman & snowballs',icon:'⛸️',x:48,z:-10,radius:26,teleport:[24,-10,-Math.PI/2],color:'#72d6f4'},
 {id:'forest',name:'Enchanted Snow Forest',subtitle:'Reindeer trail & secret Aurora cabin',icon:'🦌',x:-28,z:46,radius:28,teleport:[-16,32,Math.PI*.78],color:'#52b788'},
 {id:'park',name:'Winter Adventure Park',subtitle:'Race circuit, carousel & sled hill',icon:'🎢',x:40,z:48,radius:32,teleport:[21,39,-2.0],color:'#c77dff'},
 {id:'street',name:'Residential Street',subtitle:'Cozy houses, doorbells & interiors',icon:'🏠',x:-45,z:-42,radius:24,teleport:[-20,-26,Math.PI*.5],color:'#ff75a0'},
 {id:'ridge',name:'Silverglass Ridge',subtitle:'Moonlit falls and riverside trails',icon:'🏔️',x:96,z:-42,radius:22,teleport:[97,-37,.49],color:'#a9d8dc'},
 {id:'castle',name:"Santa's Castle",subtitle:'Winter palace, grand hall & sleigh balcony',icon:'🏰',x:0,z:-104,radius:22,teleport:[20,-84,0.8],color:'#f4a261'},
 {id:'observatory',name:'Lights Observatory',subtitle:'Panorama deck, telescope & constellations',icon:'🔭',x:92,z:-64,radius:20,teleport:[76,-48,-0.78],color:'#7dd3fc'},
 {id:'gingerbread',name:'Gingerbread Village',subtitle:'Candy gardens & peppermint windmill',icon:'🍪',x:-82,z:18,radius:18,teleport:[-68,24,1.15],color:'#f472b6'},
 {id:'festival',name:'Festival Island',subtitle:'Sky lanterns, live stage & fireworks',icon:'🎆',x:84,z:52,radius:18,teleport:[84,61,0],color:'#ff9f43'},
 {id:'resort',name:'Winter Resort',subtitle:'Alpine ski lodge, slalom & cocoa patio',icon:'🎿',x:-4,z:78,radius:22,teleport:[-4,96,0],color:'#4ade80'},
 {id:'church',name:'St. Nicholas Church',subtitle:'Cathedral steeple, bells & candlelit nave',icon:'⛪',x:44,z:-54,radius:26,teleport:[28,-20,-0.46],color:'#fff4dc'},
 {id:'tunnel',name:'Polar Express Tunnel',subtitle:'Crystal cavern walks and magical sleigh courses',icon:'🚇',x:-20,z:-2,radius:22,teleport:[-13.65,15.1,0],color:'#38bdf8'},
 {id:'gardens',name:'Christmas Gardens',subtitle:'Topiary parterre & cathedral vista walk',icon:'🌿',x:26,z:-35,radius:14,teleport:[16,-31,-Math.PI*0.38],color:'#34d399'},
 {id:'chapel',name:'Mountain Chapel',subtitle:'Alpine sanctuary overlooking the valley',icon:'⛰️',x:98,z:-18,radius:18,teleport:[74,-18,-Math.PI/2],color:'#fef08a'},
 {id:'shrine',name:'North Star Shrine',subtitle:'Secret aurora sanctuary',icon:'✨',x:0,z:-86,radius:14,teleport:[0,-74,0],color:'#ffe680',secret:true},
];

export function detectZone(x:number,z:number):VillageZone{
 if(Math.hypot(x,z+104)<30)return villageZones.find(zone=>zone.id==='castle')!;
 if(Math.hypot(x-44,z+54)<34)return villageZones.find(zone=>zone.id==='church')!;
 if(Math.hypot(x-92,z+64)<26)return villageZones.find(zone=>zone.id==='observatory')!;
 if(Math.hypot(x+82,z-18)<22)return villageZones.find(zone=>zone.id==='gingerbread')!;
 if(Math.hypot(x-84,z-52)<20)return villageZones.find(zone=>zone.id==='festival')!;
 if(Math.hypot(x+4,z-78)<22)return villageZones.find(zone=>zone.id==='resort')!;
 if(Math.hypot(x,z+86)<14)return villageZones.find(zone=>zone.id==='shrine')!;
 if(Math.hypot(x+20,z-4)<20)return villageZones.find(zone=>zone.id==='tunnel')!;
 let best=villageZones[0],bestDist=Infinity;
 for(const zone of villageZones){
  if(zone.secret)continue;
  const d=Math.hypot(x-zone.x,z-zone.z);
  if(d<zone.radius&&d<bestDist){best=zone;bestDist=d;}
 }
 return best;
}

export type BoxCollider={kind:'box';x:number;z:number;hw:number;hd:number};
export type CircleCollider={kind:'circle';x:number;z:number;r:number};
export type Collider=BoxCollider|CircleCollider;

export type MarketStall={id:string;name:string;item:string;icon:string;x:number;z:number;yaw:number;awning:string;sign:string;note:string};
export const marketStalls:MarketStall[]=[
 {id:'cocoa',name:'Hot Cocoa Stand',item:'Hot Cocoa Mug',icon:'☕',x:-39,z:-15,yaw:-Math.PI/2,awning:'#b52332',sign:'HOT COCOA',note:'Steaming marshmallow cocoa warms your hands!'},
 {id:'ginger',name:'Gingerbread Bakery',item:'Spiced Cookie',icon:'🍪',x:-39,z:3,yaw:-Math.PI/2,awning:'#d97706',sign:'GINGERBREAD',note:'Freshly baked cookies dusted with snowy icing!'},
 {id:'scarf',name:'Winter Boutique',item:'Holiday Scarf',icon:'🧣',x:-52,z:-15,yaw:Math.PI/2,awning:'#1e6f5c',sign:'SCARF & GIFTS',note:'Hand-knitted ribbons straight from the market!'},
 {id:'bells',name:'Toy & Bell Stall',item:'Brass Jingle Bell',icon:'🔔',x:-52,z:3,yaw:Math.PI/2,awning:'#5c4d7d',sign:'TOYS & BELLS',note:'A shiny bell that sparkles with holiday music!'},
];

export type VillageHouse={id:string;name:string;wall:string;roof:string;trim:string;x:number;z:number;doorX:number;doorZ:number;bellVariant:number;resident:string};
export const villageHouses:VillageHouse[]=[
 {id:'mint',name:'Hollyhock Cottage',wall:'#cbe6dc',roof:'#2f6f62',trim:'#f4c95d',x:-28,z:-34,doorX:-28,doorZ:-28.5,bellVariant:0,resident:'The Baker Family'},
 {id:'cranberry',name:'Berrybough Lodge',wall:'#a83240',roof:'#3d2c35',trim:'#fff4dc',x:-44,z:-34,doorX:-44,doorZ:-28.5,bellVariant:1,resident:'Clara & Pip'},
 {id:'cream',name:'Snowbell Chalet',wall:'#f5ebe0',roof:'#9d2235',trim:'#1e6f5c',x:-60,z:-34,doorX:-60,doorZ:-28.5,bellVariant:2,resident:'Old Man Winter'},
 {id:'blue',name:'Starlight Villa',wall:'#b8cde8',roof:'#2c4268',trim:'#ffd166',x:-44,z:-56,doorX:-44,doorZ:-50.5,bellVariant:3,resident:'The Carol Singers'},
];

export type GiftItem={id:string;label:string;x:number;z:number;color:string;ribbon:string;reward:string};
export const hiddenPresents:GiftItem[]=[
 {id:'gift-plaza-1',label:'Ribboned Plaza Box',x:4.4,z:3.6,color:'#e63946',ribbon:'#ffd166',reward:'Candy Cane Keepsake'},
 {id:'gift-plaza-2',label:'Emerald Star Box',x:-4.2,z:2.4,color:'#1e6f5c',ribbon:'#f4f1ea',reward:'Pinecone Garland'},
 {id:'gift-workshop',label:"Santa's Secret Toy Box",x:8.5,z:-45.5,color:'#7209b7',ribbon:'#ffd166',reward:'Golden Nutcracker'},
 {id:'gift-market',label:'Market Ribbon Crate',x:-45.5,z:11.5,color:'#f77f00',ribbon:'#fff3b0',reward:'Cinnamon Bundle'},
 {id:'gift-forest',label:'Aurora Cabin Chest',x:-48,z:57,color:'#39bdf8',ribbon:'#ffe680',reward:'Northern Lights Charm'},
 {id:'gift-house',label:'Cozy Porch Surprise',x:-54,z:-27,color:'#ef4983',ribbon:'#fff4dc',reward:'Woolen Stocking'},
];

export type StarCollectible={id:string;label:string;x:number;z:number;y:number;hint:string};
export const christmasStars:StarCollectible[]=[
 {id:'star-plaza',label:'Plaza Fountain Star',x:4.6,z:15.8,y:2.1,hint:'Hovering beside the musical fountain in the Grand Plaza.'},
 {id:'star-workshop',label:'Workshop Chimney Star',x:-9.5,z:-44,y:2.4,hint:"Glowing beside Santa's Workshop courtyard."},
 {id:'star-market',label:'Market Lantern Star',x:-45.5,z:-6,y:2.5,hint:'Floating down the center of the Christmas Market lane.'},
 {id:'star-lake',label:'Frozen Lake Star',x:48,z:-10,y:2.3,hint:'Glide right out to the middle of the Frozen Lake.'},
 {id:'star-forest',label:'Reindeer Glade Star',x:-26,z:46,y:2.4,hint:'Follow the glowing lanterns into the Enchanted Snow Forest.'},
 {id:'star-cabin',label:'Secret Cabin Star',x:-41,z:62,y:2.5,hint:'Hidden near the Aurora Cabin deep in the south-west woods.'},
 {id:'star-park',label:'Overlook Deck Star',x:70,z:32,y:3.0,hint:'Check the scenic viewpoint east of the Adventure Park.'},
 {id:'star-street',label:'Cul-de-Sac Star',x:-44,z:-44,y:2.4,hint:'Twinkling between the houses on Residential Street.'},
];

export type MusicalBell={id:string;index:number;label:string;x:number;z:number;color:string};
export const musicalBells:MusicalBell[]=[
 {id:'bell-1',index:0,label:'North Bell (E)',x:-7.8,z:-5.2,color:'#f4c95d'},
 {id:'bell-2',index:1,label:'East Bell (G)',x:7.8,z:-5.2,color:'#ffcf70'},
 {id:'bell-3',index:2,label:'South Bell (C)',x:7.8,z:5.4,color:'#ffd97d'},
 {id:'bell-4',index:3,label:'West Bell (E+)',x:-7.8,z:5.4,color:'#f9dc5c'},
];

export type SnowballTarget={id:string;label:string;x:number;z:number;y:number};
export const snowballTargets:SnowballTarget[]=[
 {id:'target-1',label:'Left Bullseye',x:58,z:-18,y:1.8},
 {id:'target-2',label:'Center Bullseye',x:62,z:-10,y:2.1},
 {id:'target-3',label:'Right Bullseye',x:58,z:-2,y:1.8},
];

export type PhotoSpot={id:string;label:string;x:number;z:number;hint:string};
export const photoSpots:PhotoSpot[]=[
 {id:'photo-plaza',label:'Grand Tree Avenue',x:0,z:19,hint:'Frame the illuminated tree and countdown clock.'},
 {id:'photo-lake',label:'Frozen Lake Pier',x:29,z:-10,hint:'Capture reflections across the icy lake.'},
 {id:'photo-overlook',label:'Aurora Overlook',x:70,z:32,hint:'A sweeping panorama of the park and mountains.'},
 {id:'photo-falls',label:'Silverglass Falls',x:97,z:-37,hint:'Look north for the frozen waterfall and the moonlit ridge.'},
 {id:'photo-workshop',label:"Santa's Courtyard",x:0,z:-36,hint:'Warm glowing windows and swirling chimney smoke.'},
];

export type RaceCheckpoint={index:number;x:number;z:number;yaw:number};
export const RACE_CENTER={x:40,z:48};
export const RACE_RADII={rx:26,rz:20};
export const raceCheckpoints:RaceCheckpoint[]=Array.from({length:6},(_,i)=>{
 const t=(i/6)*Math.PI*2;
 const x=RACE_CENTER.x+Math.cos(t)*RACE_RADII.rx;
 const z=RACE_CENTER.z+Math.sin(t)*RACE_RADII.rz;
 // Tangent direction for arch orientation
 const tx=-Math.sin(t)*RACE_RADII.rx;
 const tz=Math.cos(t)*RACE_RADII.rz;
 return {index:i,x,z,yaw:Math.atan2(tx,tz)};
});

export type InitialParkedVehicle={id:string;type:VehicleType;x:number;z:number;yaw:number;color?:string};
export const parkedVehicles:InitialParkedVehicle[]=[
 {id:'parked-scooter',type:'scooter',x:8,z:22,yaw:.25},
 {id:'parked-bike',type:'bicycle',x:-8,z:22,yaw:-.25},
 {id:'parked-cruiser',type:'christmas-car',x:15,z:14,yaw:Math.PI*.65},
 {id:'parked-snowmobile',type:'snowmobile',x:24,z:2,yaw:-Math.PI/2},
 {id:'parked-sleigh',type:'sleigh',x:12,z:-39,yaw:Math.PI*.15},
 {id:'parked-carriage',type:'carriage',x:-14,z:-39,yaw:-Math.PI*.15},
 {id:'parked-roadster',type:'car',x:14,z:48,yaw:Math.PI},
];

export const villageColliders:Collider[]=[
 // Grand Plaza tree trunk, fountain, clock tower, wishing sky lantern
 {kind:'circle',x:0,z:0,r:2.6},
 {kind:'circle',x:0,z:12.5,r:3.2},
 {kind:'circle',x:11.5,z:-9,r:1.9},
 {kind:'circle',x:-5.4,z:17.5,r:0.68},
 // Santa's Workshop main hall
 {kind:'box',x:0,z:-53,hw:10.5,hd:6.2},
 // Bridge-side masonry at the two crystal cavern entrances
 ...[-13.2,9.2].flatMap(z=>[-25.6,-14.4].map(x=>({kind:'box' as const,x,z,hw:1.8,hd:.85}))),
 // Secret Aurora Cabin
 {kind:'box',x:-48,z:64,hw:5.2,hd:4.2},
 // Market stalls
 ...marketStalls.map(s=>({kind:'box' as const,x:s.x,z:s.z,hw:2.6,hd:3.1})),
 // Houses
 ...villageHouses.map(h=>({kind:'box' as const,x:h.x,z:h.z,hw:5.1,hd:4.4})),
 // Carousel core
 {kind:'circle',x:40,z:48,r:4.5},
 // North Star Shrine altar
 {kind:'circle',x:0,z:-86,r:1.8},
 // V3 Signature Landmarks
 {kind:'box',x:0,z:-105.5,hw:9.2,hd:5.8}, // Santa's Castle keep
 {kind:'circle',x:92,z:-64,r:5.5}, // Northern Lights Observatory tower
 {kind:'box',x:-82,z:10,hw:3.1,hd:2.7}, // Gingerbread cottages
 {kind:'box',x:-92,z:22,hw:3.1,hd:2.7},
 {kind:'box',x:-74,z:28,hw:3.1,hd:2.7},
 {kind:'circle',x:-88,z:6,r:2.3}, // Peppermint windmill
 {kind:'box',x:84,z:49.5,hw:4.5,hd:2.8}, // Festival Island stage
 {kind:'box',x:-4,z:78,hw:5.8,hd:4.3}, // Winter Resort Ski Lodge
 {kind:'box',x:44,z:-54,hw:11.6,hd:14.1}, // St. Nicholas Cathedral grand terrace
 {kind:'box',x:12.8,z:-50.2,hw:2.8,hd:4.2}, // Santa's Workshop east cargo annex
];

export function resolveCollisions(x:number,z:number,entityRadius:number):{x:number;z:number}{
 let rx=x,rz=z;
 for(const col of villageColliders){
  if(col.kind==='circle'){
   const dx=rx-col.x,dz=rz-col.z;
   const dist=Math.hypot(dx,dz);
   const min=col.r+entityRadius;
   if(dist<min){
    if(dist<.001){rx+=min;}
    else{const scale=min/dist;rx=col.x+dx*scale;rz=col.z+dz*scale;}
   }
  }else{
   const closestX=Math.max(col.x-col.hw,Math.min(rx,col.x+col.hw));
   const closestZ=Math.max(col.z-col.hd,Math.min(rz,col.z+col.hd));
   const dx=rx-closestX,dz=rz-closestZ;
   const dist=Math.hypot(dx,dz);
   if(dist<entityRadius){
    if(dist<.001){
     // Inside box: push out toward nearest edge
     const penLeft=Math.abs(rx-(col.x-col.hw));
     const penRight=Math.abs((col.x+col.hw)-rx);
     const penTop=Math.abs(rz-(col.z-col.hd));
     const penBottom=Math.abs((col.z+col.hd)-rz);
     const m=Math.min(penLeft,penRight,penTop,penBottom);
     if(m===penLeft)rx=col.x-col.hw-entityRadius;
     else if(m===penRight)rx=col.x+col.hw+entityRadius;
     else if(m===penTop)rz=col.z-col.hd-entityRadius;
     else rz=col.z+col.hd+entityRadius;
    }else{
     const push=(entityRadius-dist)/dist;
     rx+=dx*push;rz+=dz*push;
    }
   }
  }
 }
 // Clamp smoothly inside the mountain bowl
 const fromCenter=Math.hypot(rx,rz);
 const limit=WORLD_RADIUS-entityRadius;
 if(fromCenter>limit){
  rx=rx/fromCenter*limit;
  rz=rz/fromCenter*limit;
 }
 return {x:rx,z:rz};
}

export type VillageProgress={
 stars:string[];
 openedGifts:string[];
 deliveredHouses:string[];
 bellsRung:string[];
 snowmanStage:number; // 0..4
 miniTreeStage:number; // 0..4
 snowballHits:number;
 marketItems:string[];
 photoPostcards:string[];
 discoveries:string[];
 keepsakes:string[];
 visitedZones:VillageZoneId[];
 visitedInteriors:string[];
 dancedAtTree:boolean;
 hasDeliverySack:boolean;
 bestRaceMs:number|null;
 shrineUnlocked:boolean;
};

export const defaultProgress:VillageProgress={
 stars:[],
 openedGifts:[],
 deliveredHouses:[],
 bellsRung:[],
 snowmanStage:0,
 miniTreeStage:0,
 snowballHits:0,
 marketItems:[],
 photoPostcards:[],
 discoveries:[],
 keepsakes:[],
 visitedZones:['plaza'],
 visitedInteriors:[],
 dancedAtTree:false,
 hasDeliverySack:false,
 bestRaceMs:null,
 shrineUnlocked:false,
};

export type Achievement={id:string;title:string;icon:string;description:string;check:(p:VillageProgress)=>boolean};
export const villageAchievements:Achievement[]=[
 {id:'first-gift',title:'First Surprise',icon:'🎁',description:'Open your first wrapped present.',check:p=>p.openedGifts.length>=1},
 {id:'gift-hunter',title:'Gift Hunter',icon:'🎀',description:'Open all 6 hidden presents.',check:p=>p.openedGifts.length>=hiddenPresents.length},
 {id:'bell-ringer',title:'Bell Ringer',icon:'🔔',description:'Ring all 4 musical bells in the Plaza.',check:p=>p.bellsRung.length>=musicalBells.length},
 {id:'snowman',title:'Snowman Artist',icon:'☃️',description:'Build a complete snowman by the lake.',check:p=>p.snowmanStage>=4},
 {id:'tree-decorator',title:'Master Decorator',icon:'🎄',description:'Finish decorating the Community Tree.',check:p=>p.miniTreeStage>=4},
 {id:'helper',title:"Santa's Helper",icon:'🎅',description:'Deliver presents to all 4 houses.',check:p=>p.deliveredHouses.length>=villageHouses.length},
 {id:'sharp-snow',title:'Snowball Ace',icon:'❄️',description:'Hit 5 snowball targets at the lake.',check:p=>p.snowballHits>=5},
 {id:'racer',title:'Winter Racer',icon:'🏁',description:'Finish a lap on the Adventure Park circuit.',check:p=>p.bestRaceMs!==null},
 {id:'stars',title:'Starlight Seeker',icon:'⭐',description:'Collect all 8 magical Christmas stars.',check:p=>p.stars.length>=christmasStars.length},
 {id:'photographer',title:'Holiday Postcards',icon:'📸',description:'Take a photo at a scenic viewpoint.',check:p=>p.photoPostcards.length>=1},
 {id:'cozy',title:'Cozy Explorer',icon:'🔥',description:'Peek inside a village house interior.',check:p=>p.visitedInteriors.length>=1},
 {id:'dancer',title:'Tree Dancer',icon:'💃',description:'Dance beside the Grand Christmas Tree.',check:p=>p.dancedAtTree},
 {id:'lantern-trails',title:'Beyond the Lanterns',icon:'🏔️',description:'Find five hidden village experiences.',check:p=>p.discoveries.length>=5},
 {id:'aurora',title:'Aurora Keeper',icon:'✨',description:'Unlock the Secret North Star Shrine.',check:p=>p.shrineUnlocked},
];

const PROGRESS_KEY='wonderlaand-christmas-progress-v1';

export function loadProgress():VillageProgress{
 if(typeof window==='undefined')return defaultProgress;
 try{
  const raw=JSON.parse(localStorage.getItem(PROGRESS_KEY)||'{}');
  const arr=(v:unknown)=>Array.isArray(v)?v.filter((x):x is string=>typeof x==='string'):[];
  const num=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.floor(v))):min;
  return {
   stars:arr(raw.stars),
   openedGifts:arr(raw.openedGifts),
   deliveredHouses:arr(raw.deliveredHouses),
   bellsRung:arr(raw.bellsRung),
   snowmanStage:num(raw.snowmanStage,0,4),
   miniTreeStage:num(raw.miniTreeStage,0,4),
   snowballHits:num(raw.snowballHits,0,999),
   marketItems:arr(raw.marketItems),
   photoPostcards:arr(raw.photoPostcards),
   discoveries:arr(raw.discoveries),
   keepsakes:arr(raw.keepsakes),
   visitedZones:arr(raw.visitedZones).length?arr(raw.visitedZones) as VillageZoneId[]:['plaza'],
   visitedInteriors:arr(raw.visitedInteriors),
   dancedAtTree:!!raw.dancedAtTree,
   hasDeliverySack:!!raw.hasDeliverySack,
   bestRaceMs:typeof raw.bestRaceMs==='number'&&raw.bestRaceMs>0?raw.bestRaceMs:null,
   shrineUnlocked:!!raw.shrineUnlocked,
  };
 }catch{return defaultProgress;}
}

export function saveProgress(progress:VillageProgress){
 if(typeof window==='undefined')return;
 try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(progress));}catch{}
}
