'use client';

import {useEffect,useState,type Dispatch,type ReactNode,type SetStateAction} from 'react';
import {
 decorationColors, factoryStage, factoryStages, intentionCategories, newDraft, ornamentKinds,
 toyRecipes, wrapOptions, type Candle, type CandleStation, type FactoryDraft, type Gift,
 type OrnamentKind, type RecipeId, type SacredSave,
} from '../../game/christmas-v6-progress';

export function ActivityPanel({title,onClose,children,modal=false}:{title:string;onClose:()=>void;children:ReactNode;modal?:boolean}){
 useEffect(()=>{
  const close=(event:KeyboardEvent)=>{
   if(event.key==='Escape'&&!event.defaultPrevented){
    event.preventDefault();
    onClose();
   }
  };
  window.addEventListener('keydown',close);
  return ()=>window.removeEventListener('keydown',close);
 },[onClose]);
 return <section className={`cv-modal cv-v6-panel${modal?' cv-v6-dialog':''}`} aria-label={title}>
  <header className="cv-modal-head">
   <h2>{title}</h2>
   <button type="button" className="cv-close" aria-label={`Close ${title}`} onClick={onClose}>✕</button>
  </header>
  {children}
 </section>;
}

export function Chips({children}:{children:ReactNode}){return <div className="cv-v6-chips">{children}</div>;}
export function Chip({children,action,pressed,disabled=false}:{children:ReactNode;action:()=>void;pressed?:boolean;disabled?:boolean}){
 return <button type="button" className="cv-chip" aria-pressed={pressed} onClick={action} disabled={disabled}>{children}</button>;
}
export function Swatches({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}){
 return <div className="cv-v6-swatches" role="group" aria-label={label}>
  {decorationColors.map((color,i)=><button key={color} type="button" className="cv-swatch" style={{background:color}}
   aria-label={label+' '+['cranberry','gold','ivory','mint','blue','lilac'][i]} aria-pressed={color===value} onClick={()=>onChange(color)}/>)}
 </div>;
}

const ornamentIcons={bauble:'🔴',bell:'🔔',icicle:'❄',ribbon:'🎀',light:'💡',present:'🎁',star:'⭐'};
export function OrnamentInventory({kind,setKind,color,setColor}:{kind:OrnamentKind;setKind:(kind:OrnamentKind)=>void;color:string;setColor:(color:string)=>void}){
 return <>
  <Chips>{ornamentKinds.map(item=><Chip key={item} pressed={kind===item} action={()=>setKind(item)}>{ornamentIcons[item]} {item}</Chip>)}</Chips>
  <Swatches label="Decoration color" value={color} onChange={setColor}/>
 </>;
}

export function FactoryControls({draft,change,onFinish,onTest,gifts,onQueue,onDepot}:{
 draft:FactoryDraft|null;change:Dispatch<SetStateAction<FactoryDraft|null>>;onFinish:(state:'kept'|'queued')=>void;
 onTest:(name:string,complete:()=>void)=>void;gifts:Gift[];onQueue:(id:string)=>void;onDepot:()=>void;
}){
 const [testing,setTesting]=useState(false);
 const stage=factoryStage(draft),recipe=draft?toyRecipes[draft.recipe]:null;
 const update=(fn:(previous:FactoryDraft)=>FactoryDraft)=>change(d=>d&&factoryStage(d)===stage?fn(d):d);
 return <>
  <ol className="cv-v6-stages" aria-label="Factory stages">{factoryStages.map((step,i)=><li key={step} aria-current={stage===i?'step':undefined}>{step}</li>)}</ol>
  {stage===0&&<Chips>{(Object.keys(toyRecipes) as RecipeId[]).map(id=><Chip key={id} action={()=>change(d=>d??newDraft(id))}>{toyRecipes[id].icon} {toyRecipes[id].name}</Chip>)}</Chips>}
  {draft&&recipe&&<>
   <h3>{recipe.icon} {recipe.name}</h3>
   {stage===1&&<>
    <p>Collect the parts from the component bins.</p>
    <Chips>{recipe.parts.map(part=><Chip key={part} pressed={draft.parts.includes(part)} action={()=>update(d=>d.parts.includes(part)?d:{...d,parts:[...d.parts,part]})}>Collect {part}</Chip>)}</Chips>
   </>}
   {stage===2&&<>
    <p>Fit the pieces in order. Next piece: {recipe.parts[draft.joined]}.</p>
    <Chips>{recipe.parts.map((part,i)=><Chip key={part} pressed={draft.joined>i} disabled={draft.joined!==i} action={()=>update(d=>d.joined===i?{...d,joined:i+1}:d)}>Fit {part}</Chip>)}</Chips>
   </>}
   {stage===3&&<>
    <p>Choose the main and detail colors, then paint the assembled toy.</p>
    <Swatches label="Paint" value={draft.paint} onChange={paint=>update(d=>({...d,paint}))}/>
    <Swatches label="Detail paint" value={draft.accent} onChange={accent=>update(d=>({...d,accent}))}/>
    <Chip action={()=>update(d=>({...d,painted:true}))}>Apply paint</Chip>
   </>}
   {stage===4&&<>
    <p aria-live="polite">{testing?'Test running…':`Passed ${draft.tested} of ${recipe.tests.length} checks.`}</p>
    <Chip disabled={testing} action={()=>{
     const step=draft.tested;
     setTesting(true);
     onTest(recipe.tests[step],()=>{
      setTesting(false);
      update(d=>d.recipe===draft.recipe&&d.tested===step?{...d,tested:step+1}:d);
     });
    }}>{recipe.tests[draft.tested]}</Chip>
   </>}
   {stage===5&&<>
    <Chips>{wrapOptions.map(paper=><Chip key={paper} pressed={draft.paper===paper} action={()=>update(d=>({...d,paper,folds:0}))}>{paper} paper</Chip>)}</Chips>
    <Swatches label="Gift ribbon" value={draft.ribbon} onChange={ribbon=>update(d=>({...d,ribbon,folds:0}))}/>
    <Chip disabled={!draft.paper||!draft.ribbon} action={()=>update(d=>({...d,folds:d.folds+1}))}>{['Fold the paper','Seal the parcel','Tie the ribbon'][draft.folds]}</Chip>
   </>}
   {stage===6&&<Chips>
    <Chip action={()=>onFinish('kept')}>Keep gift</Chip>
    <Chip action={()=>onFinish('queued')}>Dispatch to rail depot</Chip>
   </Chips>}
  </>}
  {gifts.some(gift=>gift.state==='kept'||gift.state==='queued')&&<details>
   <summary>Gift storage</summary>
   {gifts.filter(gift=>gift.state==='kept').map((gift,i)=><p key={gift.id}>{toyRecipes[gift.recipe].name} {i+1} <Chip action={()=>onQueue(gift.id)}>Send to depot</Chip></p>)}
   {gifts.some(gift=>gift.state==='queued')&&<Chip action={onDepot}>Go to Workshop Cargo Depot</Chip>}
  </details>}
 </>;
}

