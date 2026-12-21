import {detectZone,isOnFrozenLake,raceCheckpoints,resolveCollisions,snowballTargets,WORLD_RADIUS,type VillageProgress} from './christmas-village-data';
import {activityLength,type ActivityDefinition,type ActivityRun} from './gameplay/activities';
import {eventWeather,type WorldAudioCues} from './gameplay/events';
import type {ResidentPlan} from './gameplay/inhabitants';
import {safePoint,type GroundPose,type NavigationSurface} from './gameplay/navigation';
import type {QuestDefinition} from './gameplay/quests';
import {crossesRiver,lanes,villageEvents,villageGround} from './christmas-village-v2';
import {christmasAudio} from './christmas-audio';
import type {WorldInteraction} from './world-activities';

export const christmasWorldId='christmas-village';
export const villageStart:GroundPose={x:0,z:21,yaw:0};

export const villageSurface:NavigationSurface={
 height:villageGround,
 resolve:resolveCollisions,
 blocked(x,z,radius){
  if(Math.hypot(x,z)>WORLD_RADIUS-radius||crossesRiver(x,z))return true;
  const corrected=resolveCollisions(x,z,radius);
  return Math.hypot(corrected.x-x,corrected.z-z)>.015;
 },
};
export const villageRoutes=lanes.flatMap(lane=>lane.points.map(([x,z])=>({x,z})));

export function safeVillagePose(pose:GroundPose|null,radius=.68):GroundPose{
 if(!pose||!Number.isFinite(pose.yaw)||Math.hypot(pose.x,pose.z)>WORLD_RADIUS+1)return villageStart;
 const spot=safePoint(villageSurface,pose,radius);
 return spot?{...spot,yaw:Math.atan2(Math.sin(pose.yaw),Math.cos(pose.yaw))}:villageStart;
}

const signal=(label:string,...signals:string[])=>({label,signals});
export const villageQuests:readonly QuestDefinition[]=[
 {
  id:'missing-presents',title:"Santa’s Missing Presents",offeredBy:'santa',
  introduction:'Santa left three wrapped gifts along his route. Find them, then make the rounds on Residential Street.',
  stages:[
   [signal('Open the workshop, market and Aurora Cabin parcels','gift:gift-workshop','gift:gift-market','gift:gift-forest')],
   [signal('Take the delivery sack from the workshop porch','sack')],
   [signal('Deliver to Hollyhock Cottage, Berrybough Lodge, Snowbell Chalet and Starlight Villa','delivery:mint','delivery:cranberry','delivery:cream','delivery:blue')],
  ],
  reward:{id:'courier-outfit',label:'North Star Courier outfit'},
 },
 {
  id:'northern-lights',title:'The Secret of the Northern Lights',offeredBy:'elsie',
  introduction:'Elsie saw a light beyond the north bridge. Ask the village for clues before following it.',
  stages:[
   [signal('Talk to Maribel and Spruce','talk:maribel','talk:spruce')],
   [signal('Find the Glacier Pendant and reach Silverglass Ridge','keepsake:crystals','zone:ridge')],
   [signal('Align the telescope at the ridge observatory','observatory')],
  ],
  reward:{id:'stargazer-scarf',label:'Stargazer scarf'},
  hidden:true,
 },
 {
  id:'christmas-bakery',title:'Christmas Bakery',offeredBy:'maribel',
  introduction:'Maribel needs a batch of cookies for the night shift. Gather the ingredients and work the bakery oven.',
  stages:[
   [signal('Find flour at the bakery, spices at the market and sugar at the workshop','ingredient:flour','ingredient:spice','ingredient:sugar')],
   [signal('Bake a tray of cookies at the market oven','activity:bakery')],
   [signal('Share cookies with Elsie, Spruce and Santa','cookie:elsie','cookie:spruce','cookie:santa')],
  ],
  reward:{id:'bakery-pin',label:'Bakery ribbon'},
 },
 {
  id:'reindeer-rescue',title:'Reindeer Rescue',offeredBy:'spruce',
  introduction:'Juniper strayed past the forest lanterns. Find her and guide her past the glade, the lantern halt and Santa’s porch.',
  stages:[
   [signal('Find Juniper beyond the glade','rescued:found')],
   [signal('Guide Juniper past all three trail markers','escort:0','escort:1','escort:2')],
  ],
  reward:{id:'juniper',label:'Juniper companion'},
 },
 {
  id:'daily-trail',title:'Lantern Keeper’s Daily Trail',offeredBy:'elsie',recurring:'daily',
  introduction:'Three lantern caches are restocked each day. Start in the plaza and look for the next pin in your journal.',
  stages:[[signal('Find the three lantern caches','today:plaza','today:forest','today:park')]],
  reward:{id:'lantern-stamp',label:'Lantern Keeper’s stamp'},
 },
 {
  id:'winter-games',title:'Winter Games',offeredBy:'spruce',
  introduction:'Try the lake slalom, sled hill and scooter circuit. Each course has marked gates.',
  stages:[[signal('Finish three winter courses','activity:skate','activity:sled','activity:race')]],
  reward:{id:'winter-racer-kit',label:'Winter Racer loadout'},
 },
];

