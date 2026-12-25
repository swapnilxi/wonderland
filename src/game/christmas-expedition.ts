import {readLocal,record,writeLocal} from './gameplay/local-save';

export const styles=['Scenic','Adventure','Mystery','Surprise'] as const;
export const durations={Short:84,Regular:360,Extended:600} as const;
export type JourneyStyle=typeof styles[number];
export type JourneyDuration=keyof typeof durations;
export type Phase='outbound'|'pole'|'return';

export const cars=[
 {id:'passenger',name:'Grand Passenger',trim:'#9c4150',prop:'Window seat'},
 {id:'cafe',name:'Chocolate Car',trim:'#2a766d',prop:'Cocoa counter'},
 {id:'toys',name:'Mechanical Toy Car',trim:'#b65c30',prop:'Toy workbench'},
 {id:'post',name:'Christmas Post Office',trim:'#315e90',prop:'Sorting desk'},
 {id:'library',name:'Secret Library',trim:'#6f4b87',prop:'Book cabinet'},
 {id:'observatory',name:'Observatory',trim:'#396782',prop:'Telescope'},
 {id:'celebration',name:'Celebration Car',trim:'#9c345d',prop:'Dance floor'},
 {id:'engine',name:'Locomotive',trim:'#b07040',prop:'Lanternline controls'},
] as const;
export type Car=typeof cars[number]['id'];

export const regions={
 village:{name:'Christmas Village',sky:'#192843',snow:'#b9cfe1',glow:'#f5bc77',note:'The village lamps disappear behind the very last carriage.'},
 forest:{name:'Whispering Forest',sky:'#141e34',snow:'#9fb7d1',glow:'#75dac0',note:'A silver fox is keeping pace in the lantern pines.'},
 crystal:{name:'Crystal Mountain Tunnel',sky:'#10162f',snow:'#303c61',glow:'#ab91f5',note:'Listen for ice falling behind the crystal walls.'},
 bridge:{name:'The Skybridge',sky:'#375179',snow:'#93b4d2',glow:'#f8baab',note:'The railway crosses above the cloud floor.'},
 lake:{name:'Frozen Mirror Lake',sky:'#182b4c',snow:'#8ab9d3',glow:'#82e4e9',note:'The lake holds a second sky beneath the ice.'},
 wishes:{name:'Valley of Wishes',sky:'#252444',snow:'#9eaed0',glow:'#ffd077',note:'Lanterns from the winter villages drift beside the track.'},
 midnight:{name:'Midnight Station',sky:'#292b42',snow:'#b7bcdb',glow:'#edbf96',note:'A small lamplit platform shows between two snowbanks.'},
 aurora:{name:'Northern Lights Kingdom',sky:'#101f3b',snow:'#9fbbdc',glow:'#76f1c1',note:'Follow the green ribbon to the final tunnel.'},
 pole:{name:'North Pole',sky:'#1a2d53',snow:'#aac4de',glow:'#ffc87a',note:'The North Pole windows shine below the train.'},
} as const;
export type Region=keyof typeof regions;
const outbound:readonly Region[]=['village','forest','crystal','bridge','lake','wishes','midnight','aurora','pole'];
const inbound:readonly Region[]=['pole','aurora','lake','bridge','wishes','crystal','forest','midnight','village'];
export const symbols=['Comet','Fir','Lantern','Crown','Fox','Moon'] as const;

export const companions={
 wren:{name:'Iona Wren',role:'Conductor',color:'#163d53',hat:'captain',line:'I take the long way home. There is usually someone on that road who could use a light.'},
 fenn:{name:'Pip Fenn',role:'Inventor',color:'#a54942',hat:'beanie',line:'I made a clock that runs on cocoa steam. It only tells the time when you are thirsty.'},
 moss:{name:'Aunt Rowan Moss',role:'Storyteller',color:'#734067',hat:'beret',line:'The railway keeps its best stories folded in the quiet between stations.'},
 nila:{name:'Nila Spindle',role:'Toy maker',color:'#127669',hat:'elf',line:'I leave one tooth slightly different in every gear. That is how I know who made it.'},
 orin:{name:'Orin Glass',role:'Astronomer',color:'#4b649a',hat:'wizard',line:'Three lights make a pattern. What matters is the order in which you notice them.'},
 juniper:{name:'Juniper',role:'Snow fox',color:'#ad5842',hat:'none',line:'Juniper leaves two pawprints in the frost and waits for you to follow.'},
} as const;
export type Companion=keyof typeof companions;
export const companionCars:Record<Companion,Car>={wren:'engine',fenn:'toys',moss:'passenger',nila:'cafe',orin:'observatory',juniper:'library'};

