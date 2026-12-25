'use client';
import dynamic from 'next/dynamic';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,Stars} from '@react-three/drei';
import {useCallback,useEffect,useMemo,useRef,useState,type CSSProperties,type FormEvent} from 'react';
import * as T from 'three';
import type {Group} from 'three';
import {atmospheres,biomes,createWorld,densities,features,worldPresets,type ExploreWorld,type WorldAtmosphere,type WorldBiome,type WorldDensity,type WorldFeature,type WorldStyle} from '../../game/explore-worlds';
import {getVisitorId,useMultiplayer} from '../../game/multiplayer';
import {Character} from '../../game/models';
import {worldActivities,worldActivityTheme,type WorldActivity} from '../../game/exploration-activities';

const ChristmasVillageExperience=dynamic(()=>import('./christmas-village-world').then(m=>m.ChristmasVillageExperience),{ssr:false});

function scatter(seed:number,count:number){
 let n=seed||1;
 const random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
 return Array.from({length:count},(_,i)=>{
  const angle=(i+random()*.65)/count*Math.PI*2;
  const radius=8+(i%5)*18+random()*15;
  return {x:Math.cos(angle)*radius,z:Math.sin(angle)*radius,size:.7+random()*1.4,turn:random()*Math.PI};
 });
}

function Landmark({world}:{world:ExploreWorld}){
 const group=useRef<Group>(null);
 useFrame((state,dt)=>{
  if(!group.current)return;
  group.current.rotation.y+=dt*.12;
  group.current.position.y=.16+Math.sin(state.clock.elapsedTime*.7)*.12;
 });
 return <group ref={group} position={[0,.16,0]}>
  <mesh position={[0,.22,0]}><cylinderGeometry args={[3.4,3.8,.5,12]}/><meshStandardMaterial color={world.accent} roughness={.75}/></mesh>
  {world.feature==='crystals'?Array.from({length:7},(_,i)=><mesh key={i} position={[(i-3)*.62,1.25+Math.abs(i-3)*.1,Math.sin(i*2)*.55]} rotation={[.13,i*.4,.12]}><octahedronGeometry args={[.58+(i%3)*.2]}/><meshStandardMaterial color={world.accent} emissive={world.accent} emissiveIntensity={.22} metalness={.15}/></mesh>):
  world.feature==='trees'?<><mesh position={[0,1.7,0]}><cylinderGeometry args={[.35,.5,3.3,8]}/><meshStandardMaterial color="#735943"/></mesh>{[0,1,2].map(i=><mesh key={i} position={[0,2.7+i*.74,0]}><coneGeometry args={[2.1-i*.38,2.2,8]}/><meshStandardMaterial color={world.accent}/></mesh>)}</>:
  world.feature==='arches'?<>{[-1,1].map(side=><mesh key={side} position={[side*1.6,2,0]}><cylinderGeometry args={[.32,.42,3.8,8]}/><meshStandardMaterial color={world.accent}/></mesh>)}<mesh position={[0,3.8,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.42,.42,3.6,8]}/><meshStandardMaterial color={world.accent}/></mesh></>:
  world.feature==='lanterns'?Array.from({length:6},(_,i)=><group key={i} position={[Math.cos(i*Math.PI/3)*1.55,.6+(i%3)*.5,Math.sin(i*Math.PI/3)*1.55]}><mesh><sphereGeometry args={[.43,10,8]}/><meshStandardMaterial color={world.accent} emissive={world.accent} emissiveIntensity={.45}/></mesh></group>):
  world.feature==='islands'?Array.from({length:5},(_,i)=><mesh key={i} position={[Math.cos(i*2.4)*1.7,1+(i%3)*.35,Math.sin(i*2.4)*1.7]}><dodecahedronGeometry args={[.8+(i%2)*.35]}/><meshStandardMaterial color={world.accent}/></mesh>):
  <><mesh position={[0,1.9,0]}><cylinderGeometry args={[.9,1.2,3.3,8]}/><meshStandardMaterial color={world.accent}/></mesh><mesh position={[0,3.8,0]}><coneGeometry args={[1.35,1.7,8]}/><meshStandardMaterial color={world.accent}/></mesh></>}
 </group>;
}

const exploreKeys=new Set<string>();

