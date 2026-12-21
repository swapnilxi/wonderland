'use client';

import { useEffect, useState } from 'react';
import {
 auraIds,
 auraLabels,
 backpackIds,
 backpackLabels,
 bootIds,
 bootLabels,
 capeIds,
 capeLabels,
 characterPresets,
 defaultAvatar,
 expressionIds,
 expressionLabels,
 glassesIds,
 glassesLabels,
 gloveIds,
 gloveLabels,
 hairColors,
 hairStyleIds,
 hairStyleLabels,
 handheldIds,
 handheldLabels,
 hatIds,
 hatLabels,
 loadAvatarSlots,
 outfitColors,
 outfitStyleIds,
 outfitStyleLabels,
 randomizeAvatar,
 resolveAvatar,
 saveAvatarSlot,
 scarfIds,
 scarfLabels,
 skinColors,
 type Avatar,
 type CharacterEmote,
} from '../../game/avatar';
import { christmasTracks, type AudioSettings } from '../../game/christmas-audio';
import {
 christmasStars,
 hiddenPresents,
 LAKE_CENTER,
 LAKE_RADII,
 marketStalls,
 musicalBells,
 photoSpots,
 RACE_CENTER,
 RACE_RADII,
 villageAchievements,
 villageHouses,
 villageZones,
 type VillageHouse,
 type VillageProgress,
 type VillageZone,
} from '../../game/christmas-village-data';
import { getVehiclesForWorld, vehicleColors, type VehicleType } from '../../game/vehicles';
import { CharacterPreview3D, type PreviewBackdrop } from '../../game/wardrobe-avatar';
import {
 cinematicMeta,
 timePresets,
 weatherMeta,
 type CinematicId,
 type TimeOfDayMode,
 type WeatherMode,
} from '../../game/christmas-v3-atmosphere';

import {discoveries, lanes, riverCenter, type DiscoveryId} from '../../game/christmas-village-v2';
import {type PhotoFilter,type PhotoFrame,type PhotoSettings} from '../../game/world-photo';
import { obbyLevels, type ObbyProgress } from '../../game/christmas-obby';
import type { FriendPeer } from '../../game/christmas-obby-scene';
import { arcadeCatalog, type ArcadeHudState, type ArcadeMode, type ArcadeProgress } from '../../game/christmas-arcade';
import type { ArcadeActionInput } from '../../game/christmas-arcade-scenes';

export type QualityLevel='low'|'medium'|'high';

export type HudSnapshot={
 x:number;
 z:number;
 yaw:number;
 speed:number;
 altitude?:number;
 onIce:boolean;
 zone:VillageZone;
 vehiclesCount:number;
 activeVehicle:{id:string;type:VehicleType;name:string;icon:string}|null;
};

export type InteractionPrompt={
 id:string;
 label:string;
 icon:string;
 key?:string;
 secondary?:{label:string;action:()=>void};
};

type DrawerId=null|'map'|'wardrobe'|'garage'|'quests'|'audio'|'sky'|'obby'|'invite'|'games';

type Props={
 hud:HudSnapshot;
 prompt:InteractionPrompt|null;
 toast:string;
 avatar:Avatar;
 emote:CharacterEmote;
 progress:VillageProgress;
 unlockedCount:number;
 audioSettings:AudioSettings;
 audioReady:boolean;
 quality:QualityLevel|'auto';
 photoMode:boolean;
 photo:PhotoSettings;
 discovery:DiscoveryId|null;
 ride:string|null;
 onControlsPaused:(paused:boolean)=>void;
 raceActive:boolean;
 raceCheckpoint:number;
 activeInterior:VillageHouse|null;
 interiorMovement?:boolean;
 interiorOverlay?:{title:string;subtitle:string;icon:string}|null;
 obbyActive:boolean;
 obbyProgress:ObbyProgress;
 obbyElapsedMs:number;
 arcadeMode:ArcadeMode;
 arcadeHud:ArcadeHudState|null;
 arcadeProgress:ArcadeProgress;
 onStartArcade:(mode:ArcadeMode)=>void;
 onExitArcade:()=>void;
 onReplayArcade:()=>void;
 onArcadeInput:(patch:Partial<ArcadeActionInput>)=>void;
 trainTurbo:boolean;
 onToggleTrainTurbo:()=>void;
 onTrainWhistle:()=>void;
 onOpenTreeStudio:()=>void;
 onOpenWorkshopStudio:()=>void;
 onOpenWorld?:(worldId:'cocoa'|'ginger'|'scarf'|'bells'|'workshop'|'church'|'cavern'|'chapel')=>void;
 onStartObby:(level?:number)=>void;
 onExitObby:()=>void;
 onResetObby:()=>void;
 roomCode:string;
 friendName:string;
 friends:FriendPeer[];
 onSetRoomCode:(code:string)=>void;
 onCreateRoom:()=>void;
 onSetFriendName:(name:string)=>void;
 onCopyInviteLink:()=>void;
 onExit:()=>void;
 onUpdateAvatar:(next:Avatar)=>void;
 onEmote:(e:CharacterEmote)=>void;
 onSpawnVehicle:(type:VehicleType,color?:string)=>void;
 onExitVehicle:()=>void;
 onHorn:()=>void;
 onThrowSnowball:()=>void;
 onStartRace:()=>void;
 onTeleport:(zone:VillageZone)=>void;
 onInteractPrompt:()=>void;
 onUpdateAudio:(next:AudioSettings)=>void;
 onEnableAudio:()=>void;
 onQualityChange:(q:QualityLevel|'auto')=>void;
 onTogglePhotoMode:()=>void;
 onPhotoChange:(value:PhotoSettings)=>void;
 onCapturePhoto:()=>void;
 onTouchDrive:(fwd:number,strafe:number)=>void;
 onFlightClimb:(climb:number)=>void;
 onExitInterior:()=>void;
 onJump:()=>void;
 timeMode:TimeOfDayMode;
 weatherMode:WeatherMode;
 firstPerson:boolean;
 activeCinematic:CinematicId|null;
 onTimeModeChange:(m:TimeOfDayMode)=>void;
 onWeatherModeChange:(m:WeatherMode)=>void;
 onToggleFirstPerson:()=>void;
 onStartCinematic:(id:CinematicId)=>void;
 onSkipCinematic:()=>void;
};

function OptionRow<T extends string>({
 label,items,labels,value,onChange,
}:{label:string;items:readonly T[];labels:Record<T,string>;value:T;onChange:(v:T)=>void}){
 return <div className="cv-option-row">
  <span className="cv-option-label">{label}</span>
  <div className="cv-chip-row">
   {items.map(item=><button key={item} type="button" className="cv-chip" aria-pressed={value===item} onClick={()=>onChange(item)}>{labels[item]}</button>)}
  </div>
 </div>;
}

function SwatchRow({label,colors,value,onChange}:{label:string;colors:readonly string[];value:string;onChange:(c:string)=>void}){
 return <div className="cv-option-row">
  <span className="cv-option-label">{label}</span>
  <div className="cv-swatch-row">
   {colors.map(c=><button key={c} type="button" className="cv-swatch" style={{background:c}} aria-label={label+' '+c} aria-pressed={value===c} onClick={()=>onChange(c)}/>)}
  </div>
 </div>;
}