export const villageGames:readonly ActivityDefinition[]=[
 {id:'bells',title:'Echo the Bells',kind:'pattern',moves:['amber','jade','violet','amber','blue'],previewSeconds:4,
  mistakes:2,seconds:30,instructions:'Listen and watch. When the bells go quiet, play the five-note pattern. Tap the bells or press 1–4.',
  reward:{id:'bell-medal',label:'Musical bell medal'}},
 {id:'targets',title:'Snowball Range',kind:'targets',sequence:['target-2','target-1','target-3'],attempts:7,seconds:38,
  instructions:'Hit the glowing target before the next one lights up. Choose a lane and time the shot as its target crosses the center mark.',
  reward:{id:'range-medal',label:'Bullseye medal'}},
 {id:'skate',title:'Frozen Lake Slalom',kind:'route',checkpoints:['s1','s2','s3','s4'],seconds:29,
  instructions:'Skate through the lit gates in order. Release the controls early to let your skates glide into each turn.',
  reward:{id:'skating-medal',label:'Silver Skate medal'}},
 {id:'sled',title:'Lantern Hill Sled Run',kind:'route',checkpoints:['h1','h2','h3','h4'],seconds:12,
  instructions:'The sled moves downhill on its own. Steer left and right through each lit gate before reaching the foot of the hill.',
  reward:{id:'sled-medal',label:'Downhill lantern medal'}},
 {id:'race',title:'Scooter Circuit',kind:'route',checkpoints:['r1','r2','r3','r4','r5','r0'],seconds:95,
  instructions:'Drive through the lit arches in order and return to the start. The timer starts when you take control.',
  reward:{id:'race-medal',label:'North Star racing medal'}},
 {id:'toy',title:'Toy Train Assembly',kind:'assembly',slots:[
  {id:'Chassis',part:'Wood base'},{id:'Axles',part:'Wheel set'},{id:'Cab',part:'Cab shell'},{id:'Stack',part:'Brass chimney'},
 ],mistakes:2,seconds:32,instructions:'Drag a part to its matching slot, or select a part and tap the slot. Fit all four pieces.',
  reward:{id:'train-toy',label:'Handmade toy locomotive'}},
 {id:'wrap',title:'Workshop Wrapping Table',kind:'assembly',slots:[
  {id:'Foundation',part:'Gift box'},{id:'Cover',part:'Wrapping paper'},{id:'Knot',part:'Ribbon'},{id:'Address',part:'Gift tag'},
 ],mistakes:2,seconds:30,instructions:'Match the packaging pieces to their slots. The workshop grades the finished parcel.',
  reward:{id:'wrapped-keepsake',label:'Gold-ribbon keepsake'}},
 {id:'decorate',title:'Tree Trimming',kind:'assembly',slots:[
  {id:'Crown',part:'Star'},{id:'Upper branches',part:'Glass bauble'},{id:'Middle branches',part:'Garland'},{id:'Trunk',part:'Tree skirt'},
 ],mistakes:2,seconds:38,instructions:'Place each decoration where it belongs. Completing the design also dresses the community tree.',
  reward:{id:'tree-ornament',label:'Community tree ornament'}},
 {id:'bakery',title:'Gingerbread Oven',kind:'timing',stages:[
  {cue:'Roll the dough',center:.3,width:.28},{cue:'Press the cutter',center:.68,width:.25},{cue:'Pull the tray',center:.51,width:.23},
 ],period:2.1,mistakes:3,seconds:27,instructions:'Work the oven when the needle enters the warm band. Repeat for the dough, cutter and tray.',
  reward:{id:'cookie-recipe',label:'Maribel’s gingerbread recipe'}},
];