function ExplorePlayer({onMove}:{onMove:(x:number,z:number,yaw:number)=>void}){
 const {camera,gl}=useThree();
 const avatar=useMultiplayer(s=>s.avatar);
 const character=useRef<Group>(null);
 const walkSpeed=useRef(0);
 const pos=useRef({x:0,z:12,yaw:0,pitch:.08});
 const drag=useRef<{x:number;y:number}|null>(null);
 const lastReport=useRef(0);
 const target=useMemo(()=>new T.Vector3(),[]);
 useEffect(()=>{
  camera.position.set(0,3.25,18);
  camera.lookAt(0,1.15,12);
  const down=(e:KeyboardEvent)=>{if(!(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement))exploreKeys.add(e.key.toLowerCase());};
  const up=(e:KeyboardEvent)=>exploreKeys.delete(e.key.toLowerCase());
  const pDown=(e:PointerEvent)=>{drag.current={x:e.clientX,y:e.clientY};};
  const pMove=(e:PointerEvent)=>{
   if(!drag.current)return;
   const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y;
   drag.current={x:e.clientX,y:e.clientY};
   pos.current.yaw-=dx*.0045;
   pos.current.pitch=T.MathUtils.clamp(pos.current.pitch-dy*.0035,-.32,.55);
  };
  const pUp=()=>{drag.current=null;};
  const dom=gl.domElement;
  window.addEventListener('keydown',down);
  window.addEventListener('keyup',up);
  dom.addEventListener('pointerdown',pDown);
  window.addEventListener('pointermove',pMove);
  window.addEventListener('pointerup',pUp);
  return ()=>{
   exploreKeys.clear();
   window.removeEventListener('keydown',down);
   window.removeEventListener('keyup',up);
   dom.removeEventListener('pointerdown',pDown);
   window.removeEventListener('pointermove',pMove);
   window.removeEventListener('pointerup',pUp);
  };
 },[camera,gl]);
 useFrame((_,dt)=>{
  const step=Math.min(dt,.05);
  const fwd=(exploreKeys.has('w')||exploreKeys.has('arrowup')?1:0)-(exploreKeys.has('s')||exploreKeys.has('arrowdown')?1:0);
  const strafe=(exploreKeys.has('d')||exploreKeys.has('arrowright')?1:0)-(exploreKeys.has('a')||exploreKeys.has('arrowleft')?1:0);
  walkSpeed.current=fwd||strafe?4.5:0;
  if(fwd||strafe){
   const speed=10.5*step/Math.max(1,Math.hypot(fwd,strafe));
   const sin=Math.sin(pos.current.yaw),cos=Math.cos(pos.current.yaw);
   let nx=pos.current.x+(-sin*fwd+cos*strafe)*speed;
   let nz=pos.current.z+(-cos*fwd-sin*strafe)*speed;
   const dist=Math.hypot(nx,nz);
   if(dist>108){nx=nx/dist*108;nz=nz/dist*108;}
   pos.current.x=nx;pos.current.z=nz;
  }
  if(character.current){character.current.position.set(pos.current.x,0,pos.current.z);character.current.rotation.y=pos.current.yaw+Math.PI;}
  const yaw=pos.current.yaw,pitch=pos.current.pitch;
  const reach=6.2*Math.cos(pitch);
  target.set(pos.current.x+Math.sin(yaw)*reach,3.2+Math.sin(pitch)*5.5,pos.current.z+Math.cos(yaw)*reach);
  camera.position.lerp(target,1-Math.exp(-dt*13));
  camera.lookAt(pos.current.x,1.25,pos.current.z);
  const now=performance.now();
  if(now-lastReport.current>140){lastReport.current=now;onMove(pos.current.x,pos.current.z,yaw);}
 });
 return <group ref={character} position={[0,0,12]}><Character player walkSpeed={walkSpeed} c={avatar.outfit} skin={avatar.skin} hairColor={avatar.hair} accessory={avatar.accessory}/></group>;
}

function ActivityMarker({spot,accent,done,onAction}:{spot:WorldActivity;accent:string;done:boolean;onAction:(id:string)=>void}){
 const animated=useRef<Group>(null);
 useFrame(({clock},dt)=>{
  if(!animated.current)return;
  animated.current.rotation.y+=dt*(spot.kind==='collect'?.8:.22);
  animated.current.position.y=Math.sin(clock.elapsedTime*1.5+spot.x)*.16;
 });
 return <group position={[spot.x,0,spot.z]} onClick={event=>{event.stopPropagation();onAction(spot.id);}}>
  <mesh position={[0,.08,0]}><cylinderGeometry args={[2.15,2.35,.16,16]}/><meshStandardMaterial color={accent} transparent opacity={.62}/></mesh>
  <group ref={animated}>
   {spot.kind==='collect'?<><mesh position={[0,2.05,0]}><octahedronGeometry args={[.85,0]}/><meshStandardMaterial color={done?'#dfffea':accent} emissive={accent} emissiveIntensity={done?.12:.65}/></mesh><mesh position={[0,1.05,0]}><cylinderGeometry args={[.12,.23,1.9,8]}/><meshStandardMaterial color="#fff1d6"/></mesh></>:
   spot.kind==='beacon'?<><mesh position={[0,2.5,0]}><cylinderGeometry args={[.32,.66,5,9]}/><meshStandardMaterial color={done?accent:'#596578'} emissive={accent} emissiveIntensity={done?.65:.06}/></mesh><mesh position={[0,5.2,0]}><sphereGeometry args={[.7,12,10]}/><meshStandardMaterial color={done?'#fff7bc':accent} emissive={accent} emissiveIntensity={done?1.25:.24}/></mesh></>:
   <><mesh position={[-1.55,2.15,0]}><cylinderGeometry args={[.3,.38,4.3,8]}/><meshStandardMaterial color={accent}/></mesh><mesh position={[1.55,2.15,0]}><cylinderGeometry args={[.3,.38,4.3,8]}/><meshStandardMaterial color={accent}/></mesh><mesh position={[0,4.3,0]}><boxGeometry args={[3.5,.55,.6]}/><meshStandardMaterial color={accent}/></mesh><mesh position={[0,2.25,0]}><sphereGeometry args={[.62,10,8]}/><meshStandardMaterial color={done?'#fff5b5':accent} emissive={accent} emissiveIntensity={done?.85:.25}/></mesh></>}
  </group>
 </group>;
}