export function CandleControls({station,sacred,onPlace,onRemove}:{station:CandleStation;sacred:SacredSave;onPlace:(slot:number,candle:Candle)=>void;onRemove:(slot:number)=>void}){
 const slots=sacred.candles[station]??{};
 const [slot,setSlot]=useState<number>(()=>Array.from({length:6},(_,i)=>i).find(i=>!slots[i])??0);
 const [color,setColor]=useState('#fff4dc');
 const [category,setCategory]=useState('');
 const [intention,setIntention]=useState('');
 const [lit,setLit]=useState(false);
 const saved=slots[slot];
 return <>
  <Chips>{Array.from({length:6},(_,i)=><Chip key={i} pressed={i===slot} action={()=>{setSlot(i);setLit(false);}}>
   {i+1} · {slots[i]?'Lit':'Available'}
  </Chip>)}</Chips>
  {saved?<div>
   <p>Your candle is lit{saved.category?` · ${saved.category}`:''}.</p>
   {saved.intention&&<p className="cv-v6-private">{saved.intention}</p>}
   <Chip action={()=>onRemove(slot)}>Remove this candle</Chip>
  </div>:<>
   <Swatches label="Candle color" value={color} onChange={setColor}/>
   <label>Intention category <select value={category} onChange={e=>setCategory(e.target.value)}>
    <option value="">Optional</option>{intentionCategories.map(choice=><option key={choice}>{choice}</option>)}
   </select></label>
   <label>Private intention <textarea maxLength={480} rows={2} value={intention} onChange={e=>setIntention(e.target.value)}/></label>
   <Chips>
    <Chip pressed={lit} action={()=>setLit(true)}>{lit?'Candle lit':'Light candle'}</Chip>
    <Chip disabled={!lit} action={()=>{onPlace(slot,{color,category,intention:intention.trim()});setIntention('');setCategory('');setLit(false);}}>Place in holder {slot+1}</Chip>
   </Chips>
  </>}
  <small>Saved on this browser.</small>
 </>;
}

export function ReflectionControls({prayer,onSave,pose,onPose,volume,onVolume}:{
 prayer:string;onSave:(value:string)=>void;pose:'sit'|'kneel'|null;onPose:(pose:'sit'|'kneel'|null)=>void;volume:number;onVolume:(value:number)=>void;
}){
 const [mode,setMode]=useState<'silent'|'prayer'|'gratitude'|'write'>('silent');
 const [text,setText]=useState(prayer);
 return <>
  <Chips><Chip pressed={pose==='sit'} action={()=>onPose(pose==='sit'?null:'sit')}>Sit in a pew</Chip>
   <Chip pressed={pose==='kneel'} action={()=>onPose(pose==='kneel'?null:'kneel')}>Kneel</Chip></Chips>
  <Chips>
   <Chip pressed={mode==='silent'} action={()=>setMode('silent')}>Silence</Chip>
   <Chip pressed={mode==='prayer'} action={()=>setMode('prayer')}>Traditional prayer</Chip>
   <Chip pressed={mode==='gratitude'} action={()=>setMode('gratitude')}>Guided gratitude</Chip>
   <Chip pressed={mode==='write'} action={()=>setMode('write')}>Write privately</Chip>
  </Chips>
  {mode==='prayer'&&<blockquote>Our Father in heaven, may your name be kept holy. Let your Kingdom come. Let your will be done on earth as it is in heaven.<br/><small>Matthew 6:9–10 · World English Bible</small></blockquote>}
  {mode==='gratitude'&&<p>Take a slow breath. Remember someone who showed you kindness. Give thanks for one small thing you received today. Stay as long as you wish.</p>}
  {mode==='write'&&<>
   <label>Personal prayer <textarea value={text} rows={4} maxLength={2000} onChange={event=>setText(event.target.value)}/></label>
   <Chip action={()=>onSave(text.trim())}>Save on this browser</Chip>
   <Chip action={()=>{setText('');onSave('');}}>Clear saved prayer</Chip>
  </>}
  <label>Background music <input type="range" min={0} max={1} step={.05} value={volume} onChange={event=>onVolume(Number(event.target.value))}/></label>
 </>;
}