export const polePlaces=[
 {id:'terminal',name:'Grand Terminal',x:0,z:19,kind:'terminal',detail:'The lantern clock above the platform is always two minutes early.'},
 {id:'square',name:'Celebration Square',x:0,z:0,kind:'square',detail:'Choose the light that will open tonight’s celebration.'},
 {id:'residence',name:'Santa’s Residence',x:0,z:-25,kind:'residence',detail:'Santa keeps a chair by the fireside for every visitor.'},
 {id:'factory',name:'Toy Foundry',x:-21,z:-14,kind:'factory',detail:'Choose a gear and bring a miniature production line to life.'},
 {id:'sanctuary',name:'Reindeer Sanctuary',x:-23,z:16,kind:'sanctuary',detail:'The reindeer gather when you ring the feeding bell.'},
 {id:'mail',name:'Northern Post Office',x:21,z:-13,kind:'mail',detail:'Sort a letter onto the return train for its last leg home.'},
 {id:'homes',name:'Elf Lantern Quarter',x:-22,z:0,kind:'homes',detail:'Leave a light on in the neighborhood window.'},
 {id:'market',name:'Christmas Market',x:20,z:1,kind:'market',detail:'Browse ornaments, warm scarves, and model engines.'},
 {id:'ice',name:'Ice Exhibition',x:12,z:18,kind:'ice',detail:'Turn the colored lamps to reveal a fox inside the sculpture.'},
 {id:'clock',name:'Wish Clock Tower',x:22,z:-22,kind:'clock',detail:'The clock tells the time in constellations.'},
 {id:'museum',name:'Snow Globe Museum',x:-10,z:-25,kind:'museum',detail:'Shake a miniature version of the valley and watch the snow settle.'},
 {id:'candy',name:'Candy Factory',x:21,z:14,kind:'candy',detail:'Set three peppermint pieces along the sugar belt.'},
 {id:'lookout',name:'Aurora Observatory',x:11,z:-25,kind:'lookout',detail:'The rooftop telescope is angled toward the last green arc.'},
 {id:'parade',name:'Parade Promenade',x:-11,z:12,kind:'parade',detail:'Walk the route where the new star will be carried tonight.'},
] as const;
export type PolePlace=typeof polePlaces[number]['id'];