function WorldScene({world,autoRotate,entered,paused,activities,completed,onMove,onAction}:{world:ExploreWorld;autoRotate:boolean;entered:boolean;paused?:boolean;activities:WorldActivity[];completed:string[];onMove:(x:number,z:number,yaw:number)=>void;onAction:(id:string)=>void}){
 const count=world.density==='calm'?75:world.density==='dense'?145:105;
 const objects=useMemo(()=>scatter(world.seed,count).filter(item=>activities.every(spot=>Math.hypot(item.x-spot.x,item.z-spot.z)>5)),[world.seed,count,activities]);
 const dark=world.atmosphere==='night'||world.atmosphere==='aurora'||world.biome==='space';
 const sunset=world.atmosphere==='sunset';
 return <Canvas frameloop={paused?'never':'always'} key={world.seed+'-'+world.density} aria-label={'Three-dimensional scene: '+world.name} camera={{position:[23,23,36],fov:55,near:.1,far:280}} dpr={[.7,1.5]} gl={{antialias:true}}>
  <color attach="background" args={[world.sky]}/><fog attach="fog" args={[world.sky,90,205]}/>
  <ambientLight intensity={dark?.85:sunset?1.2:1.55}/>
  <directionalLight position={[8,15,6]} intensity={dark?1.6:sunset?2.4:2.25} color={sunset?'#ffae7a':dark?'#bfd7ff':'#fff2d8'}/>
  {dark&&<Stars radius={65} depth={35} count={950} factor={3.2} fade speed={.4}/>}
  {world.atmosphere==='aurora'&&<group position={[0,13,-12]} rotation={[.28,.2,-.12]}>
   <mesh><torusGeometry args={[14,.45,8,48,Math.PI]}/><meshBasicMaterial color="#4ade80" transparent opacity={.26}/></mesh>
   <mesh position={[0,1.4,-1.5]}><torusGeometry args={[12,.35,8,48,Math.PI]}/><meshBasicMaterial color={world.accent} transparent opacity={.22}/></mesh>
  </group>}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.16,0]}><circleGeometry args={[175,88]}/><meshStandardMaterial color={world.ground} roughness={.95}/></mesh>
  {activities.map(spot=>{
   const length=Math.hypot(spot.x,spot.z);
   return <mesh key={'path-'+spot.id} position={[spot.x/2,-.125,spot.z/2]} rotation={[0,Math.atan2(spot.x,spot.z),0]}><boxGeometry args={[1.65,.028,length]}/><meshStandardMaterial color={world.accent} transparent opacity={.17}/></mesh>;
  })}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.14,0]}><ringGeometry args={[3.9,4.2,32]}/><meshBasicMaterial color={world.accent} transparent opacity={.55}/></mesh>
  {Array.from({length:8},(_,i)=>{
   const angle=(i/8)*Math.PI*2;
   return <mesh key={'stone-'+i} position={[Math.cos(angle)*5.6,-.12,Math.sin(angle)*5.6]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.42,8]}/><meshStandardMaterial color="#f4efe6" roughness={.9}/></mesh>;
  })}
  {objects.map((item,i)=><group key={i} position={[item.x,0,item.z]} rotation={[0,item.turn,0]} scale={item.size}>
    {world.style==='cyberpunk'?<><mesh position={[0,1.1+(i%4)*.45,0]}><boxGeometry args={[.7,2.2+(i%4)*.9,.7]}/><meshStandardMaterial color={i%3===0?'#607ba1':'#253b59'} metalness={.5} roughness={.4}/></mesh><mesh position={[0,1.2+(i%4)*.45,.37]}><boxGeometry args={[.5,.12,.03]}/><meshBasicMaterial color={i%3===0?world.accent:'#f068ae'}/></mesh></>:
    world.style==='christmas'?<><mesh position={[0,.6,0]}><cylinderGeometry args={[.14,.23,1.2,6]}/><meshStandardMaterial color="#735441"/></mesh>{[0,1,2].map(level=><mesh key={level} position={[0,1.15+level*.45,0]}><coneGeometry args={[.82-level*.2,1.3,7]}/><meshStandardMaterial color={i%5===0?world.accent:'#32796b'}/></mesh>)}<mesh position={[0,2.46,0]}><octahedronGeometry args={[.19]}/><meshBasicMaterial color="#ffdd7b"/></mesh></>:
    world.biome==='forest'||world.biome==='garden'?<><mesh position={[0,.7,0]}><cylinderGeometry args={[.14,.23,1.4,6]}/><meshStandardMaterial color="#765849"/></mesh><mesh position={[0,1.75,0]}><coneGeometry args={[.72,1.8,7]}/><meshStandardMaterial color={i%3===0?world.accent:'#4a9a75'}/></mesh></>:
    world.biome==='desert'?<><mesh position={[0,.37,0]}><dodecahedronGeometry args={[.68,0]}/><meshStandardMaterial color={i%3===0?world.accent:'#edbc82'}/></mesh>{i%4===0&&<mesh position={[0,1.1,0]}><cylinderGeometry args={[.15,.2,1.5,6]}/><meshStandardMaterial color="#7c9f74"/></mesh>}</>:
    world.biome==='ocean'?<><mesh position={[0,.27,0]}><cylinderGeometry args={[.5,.7,.54,7]}/><meshStandardMaterial color={i%3===0?world.accent:'#a9d6bd'}/></mesh><mesh position={[0,1.05,0]}><coneGeometry args={[.65,1.1,6]}/><meshStandardMaterial color="#538d83"/></mesh></>:
    world.biome==='snow'?<><mesh position={[0,.42,0]}><dodecahedronGeometry args={[.7,0]}/><meshStandardMaterial color={i%5===0?world.accent:'#eef9f7'}/></mesh><mesh position={[0,1.15,0]}><coneGeometry args={[.52,1.1,7]}/><meshStandardMaterial color="#6d9ba5"/></mesh></>:
    <mesh position={[0,.5+(i%3)*.3,0]}><octahedronGeometry args={[.4+(i%3)*.18]}/><meshStandardMaterial color={i%4===0?world.accent:'#8b99bc'} emissive={world.accent} emissiveIntensity={.08}/></mesh>}
  </group>)}
  {activities.map(spot=><ActivityMarker key={spot.id} spot={spot} accent={world.accent} done={completed.includes(spot.id)} onAction={onAction}/>)}
  {activities.every(spot=>completed.includes(spot.id))&&<group onClick={event=>{event.stopPropagation();onAction('finale');}}><mesh position={[0,.07,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[4.4,.22,8,40]}/><meshStandardMaterial color="#fff0a5" emissive={world.accent} emissiveIntensity={.8}/></mesh></group>}
  <Landmark world={world}/>
  {entered?<ExplorePlayer onMove={onMove}/>:<OrbitControls makeDefault autoRotate={autoRotate} autoRotateSpeed={.4} target={[0,1.2,0]} enablePan={false} minDistance={12} maxDistance={120} maxPolarAngle={Math.PI*.49}/>}
 </Canvas>;
}

