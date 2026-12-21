'use client';

import {useState} from 'react';
import type {Avatar} from '../../game/avatar';
import {avatarLoadoutLabel} from '../../game/avatar';
import {
 bellLabels,bellPads,gamesById,targetLanes,villageEventSchedule,villageGames,villageQuests,
} from '../../game/christmas-gameplay';
import {activityLength,timingPosition,type ActivityInput,type ActivityRun} from '../../game/gameplay/activities';
import {timeToEvent} from '../../game/gameplay/events';
import {objectiveCount,questStatus,type WorldFacts} from '../../game/gameplay/quests';
import type {CompanionId,PlayerProfile,WorldSave} from '../../game/gameplay/save';
import {getVehicleById} from '../../game/vehicles';

export type VillageDialogue={id:string;name:string;line:string};
export type CampaignView={world:WorldSave;profile:PlayerProfile;facts:WorldFacts;day:string;elapsed:number;storageOk:boolean};

const contacts:Record<string,string>={santa:'Santa',elsie:'Elsie, the bellkeeper',maribel:'Maribel, the baker',spruce:'Spruce, the toymaker'};
const items=new Map([...villageQuests,...villageGames].map(item=>[item.reward.id,item.reward.label]));
const names:Record<CompanionId,string>={pip:'Pip the Snow Fox',juniper:'Juniper the Reindeer'};
items.set('pip',names.pip);

export function CampaignJournal({view,onRecover}:{view:CampaignView;onRecover:()=>void}){
 return <section className="cv-campaign-section" aria-label="Village campaign">
  <div className="cv-campaign-heading">
   <h3>Village quests</h3>
   <button type="button" className="cv-btn-ghost" onClick={onRecover}>Return to the plaza</button>
  </div>
  {!view.storageOk&&<p className="cv-hint-note" role="alert">This browser is currently blocking local saves.</p>}
  <div className="cv-campaign-cards">
   {villageQuests.filter(quest=>!quest.hidden||view.facts.has('talk:'+quest.offeredBy)||view.world.quests[quest.id]).map(quest=>{
    const progress=questStatus(quest,view.world.quests,view.day);
    const goals=progress&&!progress.completedDay?quest.stages[progress.stage]:null;
    return <article key={quest.id} className="cv-campaign-card">
     <strong>{quest.title}</strong>
     {progress?.completedDay?<small>Complete · {quest.reward.label}</small>:goals?
      <ul>{goals.map(goal=><li key={goal.label}>{goal.label} <span>{Math.min(objectiveCount(goal,view.facts),goal.count??goal.signals.length)}/{goal.count??goal.signals.length}</span></li>)}</ul>
      :<small>Speak to {contacts[quest.offeredBy]}{quest.recurring?' · Resets daily at 00:00 UTC':''}</small>}
    </article>;
   })}
  </div>
  <h3>Activity records</h3>
  <div className="cv-campaign-records">
   {villageGames.filter(game=>view.world.records[game.id]).map(game=>{
    const record=view.world.records[game.id];
    return <div key={game.id}><strong>{game.title}</strong><small>{record.wins} cleared · {record.bestScore} pts · {record.bestSeconds.toFixed(1)} s</small></div>;
   })}
   {!Object.keys(view.world.records).length&&<p className="cv-hint-note">Finish a game at one of the village activity stations to start a record.</p>}
  </div>
  <h3>Village calendar</h3>
  <div className="cv-campaign-records">
   {Object.entries(villageEventSchedule).filter(([id])=>id!=='storm').sort((a,b)=>timeToEvent(view.elapsed,a[1])-timeToEvent(view.elapsed,b[1])).slice(0,5).map(([id,event])=>{
    const seconds=Math.ceil(timeToEvent(view.elapsed,event));
    return <div key={id}><strong>{event.label}</strong><small>{seconds===0?'Now':`In ${seconds} s`}</small></div>;
   })}
  </div>
  <h3>My collection</h3>
  <div className="cv-chip-row">
   {view.profile.items.map(id=><span className="cv-chip" key={id}>{items.get(id)??id}</span>)}
   {!view.profile.items.length&&<small className="cv-hint-note">Quest and activity rewards appear here.</small>}
  </div>
  {view.world.postcards.length>0&&<ul className="cv-postcard-log">{[...view.world.postcards].reverse().slice(0,5).map(card=><li key={card.id}>{card.spot} <time dateTime={new Date(card.takenAt).toISOString()}>{new Date(card.takenAt).toLocaleDateString()}</time></li>)}</ul>}
 </section>;
}