type Mood='gentle'|'mystery'|'adventure';
type Encounter={id:string;title:string;mood:Mood;car:Car;lead:Companion;setup:string;pieces:readonly string[];solo:string;together:string};
function encounter(id:string,title:string,mood:Mood,car:Car,lead:Companion,setup:string,pieces:readonly string[],solo:string,together:string):Encounter{
 return {id,title,mood,car,lead,setup,pieces,solo,together};
}
export const encounters=[
 encounter('brass-box','The Unclaimed Brass Box','mystery','library','moss','Someone left a locked box marked with three library symbols.',['Key','Feather','Moon'],'The box contains a brass bookmark.','Rowan takes the forgotten borrower’s note.'),
 encounter('dim-garland','When the Garland Went Quiet','gentle','celebration','fenn','The dancing garland lost its color. Restore the lights in their original order.',['Ivory','Mint','Gold'],'The whole carriage glows.','Pip learns how to wire the garland without a clock.'),
 encounter('globe-map','The Snow Globe Map','mystery','toys','nila','A snow globe shows a little cottage when three mechanisms are turned.',['Winder','Bell','Mirror'],'A cottage appears in the globe.','Nila draws the cottage into the railway journal.'),
 encounter('owl-post','The Mechanical Owl','adventure','post','fenn','A clockwork owl carries three loose parts of an urgent letter.',['Seal','Address','Ribbon'],'The owl lands at the right window.','Pip gives the owl a tiny scarf for the rest of its shift.'),
 encounter('elf-parcels','Parcels on the Wrong Shelf','adventure','post','nila','The letter elves mixed up three luggage tags. Check the dispatch list.',['Toy Foundry','Market','Grand Terminal'],'The dispatch drawer clicks shut.','Nila radios the elves that the parcels are safely on board.'),
 encounter('storm-signal','Signals Through the Snow','adventure','engine','wren','A gentle whiteout hides the approach lights. Light the fantasy beacons in order.',['Near lamp','Bridge lamp','Far lamp'],'The village beacons shine through the snow.','Iona adds a note to the storm chart for the morning crew.'),
 encounter('lost-letter','The Letter Under the Seat','gentle','passenger','moss','A passenger remembers an envelope by three details. Check the clues.',['Green paper','Wax fir','Twine bow'],'The envelope returns to its pocket.','Rowan reads the passenger a short story while they wait.'),
 encounter('toy-parade','Runaway Toy Parade','adventure','toys','nila','Three toys are rolling out of the cabinet. Turn them toward the repair bench.',['Duck','Tin drummer','Wooden hare'],'The toys tuck themselves back into line.','Nila lets the drummer lead the workshop parade.'),
 encounter('comet-line','The Traveling Constellation','mystery','observatory','orin','A new constellation is slowly moving past the window. Trace its lights.',['Comet','Fox','Crown'],'The telescope records the shape.','Orin names the shape for tonight’s passengers.'),
 encounter('fox-trail','Juniper’s Trail','adventure','observatory','juniper','Juniper sets down a trail of small things lost in the forest. Follow it in order.',['Bristle','Silver leaf','Hazelnut'],'Juniper brings a lantern back to its tree.','Juniper curls up by the warm window.'),
 encounter('cocoa-rush','Three Cups at Once','adventure','cafe','nila','A group of late passengers needs the café’s signature order.',['Dark chocolate','Whipped cream','Cinnamon'],'The café catches its breath.','Nila keeps a fourth cup warm for the conductor.'),
 encounter('shelf-door','The Door in the Bookshelf','mystery','library','orin','A hidden compartment opens when three book spines line up.',['Winter Atlas','Bell Almanac','Book of Birds'],'The compartment reveals a missing illustration.','Orin files the illustration under Tonight.'),
 encounter('empty-seat','The Unoccupied Seat','mystery','passenger','moss','Someone left a seat ticket, a scarf, and a penciled farewell. Match the details.',['Seat seven','Blue wool','Last stop'],'The fare was paid for a future passenger.','Rowan leaves the seat light on.'),
 encounter('crystal-echo','The Crystal Echo','mystery','observatory','orin','Three crystal colors repeat in the tunnel window. Record their order.',['Violet','Blue','Pearl'],'The echo leaves a little prism.','Orin adds the echo to the night’s star chart.'),
 encounter('carriage-garden','A Garden on Rails','gentle','celebration','fenn','Three bulbs start growing in the windowsill. Turn on their lamps.',['Fern','Ivy','Snowdrop'],'Snowdrops open beneath the reading lights.','Pip promises to water the window garden on the way back.'),
 encounter('ginger-cookie','The Gingerbread Mix-Up','gentle','cafe','nila','The crew’s cookie decorations came apart. Rebuild the design.',['Icing','Berry button','Mint hat'],'The smallest cookie gets the biggest hat.','Nila gives the decorated cookie to a shy passenger.'),
 encounter('pendulum','A Clock With a Long Pause','mystery','toys','fenn','A tiny station clock is missing its rhythm. Set its three pieces.',['Spring','Pendulum','Face'],'The clock runs a little slow on purpose.','Pip sets the clock to the time this train left.'),
 encounter('bridge-view','Above the Clouds','gentle','observatory','wren','The conductor asks you to identify three landmarks above the cloud floor.',['Viaduct','Falls','Lantern peak'],'You have a new note for the travel journal.','Iona marks the best window seat on your ticket.'),
 encounter('fox-library','The Fox’s Library Card','mystery','library','juniper','Juniper wants three books put back before anyone notices.',['Tracks in Snow','Hibernation','The North Wind'],'The librarian finds all three books on the shelf.','Juniper gets a card with a tiny paw painted on it.'),
 encounter('last-light','A Light for a Late Guest','gentle','passenger','moss','A passenger asks you to prepare a quiet window seat.',['Curtain','Reading lamp','Folded blanket'],'The seat is ready when the guest arrives.','Rowan leaves a slim book beside the blanket.'),
 encounter('misplaced-wish','Wish Without an Address','gentle','post','moss','A fictional winter wish has three clues and no destination.',['Lake','Boat house','First lantern'],'The wish is routed to the right village.','Rowan adds a drawing of the lake to the envelope.'),
 encounter('falling-star','A Star in the Window','mystery','observatory','orin','A shooting star leaves three reflected shapes. Match the order.',['Fir','Comet','Lantern'],'The chart keeps a trace of the reflection.','Orin shares a clue about the missing Christmas star.'),
 encounter('frothy-cups','The Foamy Cup Trial','adventure','cafe','fenn','Pip wants a cup to test a new milk frother. Follow the recipe.',['Milk chocolate','Vanilla','Marshmallows'],'The froth settles into a little peak.','Pip decides the machine is better at cocoa than clocks.'),
 encounter('engine-ribbons','Ribbons for the Return','gentle','engine','wren','Choose the three ribbons that belong on the return lanterns.',['Plum','Silver','Evergreen'],'The lanterns wear their winter colors.','Iona ties a spare ribbon around your ticket.'),
 encounter('dance-floor','A Dance for the Quiet Car','adventure','celebration','nila','The dancers want three simple cues to learn together.',['Step','Turn','Clap'],'Passengers find the rhythm together.','Nila invents a slower turn so everyone can join.'),
 encounter('feather','A Feather at Midnight','mystery','post','orin','A feather fell from the midnight postal sack. Trace its route.',['Siding','Clock','Moon mailbox'],'You trace its path to a small station.','Orin records a second train on the midnight page.'),
 encounter('thanks','The Thank-You Parcel','gentle','toys','moss','A small parcel needs three finishing touches before it goes home.',['Carved star','Paper','Green ribbon'],'The parcel is wrapped and ready.','Rowan addresses it to the passengers of the next train.'),
] as const;
export const encounterById=new Map(encounters.map(item=>[item.id,item]));
export const gifts=['Snow globe','Golden ornament','Winter scarf','Northern compass','Miniature locomotive','Juniper companion','Wish lantern'] as const;
export type Keepsake=typeof gifts[number];
export const roofTasks={
 lanterns:{title:'Restore the Star Lanterns',items:['West lantern','North lantern','East lantern']},
 wishes:{title:'Collect the Lost Christmas Wishes',items:['Silver wish','Rose wish','Gold wish']},
 fox:{title:'Guide Juniper',items:['Pawprint','Forest bell','Warm lantern']},
 reindeer:{title:'Photograph a Celestial Reindeer',items:['Antler glint','Hoof mark','Celestial viewpoint']},
 compass:{title:'Repair the Northern Compass',items:['Needle','Glass cap','Star magnet']},
 rings:{title:'A Flight of Floating Rings',items:['Copper ring','Silver ring','Gold ring']},
} as const;
export type RoofTask=keyof typeof roofTasks;