export const gamesById=new Map(villageGames.map(game=>[game.id,game]));
export function validVillageRun(run:ActivityRun|null){
 if(!run)return null;
 const game=gamesById.get(run.id);
 if(!game||run.elapsed>=game.seconds||run.step>=activityLength(game)||run.score!==run.step*100)return null;
 if(game.kind==='assembly'&&(run.filled.length!==run.step||run.filled.some(id=>!game.slots.some(slot=>slot.id===id))))return null;
 if(game.kind!=='assembly'&&run.filled.length)return null;
 return run;
}

export const routeGates:Record<string,readonly {id:string;x:number;z:number;reach:number}[]>={
 skate:[{id:'s1',x:47,z:-17,reach:2.35},{id:'s2',x:53,z:-12,reach:2.35},{id:'s3',x:48,z:-6,reach:2.35},{id:'s4',x:42,z:-3,reach:2.35}],
 sled:[{id:'h1',x:10,z:61,reach:2.75},{id:'h2',x:12,z:55,reach:2.75},{id:'h3',x:10,z:49,reach:2.75},{id:'h4',x:7,z:43,reach:2.75}],
 race:raceCheckpoints.map(checkpoint=>({...checkpoint,id:'r'+checkpoint.index,reach:5.5})),
};

export const villageStations=[
 {id:'game:bells',x:4,z:21,reach:2.8,label:'Play Echo the Bells',icon:'♪'},
 {id:'game:targets',x:50,z:-9.5,reach:3,label:'Start Snowball Range',icon:'❄'},
 {id:'game:skate',x:40,z:-18,reach:3,label:'Start the ice slalom',icon:'⛸'},
 {id:'game:sled',x:10,z:66.5,reach:3,label:'Start the sled run',icon:'🛷'},
 {id:'game:toy',x:12.5,z:-45,reach:2.8,label:'Assemble a toy train',icon:'⚙'},
 {id:'game:wrap',x:-5.2,z:-42.4,reach:3.1,label:'Use the wrapping table',icon:'🎁'},
 {id:'game:decorate',x:-11.5,z:10.5,reach:2.7,label:'Try tree trimming',icon:'✦'},
 {id:'game:bakery',x:-46.5,z:7.5,reach:2.8,label:'Use Maribel’s oven',icon:'🍪'},
] as const satisfies readonly WorldInteraction[];

export const expeditionObjects=[
 {id:'ingredient:flour',x:-43.2,z:4.2,reach:2.7,label:'Pick up the flour',icon:'◇'},
 {id:'ingredient:spice',x:-49.6,z:-8,reach:2.7,label:'Pick up the winter spices',icon:'◇'},
 {id:'ingredient:sugar',x:6.7,z:-44.8,reach:2.6,label:'Pick up the sugar',icon:'◇'},
 {id:'today:plaza',x:-6.2,z:20.1,reach:2.7,label:'Open the plaza cache',icon:'✦'},
 {id:'today:forest',x:-29.7,z:43,reach:2.7,label:'Open the forest cache',icon:'✦'},
 {id:'today:park',x:27,z:44,reach:2.7,label:'Open the park cache',icon:'✦'},
 {id:'observatory',x:102.5,z:-53.3,reach:3.5,label:'Align the observatory telescope',icon:'✦'},
] as const satisfies readonly WorldInteraction[];

export const rescueHome={x:-43.5,z:56.5,yaw:0};
export const escortTrail=[
 {x:-27.2,z:44.1,label:'Reindeer glade'},
 {x:-11.3,z:22.7,label:'Lantern Halt'},
 {x:1,z:-39.4,label:'Workshop porch'},
] as const;