export function CampaignWardrobe({profile,avatar,onChange,onEquip}:{profile:PlayerProfile;avatar:Avatar;onChange:(update:(value:PlayerProfile)=>PlayerProfile)=>void;onEquip:(avatar:Avatar)=>void}){
 const [name,setName]=useState('');
 return <section className="cv-campaign-section">
  <h3>Saved outfits</h3>
  <div className="cv-outfit-actions">
   <input aria-label="Outfit name" placeholder={avatarLoadoutLabel(avatar)} value={name} maxLength={22} onChange={event=>setName(event.target.value)}/>
   <button type="button" className="cv-btn-ghost" disabled={profile.loadouts.length>=3} onClick={()=>{
    onChange(value=>value.loadouts.length>=3?value:{...value,loadouts:[...value.loadouts,{name:name.trim()||avatarLoadoutLabel(avatar),avatar}]});
    setName('');
   }}>Save outfit</button>
  </div>
  <div className="cv-campaign-records">{profile.loadouts.map((slot,index)=><div key={index}>
   <strong>{slot.name}</strong>
   <div className="cv-chip-row">
    <button type="button" className="cv-chip" onClick={()=>onEquip(slot.avatar)}>Wear {slot.name}</button>
    <button type="button" className="cv-chip" aria-label={`Remove ${slot.name}`} onClick={()=>onChange(value=>({...value,loadouts:value.loadouts.filter((_,i)=>i!==index)}))}>Remove</button>
   </div>
  </div>)}</div>
  {profile.items.some(id=>['courier-outfit','stargazer-scarf','bakery-pin','winter-racer-kit'].includes(id))&&<div className="cv-chip-row">
   {profile.items.includes('courier-outfit')&&<button className="cv-chip" type="button" onClick={()=>onEquip({...avatar,outfit:'#1e6f5c',hat:'beanie',scarf:'gold',backpack:'gift-sack',boots:'leather'})}>Wear Courier outfit</button>}
   {profile.items.includes('stargazer-scarf')&&<button className="cv-chip" type="button" onClick={()=>onEquip({...avatar,scarf:'aurora'})}>Wear Stargazer scarf</button>}
   {profile.items.includes('bakery-pin')&&<button className="cv-chip" type="button" onClick={()=>onEquip({...avatar,scarf:'pink',hat:'earmuffs'})}>Wear Bakery ribbon</button>}
   {profile.items.includes('winter-racer-kit')&&<button className="cv-chip" type="button" onClick={()=>onEquip({...avatar,glasses:'ski',boots:'frost',outfitStyle:'jacket'})}>Wear Winter Racer outfit</button>}
  </div>}
  <h3>Companion</h3>
  <div className="cv-chip-row">
   <button type="button" className="cv-chip" aria-pressed={!profile.companion} onClick={()=>onChange(value=>({...value,companion:null}))}>None</button>
   {(['pip','juniper'] as const).filter(id=>profile.items.includes(id)).map(id=><button key={id} type="button" className="cv-chip" aria-pressed={profile.companion?.id===id}
    onClick={()=>onChange(value=>({...value,companion:{id,accessory:value.companion?.accessory??'none'}}))}>{names[id]}</button>)}
  </div>
  {profile.companion&&<div className="cv-chip-row" aria-label="Companion accessory">
   {(['none','ribbon','bell'] as const).map(accessory=><button key={accessory} type="button" className="cv-chip" aria-pressed={profile.companion?.accessory===accessory}
    onClick={()=>onChange(value=>value.companion?{...value,companion:{...value.companion,accessory}}:value)}>{accessory==='none'?'No accessory':accessory==='ribbon'?'Red ribbon':'Brass bell'}</button>)}
  </div>}
 </section>;
}

export function CampaignGarage({profile}:{profile:PlayerProfile}){
 return <p className="cv-hint-note">{profile.preferredVehicle
  ?`Preferred ride · ${getVehicleById(profile.preferredVehicle).name} · ${profile.vehicles.length} in your collection`
  :'Take a ride to add it to your collection. All village vehicles are free to use.'}</p>;
}

export function VillageConversation({dialogue,view,onClose,onAccept,onDeliver}:{
 dialogue:VillageDialogue;view:CampaignView;onClose:()=>void;onAccept:(id:string)=>void;onDeliver:()=>void;
}){
 const choices=villageQuests.filter(quest=>quest.offeredBy===dialogue.id&&!questStatus(quest,view.world.quests,view.day));
 const canDeliver=['elsie','spruce','santa'].includes(dialogue.id)&&view.facts.has('activity:bakery')&&!view.facts.has('cookie:'+dialogue.id);
 return <div className="cv-modal-backdrop" onClick={onClose}>
  <section role="dialog" aria-modal="true" aria-labelledby="cv-dialogue-title" className="cv-modal cv-conversation" onClick={event=>event.stopPropagation()}>
   <div className="cv-modal-head"><h2 id="cv-dialogue-title">{dialogue.name}</h2><button type="button" className="cv-close" aria-label="Close conversation" onClick={onClose}>✕</button></div>
   <p>{dialogue.line}</p>
   {choices.map(quest=><div key={quest.id} className="cv-campaign-card">
    <strong>{quest.title}</strong><small>{quest.introduction}</small>
    <button type="button" className="cv-btn-ghost" onClick={()=>onAccept(quest.id)}>Accept {quest.title}</button>
   </div>)}
   {canDeliver&&<button type="button" className="cv-btn-primary" onClick={onDeliver}>Give {dialogue.name} a cookie</button>}
  </section>
 </div>;
}