type Mission={id:string;withFriend:boolean;step:number};
export type TravelPhoto={id:string;caption:string;image:string};
export type Ticket={number:number;seed:number;date:string;style:JourneyStyle;duration:JourneyDuration;places:string[];events:string[];missed:string[];punches:string[];photos:TravelPhoto[];friends:Companion[];ending:'relit'|'lanterns';gift:Keepsake|null};
export type Expedition={
 id:number;seed:number;date:string;style:JourneyStyle;duration:JourneyDuration;phase:Phase;elapsed:number;
 car:Car; dock:'midnight'|null; detour:boolean; arrivalSeen:boolean; companion:Companion|null;
 itinerary:[string[],string[]];completed:string[];declined:string[];mission:Mission|null;
 discovered:string[];clues:Car[];starRestored:boolean;friends:Companion[];tokens:string[];
 rooftop:{task:RoofTask;step:number}|null;gift:Keepsake|null;photos:TravelPhoto[];
};
export type ExpeditionSave={active:Expedition|null;tickets:Ticket[];inventory:Keepsake[];launched:number};
const blank:ExpeditionSave={active:null,tickets:[],inventory:[],launched:0};
const key='wonderland-lanternline-v1';
export const privateJourneyKey='wonderland-lanternline-private-v1';
export type PrivateMessages={wishes:string[];postcards:string[]};

