'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import type {VillageProgress} from './christmas-village-data';
import {christmasWorldId,gamesById,validVillageRun,villageProgressFacts,villageQuests} from './christmas-gameplay';
import {playActivity,recordActivity,startActivity,timeActivity,type ActivityInput,type ActivityRun} from './gameplay/activities';
import type {GroundPose} from './gameplay/navigation';
import {advanceQuests,canAcceptQuest,questStatus} from './gameplay/quests';
import {emptyWorld,loadGameSave,writeGameSave,type PlayerProfile,type WorldSave} from './gameplay/save';

const today=()=>new Date().toISOString().slice(0,10);

function combineFacts(legacy:readonly string[],stored:readonly string[],day:string){
 const facts=new Set(legacy);
 for(const fact of stored){
  if(!fact.startsWith('day:'))facts.add(fact);
  else if(fact.startsWith('day:'+day+':'))facts.add(fact.slice(15));
 }
 return facts;
}

export function useVillageCampaign(legacy:VillageProgress,active:boolean){
 const [boot]=useState(()=>{
  const save=loadGameSave();
  const world=save.worlds[christmasWorldId]??emptyWorld();
  return {world,profile:save.profile,run:validVillageRun(world.activity)};
 });
 const [world,setWorld]=useState(boot.world);
 const [profile,setProfile]=useState(boot.profile);
 const [run,setRun]=useState(boot.run);
 const [resumePending,setResumePending]=useState(!!boot.run);
 const [day,setDay]=useState(today);
 const [storageOk,setStorageOk]=useState(true);
 const [latestReward,setLatestReward]=useState('');
 const state=useRef({world:boot.world,profile:boot.profile});
 const runRef=useRef<ActivityRun|null>(boot.run);
 const paused=useRef(!!boot.run);
 const legacyRef=useRef(legacy);
 const dayRef=useRef(day);
 const pendingPoint=useRef<GroundPose|null>(boot.world.checkpoint);
 const lastWrite=useRef(0);
 const lastPaint=useRef(0);
 const lastRoster=useRef(0);
 const lastRescueAwards=useRef<string[]>([]);

 const setLastReward=useCallback((label:string)=>setLatestReward(label),[]);

 const flush=useCallback(()=>{
  const save=loadGameSave();
  const current=state.current;
  // Only an active visit changes the most recent world. An older tab can still
  // flush its checkpoint without resetting the shared player profile.
  const stored={...current.world,checkpoint:pendingPoint.current,activity:runRef.current?.phase==='running'?runRef.current:null};
  save.currentWorld=christmasWorldId;
  save.worlds[christmasWorldId]=stored;
  lastWrite.current=performance.now();
  setStorageOk(writeGameSave(save));
 },[]);

 const commit=useCallback((
  editWorld:(value:WorldSave)=>WorldSave,
  editProfile?:(value:PlayerProfile)=>PlayerProfile,
 )=>{
  const previous=state.current;
  const currentDay=today();
  if(currentDay!==dayRef.current){dayRef.current=currentDay;setDay(currentDay);}
  let nextWorld=editWorld(previous.world);
  let nextProfile=editProfile?editProfile(loadGameSave().profile):previous.profile;
  const facts=combineFacts(villageProgressFacts(legacyRef.current),nextWorld.facts,currentDay);
  const result=advanceQuests(villageQuests,nextWorld.quests,facts,currentDay);
  if(result.log!==nextWorld.quests)nextWorld={...nextWorld,quests:result.log};
  if(result.completed.length){
   const base=editProfile?nextProfile:loadGameSave().profile;
   nextProfile={...base,items:[...new Set([...base.items,...result.completed.map(item=>item.reward.id)])]};
   lastRescueAwards.current=result.completed.map(item=>item.id);
   setLatestReward(result.completed.map(item=>item.reward.label).join(' · '));
  }
  state.current={world:nextWorld,profile:nextProfile};
  if(previous.world!==nextWorld)setWorld(nextWorld);
  if(previous.profile!==nextProfile)setProfile(nextProfile);
  const save=loadGameSave();
  if(editProfile||result.completed.length)save.profile=nextProfile;
  save.currentWorld=christmasWorldId;
  save.worlds[christmasWorldId]={
   ...nextWorld,checkpoint:pendingPoint.current,activity:runRef.current?.phase==='running'?runRef.current:null,
  };
  lastWrite.current=performance.now();
  setStorageOk(writeGameSave(save));
  return result.completed;
 },[]);

 const editProfile=useCallback((edit:(value:PlayerProfile)=>PlayerProfile)=>{
  commit(value=>value,edit);
 },[commit]);

 const facts=combineFacts(villageProgressFacts(legacy),world.facts,day);
 const readFacts=useCallback(()=>combineFacts(villageProgressFacts(legacyRef.current),state.current.world.facts,today()),[]);

 const addFact=useCallback((id:string)=>{
  if(readFacts().has(id))return;
  const date=today(),prefix='day:'+date+':';
  commit(value=>({...value,facts:[
   ...value.facts.filter(fact=>!fact.startsWith('day:')||fact.startsWith(prefix)),
   id.startsWith('today:')?prefix+id:id,
  ]}));
 },[commit,readFacts]);

 const accept=useCallback((questId:string,from:string)=>{
  const quest=villageQuests.find(item=>item.id===questId&&item.offeredBy===from);
  if(!quest||questStatus(quest,state.current.world.quests,today())||!canAcceptQuest(quest,readFacts()))return false;
  commit(value=>({...value,quests:{...value.quests,[questId]:{stage:0,startedDay:today()}}}));
  return true;
 },[commit,readFacts]);

 useEffect(()=>{
  legacyRef.current=legacy;
  if(active)commit(value=>value);
 },[legacy,active,commit]);

 useEffect(()=>{
  if(!active)return;
  const onVisibility=()=>{if(document.hidden)flush();};
  function onStorage(event:StorageEvent){
   if(event.key!=='wonderland-gameplay')return;
   const updated=loadGameSave().profile;
   state.current.profile=updated;
   setProfile(updated);
  }
  window.addEventListener('pagehide',flush);
  window.addEventListener('storage',onStorage);
  document.addEventListener('visibilitychange',onVisibility);
  return ()=>{
   window.removeEventListener('pagehide',flush);
   window.removeEventListener('storage',onStorage);
   document.removeEventListener('visibilitychange',onVisibility);
   flush();
  };
 },[active,flush]);

 const setCheckpoint=useCallback((pose:GroundPose,force=false)=>{
  pendingPoint.current=pose;
  if(force||performance.now()-lastWrite.current>2200)flush();
 },[flush]);

 const begin=useCallback((id:string)=>{
  const definition=gamesById.get(id);
  if(!definition)return false;
  const next=startActivity(definition);
  paused.current=false;
  runRef.current=next;
  setResumePending(false);
  setRun(next);
  flush();
  return true;
 },[flush]);

 const dismiss=useCallback(()=>{
  runRef.current=null;
  paused.current=false;
  setResumePending(false);
  setRun(null);
  flush();
 },[flush]);

 const resume=useCallback(()=>{
  paused.current=false;
  setResumePending(false);
 },[]);

 const apply=useCallback((next:ActivityRun)=>{
  const before=runRef.current;
  if(next===before)return;
  runRef.current=next;
  setRun(next);
  if(next.phase==='won'&&before?.phase==='running'){
   const game=gamesById.get(next.id)!;
   const reward=factAvailable(state.current.profile.items,game.reward.id)?'Personal record updated':game.reward.label;
   commit(value=>({
    ...value,
    facts:[...new Set([...value.facts,'activity:'+next.id])],
    records:{...value.records,[next.id]:recordActivity(value.records[next.id],next)},
   }),value=>({...value,items:[...new Set([...value.items,game.reward.id])]}));
   setLatestReward(reward);
  }else flush();
 },[commit,flush]);

 const play=useCallback((input:ActivityInput)=>{
  const current=runRef.current;
  if(!current||paused.current)return;
  const definition=gamesById.get(current.id);
  if(!definition)return;
  apply(playActivity(definition,current,input));
 },[apply]);

 const tick=useCallback((dt:number,freeze:boolean)=>{
  const now=performance.now();
  if(now-lastRoster.current>1000){
   lastRoster.current=now;
   const date=today();
   if(date!==dayRef.current){dayRef.current=date;setDay(date);}
  }
  const current=runRef.current;
  if(!current||current.phase!=='running'||freeze||paused.current)return;
  const definition=gamesById.get(current.id);
  if(!definition)return;
  const next=timeActivity(definition,current,dt);
  if(next.phase==='lost'){apply(next);return;}
  runRef.current=next;
  const interval=definition.kind==='timing'?45:130;
  if(now-lastPaint.current>interval){lastPaint.current=now;setRun(next);}
 },[apply]);

 const savePostcard=useCallback((spot:string)=>{
  const takenAt=Date.now();
  commit(value=>({...value,postcards:[...value.postcards,{id:String(takenAt),spot,takenAt}].slice(-50)}));
 },[commit]);

 return {
  world,profile,run,runRef,resumePending,paused,day,facts,storageOk,latestReward,lastRescueAwards,
  editProfile,setCheckpoint,readFacts,addFact,accept,begin,dismiss,resume,play,tick,setLastReward,savePostcard,
  initialPose:boot.world.checkpoint,
 };
}

function factAvailable(items:readonly string[],id:string){
 return items.includes(id);
}
