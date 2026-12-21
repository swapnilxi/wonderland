import {validAvatar,type Avatar} from '../avatar';
import {vehicleRegistry,type VehicleType} from '../vehicles';
import type {ActivityRecord,ActivityRun} from './activities';
import type {GroundPose} from './navigation';
import type {QuestLog} from './quests';

export const gameplaySaveKey='wonderland-gameplay';
const version=1;
export type GraphicsPreference='auto'|'low'|'medium'|'high';
export type CompanionId='pip'|'juniper';
export type CompanionAccessory='none'|'ribbon'|'bell';
export type PlayerProfile={
 items:string[];
 companion:{id:CompanionId;accessory:CompanionAccessory}|null;
 loadouts:{name:string;avatar:Avatar}[];
 vehicles:VehicleType[];
 preferredVehicle:VehicleType|null;
 graphics:GraphicsPreference;
};
export type Postcard={id:string;spot:string;takenAt:number};
export type WorldSave={
 checkpoint:GroundPose|null;
 facts:string[];
 quests:QuestLog;
 records:Record<string,ActivityRecord>;
 activity:ActivityRun|null;
 postcards:Postcard[];
};
export type GameSave={version:1;currentWorld:string|null;profile:PlayerProfile;worlds:Record<string,WorldSave>};

export function emptyWorld():WorldSave{
 return {checkpoint:null,facts:[],quests:{},records:{},activity:null,postcards:[]};
}

export function emptyGame():GameSave{
 return {version,currentWorld:null,worlds:{},profile:{
  items:[],companion:null,loadouts:[],vehicles:[],preferredVehicle:null,graphics:'auto',
 }};
}

function object(value:unknown):Record<string,unknown>{
 return value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
}

function text(value:unknown,limit=100){
 return typeof value==='string'?value.trim().slice(0,limit):'';
}

function strings(value:unknown,limit=700){
 return Array.isArray(value)?[...new Set<string>(value.map(item=>text(item)).filter(Boolean))].slice(-limit):[];
}

function number(value:unknown,minimum=0,maximum=1e9){
 return typeof value==='number'&&Number.isFinite(value)&&value>=minimum&&value<=maximum?value:null;
}

const knownVehicles=new Set<string>(vehicleRegistry.map(item=>item.id));
const dayPattern=/^\d{4}-\d{2}-\d{2}$/;

function readWorld(value:unknown):WorldSave{
 const raw=object(value),result=emptyWorld();
 const point=object(raw.checkpoint);
 const x=number(point.x,-10000,10000),z=number(point.z,-10000,10000),yaw=number(point.yaw,-10000,10000);
 if(x!==null&&z!==null&&yaw!==null)result.checkpoint={x,z,yaw};
 result.facts=strings(raw.facts);
 for(const [id,value] of Object.entries(object(raw.quests)).slice(0,100)){
  const entry=object(value),stage=number(entry.stage,0,100),startedDay=text(entry.startedDay),completedDay=text(entry.completedDay);
  if(stage===null||!Number.isInteger(stage)||!dayPattern.test(startedDay)||id in Object.prototype)continue;
  result.quests[id]={stage,startedDay,...(dayPattern.test(completedDay)?{completedDay}:{})};
 }
 for(const [id,value] of Object.entries(object(raw.records)).slice(0,100)){
  const entry=object(value),wins=number(entry.wins,1),bestScore=number(entry.bestScore),bestSeconds=number(entry.bestSeconds,.01);
  if(wins!==null&&bestScore!==null&&bestSeconds!==null&&!(id in Object.prototype))result.records[id]={wins,bestScore,bestSeconds};
 }
 const active=object(raw.activity);
 const id=text(active.id),elapsed=number(active.elapsed,0,3600),step=number(active.step,0,100),misses=number(active.misses,0,100),score=number(active.score);
 if(id&&elapsed!==null&&step!==null&&Number.isInteger(step)&&misses!==null&&score!==null&&active.phase==='running'){
  result.activity={id,elapsed,step,misses,score,phase:'running',filled:strings(active.filled,50)};
 }
 if(Array.isArray(raw.postcards)){
  result.postcards=raw.postcards.slice(-50).flatMap(row=>{
   const entry=object(row),id=text(entry.id),spot=text(entry.spot),takenAt=number(entry.takenAt,0,9e15);
   return id&&spot&&takenAt!==null?[{id,spot,takenAt}]:[];
  });
 }
 return result;
}

export function decodeGameSave(value:unknown):GameSave{
 const raw=object(value),result=emptyGame();
 if(raw.version!==version)return result;
 const profile=object(raw.profile),companion=object(profile.companion);
 result.currentWorld=text(raw.currentWorld)||null;
 result.profile.items=strings(profile.items);
 result.profile.vehicles=strings(profile.vehicles).filter(id=>knownVehicles.has(id)) as VehicleType[];
 const preferred=text(profile.preferredVehicle);
 if(knownVehicles.has(preferred))result.profile.preferredVehicle=preferred as VehicleType;
 if(profile.graphics==='low'||profile.graphics==='medium'||profile.graphics==='high')result.profile.graphics=profile.graphics;
 if(companion.id==='pip'||companion.id==='juniper')result.profile.companion={
  id:companion.id,accessory:companion.accessory==='bell'||companion.accessory==='ribbon'?companion.accessory:'none',
 };
 if(Array.isArray(profile.loadouts))result.profile.loadouts=profile.loadouts.slice(0,3).flatMap(value=>{
  const row=object(value),name=text(row.name,22);
  return name&&row.avatar?[{name,avatar:validAvatar(row.avatar)}]:[];
 });
 for(const [id,entry] of Object.entries(object(raw.worlds)).slice(0,20)){
  if(!(id in Object.prototype))result.worlds[id]=readWorld(entry);
 }
 return result;
}

export function loadGameSave(){
 if(typeof window==='undefined')return emptyGame();
 try{return decodeGameSave(JSON.parse(window.localStorage.getItem(gameplaySaveKey)||'null'));}
 catch{return emptyGame();}
}

export function writeGameSave(save:GameSave){
 if(typeof window==='undefined')return false;
 try{
  const raw=object(JSON.parse(window.localStorage.getItem(gameplaySaveKey)||'null'));
  if(typeof raw.version==='number'&&raw.version>version)return false;
  window.localStorage.setItem(gameplaySaveKey,JSON.stringify(save));
  return true;
 }catch{
  // A malformed older record must not prevent saving a recovered session.
  try{window.localStorage.setItem(gameplaySaveKey,JSON.stringify(save));return true;}
  catch{return false;}
 }
}