export function seeded(seed:number){
 let state=seed>>>0;
 return ()=>{
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  return state/4294967296;
 };
}
const mix=(seed:number,offset:number)=>(seed^Math.imul(offset,0x9e3779b9))>>>0;
function chooseEvents(seed:number,style:JourneyStyle,duration:JourneyDuration,recent:Set<string>,already:Set<string>,companion:Companion|null){
 const random=seeded(seed);
 const weight:Record<JourneyStyle,Record<Mood,number>>={
  Scenic:{gentle:2.8,mystery:.85,adventure:.65},Adventure:{gentle:.8,mystery:1.3,adventure:2.7},
  Mystery:{gentle:.75,mystery:3.2,adventure:1.1},Surprise:{gentle:1.3,mystery:1.3,adventure:1.3},
 };
 const count=duration==='Short'?3:duration==='Regular'?4:5;
 return encounters.filter(event=>!already.has(event.id)).map(event=>{
  const preference=weight[style][event.mood]*(event.lead===companion?1.3:1);
  const tiebreak=-Math.log(Math.max(Number.EPSILON,random()))/preference;
  return {id:event.id,score:(recent.has(event.id)?100:0)+tiebreak};
 }).sort((a,b)=>a.score-b.score).slice(0,count).map(item=>item.id);
}

export function startExpedition(save:ExpeditionSave,style:JourneyStyle,duration:JourneyDuration,seed:number,date:string,companion:Companion|null=null):ExpeditionSave{
 const recent=new Set(save.tickets.slice(-3).flatMap(ticket=>[...ticket.events,...ticket.missed]));
 const outward=chooseEvents(mix(seed,1),style,duration,recent,new Set(),companion);
 const home=chooseEvents(mix(seed,2),style,duration,recent,new Set(outward),companion);
 const id=save.launched+1;
 return {...save,launched:id,active:{id,seed:seed>>>0,date,style,duration,phase:'outbound',elapsed:0,
  car:'passenger',dock:null,detour:false,arrivalSeen:false,companion,
  itinerary:[outward,home],completed:[],declined:[],mission:null,discovered:['Christmas Village'],
  clues:[],starRestored:false,friends:[],tokens:[],rooftop:null,gift:null,photos:[]}};
}