export const residents=[
 {
  id:'elsie',name:'Elsie',avatar:7,home:{x:-6,z:-13.5},shelter:{x:-9,z:-20},festival:{x:-6,z:4},
  period:105,stops:[{from:0,point:{x:-6,z:-13.5},role:'work'},{from:39,point:{x:7.8,z:18},role:'rest'},{from:74,point:{x:-8,z:-9},role:'festive'}],
  lines:{work:'I keep the clock wound and the plaza lanterns lit.',rest:'There is a good view of the moon from this bench.',festive:'When the music starts, there is room beside the tree.',shelter:'The frost will pass. Follow the lamps if you head out.',greet:'Good evening. The north bridge is worth a walk.',walk:'Come along if you are headed to the plaza.'},
 },
 {
  id:'maribel',name:'Maribel',avatar:2,home:{x:-45,z:4},shelter:{x:-47,z:1},festival:{x:-7,z:8},
  period:115,stops:[{from:0,point:{x:-45,z:4},role:'work'},{from:49,point:{x:-44,z:-13},role:'rest'},{from:80,point:{x:-47,z:3},role:'work'}],
  lines:{work:'I have a fresh tray on the counter and ginger by the spoon.',rest:'Hot cocoa first. Recipes can wait one minute.',festive:'I brought a few extra cookies for the carolers.',shelter:'The oven is warm. Let the wind blow itself out.',greet:'Good to see you. Take the lane between the market stalls.',walk:'I’m headed back to check on the oven.'},
 },
 {
  id:'spruce',name:'Spruce',avatar:3,home:{x:10.5,z:-44},shelter:{x:8,z:-44.7},festival:{x:7,z:-5},
  period:106,stops:[{from:0,point:{x:10.5,z:-44},role:'work'},{from:44,point:{x:17,z:-32},role:'rest'},{from:72,point:{x:8,z:-42},role:'work'}],
  lines:{work:'The toy train needs its wheels centered before it leaves the bench.',rest:'The express should be along soon. I count the chimes.',festive:'Santa gave us time off to hear the bells.',shelter:'I tied down the gift sacks before the wind picked up.',greet:'Evening! Santa sent me to look for Juniper.',walk:'I’m checking the parcel route before the next departure.'},
 },
] as const satisfies readonly (ResidentPlan&{id:string;name:string;avatar:number;lines:Record<string,string>})[];

export const villageEventSchedule={
 sleigh:{...villageEvents.sleigh,label:'Santa’s flyover'},
 gathering:{...villageEvents.gathering,label:'Carols at the grand tree'},
 bells:{...villageEvents.bells,label:'Clock tower bells'},
 parade:{...villageEvents.parade,label:'Lantern parade'},
 aurora:{...villageEvents.aurora,label:'Northern lights'},
 fireworks:{...villageEvents.fireworks,label:'Fireworks'},
 storm:{...villageEvents.storm,label:'Snow squall'},
 gift:{...villageEvents.gift,label:'Courier gift hunt'},
 train:{start:0,duration:4,period:14,label:'Express boarding'},
};

export const villageWeather=(elapsed:number)=>eventWeather(elapsed,villageEventSchedule.storm);
export const villageCues:WorldAudioCues={
 note:(index,x,z)=>christmasAudio.playBell(index,x,z),
 greeting:()=>christmasAudio.playGreeting(),
 reward:()=>christmasAudio.playCelebrate(),
};

export const bellPads=['amber','jade','violet','blue'] as const;
export const bellLabels={amber:'Amber',jade:'Jade',violet:'Violet',blue:'Blue'};
export const targetLanes=[{...snowballTargets[0],label:'Left lane'},{...snowballTargets[1],label:'Center lane'},{...snowballTargets[2],label:'Right lane'}];

export function targetMotion(id:string,run:ActivityRun|null){
 if(!run||run.id!=='targets'||run.phase!=='running')return 0;
 return Math.sin(run.elapsed*2.6+targetLanes.findIndex(lane=>lane.id===id)*1.4)*1.55;
}

export function villageProgressFacts(progress:VillageProgress){
 return [
  ...progress.openedGifts.map(id=>'gift:'+id),
  ...progress.deliveredHouses.map(id=>'delivery:'+id),
  ...progress.keepsakes.map(id=>'keepsake:'+id),
  ...progress.visitedZones.map(id=>'zone:'+id),
  ...(progress.hasDeliverySack?['sack']:[]),
 ];
}

export function inCourse(id:string,x:number,z:number,vehicle:boolean){
 if(id==='skate')return !vehicle&&isOnFrozenLake(x,z);
 if(id==='race')return vehicle;
 if(id==='sled')return !vehicle;
 return true;
}

export function checkpointAt(x:number,z:number,yaw:number):GroundPose|null{
 return villageSurface.blocked(x,z,.68)||!Number.isFinite(yaw)?null:{x,z,yaw};
}

export function villageSpawn(zoneId:string){
 const near=zoneId==='ridge'?{x:97,z:-37,yaw:.49}:villageStart;
 return detectZone(near.x,near.z).id===zoneId?near:villageStart;
}
