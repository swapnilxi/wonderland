import {readLocal,record,writeLocal} from './gameplay/local-save';

export const ornamentKinds=['bauble','bell','icicle','ribbon','light','present','star'] as const;
export type OrnamentKind=typeof ornamentKinds[number];
export type Ornament={kind:OrnamentKind;color:string};
export type TreePlacement=Record<string,Ornament|null>;
export const decorationColors=['#dc314d','#ffd166','#fff4dc','#3ec7a3','#66bdfa','#bf91fc'] as const;
export const treeSlots=[
 ...Array.from({length:24},(_,i)=>'ornament-'+(i+1)),
 ...Array.from({length:8},(_,i)=>'present-'+(i+1)),
 'topper',
];
export const fitsTreeSlot=(slot:string,kind:OrnamentKind)=>treeSlots.includes(slot)&&(slot==='topper'?kind==='star':slot.startsWith('present-')?kind==='present':kind!=='present'&&kind!=='star');

export const toyRecipes={
 train:{name:'Wooden train',icon:'🚂',parts:['Chassis','Wheelsets','Boiler'],tests:['Check wheel clearance','Complete a track lap']},
 bear:{name:'Teddy bear',icon:'🧸',parts:['Body','Paws','Ears'],tests:['Check seams','Check that the bear sits']},
 car:{name:'Toy car',icon:'🏎️',parts:['Chassis','Axles','Body shell'],tests:['Check axle spin','Roll down the ramp']},
 robot:{name:'Clockwork robot',icon:'🤖',parts:['Clockwork core','Legs','Head'],tests:['Wind the key','Walk to the mark']},
 nutcracker:{name:'Nutcracker',icon:'🎄',parts:['Stand','Lever','Crown'],tests:['Check the stand','Cycle the lever']},
 sleigh:{name:'Miniature sleigh',icon:'🛷',parts:['Runners','Seat','Rails'],tests:['Check the runners','Glide down the ramp']},
} as const;
export type RecipeId=keyof typeof toyRecipes;
export const wrapOptions=['Plaid','Frost','Gold','Candy'] as const;
export type FactoryDraft={
 recipe:RecipeId; parts:string[]; joined:number; paint:string; accent:string; painted:boolean;
 tested:number; paper:string; ribbon:string; folds:number;
};
export const newDraft=(recipe:RecipeId):FactoryDraft=>({
 recipe,parts:[],joined:0,paint:'#dc314d',accent:'#ffd166',painted:false,tested:0,paper:'',ribbon:'',folds:0,
});
export type Gift={id:string; recipe:RecipeId; paint:string; paper:string; ribbon:string; state:'kept'|'queued'|'cargo'|'unloaded'|'delivered'};
export const factoryStages=['Design','Components','Assembly','Paint','Testing','Wrapping','Dispatch'] as const;
export function factoryStage(draft:FactoryDraft|null){
 if(!draft)return 0;
 const recipe=toyRecipes[draft.recipe];
 if(draft.parts.length<recipe.parts.length)return 1;
 if(draft.joined<recipe.parts.length)return 2;
 if(!draft.painted)return 3;
 if(draft.tested<recipe.tests.length)return 4;
 return draft.folds<3?5:6;
}
export function giftFromDraft(draft:FactoryDraft,id:string,state:Gift['state']):Gift|null{
 if(factoryStage(draft)!==6||!wrapOptions.some(option=>option===draft.paper)||!hex(draft.ribbon))return null;
 return {id,recipe:draft.recipe,paint:draft.paint,paper:draft.paper,ribbon:draft.ribbon,state};
}
export function advanceGift(gift:Gift,action:'queue'|'load'|'unload'|'deliver',station:string|null):Gift{
 if(action==='queue'&&gift.state==='kept')return {...gift,state:'queued'};
 if(action==='load'&&gift.state==='queued'&&station==='train')return {...gift,state:'cargo'};
 if(action==='unload'&&gift.state==='cargo'&&station==='train-market')return {...gift,state:'unloaded'};
 if(action==='deliver'&&gift.state==='unloaded'&&station==='train-market')return {...gift,state:'delivered'};
 return gift;
}