export function routeAt(run:Expedition,elapsed=run.elapsed){
 const route=run.phase==='return'?inbound:outbound;
 const duration=durations[run.duration];
 const fraction=run.phase==='pole'?1:Math.min(1,Math.max(0,elapsed/duration));
 const progress=Math.min(route.length-Number.EPSILON*route.length,fraction*route.length);
 const index=Math.floor(progress);
 const region=route[index];
 const direction=run.phase==='return'?-1:1;
 return {region,next:route[Math.min(index+1,route.length-1)],previous:route[Math.max(0,index-1)],
  fraction,index,segment:progress-index,duration,direction,remaining:Math.max(0,duration-elapsed)};
}
export const midnightAvailable=(run:Expedition)=>run.detour||seeded(mix(run.seed,8))()>.45;
export function encounterOffer(run:Expedition,elapsed=run.elapsed){
 if(run.phase==='pole'||run.dock||run.mission)return null;
 const list=run.itinerary[run.phase==='return'?1:0];
 const fraction=elapsed/durations[run.duration];
 const id=list.find((item,index)=>fraction>=.14+index*.16&&!run.completed.includes(item)&&!run.declined.includes(item));
 return id?encounterById.get(id)??null:null;
}
const add=<T>(items:T[],value:T):T[]=>items.includes(value)?items:[...items,value];
export const discover=(run:Expedition,name:string)=>({...run,discovered:add(run.discovered,name)});
export function advanceClock(save:ExpeditionSave,elapsed:number):ExpeditionSave{
 const run=save.active;
 if(!run||run.phase==='pole'||run.dock||!Number.isFinite(elapsed)||elapsed<=run.elapsed)return save;
 const end=durations[run.duration];
 const before=routeAt(run);
 const after=routeAt(run,elapsed);
 const route=run.phase==='return'?inbound:outbound;
 let next:Expedition={...run,elapsed:Math.min(elapsed,end)};
 for(const region of route.slice(before.index,after.index+1)){
  if(region!=='midnight')next=discover(next,regions[region].name);
 }
 if(elapsed<end)return {...save,active:next};
 if(run.phase==='outbound')return {...save,active:{...next,phase:'pole',arrivalSeen:false}};
 return finishExpedition(save,next);
}
export function finishExpedition(save:ExpeditionSave,run:Expedition):ExpeditionSave{
 const ticket:Ticket={number:run.id,seed:run.seed,date:run.date,style:run.style,duration:run.duration,places:run.discovered,
  events:run.completed,missed:run.itinerary.flat().filter(id=>!run.completed.includes(id)),punches:punches(run),photos:run.photos,
  friends:run.friends,ending:run.starRestored?'relit':'lanterns',gift:run.gift};
 return {...save,active:null,tickets:[...save.tickets.slice(-19),ticket]};
}
export function solveStep(run:Expedition,choice:string):Expedition{
 const mission=run.mission,event=mission&&encounterById.get(mission.id);
 if(!mission||!event||run.car!==event.car)return run;
 const order=mission.withFriend?event.pieces.slice().reverse():event.pieces;
 if(choice!==order[mission.step])return run;
 if(mission.step+1<order.length)return {...run,mission:{...mission,step:mission.step+1}};
 return {...run,mission:null,completed:add(run.completed,event.id),friends:mission.withFriend?add(run.friends,event.lead):run.friends};
}

export function constellation(run:Expedition){
 const random=seeded(mix(run.seed,44));
 const choices=[...symbols];
 return Array.from({length:3},()=>choices.splice(Math.floor(random()*choices.length),1)[0]);
}
export function clueCars(run:Expedition):Car[]{
 const random=seeded(mix(run.seed,19)), pool:Car[]=['passenger','toys','post','library','observatory'];
 return Array.from({length:3},()=>pool.splice(Math.floor(random()*pool.length),1)[0]);
}
export function clueFor(run:Expedition,car:Car){
 const index=clueCars(run).indexOf(car);
 return index<0?null:{symbol:constellation(run)[index],index};
}
export function punches(run:Expedition){
 return ['Departure',...(run.completed.length?['Companion']:[]),...(run.tokens.some(token=>token.startsWith('deck:'))?['Sky deck']:[]),
  ...(run.clues.length===3?['Star chart']:[]),...(run.phase!=='outbound'?['North Pole']:[]),...(run.starRestored?['Relit star']:[])];
}
export function chooseGift(run:Expedition,memory:string):Keepsake{
 if(run.starRestored)return 'Golden ornament';
 if(memory==='Juniper'||run.friends.includes('juniper'))return 'Juniper companion';
 if(memory==='The workshop'||run.tokens.some(token=>token.startsWith('toy')))return 'Miniature locomotive';
 if(memory==='The sky deck'||run.tokens.some(token=>token.startsWith('deck:')))return 'Northern compass';
 if(memory==='The wish lanterns')return 'Wish lantern';
 if(memory==='The passengers'||run.friends.length>=2)return 'Winter scarf';
 return 'Snow globe';
}

const strings=(value:unknown,max=80)=>Array.isArray(value)?value.filter((item):item is string=>typeof item==='string').slice(0,max).map(item=>item.slice(0,100)):[];
const photos=(value:unknown):TravelPhoto[]=>Array.isArray(value)?value.flatMap(raw=>{
 const item=record(raw);
 if(typeof item.id!=='string'||typeof item.caption!=='string'||typeof item.image!=='string'||item.image.length>100000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(item.image))return [];
 return [{id:item.id.slice(0,64),caption:item.caption.slice(0,100),image:item.image}];
}).slice(-3):[];
const carIds=cars.map(car=>car.id) as readonly string[];
const friend=(value:unknown):value is Companion=>typeof value==='string'&&Object.hasOwn(companions,value);
const keepsake=(value:unknown):value is Keepsake=>(gifts as readonly unknown[]).includes(value);
const styleOf=(value:unknown):JourneyStyle=>styles.find(item=>item===value)??'Surprise';
const durationOf=(value:unknown):JourneyDuration=>Object.keys(durations).find(item=>item===value) as JourneyDuration||'Short';
const num=(value:unknown,fallback=0)=>typeof value==='number'&&Number.isFinite(value)?value:fallback;
const dateOf=(value:unknown)=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)?value:'';
const eventIds=(value:unknown)=>strings(value,encounters.length).filter(id=>encounterById.has(id));
const textOf=(value:unknown)=>typeof value==='string'?value.slice(0,320):'';