type SavedWorld={id:string;partySlug:string;creatorName:string;creatorId:string;world:ExploreWorld;createdAt:number;updatedAt:number};

export function ExploreWorlds({partySlug='',onExit,initialStyle='toy',initialWorld,initialSavedId='',initialLookupId='',initialPublishedId=''}:{partySlug?:string;onExit?:()=>void;initialStyle?:WorldStyle;initialWorld?:ExploreWorld;initialSavedId?:string;initialLookupId?:string;initialPublishedId?:string}){
 const guestName=useMultiplayer(s=>s.guestName);
 const [world,setWorld]=useState(()=>initialWorld??createWorld(1,'',initialStyle));
 const [style,setStyle]=useState<WorldStyle>(initialWorld?.style??initialStyle);
 const [count,setCount]=useState(1);
 const [entered,setEntered]=useState(false);
 const [visitedVillage,setVisitedVillage]=useState(false);
 const villageVisible=entered&&world.style==='christmas';
 useEffect(()=>{if(villageVisible)setVisitedVillage(true);},[villageVisible]);
 const [autoRotate,setAutoRotate]=useState(true);
 const [prompt,setPrompt]=useState('');
 const [promptOpen,setPromptOpen]=useState(false);
 const [customOpen,setCustomOpen]=useState(false);
 const [galleryOpen,setGalleryOpen]=useState(false);
 const [savedWorlds,setSavedWorlds]=useState<SavedWorld[]>([]);
 const [saving,setSaving]=useState(false);
 const [savedId,setSavedId]=useState(initialSavedId);
 const publishedId=world===initialWorld?initialPublishedId:'';
 const [statusNote,setStatusNote]=useState('');
 const [guestKey,setGuestKey]=useState('');
 const [keyOpen,setKeyOpen]=useState(false);
 const [hostKey,setHostKey]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [source,setSource]=useState<'code'|'ai'>('code');
 const [copied,setCopied]=useState(false);
 const [worldLink,setWorldLink]=useState('');
 const [position,setPosition]=useState({x:0,z:12,yaw:0});
 const positionRef=useRef({x:0,z:12,yaw:0});
 const completedRef=useRef<string[]>([]);
 const [completed,setCompleted]=useState<string[]>([]);
 const [activityNote,setActivityNote]=useState('');
 const activities=useMemo(()=>worldActivities(world),[world.seed,world.biome,world.style]);
 const theme=useMemo(()=>worldActivityTheme(world),[world.biome,world.style]);
 const activityKey='wonderlaand-explore-progress:'+world.seed+':'+world.biome+':'+world.style;
 useEffect(()=>{
  let saved:string[]=[];
  try{const value=JSON.parse(localStorage.getItem(activityKey)||'[]');if(Array.isArray(value))saved=value.filter((id):id is string=>typeof id==='string');}catch{}
  completedRef.current=saved;setCompleted(saved);setActivityNote('');
  positionRef.current={x:0,z:12,yaw:0};setPosition(positionRef.current);
 },[activityKey]);
 const onMove=useCallback((x:number,z:number,yaw:number)=>{
  positionRef.current={x,z,yaw};setPosition(positionRef.current);
 },[]);
 const onAction=useCallback((id:string)=>{
  const spot=activities.find(item=>item.id===id);
  const finale=id==='finale'&&activities.every(item=>completedRef.current.includes(item.id));
  if(!spot&&!finale)return;
  const distance=Math.hypot(positionRef.current.x-(spot?.x??0),positionRef.current.z-(spot?.z??0));
  if(distance>(finale?6:5)){setActivityNote('Move closer to '+(spot?.label??'the world heart')+' to interact.');return;}
  if(completedRef.current.includes(id)){setActivityNote(spot?.label+' already discovered.');return;}
  const next=[...completedRef.current,id];
  completedRef.current=next;setCompleted(next);
  try{localStorage.setItem(activityKey,JSON.stringify(next));}catch{}
  setActivityNote(finale?'World complete! Make another world whenever you like.':spot!.kind==='collect'?spot!.label+' collected!':spot!.kind==='beacon'?spot!.label+' is glowing!':spot!.label+' discovered!');
 },[activities,activityKey]);
 const remaining=activities.filter(item=>!completed.includes(item.id));
 const nearest=remaining.length?remaining.reduce((best,item)=>Math.hypot(item.x-position.x,item.z-position.z)<Math.hypot(best.x-position.x,best.z-position.z)?item:best):null;
 const destination=nearest??{id:'finale',x:0,z:0,label:'World heart',action:'Celebrate this world',icon:'✦'};
 const destinationDistance=Math.round(Math.hypot(destination.x-position.x,destination.z-position.z));
 const destinationAngle=Math.atan2(destination.x-position.x,-(destination.z-position.z))-position.yaw;
 const basePathRef=useRef<string>('');
 const [currentPath,setCurrentPath]=useState('');
 useEffect(()=>{
  if(!basePathRef.current)basePathRef.current=location.pathname+location.search;
  const params=new URLSearchParams(location.search);
  const partyParam=params.get('party');
  const linkedId=savedId||publishedId;
  if(linkedId){
   setWorldLink(location.origin+'/world/'+encodeURIComponent(linkedId));
   if(entered&&(location.pathname==='/'||location.pathname==='/explore')){
    window.history.replaceState(null,'','/world/'+encodeURIComponent(linkedId)+(partyParam?'?party='+encodeURIComponent(partyParam):''));
   }
   return;
  }
  if(entered&&world.style==='christmas'){
   setWorldLink(location.origin+'/world/christmas-village');
   if(location.pathname==='/'||location.pathname==='/explore'||location.pathname==='/christmas'){
    window.history.replaceState(null,'','/world/christmas-village'+(partyParam?'?party='+encodeURIComponent(partyParam):''));
   }
   return;
  }
  setWorldLink(location.origin+(world.style==='christmas'&&world.name==='Christmas Village'?'/world/christmas-village':'/world?scene='+encodeURIComponent(JSON.stringify(world))));
  if(!entered&&(location.pathname==='/'||location.pathname==='/explore')){
   const q=new URLSearchParams();
   if(style!=='toy')q.set('style',style);
   if(partyParam)q.set('party',partyParam);
   const target='/explore'+(q.toString()?'?'+q.toString():'');
   if(location.pathname+location.search!==target)window.history.replaceState(null,'',target);
  }
  setCurrentPath(location.pathname);
 },[world,style,savedId,publishedId,entered]);
 useEffect(()=>{
  const id=new URLSearchParams(location.search).get('id')?.trim()||initialLookupId.trim();
  if(id){
   fetch('/api/worlds?id='+encodeURIComponent(id),{cache:'no-store'})
    .then(async r=>{const data=await r.json().catch(()=>null);return {ok:r.ok,data};})
    .then(({ok,data})=>{
     if(ok&&data?.world){setWorld(data.world);setStyle(data.world.style);setSavedId(id);}
     else if(initialLookupId&&data?.error){setError(String(data.error));}
    })
    .catch(()=>{});
  }
 },[initialLookupId]);
 const loadGallery=async()=>{
  try{
   const res=await fetch('/api/worlds'+(partySlug?'?party='+encodeURIComponent(partySlug):''),{cache:'no-store'});
   if(res.ok){const data=await res.json();if(Array.isArray(data.worlds))setSavedWorlds(data.worlds);}
  }catch{}
 };
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/api/worlds/key'+(partySlug?'?party='+encodeURIComponent(partySlug):''),{signal:controller.signal,cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(data)setHostKey(!!data.available);}).catch(()=>{});
  void loadGallery();
  return ()=>controller.abort();
 },[partySlug]);
 const next=(text='',chosenStyle=style)=>{const index=count+1;setCount(index);setWorld(createWorld(index,text,chosenStyle));setSavedId('');setStatusNote('');setSource('code');setError('');setCopied(false);};
 const saveWorld=async(asNew=false)=>{
  setSaving(true);setError('');setStatusNote('');
  try{
   const creatorId=getVisitorId();
   const isUpdate=!!savedId&&!asNew;
   const res=await fetch('/api/worlds',{
    method:isUpdate?'PUT':'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:isUpdate?savedId:undefined,world,partySlug,creatorId,creatorName:(guestName||'').trim()||'Guest'}),
   });
   const data=await res.json();
   if(!res.ok)throw new Error(data.error||'World could not be saved.');
   setSavedId(data.id);
   setStatusNote(isUpdate?'World updated!':'World saved!');
   setTimeout(()=>setStatusNote(''),2500);
   void loadGallery();
  }catch(cause){setError(cause instanceof Error?cause.message:'World could not be saved.');}
  finally{setSaving(false);}
 };
 const deleteWorld=async(id:string)=>{
  try{
   const creatorId=getVisitorId();
   const res=await fetch('/api/worlds?id='+encodeURIComponent(id)+'&creatorId='+encodeURIComponent(creatorId),{method:'DELETE'});
   if(res.ok){
    if(savedId===id)setSavedId('');
    void loadGallery();
   }
  }catch{}
 };
 const share=async()=>{
  try{await navigator.clipboard.writeText(worldLink);setCopied(true);setTimeout(()=>setCopied(false),2500);}
  catch{setError('Copy the world link from the field below.');}
 };
 async function createFromPrompt(event:FormEvent){
  event.preventDefault();
  const request=prompt.trim();
  if(!request)return;
  if(!hostKey&&!guestKey.trim()){next(request);setPromptOpen(false);return;}
  setBusy(true);setError('');
  try{
   const response=await fetch('/api/worlds/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:request,style,partySlug,guestKey:guestKey.trim()})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'This world could not be generated.');
   setWorld(data.world);setSavedId('');setCount(n=>n+1);setSource('ai');setPromptOpen(false);setCopied(false);
  }catch(cause){setError(cause instanceof Error?cause.message:'This world could not be generated.');}
  finally{setBusy(false);}
 }
 const showRealChristmasHero=!entered&&world.style==='christmas'&&!customOpen&&!savedId&&world.name==='Christmas Village';
 const handleExit=()=>{
  if(basePathRef.current&&(location.pathname==='/explore'||location.pathname.startsWith('/world/christmas-village'))){
   window.history.replaceState(null,'',basePathRef.current);
  }
  onExit?.();
 };
 const myId=getVisitorId();
 return <><main id={villageVisible?undefined:'main'} className="explore-worlds" inert={villageVisible} style={{'--world-sky':world.sky,visibility:villageVisible?'hidden':undefined} as CSSProperties}>
  <div className="explore-canvas"><WorldScene world={world} autoRotate={autoRotate} entered={entered&&!villageVisible} paused={villageVisible} activities={activities} completed={completed} onMove={onMove} onAction={onAction}/>{showRealChristmasHero&&<div className="explore-christmas-backdrop" aria-hidden="true"/>}</div>
  <header className="explore-header"><div className="explore-nav">{entered?<button type="button" className="explore-back" onClick={()=>setEntered(false)}>← Exit world</button>:onExit&&<button type="button" className="explore-back" onClick={handleExit}>← Back to Wonderland</button>}<a href="/explore" aria-current={currentPath==='/explore'?'page':undefined}>Explore</a><a href="/birthday">Birthday</a><a href="/park">Park</a><a href="/world/christmas-village" aria-current={world.style==='christmas'?'page':undefined}>Christmas</a><a href="/cyberpunk" aria-current={world.style==='cyberpunk'?'page':undefined}>Cyberpunk</a></div>{entered?<span className="explore-badge">{world.name} · Walking inside</span>:showRealChristmasHero?<span className="explore-badge">🎄 Real 3D Christmas Village preview</span>:<button type="button" className="explore-badge" onClick={()=>setAutoRotate(r=>!r)} style={{cursor:'pointer'}}>{autoRotate?'⟳ Auto-orbit on':'⟳ Auto-orbit off'}</button>}</header>
  {!entered&&<section className="explore-card" aria-live="polite"><small>WORLD {count} · {savedId?'Saved #'+savedId:publishedId?'Published #'+publishedId:source==='ai'?'AI assisted':showRealChristmasHero?'Featured 3D destination':'Made with code'}{statusNote?' · '+statusNote:''}</small><h1>{world.name}</h1><p>{showRealChristmasHero?'St. Nicholas Cathedral, Santa’s Workshop, Polar Express railway, crystal caverns, Dress-Up Studio & Merry Christmas sky show.':world.description}</p>
   <label className="explore-style">World style<select value={style} onChange={event=>{const selected=event.target.value as WorldStyle;setStyle(selected);setSavedId('');setStatusNote('');setSource('code');setCopied(false);setWorld(createWorld(count,'',selected));}}><option value="toy">Toy world</option><option value="christmas">Christmas world</option><option value="cyberpunk">Cyberpunk world</option></select></label>
   <div className="explore-actions">
    <button className="primary" type="button" onClick={()=>setEntered(true)}>Enter this world</button>
    <button type="button" onClick={()=>next()}>Next random →</button>
    <button type="button" onClick={()=>{setCustomOpen(open=>!open);setPromptOpen(false);setGalleryOpen(false);}} aria-expanded={customOpen}>Customize</button>
    <button type="button" onClick={()=>{setPromptOpen(open=>!open);setCustomOpen(false);setGalleryOpen(false);}} aria-expanded={promptOpen}>Describe</button>
    <button type="button" className={savedId?'primary':''} disabled={saving} onClick={()=>void saveWorld(false)}>{saving?'Saving…':savedId?'Update world':'Save world'}</button>
    {savedId&&<button type="button" disabled={saving} onClick={()=>void saveWorld(true)}>Save as new</button>}
    <button type="button" onClick={()=>{setGalleryOpen(open=>!open);setPromptOpen(false);setCustomOpen(false);}} aria-expanded={galleryOpen}>Saved ({savedWorlds.length})</button>
    <button type="button" onClick={()=>void share()}>{copied?'Copied':'Copy link'}</button>
   </div>
   <input className="explore-link" aria-label="World link" readOnly value={worldLink} onFocus={event=>event.target.select()}/>
   {customOpen&&<div className="explore-prompt" style={{display:'grid',gap:'8px'}}>
    <div style={{display:'flex',gap:'6px',flexWrap:'wrap'}}>
     {worldPresets.map(p=><button key={p.label} type="button" onClick={()=>{setWorld(w=>({...p.world,seed:w.seed}));setStyle(p.world.style);}} style={{fontSize:'.78rem',padding:'4px 8px',borderRadius:'999px'}}>{p.label}</button>)}
    </div>
    <label>World name<input type="text" maxLength={54} value={world.name} onChange={e=>setWorld(w=>({...w,name:e.target.value}))}/></label>
    <label>Description<input type="text" maxLength={180} value={world.description} onChange={e=>setWorld(w=>({...w,description:e.target.value}))}/></label>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px'}}>
     <label>Biome<select value={world.biome} onChange={e=>setWorld(w=>({...w,biome:e.target.value as WorldBiome}))}>{biomes.map(b=><option key={b} value={b}>{b[0].toUpperCase()+b.slice(1)}</option>)}</select></label>
     <label>Landmark<select value={world.feature} onChange={e=>setWorld(w=>({...w,feature:e.target.value as WorldFeature}))}>{features.map(f=><option key={f} value={f}>{f[0].toUpperCase()+f.slice(1)}</option>)}</select></label>
     <label>Atmosphere<select value={world.atmosphere} onChange={e=>setWorld(w=>({...w,atmosphere:e.target.value as WorldAtmosphere}))}>{atmospheres.map(a=><option key={a} value={a}>{a[0].toUpperCase()+a.slice(1)}</option>)}</select></label>
     <label>Density<select value={world.density} onChange={e=>setWorld(w=>({...w,density:e.target.value as WorldDensity}))}>{densities.map(d=><option key={d} value={d}>{d[0].toUpperCase()+d.slice(1)}</option>)}</select></label>
    </div>
    <div style={{display:'flex',gap:'12px',alignItems:'center',flexWrap:'wrap'}}>
     <label style={{display:'flex',alignItems:'center',gap:'6px'}}>Sky <input type="color" value={world.sky} onChange={e=>setWorld(w=>({...w,sky:e.target.value}))}/></label>
     <label style={{display:'flex',alignItems:'center',gap:'6px'}}>Ground <input type="color" value={world.ground} onChange={e=>setWorld(w=>({...w,ground:e.target.value}))}/></label>
     <label style={{display:'flex',alignItems:'center',gap:'6px'}}>Accent <input type="color" value={world.accent} onChange={e=>setWorld(w=>({...w,accent:e.target.value}))}/></label>
     <button type="button" onClick={()=>setWorld(w=>({...w,seed:Math.floor(Math.random()*0x7fffffff)}))}>🎲 Shuffle layout</button>
    </div>
   </div>}
   {galleryOpen&&<div className="explore-prompt" style={{display:'grid',gap:'6px',maxHeight:'220px',overflowY:'auto'}}>
    {savedWorlds.length===0?<p style={{margin:0}}>No saved worlds yet. Click Save world to share yours!</p>:savedWorlds.map(item=><div key={item.id} style={{display:'flex',gap:'6px',alignItems:'center'}}>
     <button type="button" onClick={()=>{setWorld(item.world);setStyle(item.world.style);setSavedId(item.id);setGalleryOpen(false);setStatusNote('Editing #'+item.id);}} style={{flex:1,display:'flex',justifyContent:'space-between',alignItems:'center',padding:'6px 10px',borderRadius:'8px',textAlign:'left'}}>
      <span><strong>{item.world.name}</strong> <small style={{opacity:.75}}>by {item.creatorName}</small></span>
      <small>{item.world.biome} · {item.world.atmosphere}</small>
     </button>
     <button type="button" className="primary" onClick={()=>{setWorld(item.world);setStyle(item.world.style);setSavedId(item.id);setGalleryOpen(false);setEntered(true);}} style={{padding:'6px 10px',borderRadius:'8px'}}>Enter →</button>
     {(!item.creatorId||item.creatorId===myId)&&<button type="button" aria-label={'Delete '+item.world.name} onClick={()=>void deleteWorld(item.id)} style={{padding:'6px 8px',borderRadius:'8px'}}>✕</button>}
    </div>)}
   </div>}
   {promptOpen&&<form className="explore-prompt" onSubmit={createFromPrompt}>
    <label htmlFor="world-prompt">What world would you like to see?</label><textarea id="world-prompt" maxLength={500} value={prompt} onChange={event=>setPrompt(event.target.value)} placeholder="A moonlit forest of glowing trees" required/>
    <div className="explore-prompt-foot"><span>{guestKey||hostKey?'AI will shape the scene.':'Code will shape the scene. Add an API key for AI.'}</span><button className="primary" disabled={busy}>{busy?'Making world…':'Create world'}</button></div>
    <button type="button" className="explore-key-toggle" onClick={()=>setKeyOpen(open=>!open)} aria-expanded={keyOpen}>{keyOpen?'Hide API key':'Bring your own OpenAI API key'}</button>
    {keyOpen&&<label htmlFor="guest-world-key">Your API key stays in this tab and is sent only for your request.<input id="guest-world-key" type="password" autoComplete="off" value={guestKey} onChange={event=>setGuestKey(event.target.value)} placeholder="sk-…"/></label>}
    {error&&<p className="explore-error" role="alert">{error} You can still open a world made with code.</p>}
   </form>}
   {!promptOpen&&error&&<p className="explore-error" role="alert">{error}</p>}
  </section>}
  {entered&&<>
   <section className="explore-activity-hud" aria-live="polite">
    <div className="explore-progress"><strong>{completed.includes('finale')?'World complete':theme.collect+' trail'}</strong><span>{Math.min(completed.length,activities.length)}/{activities.length} found</span></div>
    <div className="explore-progress-bar"><span style={{width:Math.min(completed.length/activities.length*100,100)+'%'}}/></div>
    <div className="explore-destination"><span className="explore-compass" style={{transform:`rotate(${destinationAngle}rad)`}}>↑</span><div><strong>{destination.icon} {destination.label}</strong><small>{destinationDistance} m away · Follow the glowing path</small></div></div>
    {destinationDistance<=5&&(!completed.includes('finale'))&&<button type="button" className="explore-interact" onClick={()=>onAction(destination.id)}>{destination.action}</button>}
    {activityNote&&<p className="explore-activity-note">{activityNote}</p>}
    {completed.includes('finale')&&<button type="button" className="explore-interact" onClick={()=>{setEntered(false);next();}}>Open another world →</button>}
   </section>
   <div className="explore-move-controls" aria-label="Movement controls">
    {([['a','←'],['w','↑'],['s','↓'],['d','→']] as const).map(([key,label])=><button key={key} type="button" aria-label={{a:'Move left',w:'Move forward',s:'Move back',d:'Move right'}[key]} onPointerDown={event=>{event.currentTarget.setPointerCapture(event.pointerId);exploreKeys.add(key);}} onPointerUp={()=>exploreKeys.delete(key)} onPointerCancel={()=>exploreKeys.delete(key)} onLostPointerCapture={()=>exploreKeys.delete(key)}>{label}</button>)}
   </div>
  </>}
  <p className="explore-hint">{entered?'WASD / Arrow keys to move · Drag the scene to turn':'Drag to look around · Scroll or pinch to zoom · Save & update your worlds'}</p>
 </main>
 {(villageVisible||visitedVillage)&&world.style==='christmas'&&<ChristmasVillageExperience active={villageVisible} onExit={()=>setEntered(false)}/>}
 </>;
}