export const intentionCategories=['Gratitude','Hope','Peace','Remembrance','Loved ones'] as const;
export type Candle={color:string;category:string;intention:string};
export const candleStations=['west','east','chapel'] as const;
export type CandleStation=typeof candleStations[number];
export type SacredSave={candles:Partial<Record<CandleStation,Record<number,Candle>>>;prayer:string};
export const emptySacred:SacredSave={candles:{},prayer:''};
export type ChristmasV6Save={tree:TreePlacement;draft:FactoryDraft|null;gifts:Gift[];records:Record<string,{seconds:number;score:number}>};
export const emptyV6:ChristmasV6Save={tree:{},draft:null,gifts:[],records:{}};
const v6Key='wonderland-christmas-v6';
const sacredKey='wonderland-christmas-private-reflection';
const hex=(color:unknown):color is string=>typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color);
const isRecipe=(value:unknown):value is RecipeId=>typeof value==='string'&&Object.hasOwn(toyRecipes,value);
const string=(value:unknown,limit=64)=>typeof value==='string'?value.slice(0,limit):'';
const count=(value:unknown,max:number)=>typeof value==='number'&&Number.isInteger(value)?Math.max(0,Math.min(max,value)):0;

function readDraft(value:unknown):FactoryDraft|null{
 const d=record(value);
 if(!isRecipe(d.recipe))return null;
 const defaults=newDraft(d.recipe), recipe=toyRecipes[d.recipe];
 const selected=Array.isArray(d.parts)?d.parts:[];
 const parts=recipe.parts.filter(part=>selected.includes(part));
 const joined=count(d.joined,parts.length);
 const painted=joined===recipe.parts.length&&d.painted===true;
 const tested=painted?count(d.tested,recipe.tests.length):0;
 const paper=wrapOptions.find(option=>option===d.paper)??'';
 const ribbon=hex(d.ribbon)?d.ribbon:'';
 return {...defaults,parts:[...parts],joined,painted,tested,paper,ribbon,
  paint:hex(d.paint)?d.paint:defaults.paint,accent:hex(d.accent)?d.accent:defaults.accent,
  folds:paper&&ribbon&&tested===recipe.tests.length?count(d.folds,3):0};
}

export function loadV6(){
 return readLocal(v6Key,value=>{
  const d=record(value), tree:TreePlacement={};
  for(const slot of treeSlots){
   const raw=record(d.tree)[slot], ornament=record(raw);
   const kind=ornamentKinds.find(k=>k===ornament.kind);
   if(raw===null)tree[slot]=null;
   else if(kind&&hex(ornament.color)&&fitsTreeSlot(slot,kind))tree[slot]={kind,color:ornament.color};
  }
  const gifts:Gift[]=[];
  const states=['kept','queued','cargo','unloaded','delivered'] as const;
  const giftIds=new Set<string>();
  if(Array.isArray(d.gifts))for(const row of d.gifts){
   const gift=record(row), state=states.find(s=>s===gift.state), id=string(gift.id);
   if(id&&state&&isRecipe(gift.recipe)&&hex(gift.paint)&&hex(gift.ribbon)&&wrapOptions.some(p=>p===gift.paper)&&!giftIds.has(id)){
    giftIds.add(id);
    gifts.push({id,state,recipe:gift.recipe,paint:gift.paint,ribbon:gift.ribbon,paper:string(gift.paper)});
   }
  }
  const records:ChristmasV6Save['records']={};
  for(const mode of ['timed','collection','advanced','practice']){
   const entry=record(record(d.records)[mode]);
   if(typeof entry.seconds==='number'&&Number.isFinite(entry.seconds)&&entry.seconds>0)records[mode]={seconds:entry.seconds,score:count(entry.score,99999)};
  }
  return {tree,draft:readDraft(d.draft),gifts,records};
 },emptyV6);
}
export const saveV6=(value:ChristmasV6Save)=>writeLocal(v6Key,value);

export function loadSacred(){
 return readLocal(sacredKey,value=>{
  const d=record(value),candles:SacredSave['candles']={};
  for(const station of candleStations){
   const rows=record(record(d.candles)[station]);
   for(let i=0;i<6;i++){
    const candle=record(rows[i]);
    if(hex(candle.color))(candles[station]??={})[i]={color:candle.color,category:string(candle.category),intention:string(candle.intention,480)};
   }
  }
  return {candles,prayer:string(d.prayer,2000)};
 },emptySacred);
}
export const saveSacred=(value:SacredSave)=>writeLocal(sacredKey,value);