export function readExpedition(){
 return readLocal(key,raw=>{
  const base=record(raw),row=record(base.active);
  let active:Expedition|null=null;
  const id=Math.floor(num(row.id)),date=dateOf(row.date);
  if(id>0&&date){
   const duration=durationOf(row.duration),seed=num(row.seed)>>>0,chart=Array.isArray(row.itinerary)?row.itinerary:[];
   const candidate=record(row.mission),event=typeof candidate.id==='string'?encounterById.get(candidate.id):undefined;
   const deck=record(row.rooftop),task=Object.keys(roofTasks).find(item=>item===deck.task) as RoofTask|undefined;
   active={id,date,seed,style:styleOf(row.style),duration,phase:row.phase==='pole'||row.phase==='return'?row.phase:'outbound',
    elapsed:Math.min(durations[duration],Math.max(0,num(row.elapsed))),car:carIds.includes(String(row.car))?row.car as Car:'passenger',
    dock:row.dock==='midnight'?'midnight':null,detour:row.detour===true,arrivalSeen:row.arrivalSeen===true,companion:friend(row.companion)?row.companion:null,
    itinerary:[eventIds(chart[0]),eventIds(chart[1])],completed:eventIds(row.completed),declined:eventIds(row.declined),
    mission:event?{id:event.id,withFriend:candidate.withFriend===true,step:Math.min(event.pieces.length-1,Math.max(0,Math.floor(num(candidate.step))))}:null,
    discovered:strings(row.discovered),clues:strings(row.clues).filter(car=>carIds.includes(car)) as Car[],starRestored:row.starRestored===true,
    friends:strings(row.friends).filter(friend),tokens:strings(row.tokens),rooftop:task?{task,step:Math.min(3,Math.max(0,Math.floor(num(deck.step))))}:null,
    gift:keepsake(row.gift)?row.gift:null,photos:photos(row.photos)};
  }
  const tickets:Ticket[]=Array.isArray(base.tickets)?base.tickets.slice(-20).flatMap(rawTicket=>{
   const ticket=record(rawTicket),number=Math.floor(num(ticket.number)),date=dateOf(ticket.date);
   if(!date||number<1)return [];
   return [{number,seed:num(ticket.seed)>>>0,date,style:styleOf(ticket.style),duration:durationOf(ticket.duration),
    places:strings(ticket.places),events:eventIds(ticket.events),missed:eventIds(ticket.missed),punches:strings(ticket.punches,10),
    photos:photos(ticket.photos),friends:strings(ticket.friends).filter(friend),ending:ticket.ending==='relit'?'relit':'lanterns',
    gift:keepsake(ticket.gift)?ticket.gift:null}];
  }):[];
  return {active,tickets,inventory:strings(base.inventory,12).filter(keepsake),launched:Math.max(0,Math.floor(num(base.launched)),active?.id??0,...tickets.map(ticket=>ticket.number))};
 },blank);
}
export const writeExpedition=(value:ExpeditionSave)=>writeLocal(key,value);
export function readMessages():PrivateMessages{
 return readLocal(privateJourneyKey,raw=>{
  const data=record(raw);
  const normalize=(value:unknown)=>Array.isArray(value)?value.slice(-24).map(textOf).filter(Boolean):[];
  return {wishes:normalize(data.wishes),postcards:normalize(data.postcards)};
 },{wishes:[],postcards:[]});
}
export const writeMessages=(value:PrivateMessages)=>writeLocal(privateJourneyKey,value);