function MiniMapSVG({hud,progress,expanded=false,onTeleport}:{hud:HudSnapshot;progress:VillageProgress;expanded?:boolean;onTeleport?:(z:VillageZone)=>void}){
 const size=expanded?340:124;
 const scale=size/266;
 const cx=size/2;
 const cy=size*(expanded?0.56:0.53);
 const toX=(wx:number)=>cx+wx*scale;
 const toY=(wz:number)=>cy+wz*scale;
 const labelOffset:Record<string,[number,number]>={
  plaza:[0,-10],
  workshop:[0,-10],
  market:[-14,15],
  lake:[0,-16],
  forest:[0,16],
  park:[0,31],
  street:[-20,16],
  shrine:[52,1],
  ridge:[14,12],
  castle:[0,-10],
  observatory:[-20,-10],
  gingerbread:[0,15],
  festival:[0,-13],
  resort:[0,15],
  church:[12,-10],
  tunnel:[-22,-10],
  gardens:[2,-10],
  chapel:[-8,16],
 };
 const shortName:Record<string,string>={
  plaza:'Plaza',
  workshop:"Santa's Workshop",
  market:'Market',
  lake:'Frozen Lake',
  forest:'Snow Forest',
  park:'Adventure Park',
  street:'Residential St',
  shrine:'North Star Shrine',
  ridge:'Ridge',
  castle:"Santa's Castle",
  observatory:'Observatory',
  gingerbread:'Gingerbread',
  festival:'Festival Isle',
  resort:'Winter Resort',
  church:'Cathedral',
  tunnel:'Train Tunnel',
  gardens:'Gardens',
  chapel:'Chapel',
 };

 return <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className={expanded?'cv-worldmap-svg':'cv-minimap-svg'}>
  <rect x={0} y={0} width={size} height={size} rx={expanded?20:14} fill="#0e2038"/>
  <circle cx={cx} cy={cy} r={112*scale} fill="#16304f" stroke="#3b638f" strokeWidth={1.5}/>
  {/* Frozen Lake */}
  <ellipse cx={toX(LAKE_CENTER.x)} cy={toY(LAKE_CENTER.z)} rx={LAKE_RADII.rx*scale} ry={LAKE_RADII.rz*scale} fill="#5ec4ee" opacity={.55}/>
  {/* Race track oval */}
  <ellipse cx={toX(RACE_CENTER.x)} cy={toY(RACE_CENTER.z)} rx={RACE_RADII.rx*scale} ry={RACE_RADII.rz*scale} fill="none" stroke="#c7d9ed" strokeWidth={expanded?3.5:1.8} strokeDasharray="3 2" opacity={.65}/>
  <polyline points={Array.from({length:25},(_,i)=>{const z=-77+i*6.3;return `${toX(riverCenter(z))},${toY(z)}`;}).join(' ')}
   fill="none" stroke="#6d9fbf" strokeWidth={expanded?3.5:1.6} opacity={.64}/>
  {lanes.filter(lane=>lane.map).map((lane,i)=><polyline key={i} points={lane.points.map(([x,z])=>`${toX(x)},${toY(z)}`).join(' ')}
   fill="none" stroke="#b4c2d2" strokeLinecap="round" strokeLinejoin="round" strokeWidth={expanded?3:1.25} opacity={.58}/>)}
  {/* Uncollected stars */}
  {christmasStars.filter(s=>!progress.stars.includes(s.id)).map(s=><circle key={s.id} cx={toX(s.x)} cy={toY(s.z)} r={expanded?3.2:1.8} fill="#ffe066"/>)}
  {/* Zone pins */}
  {villageZones.filter(z=>z.id!=='ridge'||progress.visitedZones.includes(z.id)).map(z=>{
   const locked=z.secret&&!progress.shrineUnlocked;
   const [ox,oy]=labelOffset[z.id]??[0,-11];
   return <g key={z.id} style={{cursor:expanded?'pointer':'default'}} onClick={expanded&&onTeleport?()=>onTeleport(z):undefined}>
    <circle cx={toX(z.x)} cy={toY(z.z)} r={expanded?6.8:3.3} fill={locked?'#64748b':z.color} stroke="#0f172a" strokeWidth={1.2}/>
    {expanded&&<text x={toX(z.x)+ox} y={toY(z.z)+oy} textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700" paintOrder="stroke" stroke="#0e2038" strokeWidth="3">{shortName[z.id]??z.name}</text>}
   </g>;
  })}
  {/* Player arrow */}
  <g transform={`translate(${toX(hud.x)} ${toY(hud.z)}) rotate(${(-hud.yaw*180/Math.PI)})`}>
   <polygon points="0,-6 4.5,5 0,2.5 -4.5,5" fill="#ffffff" stroke="#0f172a" strokeWidth={1}/>
  </g>
 </svg>;
}

export function ChristmasVillageHUD({
 hud,prompt,toast,avatar,emote,progress,unlockedCount,audioSettings,audioReady,quality,
 photoMode,photo,raceActive,raceCheckpoint,activeInterior,interiorMovement,interiorOverlay,obbyActive,obbyProgress,obbyElapsedMs,
 arcadeMode,arcadeHud,arcadeProgress,onStartArcade,onExitArcade,onReplayArcade,onArcadeInput,
 trainTurbo,onToggleTrainTurbo,onTrainWhistle,onOpenTreeStudio,onOpenWorkshopStudio,onOpenWorld,
 onStartObby,onExitObby,onResetObby,roomCode,friendName,friends,onSetRoomCode,onCreateRoom,onSetFriendName,onCopyInviteLink,
 discovery,ride,onControlsPaused,
 onExit,onUpdateAvatar,onEmote,onSpawnVehicle,onExitVehicle,onHorn,onThrowSnowball,onStartRace,
 onTeleport,onInteractPrompt,onUpdateAudio,onEnableAudio,onQualityChange,
 onTogglePhotoMode,onPhotoChange,onCapturePhoto,onTouchDrive,onFlightClimb,onExitInterior,onJump,
 timeMode,weatherMode,firstPerson,activeCinematic,onTimeModeChange,onWeatherModeChange,onToggleFirstPerson,onStartCinematic,onSkipCinematic,
}:Props){
 const [drawer,setDrawer]=useState<DrawerId>(null);
 const [hidePhoto,setHidePhoto]=useState(false);
 const [joinCode,setJoinCode]=useState('');
 const [wardrobeTab,setWardrobeTab]=useState<'presets'|'face'|'outfit'|'acc'|'magic'>('presets');
 const [studioBg,setStudioBg]=useState<PreviewBackdrop>('cozy');
 const [savedSlots,setSavedSlots]=useState<(Avatar|null)[]>(()=>loadAvatarSlots());
 const insideAny=!!activeInterior||!!interiorOverlay;
 const currentObbyMeta=obbyLevels[obbyProgress.currentLevel-1]??obbyLevels[0];
 const fmtTime=(ms:number)=>{const s=Math.max(0,Math.floor(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
 useEffect(()=>{
  onControlsPaused(!!drawer);
  if(drawer)onTouchDrive(0,0);
 },[drawer,onControlsPaused,onTouchDrive]);
 useEffect(()=>{
  if(!photoMode){setHidePhoto(false);return;}
  const key=(event:KeyboardEvent)=>{if(event.key.toLowerCase()==='i'&&!event.repeat)setHidePhoto(value=>!value);};
  window.addEventListener('keydown',key);
  return ()=>window.removeEventListener('keydown',key);
 },[photoMode]);
 const [selectedVehicleColor,setSelectedVehicleColor]=useState<string>('#c82333');
 const resolved=resolveAvatar(avatar);
 const vehicles=getVehiclesForWorld('christmas');
 const close=()=>setDrawer(null);

 if(photoMode){
  return <div className="cv-photo-overlay">
   {photo.frame!=='none'&&<div className={`cv-photo-frame cv-photo-${photo.frame}`}><span>{photo.frame==='postcard'?'Christmas Village':'❄'}</span></div>}
   {hidePhoto?<button type="button" className="cv-btn-ghost cv-photo-show" onClick={()=>setHidePhoto(false)}>Show photo controls</button>:
    <div className="cv-photo-bar">
     <div className="cv-chip-row" aria-label="Photo filters">
      {(['none','warm','frost','starlight'] as PhotoFilter[]).map(f=><button key={f} type="button" className="cv-chip" aria-pressed={photo.filter===f} onClick={()=>onPhotoChange({...photo,filter:f})}>{f==='none'?'Natural':f[0].toUpperCase()+f.slice(1)}</button>)}
     </div>
     <div className="cv-photo-options">
      {([
       ['orbit','Orbit',-Math.PI,Math.PI,.04],['zoom','Zoom',4,24,.25],
       ['focus','Background blur',0,1,.05],['exposure','Exposure',.65,1.45,.05],
      ] as const).map(([key,label,min,max,step])=><label key={key}>{label}<input type="range" min={min} max={max} step={step} value={photo[key]} onChange={e=>onPhotoChange({...photo,[key]:Number(e.target.value)})}/></label>)}
      <label>Frame<select aria-label="Frame" value={photo.frame} onChange={e=>onPhotoChange({...photo,frame:e.target.value as PhotoFrame})}>
       <option value="none">None</option><option value="postcard">Postcard</option><option value="snow">Snowflake</option>
      </select></label>
      <label>Pose<select aria-label="Pose" value={emote} onChange={e=>onEmote(e.target.value as CharacterEmote)}>
       <option value="none">Natural</option><option value="wave">Wave</option><option value="dance">Dance</option><option value="cheer">Cheer</option><option value="sit">Sit</option>
      </select></label>
     </div>
     <p className="cv-photo-hint">Drag to orbit · WASD to move the camera · Q/R for height · I hides the controls</p>
     <div className="cv-photo-actions">
      <button type="button" className="cv-btn-primary" onClick={onCapturePhoto}>📸 Capture PNG</button>
      <button type="button" className="cv-btn-ghost" onClick={()=>setHidePhoto(true)}>Hide controls</button>
      <button type="button" className="cv-btn-ghost" onClick={onTogglePhotoMode}>Exit Photo Mode</button>
     </div>
    </div>}
   {!hidePhoto&&toast&&<div className="cv-toast" role="status">{toast}</div>}
  </div>;
 }

 return <div className="cv-hud">
  {/* Top Bar */}
  <header className="cv-topbar">
   <div className="cv-topbar-left">
    <button type="button" className="cv-pill-btn" onClick={arcadeMode?onExitArcade:insideAny||discovery?onExitInterior:obbyActive?onExitObby:onExit}>
     {arcadeMode?'← Exit Game':insideAny||discovery?'← Back Outside':obbyActive?'← Exit Obby':'← Wonderland'}
    </button>
    <div className="cv-zone-badge">
     <span>{arcadeMode?(arcadeCatalog.find(g=>g.id===arcadeMode)?.icon??'🎮'):discovery?'✨':interiorOverlay?interiorOverlay.icon:activeInterior?'🔥':obbyActive?'🎮':ride?'🎟️':hud.zone.icon}</span>
     <div>
      <strong>{arcadeHud?arcadeHud.title:activeCinematic?cinematicMeta[activeCinematic].title:discovery?discoveries[discovery].name:interiorOverlay?interiorOverlay.title:activeInterior?activeInterior.name:obbyActive?`Polar Obby · Lv ${obbyProgress.currentLevel}/10`:ride?{train:'North Star Express',carousel:'Holiday Carousel',wheel:'Lantern Wheel',sleigh:'Sleigh Tour'}[ride]:hud.zone.name}</strong>
      <small>{arcadeHud?arcadeHud.stageLabel:activeCinematic?'Cinematic camera · Press Esc to skip':discovery?'Hidden discovery':interiorOverlay?interiorOverlay.subtitle:activeInterior?'Cozy Fireplace Interior':obbyActive?`${currentObbyMeta.title} · 🪙 ${obbyProgress.coins}`:ride?`Sightseeing${ride==='sleigh'&&hud.altitude?` · ${Math.round(hud.altitude)}m alt`:''}`:raceActive?`Race · Checkpoint ${raceCheckpoint||6}/6`:hud.activeVehicle?`${hud.activeVehicle.icon} ${hud.activeVehicle.name} · ${Math.round(hud.speed*2.4)} km/h${(hud.activeVehicle.type==='sleigh'||hud.activeVehicle.type==='carriage')?` · ${Math.round(hud.altitude??5)}m alt`:''}`:hud.onIce?'⛸️ Gliding on Ice':`⭐ ${progress.stars.length}/${christmasStars.length} · 🎁 ${progress.openedGifts.length}/${hiddenPresents.length}`}</small>
     </div>
    </div>
   </div>

   <div className="cv-topbar-right">
    <button type="button" className="cv-nav-btn" title="Games & Adventures Arcade" onClick={()=>setDrawer(d=>d==='games'?null:'games')}><span>🎮</span><b>{arcadeMode?'Games':obbyActive?`Lv ${obbyProgress.currentLevel}`:'Games'}</b></button>
    <button type="button" className="cv-nav-btn" title="Invite Friends to Co-op Room" onClick={()=>setDrawer(d=>d==='invite'?null:'invite')}><span>👥</span><b>Invite</b>{friends.length>0&&<span className="cv-badge-dot">{friends.length}</span>}</button>
    <button type="button" className="cv-nav-btn" title="Time of Day, Weather & Cinematics" onClick={()=>setDrawer(d=>d==='sky'?null:'sky')}><span>{timeMode==='morning'?'🌅':timeMode==='afternoon'?'☀️':timeMode==='evening'?'🌇':'🌙'}</span><b>Time &amp; Weather</b></button>
    <button type="button" className="cv-nav-btn" title="Toggle First-Person Camera (C)" onClick={onToggleFirstPerson}><span>{firstPerson?'👁️':'🎥'}</span><b>{firstPerson?'1P':'3P'}</b></button>
    <button type="button" className="cv-nav-btn" title="World Map & Quick Travel" onClick={()=>setDrawer(d=>d==='map'?null:'map')}><span>🗺</span><b>Map</b></button>
    <button type="button" className="cv-nav-btn" title="Character Wardrobe" onClick={()=>setDrawer(d=>d==='wardrobe'?null:'wardrobe')}><span>🧥</span><b>Outfit</b></button>
    <button type="button" className="cv-nav-btn" title="Vehicle Garage" onClick={()=>setDrawer(d=>d==='garage'?null:'garage')}><span>🦌</span><b>Rides</b></button>
    <button type="button" className="cv-nav-btn" title="Activities & Badges" onClick={()=>setDrawer(d=>d==='quests'?null:'quests')}><span>🎯</span><b>Quests</b><span className="cv-badge-dot">{unlockedCount}</span></button>
    <button type="button" className="cv-nav-btn" title="Music & Spatial Audio" onClick={()=>{if(!audioReady)onEnableAudio();setDrawer(d=>d==='audio'?null:'audio');}}><span>{audioSettings.muted?'🔇':'♫'}</span><b>Sound</b></button>
    <button type="button" className="cv-nav-btn" title="Photo Mode (V)" onClick={onTogglePhotoMode}><span>📷</span><b>Photo</b></button>
   </div>
  </header>

  {/* GTA × Roblox Obby Mission Tracker */}
  {obbyActive&&!arcadeMode&&!insideAny&&!discovery&&!ride&&!drawer&&<aside className="cv-mission-card" aria-label="Polar Obby Mission">
   <div className="cv-mission-top">
    <span>🎮 Level {obbyProgress.currentLevel} / 10</span>
    <span>{fmtTime(obbyElapsedMs)}</span>
   </div>
   <strong>{currentObbyMeta.title}</strong>
   <p>{currentObbyMeta.objective} <em style={{color:'#fde68a'}}>(Space ×2 double jump!)</em></p>
   <div className="cv-mission-bar" aria-hidden="true"><i style={{width:`${Math.min(100,(obbyProgress.completedLevels.length/10)*100)}%`}}/></div>
   <div className="cv-mission-stats">
    <span>🪙 {obbyProgress.coins}</span>
    <span>🏅 {obbyProgress.badges.length}</span>
    <span>❄️ {obbyProgress.falls} falls</span>
   </div>
   <div className="cv-mission-actions">
    {obbyProgress.currentLevel>1&&<button type="button" onClick={()=>onStartObby(obbyProgress.currentLevel-1)}>◀</button>}
    {obbyProgress.currentLevel<obbyProgress.unlockedLevel&&<button type="button" onClick={()=>onStartObby(obbyProgress.currentLevel+1)}>▶</button>}
    <button type="button" onClick={()=>onStartObby(obbyProgress.currentLevel)}>↺ Restart</button>
    <button type="button" onClick={()=>setDrawer('obby')}>Levels</button>
    <button type="button" onClick={onExitObby}>Exit</button>
   </div>
  </aside>}

  {/* Active Arcade Mini-Game HUD (Backrooms Express / Train Defense / Toybox Arena) */}
  {arcadeMode&&arcadeHud&&!drawer&&<>
   <aside className="cv-mission-card" aria-label={arcadeHud.title}>
    <div className="cv-mission-top">
     <span>{'❤️'.repeat(Math.max(0,arcadeHud.hp))}{'🖤'.repeat(Math.max(0,arcadeHud.maxHp-arcadeHud.hp))}</span>
     <span>{arcadeHud.score} pts{arcadeHud.combo>1?` · ×${arcadeHud.combo}`:''}</span>
    </div>
    <strong>{arcadeHud.progressLabel}</strong>
    <p>{arcadeHud.objective}</p>
    <div className="cv-mission-bar" aria-hidden="true"><i style={{width:`${Math.min(100,(arcadeHud.progress/Math.max(1,arcadeHud.goal))*100)}%`}}/></div>
    {arcadeHud.bossMaxHp!==undefined&&arcadeHud.bossHp!==undefined&&<div className="cv-boss-bar">
     <small>Boss HP {arcadeHud.bossHp}/{arcadeHud.bossMaxHp}</small>
     <div><i style={{width:`${Math.max(0,(arcadeHud.bossHp/arcadeHud.bossMaxHp)*100)}%`}}/></div>
    </div>}
    <div className="cv-mission-actions">
     <button type="button" onClick={onReplayArcade}>↺ Restart</button>
     <button type="button" onClick={()=>setDrawer('games')}>Games</button>
     <button type="button" onClick={onExitArcade}>Exit</button>
    </div>
   </aside>

   {arcadeHud.phase==='playing'&&<div className="cv-arcade-dock">
    <button type="button" className="cv-action-btn"
     onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onArcadeInput({left:true});}}
     onPointerUp={()=>onArcadeInput({left:false})} onPointerCancel={()=>onArcadeInput({left:false})} onLostPointerCapture={()=>onArcadeInput({left:false})}>◀</button>
    {arcadeMode==='tunnel'?<>
     <button type="button" className="cv-action-btn cv-action-primary"
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onArcadeInput({up:true});}}
      onPointerUp={()=>onArcadeInput({up:false})} onPointerCancel={()=>onArcadeInput({up:false})} onLostPointerCapture={()=>onArcadeInput({up:false})}>▲ Up</button>
     <button type="button" className="cv-action-btn"
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onArcadeInput({down:true});}}
      onPointerUp={()=>onArcadeInput({down:false})} onPointerCancel={()=>onArcadeInput({down:false})} onLostPointerCapture={()=>onArcadeInput({down:false})}>▼ Down</button>
    </>:<>
     <button type="button" className="cv-action-btn"
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onArcadeInput({jump:true});}}
      onPointerUp={()=>onArcadeInput({jump:false})} onPointerCancel={()=>onArcadeInput({jump:false})} onLostPointerCapture={()=>onArcadeInput({jump:false})}>⬆ Jump</button>
     <button type="button" className="cv-action-btn cv-action-primary"
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onArcadeInput({fire:true});}}
      onPointerUp={()=>onArcadeInput({fire:false})} onPointerCancel={()=>onArcadeInput({fire:false})} onLostPointerCapture={()=>onArcadeInput({fire:false})}>⚡ Fire</button>
    </>}
    <button type="button" className="cv-action-btn"
     onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onArcadeInput({right:true});}}
     onPointerUp={()=>onArcadeInput({right:false})} onPointerCancel={()=>onArcadeInput({right:false})} onLostPointerCapture={()=>onArcadeInput({right:false})}>▶</button>
   </div>}

   {arcadeHud.phase!=='playing'&&<div className="cv-modal-backdrop">
    <div className="cv-modal cv-result-card">
     <h2>{arcadeHud.phase==='won'?'🏆 VICTORY!':'💥 Try Again!'}</h2>
     <p style={{margin:'4px 0 12px',color:'#ffe4e6',fontSize:14}}>
      {arcadeHud.phase==='won'?`You conquered ${arcadeHud.title}!`:`So close! You reached ${arcadeHud.progressLabel}.`}
     </p>
     <div className="cv-progress-grid" style={{marginBottom:14}}>
      <div className="cv-stat-card"><strong>{arcadeHud.score}</strong><small>Score</small></div>
      <div className="cv-stat-card"><strong>{arcadeHud.phase==='won'?`+${arcadeHud.rewardCoins} 🪙`:'0'}</strong><small>Reward</small></div>
     </div>
     {arcadeHud.phase==='won'&&arcadeHud.badge&&<p style={{color:'#fde047',fontWeight:800,margin:'0 0 14px'}}>🏅 Earned Badge: {arcadeHud.badge}</p>}
     <div style={{display:'flex',gap:8,justifyContent:'center',flexWrap:'wrap'}}>
      <button type="button" className="cv-btn-primary" onClick={onReplayArcade}>↺ Play Again</button>
      <button type="button" className="cv-btn-ghost" onClick={()=>setDrawer('games')}>All Games</button>
      <button type="button" className="cv-btn-ghost" onClick={onExitArcade}>Back to Village</button>
     </div>
    </div>
   </div>}
  </>}

  {/* Corner Minimap */}
  {!insideAny&&!arcadeMode&&!discovery&&!ride&&<button type="button" className="cv-minimap-btn" aria-label="Open World Map" onClick={()=>setDrawer('map')}>
   <MiniMapSVG hud={hud} progress={progress}/>
   <span>Map</span>
  </button>}

  {/* Toast notification */}
  {toast&&<div className="cv-toast" role="status" aria-live="polite">{toast}</div>}

  {/* Skippable Cinematic Banner */}
  {activeCinematic&&<div className="cv-prompt-bar">
   <button type="button" className="cv-btn-primary" onClick={onSkipCinematic}>Skip Cinematic (Esc)</button>
  </div>}

  {/* Contextual Interaction Prompt */}
  {prompt&&!drawer&&!activeCinematic&&<div className="cv-prompt-bar">
   <button type="button" className="cv-prompt-btn" onClick={onInteractPrompt}>
    <kbd>{prompt.key||'E'}</kbd>
    <span>{prompt.icon} {prompt.label}</span>
   </button>
   {prompt.secondary&&<button type="button" className="cv-prompt-secondary" onClick={prompt.secondary.action}>
    {prompt.secondary.label}
   </button>}
  </div>}

  {arcadeMode==='tunnel'&&arcadeHud?.phase==='playing'&&!drawer&&<div className="cv-flight-hint" role="note">
   Hold <kbd>Space</kbd> to move up · <kbd>Shift</kbd> Down · <kbd>A/D</kbd> Left &amp; Right
  </div>}

  {!insideAny&&!arcadeMode&&!discovery&&!drawer&&(ride==='sleigh'||hud.activeVehicle?.type==='sleigh'||hud.activeVehicle?.type==='carriage')&&<div className="cv-flight-hint" role="note">
   Hold <kbd>Space</kbd> to move up · <kbd>Shift</kbd> Lower · Alt {Math.round(hud.altitude??5)}m / 70m
  </div>}

  {!insideAny&&!discovery&&!drawer&&ride==='train'&&<div className="cv-bottom-actions" style={{justifyContent:'flex-end'}}>
   <div className="cv-action-dock">
    <button type="button" className="cv-action-btn" onClick={onTrainWhistle}>🎺 Whistle</button>
    <button type="button" className="cv-action-btn" onClick={onToggleTrainTurbo}>{trainTurbo?'🐢 1× Normal':'⚡ 2× Turbo'}</button>
    <button type="button" className="cv-action-btn cv-action-primary" onClick={()=>onStartArcade('tunnel')}>🚇 Sleigh Tunnel</button>
   </div>
  </div>}

  {!insideAny&&!discovery&&!drawer&&ride==='sleigh'&&<div className="cv-bottom-actions" style={{justifyContent:'flex-end'}}>
   <div className="cv-action-dock">
    <button type="button" className="cv-action-btn" title="Hold Space or R to raise altitude"
     onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onFlightClimb(1);}}
     onPointerUp={()=>onFlightClimb(0)} onPointerCancel={()=>onFlightClimb(0)} onLostPointerCapture={()=>onFlightClimb(0)}>↑ Up (Space)</button>
    <button type="button" className="cv-action-btn" title="Hold Shift or Q to lower altitude"
     onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onFlightClimb(-1);}}
     onPointerUp={()=>onFlightClimb(0)} onPointerCancel={()=>onFlightClimb(0)} onLostPointerCapture={()=>onFlightClimb(0)}>↓ Down (Shift)</button>
    <button type="button" className="cv-action-btn cv-action-primary" onClick={()=>onStartArcade('tunnel')}>🚇 Tunnel Run</button>
   </div>
  </div>}

  {/* Bottom Action Controls */}
  {(!insideAny||interiorMovement)&&!arcadeMode&&!discovery&&!ride&&!drawer&&<div className="cv-bottom-actions">
   {/* Touch directional / driving pad */}
   <div className="cv-touch-pad" aria-label="Movement controls">
    {([
     ['left','←',0,-1],['up','↑',1,0],['down','↓',-1,0],['right','→',0,1],
    ] as const).map(([id,label,fwd,strafe])=><button key={id} type="button"
     onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onTouchDrive(fwd,strafe);}}
     onPointerUp={()=>onTouchDrive(0,0)}
     onPointerCancel={()=>onTouchDrive(0,0)}
     onLostPointerCapture={()=>onTouchDrive(0,0)}
     aria-label={'Move '+id}>{label}</button>)}
   </div>

   {!insideAny&&<div className="cv-action-dock">
    {hud.activeVehicle?<>
     {(hud.activeVehicle.type==='sleigh'||hud.activeVehicle.type==='carriage')&&<>
      <button type="button" className="cv-action-btn" title="Hold Space or R to raise altitude"
       onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onFlightClimb(1);}}
       onPointerUp={()=>onFlightClimb(0)} onPointerCancel={()=>onFlightClimb(0)} onLostPointerCapture={()=>onFlightClimb(0)}>↑ Up (Space)</button>
      <button type="button" className="cv-action-btn" title="Hold Shift or Q to lower altitude"
       onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onFlightClimb(-1);}}
       onPointerUp={()=>onFlightClimb(0)} onPointerCancel={()=>onFlightClimb(0)} onLostPointerCapture={()=>onFlightClimb(0)}>↓ Down (Shift)</button>
      <button type="button" className="cv-action-btn" onClick={()=>onStartArcade('tunnel')}>🚇 Tunnel</button>
     </>}
     <button type="button" className="cv-action-btn" onClick={onHorn}>🔔 Bell</button>
     <button type="button" className="cv-action-btn cv-action-primary" onClick={onExitVehicle}>Exit (F)</button>
    </>:<>
     <button type="button" className="cv-action-btn" onClick={onJump} title="Jump (Space)">⬆</button>
     <button type="button" className="cv-action-btn" onClick={()=>onEmote(emote==='wave'?'none':'wave')} title="Wave">👋</button>
     <button type="button" className="cv-action-btn" onClick={()=>onEmote(emote==='dance'?'none':'dance')} title="Dance">💃</button>
     <button type="button" className="cv-action-btn" onClick={onThrowSnowball} title="Throw snowball">❄️</button>
     <button type="button" className="cv-action-btn" onClick={()=>setDrawer('garage')} title="Pick a vehicle">🦌</button>
    </>}
   </div>}
  </div>}

  {/* WORLD MAP & FAST TRAVEL */}
  {drawer==='map'&&<div className="cv-modal-backdrop" onClick={close}>
   <div className="cv-modal cv-modal-wide" onClick={e=>e.stopPropagation()}>
    <div className="cv-modal-head">
     <h2>🗺️ Christmas Village Map</h2>
     <button type="button" className="cv-close" onClick={close}>✕</button>
    </div>
    <div className="cv-map-grid">
     <div className="cv-map-col">
      <MiniMapSVG hud={hud} progress={progress} expanded onTeleport={z=>{onTeleport(z);close();}}/>
      <div className="cv-map-legend">
       <span><i style={{background:'#ffe066'}}/> Star</span>
       <span><i style={{background:'#5ec4ee'}}/> Frozen Lake</span>
       <span><i style={{background:'transparent',border:'1.5px dashed #c7d9ed'}}/> Race Circuit</span>
      </div>
     </div>
     <div className="cv-wardrobe-controls-wrap">
      <div className="cv-zone-list">
       {villageZones.filter(z=>z.id!=='ridge'||progress.visitedZones.includes(z.id)).map(z=>{
       const visited=progress.visitedZones.includes(z.id);
       const locked=z.secret&&!progress.shrineUnlocked;
       return <button key={z.id} type="button" className="cv-zone-item" onClick={()=>{onTeleport(z);close();}}>
        <span className="cv-zone-icon">{locked?'🔒':z.icon}</span>
        <div>
         <strong>{z.name}</strong>
         <small>{locked?'Collect 5 stars to unlock full glow':z.subtitle}</small>
        </div>
        <span className="cv-zone-tag">{locked?'Visit →':visited?'Visited':'Go →'}</span>
       </button>;
      })}
      </div>
      <div className="cv-scroll-fade" aria-hidden="true"/>
     </div>
    </div>
   </div>
  </div>}

  {/* GLOBAL CHARACTER WARDROBE */}
  {drawer==='wardrobe'&&<div className="cv-modal-backdrop" onClick={close}>
   <div className="cv-modal cv-modal-wide" onClick={e=>e.stopPropagation()}>
    <div className="cv-modal-head">
     <h2>🧥 Global Character Wardrobe</h2>
     <button type="button" className="cv-close" onClick={close}>✕</button>
    </div>
    <div className="cv-wardrobe-layout">
     <div className="cv-wardrobe-preview">
      <CharacterPreview3D avatar={avatar} emote={emote} backdrop={studioBg}/>
      <div className="cv-chip-row" style={{justifyContent:'center'}}>
       {([['cozy','🔴 Red'],['aurora','🌌 Aurora'],['frost','❄️ Frost'],['gold','✨ Gold']] as const).map(([id,lbl])=>(
        <button key={id} type="button" className="cv-chip" aria-pressed={studioBg===id} onClick={()=>setStudioBg(id)}>{lbl}</button>
       ))}
      </div>
      <div style={{textAlign:'center',fontSize:13}}>
       <strong>{characterPresets.find(p=>p.id===resolved.preset)?.icon} {characterPresets.find(p=>p.id===resolved.preset)?.name??'Custom'}</strong>
       <small style={{display:'block',color:'#ffe4e6',fontSize:11}}>{characterPresets.find(p=>p.id===resolved.preset)?.tagline}</small>
      </div>
      <div className="cv-chip-row" style={{justifyContent:'center'}}>
       {(['none','wave','dance','cheer','jump','sit','sip','laugh'] as CharacterEmote[]).map(e=><button key={e} type="button" className="cv-chip" aria-pressed={emote===e} onClick={()=>onEmote(e)}>{e==='none'?'Idle':e[0].toUpperCase()+e.slice(1)}</button>)}
      </div>
      <div className="cv-slot-row">
       {[0,1,2].map(i=><div key={i} className="cv-slot-pill">
        <button type="button" className="cv-chip" disabled={!savedSlots[i]} onClick={()=>{if(savedSlots[i])onUpdateAvatar({...savedSlots[i]!});}}>
         {savedSlots[i]?`Load ${i+1}`:`Slot ${i+1}`}
        </button>
        <button type="button" className="cv-chip" onClick={()=>{saveAvatarSlot(i,resolved);setSavedSlots(loadAvatarSlots());}}>💾</button>
       </div>)}
      </div>
      <div style={{display:'flex',gap:6}}>
       <button type="button" className="cv-btn-ghost" style={{flex:1}} onClick={()=>onUpdateAvatar(randomizeAvatar(resolved))}>🎲 Surprise Me</button>
       <button type="button" className="cv-btn-primary" style={{flex:1}} onClick={close}>✓ Apply</button>
      </div>
      <p className="cv-hint-note">Drag to spin · Scroll to zoom · Saves across all Wonderland worlds.</p>
     </div>
     <div className="cv-wardrobe-controls-wrap">
      <div className="cv-wardrobe-tabs" role="tablist" aria-label="Wardrobe categories">
       {([['presets','Presets'],['face','Face & Hair'],['outfit','Outfit'],['acc','Extras'],['magic','Magic']] as const).map(([id,label])=>(
        <button key={id} type="button" role="tab" aria-selected={wardrobeTab===id} className="cv-chip" aria-pressed={wardrobeTab===id} onClick={()=>setWardrobeTab(id)}>{label}</button>
       ))}
      </div>
      <div className="cv-wardrobe-controls">
      {wardrobeTab==='presets'&&<div className="cv-option-row">
       <span className="cv-option-label">Character Preset ({characterPresets.length})</span>
       <div className="cv-preset-grid">
        {characterPresets.map(p=><button key={p.id} type="button" className="cv-preset-card" aria-pressed={resolved.preset===p.id} onClick={()=>onUpdateAvatar({...p.defaults})}>
         <span>{p.icon}</span>
         <strong>{p.name}</strong>
        </button>)}
       </div>
      </div>}
      {wardrobeTab==='face'&&<>
       <SwatchRow label="Skin Tone" colors={skinColors} value={resolved.skin} onChange={skin=>onUpdateAvatar({...resolved,skin})}/>
       <SwatchRow label="Hair Color" colors={hairColors} value={resolved.hair} onChange={hair=>onUpdateAvatar({...resolved,hair})}/>
       <OptionRow label="Hair Style" items={hairStyleIds} labels={hairStyleLabels} value={resolved.hairStyle} onChange={hairStyle=>onUpdateAvatar({...resolved,hairStyle})}/>
       <OptionRow label="Expression" items={expressionIds} labels={expressionLabels} value={resolved.expression} onChange={expression=>onUpdateAvatar({...resolved,expression})}/>
       <OptionRow label="Glasses" items={glassesIds} labels={glassesLabels} value={resolved.glasses} onChange={glasses=>onUpdateAvatar({...resolved,glasses})}/>
      </>}
      {wardrobeTab==='outfit'&&<>
       <SwatchRow label="Outfit Color" colors={outfitColors} value={resolved.outfit} onChange={outfit=>onUpdateAvatar({...resolved,outfit})}/>
       <OptionRow label="Outfit Style" items={outfitStyleIds} labels={outfitStyleLabels} value={resolved.outfitStyle} onChange={outfitStyle=>onUpdateAvatar({...resolved,outfitStyle})}/>
       <OptionRow label="Scarf" items={scarfIds.filter(id=>id!=='aurora'||progress.keepsakes.includes('snowglobe')||resolved.scarf===id)} labels={scarfLabels} value={resolved.scarf} onChange={scarf=>onUpdateAvatar({...resolved,scarf})}/>
       <OptionRow label="Boots" items={bootIds} labels={bootLabels} value={resolved.boots} onChange={boots=>onUpdateAvatar({...resolved,boots})}/>
      </>}
      {wardrobeTab==='acc'&&<>
       <OptionRow label="Hat / Headwear" items={hatIds} labels={hatLabels} value={resolved.hat} onChange={hat=>onUpdateAvatar({...resolved,hat,accessory:hat==='cap'?'cap':hat==='crown'?'crown':'none'})}/>
       <OptionRow label="Gloves" items={gloveIds} labels={gloveLabels} value={resolved.gloves} onChange={gloves=>onUpdateAvatar({...resolved,gloves})}/>
       <OptionRow label="Backpack" items={backpackIds} labels={backpackLabels} value={resolved.backpack} onChange={backpack=>onUpdateAvatar({...resolved,backpack})}/>
       <OptionRow label="Handheld" items={handheldIds} labels={handheldLabels} value={resolved.handheld} onChange={handheld=>onUpdateAvatar({...resolved,handheld})}/>
      </>}
      {wardrobeTab==='magic'&&<>
       <OptionRow label="Cape / Wings" items={capeIds} labels={capeLabels} value={resolved.cape} onChange={cape=>onUpdateAvatar({...resolved,cape})}/>
       <OptionRow label="Magic Aura" items={auraIds} labels={auraLabels} value={resolved.aura} onChange={aura=>onUpdateAvatar({...resolved,aura})}/>
      </>}
      <button type="button" className="cv-btn-ghost" onClick={()=>onUpdateAvatar({...defaultAvatar})}>Reset Look</button>
      </div>
      <div className="cv-scroll-fade" aria-hidden="true"/>
     </div>
    </div>
   </div>
  </div>}

  {/* GLOBAL VEHICLE GARAGE */}
  {drawer==='garage'&&<div className="cv-modal-backdrop" onClick={close}>
   <div className="cv-modal cv-modal-wide" onClick={e=>e.stopPropagation()}>
    <div className="cv-modal-head">
     <h2>🛷 Wonderland Vehicle Garage</h2>
     <button type="button" className="cv-close" onClick={close}>✕</button>
    </div>
    <SwatchRow label="Paint Color" colors={vehicleColors} value={selectedVehicleColor} onChange={setSelectedVehicleColor}/>
    <div className="cv-vehicle-grid">
     {vehicles.map(v=><div key={v.id} className="cv-vehicle-card">
      <div className="cv-vehicle-head"><span>{v.icon}</span><div><strong>{v.name}</strong><small>{v.tagline}</small></div></div>
      <div className="cv-stat-bars">
       <div><span>Speed</span><i><b style={{width:v.stats.speed+'%'}}/></i></div>
       <div><span>Handling</span><i><b style={{width:v.stats.handling+'%'}}/></i></div>
       <div><span>Magic</span><i><b style={{width:v.stats.magic+'%'}}/></i></div>
      </div>
      <button type="button" className="cv-btn-primary" onClick={()=>{onSpawnVehicle(v.id,selectedVehicleColor);close();}}>Spawn & Ride</button>
     </div>)}
    </div>
    <div style={{marginTop:12,display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8}}>
     <small className="cv-hint-note">Controls: WASD / Arrows to drive · H for bell/horn · F to exit</small>
     <button type="button" className="cv-btn-ghost" onClick={()=>{onStartRace();close();}}>🏁 Teleport to Race Start</button>
    </div>
   </div>
  </div>}

  {/* ACTIVITIES, COLLECTIBLES & ACHIEVEMENTS */}
  {drawer==='quests'&&<div className="cv-modal-backdrop" onClick={close}>
   <div className="cv-modal cv-modal-wide" onClick={e=>e.stopPropagation()}>
    <div className="cv-modal-head">
     <h2>🎯 Holiday Journal & Badges</h2>
     <button type="button" className="cv-close" onClick={close}>✕</button>
    </div>
    <div className="cv-progress-grid">
     <div className="cv-stat-card"><strong>⭐ {progress.stars.length}/{christmasStars.length}</strong><small>Christmas Stars</small></div>
     <div className="cv-stat-card"><strong>🎁 {progress.openedGifts.length}/{hiddenPresents.length}</strong><small>Hidden Presents</small></div>
     <div className="cv-stat-card"><strong>🎅 {progress.deliveredHouses.length}/{villageHouses.length}</strong><small>Gift Deliveries</small></div>
     <div className="cv-stat-card"><strong>🔔 {progress.bellsRung.length}/{musicalBells.length}</strong><small>Musical Bells</small></div>
     <div className="cv-stat-card"><strong>☃️ {progress.snowmanStage}/4</strong><small>Snowman Built</small></div>
     <div className="cv-stat-card"><strong>🎄 {progress.miniTreeStage}/4</strong><small>Community Tree</small></div>
     <div className="cv-stat-card"><strong>☕ {progress.marketItems.length}/{marketStalls.length}</strong><small>Market Treats</small></div>
     <div className="cv-stat-card"><strong>📸 {progress.photoPostcards.length}/{photoSpots.length}</strong><small>Postcards</small></div>
    </div>
    <p className="cv-hint-note" style={{margin:'10px 0'}}>
     {progress.bestRaceMs?`🏆 Best Race Lap: ${(progress.bestRaceMs/1000).toFixed(1)}s · `:''}
     Snowball Hits: {progress.snowballHits} · Interiors Visited: {progress.visitedInteriors.length}
    </p>
    <h3 className="cv-subhead">Trail journal</h3>
    <ul className="cv-discovery-log">{Object.entries(discoveries).map(([id,place])=><li key={id}>
     <strong>{progress.discoveries.includes(id)?place.name:'Undiscovered'}</strong>
     <small>{progress.keepsakes.includes(id)?place.reward:place.hint}</small>
    </li>)}</ul>
    <h3 className="cv-subhead">Achievements ({unlockedCount}/{villageAchievements.length})</h3>
    <div className="cv-achievement-grid">
     {villageAchievements.map(a=>{
      const done=a.check(progress);
      return <div key={a.id} className={'cv-ach-card'+(done?' done':'')}>
       <span>{a.icon}</span>
       <div><strong>{a.title}</strong><small>{a.description}</small></div>
      </div>;
     })}
    </div>
   </div>
  </div>}

  {/* SKY, WEATHER & CINEMATICS */}
  {drawer==='sky'&&<div className="cv-modal-backdrop" onClick={close}>
   <div className="cv-modal" onClick={e=>e.stopPropagation()}>
    <div className="cv-modal-head">
     <h2>✨ Sky, Weather & Cinematics</h2>
     <button type="button" className="cv-close" onClick={close}>✕</button>
    </div>
    <div className="cv-audio-stack">
     <div className="cv-option-row">
      <span className="cv-option-label">Time of Day</span>
      <div className="cv-chip-row">
       {(['auto','morning','afternoon','evening','night'] as TimeOfDayMode[]).map(m=><button key={m} type="button" className="cv-chip" aria-pressed={timeMode===m} onClick={()=>onTimeModeChange(m)}>{m==='auto'?'🔄 Auto Cycle':`${timePresets[m].icon} ${timePresets[m].label}`}</button>)}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Weather</span>
      <div className="cv-chip-row">
       {(['auto','clear','snow','fog','storm'] as WeatherMode[]).map(w=><button key={w} type="button" className="cv-chip" aria-pressed={weatherMode===w} onClick={()=>onWeatherModeChange(w)}>{weatherMeta[w].icon} {weatherMeta[w].label}</button>)}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Camera Perspective</span>
      <div className="cv-chip-row">
       <button type="button" className="cv-chip" aria-pressed={!firstPerson} onClick={()=>{if(firstPerson)onToggleFirstPerson();}}>🎥 Third-Person</button>
       <button type="button" className="cv-chip" aria-pressed={firstPerson} onClick={()=>{if(!firstPerson)onToggleFirstPerson();}}>👁️ First-Person</button>
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Interactive Cinematics (Skippable)</span>
      <div className="cv-zone-list">
       {(Object.keys(cinematicMeta) as CinematicId[]).map(cid=>{
        const m=cinematicMeta[cid];
        return <button key={cid} type="button" className="cv-zone-item" onClick={()=>{onStartCinematic(cid);close();}}>
         <span className="cv-zone-icon">{m.icon}</span>
         <div><strong>{m.title}</strong><small>{m.subtitle}</small></div>
         <span className="cv-zone-tag">Play →</span>
        </button>;
       })}
      </div>
     </div>
    </div>
   </div>
  </div>}

  {/* ARCADE GAMES HUB */}
  {drawer==='games'&&<div className="cv-modal-backdrop" onClick={close}>
   <div className="cv-modal cv-modal-wide" onClick={e=>e.stopPropagation()}>
    <div className="cv-modal-head">
     <h2>🎮 Wonderland Arcade &amp; Adventures</h2>
     <button type="button" className="cv-close" onClick={close}>✕</button>
    </div>
    <div className="cv-progress-grid" style={{marginBottom:12}}>
     <div className="cv-stat-card"><strong>🪙 {arcadeProgress.coins+obbyProgress.coins}</strong><small>Total Coins</small></div>
     <div className="cv-stat-card"><strong>🏅 {arcadeProgress.badges.length+obbyProgress.badges.length}</strong><small>Badges Won</small></div>
     <div className="cv-stat-card"><strong>{obbyProgress.completedLevels.length}/10</strong><small>Obby Levels</small></div>
     <div className="cv-stat-card"><strong>{arcadeProgress.liminalWins+arcadeProgress.trainWins+arcadeProgress.arenaWins+arcadeProgress.tunnelWins}</strong><small>Arcade Wins</small></div>
    </div>
    <div className="cv-arcade-grid">
     {arcadeCatalog.map(g=><div key={g.id} className={`cv-arcade-card${g.id==='tunnel'?' featured':''}`} style={{borderColor:g.accent+'aa'}}>
      <div className="cv-arcade-head">
       <span>{g.icon}</span>
       <div><strong>{g.title}</strong><small>{g.genre}</small></div>
      </div>
      <p>{g.tagline}</p>
      <div className="cv-arcade-meta">
       <span>{g.controls}</span>
       <strong style={{color:'#fde047'}}>{g.rewardLabel}</strong>
      </div>
      <div style={{display:'flex',gap:6,marginTop:'auto'}}>
       <button type="button" className="cv-btn-primary" style={{flex:1}} onClick={()=>{onStartArcade(g.id);close();}}>▶ Play Now</button>
       {g.id==='obby'&&<button type="button" className="cv-btn-ghost" onClick={()=>setDrawer('obby')}>Levels</button>}
      </div>
     </div>)}
    </div>
    <h3 className="cv-subhead" style={{marginTop:14}}>Playable Interactive Worlds</h3>
    <div className="cv-world-launch-grid">
     {([
      ['cocoa','☕','Hot Cocoa Café','Barista Crafter'],
      ['ginger','🍪','Gingerbread Bakery','Bake & Decorate'],
      ['scarf','🧣','Winter Boutique','Weave Live Scarf'],
      ['bells','🔔','Bell Music Studio','Play Carols'],
      ['workshop','🧸',"Santa's Factory",'8-Room Toy Works'],
      ['church','⛪','Grand Cathedral','Candles & Choir'],
      ['cavern','💎','Crystal Caverns','Tunnel & Vault'],
      ['chapel','⛰️','Mountain Chapel','Alpine Vista'],
     ] as const).map(([wid,icon,title,sub])=>(
      <button key={wid} type="button" className="cv-zone-item" onClick={()=>{close();onOpenWorld?.(wid);}}>
       <span className="cv-zone-icon">{icon}</span>
       <div><strong>{title}</strong><small>{sub}</small></div>
       <span className="cv-zone-tag">Open →</span>
      </button>
     ))}
    </div>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:12,paddingTop:10,borderTop:'1px dashed #fffaf744'}}>
     <button type="button" className="cv-btn-primary" onClick={()=>{close();onOpenTreeStudio();}}>🎄 Decorate Christmas Tree</button>
     <button type="button" className="cv-btn-primary" onClick={()=>{close();onOpenWorkshopStudio();}}>🧸 Santa&apos;s Toy-Making Bench</button>
    </div>
   </div>
  </div>}

  {/* POLAR OBBY LEVELS & REWARDS */}
  {drawer==='obby'&&<div className="cv-modal-backdrop" onClick={close}>
   <div className="cv-modal cv-modal-wide" onClick={e=>e.stopPropagation()}>
    <div className="cv-modal-head">
     <h2>🎮 Polar Obby — 10 Levels &amp; Rewards</h2>
     <button type="button" className="cv-close" onClick={close}>✕</button>
    </div>
    <div className="cv-progress-grid">
     <div className="cv-stat-card"><strong>{obbyProgress.completedLevels.length}/10</strong><small>Levels Cleared</small></div>
     <div className="cv-stat-card"><strong>🪙 {obbyProgress.coins}</strong><small>Obby Coins</small></div>
     <div className="cv-stat-card"><strong>🏅 {obbyProgress.badges.length}</strong><small>Badges Earned</small></div>
     <div className="cv-stat-card"><strong>{obbyProgress.bestTotalMs?fmtTime(obbyProgress.bestTotalMs):'--:--'}</strong><small>Best Full Run</small></div>
    </div>
    {obbyProgress.badges.length>0&&<div className="cv-chip-row" style={{marginTop:10}}>
     {obbyProgress.badges.map(b=><span key={b} className="cv-chip" aria-pressed="true">🏅 {b}</span>)}
    </div>}
    <div className="cv-obby-grid">
     {obbyLevels.map(lvl=>{
      const done=obbyProgress.completedLevels.includes(lvl.level);
      const locked=lvl.level>obbyProgress.unlockedLevel;
      const current=obbyActive&&obbyProgress.currentLevel===lvl.level;
      return <button key={lvl.level} type="button" disabled={locked}
       className={`cv-obby-card${done?' done':''}${current?' current':''}${lvl.level===10?' finale':''}`}
       onClick={()=>{onStartObby(lvl.level);close();}}>
       <div className="cv-obby-card-head">
        <span>{done?'✅':locked?'🔒':'▶'} Level {lvl.level}{lvl.level===10?' · GRAND FINALE':''}</span>
        <span>+{lvl.rewardCoins} 🪙</span>
       </div>
       <strong>{lvl.title}</strong>
       <small>{lvl.objective}</small>
       {lvl.badge&&<small style={{color:'#fde047',fontWeight:750}}>Reward: {lvl.badge}</small>}
      </button>;
     })}
    </div>
    <div style={{marginTop:14,display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}>
     <button type="button" className="cv-btn-primary" onClick={()=>{onStartObby(obbyProgress.currentLevel);close();}}>{obbyActive?'Resume Level '+obbyProgress.currentLevel:'Start Polar Obby'}</button>
     <button type="button" className="cv-btn-ghost" onClick={onResetObby}>Reset Obby</button>
    </div>
   </div>
  </div>}

  {/* PLAY WITH FRIENDS CO-OP MODAL */}
  {drawer==='invite'&&<div className="cv-modal-backdrop" onClick={close}>
   <div className="cv-modal" onClick={e=>e.stopPropagation()}>
    <div className="cv-modal-head">
     <h2>👥 Play With Friends</h2>
     <button type="button" className="cv-close" onClick={close}>✕</button>
    </div>
    <div className="cv-room-box">
     <div className="cv-option-row">
      <span className="cv-option-label">Your Display Name</span>
      <input className="cv-room-input" value={friendName} maxLength={24} placeholder="Enter your name" onChange={e=>onSetFriendName(e.target.value)}/>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Shareable Room</span>
      <div className="cv-room-row">
       {roomCode?<span className="cv-room-code">{roomCode}</span>:<small className="cv-hint-note">No room active yet — create one or copy a link!</small>}
       <button type="button" className="cv-btn-primary" onClick={onCopyInviteLink}>📋 Copy Invite Link</button>
       <button type="button" className="cv-btn-ghost" onClick={onCreateRoom}>+ New Room</button>
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Join a Friend&apos;s Room Code</span>
      <form className="cv-room-row" onSubmit={e=>{e.preventDefault();if(joinCode.trim()){onSetRoomCode(joinCode);setJoinCode('');}}}>
       <input className="cv-room-input" value={joinCode} placeholder="e.g. santa-4821" onChange={e=>setJoinCode(e.target.value)}/>
       <button type="submit" className="cv-btn-ghost">Join</button>
      </form>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Friends Online ({friends.length})</span>
      {friends.length===0?<p className="cv-hint-note">Share the invite link above — friends appear right beside you with name tags &amp; live Obby levels!</p>:
       <div className="cv-friends-list">
        {friends.map(f=><div key={f.visitorId} className="cv-friend-row">
         <span>🎄 <strong>{f.name}</strong></span>
         <small>{f.obbyLevel>0?`Obby Lv ${f.obbyLevel}`:'Exploring Village'}</small>
        </div>)}
       </div>}
     </div>
    </div>
   </div>
  </div>}

  {/* AUDIO & QUALITY SETTINGS */}
  {drawer==='audio'&&<div className="cv-modal-backdrop" onClick={close}>
   <div className="cv-modal" onClick={e=>e.stopPropagation()}>
    <div className="cv-modal-head">
     <h2>🎵 Audio & Graphics</h2>
     <button type="button" className="cv-close" onClick={close}>✕</button>
    </div>
    <div className="cv-audio-stack">
     <button type="button" className="cv-btn-primary" onClick={()=>onUpdateAudio({...audioSettings,muted:!audioSettings.muted})}>
      {audioSettings.muted?'Unmute Sound':'Mute All Sound'}
     </button>
     <label className="cv-slider-row">Music <span>{Math.round(audioSettings.music*100)}%</span>
      <input type="range" min={0} max={1} step={.02} value={audioSettings.music} onChange={e=>onUpdateAudio({...audioSettings,music:Number(e.target.value)})}/>
     </label>
     <label className="cv-slider-row">Ambience <span>{Math.round(audioSettings.ambience*100)}%</span>
      <input type="range" min={0} max={1} step={.02} value={audioSettings.ambience} onChange={e=>onUpdateAudio({...audioSettings,ambience:Number(e.target.value)})}/>
     </label>
     <label className="cv-slider-row">Sound FX <span>{Math.round(audioSettings.sfx*100)}%</span>
      <input type="range" min={0} max={1} step={.02} value={audioSettings.sfx} onChange={e=>onUpdateAudio({...audioSettings,sfx:Number(e.target.value)})}/>
     </label>
     <label className="cv-slider-row">Dialogue <span>{Math.round(audioSettings.dialogue*100)}%</span>
      <input type="range" min={0} max={1} step={.02} value={audioSettings.dialogue} onChange={e=>onUpdateAudio({...audioSettings,dialogue:Number(e.target.value)})}/>
     </label>
     <label className="cv-toggle-row">
      <input type="checkbox" checked={audioSettings.spatial} onChange={e=>onUpdateAudio({...audioSettings,spatial:e.target.checked})}/>
      Spatial Audio (distance & stereo panning)
     </label>
     <div className="cv-option-row">
      <span className="cv-option-label">Background Melody</span>
      <div className="cv-chip-row">
       {christmasTracks.map(t=><button key={t.id} type="button" className="cv-chip" aria-pressed={audioSettings.track===t.id} onClick={()=>onUpdateAudio({...audioSettings,track:t.id})}>{t.title}</button>)}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Graphics Quality</span>
      <div className="cv-chip-row">
       {(['auto','low','medium','high'] as const).map(q=><button key={q} type="button" className="cv-chip" aria-pressed={quality===q} onClick={()=>onQualityChange(q)}>{q[0].toUpperCase()+q.slice(1)}</button>)}
      </div>
     </div>
     <p className="cv-hint-note">Keyboard: WASD/Arrows move · Shift run · Space jump · E interact · F vehicle · H bell/horn · V photo mode</p>
    </div>
   </div>
  </div>}
 </div>;
}