export function VillageActivity({run,resumePending,aim,onInput,onAim,onThrow,onRetry,onClose,onResume}:{
 run:ActivityRun;resumePending:boolean;aim:string;onInput:(input:ActivityInput)=>void;onAim:(id:string)=>void;
 onThrow:()=>void;onRetry:()=>void;onClose:()=>void;onResume:()=>void;
}){
 const [part,setPart]=useState('');
 const definition=gamesById.get(run.id)!;
 const running=run.phase==='running'&&!resumePending;
 const assembly=definition.kind==='assembly'?definition:null;
 const total=activityLength(definition);
 const clock=Math.max(0,definition.seconds-run.elapsed);
 const panel=definition.kind==='assembly'||definition.kind==='timing';
 const finished=run.phase!=='running';
 return <section className={`cv-activity-panel${panel||finished||resumePending?' cv-activity-expanded':''}`} aria-labelledby="cv-activity-title">
  <div className="cv-activity-head">
   <strong id="cv-activity-title">{definition.title}</strong>
   <span>{run.step}/{total} · {Math.ceil(clock)}s</span>
   <button type="button" className="cv-chip" onClick={onClose}>{finished?'Close':'Leave activity'}</button>
  </div>
  {resumePending?<div className="cv-activity-content"><p>Your challenge is saved at the last step.</p><button type="button" className="cv-btn-primary" onClick={onResume}>Resume challenge</button></div>:
   finished?<div className="cv-activity-content">
    <p role="status">{run.phase==='won'?`Complete · ${definition.reward.label}`:run.reason}</p>
    <button type="button" className="cv-btn-primary" onClick={()=>{setPart('');onRetry();}}>Play again</button>
   </div>:<>
    <p className="cv-activity-instructions">{definition.instructions}</p>
    {running&&definition.kind==='pattern'&&<>
     <strong className="cv-activity-detail">{run.elapsed<definition.previewSeconds?'Watch the pattern':'Play the pattern'} · {run.misses} misses</strong>
     <div className="cv-chip-row">{bellPads.map((id,i)=><button key={id} type="button" className="cv-chip" disabled={run.elapsed<definition.previewSeconds}
      data-lit={run.elapsed<definition.previewSeconds&&definition.moves[Math.floor(run.elapsed/.7)]===id}
      onClick={()=>onInput({kind:'note',id})}>{i+1} {bellLabels[id]}</button>)}</div>
    </>}
    {running&&definition.kind==='targets'&&<>
     <strong className="cv-activity-detail">{targetLanes.find(lane=>lane.id===definition.sequence[run.step])?.label} · {run.misses} misses</strong>
     <div className="cv-chip-row">{targetLanes.map(lane=><button type="button" key={lane.id} className="cv-chip" aria-pressed={aim===lane.id} onClick={()=>onAim(lane.id)}>{lane.label}</button>)}
     <button type="button" className="cv-btn-primary" onClick={onThrow}>Throw</button></div>
    </>}
    {running&&definition.kind==='timing'&&<>
     <div className="cv-bake-meter" aria-hidden="true">
      <span style={{left:`${(definition.stages[run.step].center-definition.stages[run.step].width/2)*100}%`,width:`${definition.stages[run.step].width*100}%`}}/>
      <i style={{left:`${timingPosition(definition,run)*100}%`}}/>
     </div>
     <button type="button" className="cv-btn-primary" onClick={()=>onInput({kind:'time'})}>{definition.stages[run.step].cue}</button>
     <small aria-live="polite">{run.misses} misses</small>
    </>}
    {running&&assembly&&<>
     <div className="cv-chip-row" aria-label="Parts">{[...assembly.slots].reverse().map(slot=><button type="button" key={slot.part} className="cv-chip"
      disabled={run.filled.includes(slot.id)} aria-pressed={part===slot.part}
      draggable={!run.filled.includes(slot.id)} onDragStart={event=>event.dataTransfer.setData('text/plain',slot.part)}
      onClick={()=>setPart(slot.part)}>{slot.part}</button>)}</div>
     <div className="cv-assembly-slots" aria-label="Assembly slots">{assembly.slots.map(slot=><button key={slot.id} type="button"
      disabled={run.filled.includes(slot.id)} onDragOver={event=>event.preventDefault()}
      onDrop={event=>{event.preventDefault();onInput({kind:'place',slot:slot.id,part:event.dataTransfer.getData('text/plain')});setPart('');}}
      onClick={()=>{if(part){onInput({kind:'place',slot:slot.id,part});setPart('');}}}>{slot.id}{run.filled.includes(slot.id)?' ✓':''}</button>)}</div>
     <small aria-live="polite">{run.misses} misses</small>
    </>}
   </>}
 </section>;
}
