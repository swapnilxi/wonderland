'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { DepthOfField, EffectComposer } from '@react-three/postprocessing';
import { memo, useCallback, useEffect, useMemo, useRef, useState, type RefObject, type SetStateAction } from 'react';
import * as T from 'three';
import type { Avatar, CharacterEmote } from '../../game/avatar';
import { loadSavedAvatar, saveAvatar } from '../../game/avatar';
import {
 christmasAudio,
 loadAudioSettings,
 saveAudioSettings,
 type AudioSettings,
} from '../../game/christmas-audio';
import {
 christmasStars,
 villageColliders,
 detectZone,
 hiddenPresents,
 isOnFrozenLake,
 LAKE_CENTER,
 LAKE_RADII,
 loadProgress,
 marketStalls,
 musicalBells,
 parkedVehicles,
 photoSpots,
 RACE_CENTER,
 RACE_RADII,
 raceCheckpoints,
 resolveCollisions,
 saveProgress,
 snowballTargets,
 villageAchievements,
 villageHouses,
 villageZones,
 type MarketStall,
 type VillageHouse,
 type VillageProgress,
 type VillageZone,
} from '../../game/christmas-village-data';
import {useMultiplayer} from '../../game/multiplayer';
import { InteractiveShopWorld, bellSongs, type BellState, type CocoaState, type GingerState, type ScarfState } from '../../game/christmas-shop-worlds';
import { InteractiveShopPanel } from './christmas-shop-panel';
import { UniqueHouseWorld } from '../../game/christmas-house-worlds';
import { UniqueHousePanel } from './christmas-house-panel';
import {
 generateGearState,
 generateShuffledTiles,
 houseMetaMap,
 loadHouseArt,
 loadHouseProgress,
 saveHouseArt,
 saveHouseProgress,
 villaSongs,
} from '../../game/christmas-interiors';
import { createComplicationRuntime, mysteryEventMeta, stepComplications, tryHitSpriteWithSnowball, WorldComplications3D, type ComplicationRuntime } from '../../game/christmas-complications';
import { CathedralInteriorV5, GrandCathedralV5, MountainChapelInteriorV5, MountainChapelV5 } from '../../game/christmas-v5-cathedral';
import { WorkshopCargoAnnexV5, WorkshopInteriorV5 } from '../../game/christmas-v5-workshop';
import { GrandTunnelPortalV5, UndergroundCavernV5 } from '../../game/christmas-v5-underground';
import { ChristmasGardensV5, GrandChristmasTreeV5, PolarExpressConsistV5, RailwayNetworkV5 } from '../../game/christmas-v5-world-assets';
import { MerryChristmasSkyShow, StarlightSkyBeacon } from '../../game/christmas-merry-sky';
import { VehicleModel } from '../../game/vehicle-models';
import { advanceVehicle, getVehicleById, type VehicleType } from '../../game/vehicles';
import {christmasRailway,railCarOffsets,railStation,railTunnel,trainSeconds} from '../../game/christmas-railway';
import type {RailState} from '../../game/gameplay/railway';
import {moveOnSurface} from '../../game/gameplay/navigation';
import {sleighCourses,type SleighMode} from '../../game/christmas-sleigh-course';
import {ceremonyCue} from '../../game/gameplay/ceremony';
import {christmasCeremonies,processionSchedule,processionPosition,silentNight,type CeremonyId,type CeremonyKind} from '../../game/christmas-ceremonies';
import {FestivalGuests,PassengerCabin,roomNavigation,roomSpawns} from '../../game/christmas-v6-scenes';
import {
 advanceGift,candleStations,decorationColors,factoryStage,fitsTreeSlot,giftFromDraft,loadSacred,loadV6,saveSacred,saveV6,
 toyRecipes,treeSlots,type CandleStation,type ChristmasV6Save,type FactoryDraft,type OrnamentKind,type SacredSave,type TreePlacement,
} from '../../game/christmas-v6-progress';
import {ActivityPanel,CandleControls,Chip,Chips,FactoryControls,OrnamentInventory,ReflectionControls} from './christmas-v6-ui';
import { WardrobeCharacter } from '../../game/wardrobe-avatar';
import {
 ChristmasVillageHUD,
 type HudSnapshot,
 type InteractionPrompt,
 type QualityLevel,
} from './christmas-village-hud';

import {Finial, firGeometry, FirTier, Garland, Timber, useGeometry, VillageLandscape, VillageSky, WindowPane} from '../../game/christmas-landscape';
import {DiscoveryRoom, Gable, Parcel, rideLengths, rideTransform, StreetDressing, trainBoarding, VillageLife, type VillageRide} from '../../game/christmas-life';
import {activityById, crossesRiver, discoveries, lanes, trainStops, villageActivities, villageEvents, villageGround, type DiscoveryId} from '../../game/christmas-village-v2';
import {addUnique, nearestInteraction, worldEventProgress, type WorldInteraction} from '../../game/world-activities';
import {defaultPhotoSettings, downloadWorldPhoto, photoFilterCss, type PhotoSettings} from '../../game/world-photo';
import {addSurfaceMark, ContactShadow, ParticleBurst, SurfaceMarks, type SurfaceMark} from '../../game/world-movement-effects';
import {
 cinematicMeta,
 loadV3Env,
 resolveTimeOfDay,
 resolveWeather,
 saveV3Env,
 timePresets,
 type CinematicId,
 type TimeOfDayMode,
 type WeatherMode,
} from '../../game/christmas-v3-atmosphere';
import {
 CastleInterior,
 ChurchInterior,
 cinematicCameraTarget,
 DiscoveryBreadcrumbs,
 FestivalIsland,
 GingerbreadVillage,
 MajesticChurch,
 MarketShopInterior,
 NorthernLightsObservatory,
 RailwayLandmarks,
 SantasCastle,
 V3SkySync,
 WinterResort,
} from '../../game/christmas-v3-landmarks';
import {
 getObbyPlatformPosition,
 loadObbyProgress,
 obbyCoins,
 obbyLevels,
 obbyPlatforms,
 saveObbyProgress,
 type ObbyProgress,
} from '../../game/christmas-obby';
import {
 ObbyLandingShadow,
 PolarObbyCourse,
 RemoteFriends,
 type FriendPeer,
} from '../../game/christmas-obby-scene';
import {
 loadArcadeProgress,
 saveArcadeProgress,
 type ArcadeHudState,
 type ArcadeMode,
 type ArcadeProgress,
} from '../../game/christmas-arcade';
import {
 LiminalTrainGame,
 MonsterTrainDefense,
 SleighTunnelGame,
 WorkshopYardGame,
 ToyboxArenaGame,
 type ArcadeActionInput,
} from '../../game/christmas-arcade-scenes';
import {
 DecoratedTree3D,
 loadTreeDesign,
 saveTreeDesign,
 TreeDecorationModal,
 type TreeDesign,
} from '../../game/christmas-tree-studio';
import {
 loadWorkshopProgress,
 saveWorkshopProgress,
 ToyWorkshopModal,
 type ToyBlueprint,
 type WorkshopProgress,
} from '../../game/christmas-workshop-studio';

type ActiveVehicle={
 id:string;
 type:VehicleType;
 x:number;
 z:number;
 yaw:number;
 speed:number;
 steer:number;
 braking?:boolean;
 pitch?:number;
 bank?:number;
 color?:string;
};

type SnowballProjectile={
 id:number;
 x:number;
 y:number;
 z:number;
 vx:number;
 vy:number;
 vz:number;
 life:number;
};

type BurstEffect={id:number;x:number;y:number;z:number;color:string;age:number};

const cvKeys=new Set<string>();
export const touchDrive={fwd:0,strafe:0};
export const flightTouch={climb:0};

function makeSignTexture(text:string,bg='#7f1d1d',fg='#fff8e1',border='#f4c95d'){
 const canvas=document.createElement('canvas');
 canvas.width=512;canvas.height=128;
 const ctx=canvas.getContext('2d')!;
 ctx.fillStyle=bg;
 ctx.beginPath();ctx.roundRect(6,6,500,116,22);ctx.fill();
 ctx.strokeStyle=border;ctx.lineWidth=8;
 ctx.beginPath();ctx.roundRect(14,14,484,100,16);ctx.stroke();
 ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold 46px Georgia, serif';
 ctx.fillText(text,256,66,460);
 const tex=new T.CanvasTexture(canvas);
 tex.colorSpace=T.SRGBColorSpace;
 return tex;
}

function WoodSign({text,pos,rotY=0,width=3.2,bg='#6b1d2f',fg='#fff6db'}:{text:string;pos:[number,number,number];rotY?:number;width?:number;bg?:string;fg?:string}){
 const tex=useMemo(()=>makeSignTexture(text,bg,fg),[text,bg,fg]);
 useEffect(()=>()=>tex.dispose(),[tex]);
 return <mesh position={pos} rotation={[0,rotY,0]}>
  <planeGeometry args={[width,width*.25]}/>
  <meshBasicMaterial map={tex} transparent side={T.DoubleSide}/>
 </mesh>;
}

function ChimneySmoke({x,y,z}:{x:number;y:number;z:number}){
 const puffs=useRef<T.Mesh[]>([]);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  puffs.current.forEach((m,i)=>{
   if(!m)return;
   const cyc=(t*.38+i*.25)%1;
   m.position.set(x+Math.sin(t+i)*.45+cyc*.9,y+cyc*4.8,z+Math.cos(t*.8+i)*.3);
   m.scale.setScalar(.35+cyc*1.1);
   const mat=m.material as T.MeshBasicMaterial;
   mat.opacity=(1-cyc)*.42;
  });
 });
 return <group>
  {[0,1,2,3].map(i=><mesh key={i} ref={n=>{if(n)puffs.current[i]=n;}} position={[x,y,z]}>
   <sphereGeometry args={[.45,8,6]}/>
   <meshBasicMaterial color="#eef2f7" transparent opacity={.3} depthWrite={false}/>
  </mesh>)}
 </group>;
}

function Snowfall({playerRef,count,time,weatherMode}:{playerRef:RefObject<{x:number;z:number}>;count:number;time:RefObject<number>;weatherMode:WeatherMode}){
 const geo=useMemo(()=>{
  const positions=new Float32Array(count*3);
  for(let i=0;i<count;i++){
   positions[i*3]=(Math.random()-.5)*110;
   positions[i*3+1]=Math.random()*34+1.5;
   positions[i*3+2]=(Math.random()-.5)*110;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(positions,3));
  return g;
 },[count]);
 const sprite=useMemo(()=>{
  const c=document.createElement('canvas');
  c.width=64;c.height=64;
  const ctx=c.getContext('2d')!;
  const grad=ctx.createRadialGradient(32,32,2,32,32,30);
  grad.addColorStop(0,'rgba(255,255,255,1)');
  grad.addColorStop(0.45,'rgba(235,246,255,0.82)');
  grad.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
 },[]);
 const pts=useRef<T.Points>(null);
 useEffect(()=>()=>{geo.dispose();sprite.dispose();},[geo,sprite]);
 useFrame(({clock,camera},dt)=>{
  if(!pts.current)return;
  const attr=pts.current.geometry.attributes.position as T.BufferAttribute;
  const arr=attr.array as Float32Array;
  const t=clock.elapsedTime;
  const px=playerRef.current.x,pz=playerRef.current.z;
  const resolvedWeather=resolveWeather(weatherMode,time.current);
  const phase=worldEventProgress(time.current,villageEvents.storm);
  const stormGust=resolvedWeather==='storm'?1:resolvedWeather==='clear'?0:phase===null?.18:Math.sin(phase*Math.PI)**2;
  const density=resolvedWeather==='clear'?.14:resolvedWeather==='fog'?.42:resolvedWeather==='storm'?1:.58+stormGust*.42;
  const fallSpeed=resolvedWeather==='storm'?3.6:resolvedWeather==='fog'?1.45:2.0;
  pts.current.geometry.setDrawRange(0,Math.floor(count*density));
  for(let i=0;i<count;i++){
   let x=arr[i*3],y=arr[i*3+1],z=arr[i*3+2];
   y-=(fallSpeed+(i%5)*.26)*dt;
   x+=(Math.sin(t*.7+i*.31)*.45+stormGust*(resolvedWeather==='storm'?10.5:6.5))*dt;
   z+=Math.cos(t*.5+i*.19)*.35*dt;
   if(y<0)y=32+Math.random()*5;
   if(Math.abs(x-px)>55)x=px+T.MathUtils.euclideanModulo(x-px+55,110)-55;
   if(Math.abs(z-pz)>55)z=pz+T.MathUtils.euclideanModulo(z-pz+55,110)-55;
   // Keep flakes from popping right in front of the camera lens
   if(Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)<4.2){
    y=30+Math.random()*4;
   }
   arr[i*3]=x;arr[i*3+1]=y;arr[i*3+2]=z;
  }
  attr.needsUpdate=true;
 });
 return <points ref={pts} geometry={geo} frustumCulled={false}>
  <pointsMaterial map={sprite} color="#ffffff" size={.58} transparent opacity={.85} depthWrite={false} sizeAttenuation alphaTest={.02}/>
 </points>;
}

function WinterSkyDome(){
 const mat=useMemo(()=>new T.ShaderMaterial({
  side:T.BackSide,
  depthWrite:false,
  uniforms:{
   uTop:{value:new T.Color('#091326')},
   uMid:{value:new T.Color('#193860')},
   uHorizon:{value:new T.Color('#5a5f82')},
   uGlow:{value:new T.Color('#8c6b7e')},
  },
  vertexShader:`varying vec3 vPos; void main(){ vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader:`
   uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uGlow;
   varying vec3 vPos;
   void main(){
    float h = clamp(vPos.y, 0.0, 1.0);
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
    col = mix(col, uTop, smoothstep(0.24, 0.78, h));
    float band = exp(-pow((h - 0.06) * 9.0, 2.0));
    col = mix(col, uGlow, band * 0.45);
    gl_FragColor = vec4(col, 1.0);
   }
  `,
 }),[]);
 useEffect(()=>()=>mat.dispose(),[mat]);
 return <mesh material={mat}><sphereGeometry args={[210,32,20]}/></mesh>;
}

const lowerFir=()=>firGeometry(17,3.02,2.02);
const upperFir=()=>firGeometry(15,2.65,1.48);
const snowFir=()=>firGeometry(15,1.98,1.25,true);

function FrostedPineForest({count}:{count:number}){
 const trunkRef=useRef<T.InstancedMesh>(null);
 const lower=useGeometry(lowerFir),upper=useGeometry(upperFir),snow=useGeometry(snowFir);
 const cone1Ref=useRef<T.InstancedMesh>(null);
 const cone2Ref=useRef<T.InstancedMesh>(null);
 const snowCapRef=useRef<T.InstancedMesh>(null);

 const trees=useMemo(()=>{
  const list:{x:number;z:number;s:number;ry:number}[]=[];
  let n=20261225;
  const rand=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
  let guard=0;
  while(list.length<count&&guard<2600){
   guard++;
   const isForest=list.length<count*.35;
   const angle=rand()*Math.PI*2;
   const x=isForest?-28+(rand()-.5)*66:Math.cos(angle)*(32+rand()*92);
   const z=isForest?48+(rand()-.5)*56:Math.sin(angle)*(32+rand()*92);
   if(Math.hypot(x,z)<25)continue; // Plaza clear
   if(Math.abs(x)<15&&z>-66&&z<-28)continue; // Workshop clear
   if(Math.abs(x)<12&&z<-65)continue; // Shrine path clear
   if(x>-66&&x<-24&&z>-24&&z<16)continue; // Market clear
   if(x>-72&&x<-18&&z>-68&&z<-22)continue; // Residential street clear
   if(Math.hypot((x-LAKE_CENTER.x)/(LAKE_RADII.rx+5),(z-LAKE_CENTER.z)/(LAKE_RADII.rz+5))<1)continue; // Lake clear
   if(Math.hypot((x-RACE_CENTER.x)/(RACE_RADII.rx+6),(z-RACE_CENTER.z)/(RACE_RADII.rz+6))<1&&Math.hypot((x-RACE_CENTER.x)/(RACE_RADII.rx-5),(z-RACE_CENTER.z)/(RACE_RADII.rz-5))>1)continue; // Race track clear
   if(Math.hypot(x-RACE_CENTER.x,z-RACE_CENTER.z)<10)continue; // Carousel clear
   if(Math.hypot(x+48,z-64)<11)continue; // Secret cabin clear
   if(Math.hypot(x-70,z-32)<10)continue; // Overlook deck clear
   if(Math.hypot(x-10,z-62)<12)continue; // Sled hill clear
   if(Math.abs(x)<14&&z>18&&z<44)continue; // Spawn camera sightline clear
   if(Math.abs(z+6)<5&&x>-36&&x<0)continue; // Plaza->Market lane
   if(Math.abs(z+10)<5&&x>0&&x<28)continue; // Plaza->Lake lane
   if(Math.hypot(x-0,z+86)<11)continue; // Shrine clear
   if(Math.hypot(x-0,z+104)<20)continue; // Santa's Castle clear
   if(Math.hypot(x-92,z+64)<15)continue; // Observatory clear
   if(Math.hypot(x+82,z-18)<22)continue; // Gingerbread Village clear
   if(x>-78&&x<-58&&z>14&&z<32)continue; // Gingerbread arrival sightline clear
   if(Math.hypot(x-84,z-52)<17)continue; // Festival Island clear
   if(Math.hypot(x+4,z-78)<20)continue; // Winter Resort clear
   if(x>-18&&x<12&&z>66&&z<104)continue; // Winter Resort front view clear
   if(Math.hypot(x-44,z+54)<22)continue; // St. Nicholas Church clear
   if(x>24&&x<56&&z>-44&&z<-20)continue; // Church 3/4 view clear
   if(x>-31&&x<-9&&z>-18&&z<34)continue; // Polar Express Tunnel portal & approach clear
   if(lanes.some(lane=>lane.points.some(([px,pz])=>Math.hypot(x-px,z-pz)<lane.width+2)))continue;
   if(Math.abs(x-78)<10)continue;
   if(villageActivities.some(a=>Math.hypot(x-a.x,z-a.z)<4.6))continue;
   if(list.some(t=>Math.hypot(t.x-x,t.z-z)<4.8))continue;
   list.push({x,z,s:.8+rand()*.95,ry:rand()*Math.PI*2});
  }
  return list;
 },[count]);

 useEffect(()=>{
  const dummy=new T.Object3D();
  trees.forEach((t,i)=>{
   const y=villageGround(t.x,t.z);
   dummy.rotation.set(0,t.ry,0);
   dummy.position.set(t.x,y+1.1*t.s,t.z);dummy.scale.set(t.s,t.s,t.s);dummy.updateMatrix();trunkRef.current?.setMatrixAt(i,dummy.matrix);
   dummy.position.set(t.x,y+2.8*t.s,t.z);dummy.updateMatrix();cone1Ref.current?.setMatrixAt(i,dummy.matrix);
   dummy.position.set(t.x,y+4.5*t.s,t.z);dummy.updateMatrix();cone2Ref.current?.setMatrixAt(i,dummy.matrix);
   dummy.position.set(t.x,y+5.15*t.s,t.z);dummy.updateMatrix();snowCapRef.current?.setMatrixAt(i,dummy.matrix);
  });
  [trunkRef.current,cone1Ref.current,cone2Ref.current,snowCapRef.current].forEach(m=>{if(m){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}});
 },[trees]);

 return <group>
  <instancedMesh ref={trunkRef} args={[undefined,undefined,trees.length]}>
   <cylinderGeometry args={[.22,.34,2.2,6]}/><meshStandardMaterial color="#5c4033" roughness={.92}/>
  </instancedMesh>
  <instancedMesh ref={cone1Ref} geometry={lower} args={[undefined,undefined,trees.length]}>
   <meshStandardMaterial vertexColors side={T.DoubleSide} roughness={.82}/>
  </instancedMesh>
  <instancedMesh ref={cone2Ref} geometry={upper} args={[undefined,undefined,trees.length]}>
   <meshStandardMaterial vertexColors side={T.DoubleSide} roughness={.83}/>
  </instancedMesh>
  <instancedMesh ref={snowCapRef} geometry={snow} args={[undefined,undefined,trees.length]}>
   <meshStandardMaterial vertexColors side={T.DoubleSide} roughness={.91}/>
  </instancedMesh>
 </group>;
}

function CountdownClockTower(){
 const canvasRef=useRef<HTMLCanvasElement|null>(null);
 const texRef=useRef<T.CanvasTexture|null>(null);
 const lastSec=useRef(-1);

 const tex=useMemo(()=>{
  const c=document.createElement('canvas');
  c.width=512;c.height=512;
  canvasRef.current=c;
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;
  texRef.current=t;
  return t;
 },[]);
 useEffect(()=>()=>tex.dispose(),[tex]);

 useFrame(()=>{
  const now=new Date();
  const sec=now.getSeconds();
  if(sec===lastSec.current||!canvasRef.current||!texRef.current)return;
  lastSec.current=sec;
  const year=now.getMonth()===11&&now.getDate()>25?now.getFullYear()+1:now.getFullYear();
  const target=new Date(year,11,25,0,0,0);
  const diff=Math.max(0,target.getTime()-now.getTime());
  const d=Math.floor(diff/86400000);
  const h=Math.floor((diff%86400000)/3600000);
  const m=Math.floor((diff%3600000)/60000);
  const pad=(n:number)=>String(n).padStart(2,'0');
  const ctx=canvasRef.current.getContext('2d')!;
  ctx.fillStyle='#162238';ctx.beginPath();ctx.arc(256,256,244,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#f4c95d';ctx.lineWidth=26;ctx.stroke();
  ctx.fillStyle='#fff6db';ctx.textAlign='center';
  ctx.font='bold 42px Georgia, serif';ctx.fillText('CHRISTMAS',256,136);
  ctx.font='bold 116px Georgia, serif';ctx.fillStyle='#ffd166';
  ctx.fillText(diff===0?'TODAY!':d+'d',256,272);
  ctx.font='bold 46px system-ui';ctx.fillStyle='#f1f5f9';
  ctx.fillText(diff===0?'Merry Xmas!':`${pad(h)}h ${pad(m)}m ${pad(sec)}s`,256,360);
  texRef.current.needsUpdate=true;
 });

 return <group position={[11.5,0,-9]}>
  <mesh position={[0,3.2,0]}><boxGeometry args={[2.8,6.4,2.8]}/><meshStandardMaterial color="#7f1d1d" roughness={.78}/></mesh>
  <mesh position={[0,6.5,0]}><boxGeometry args={[3.2,.42,3.2]}/><meshStandardMaterial color="#eef6fb"/></mesh>
  <mesh position={[0,7.9,0]}><coneGeometry args={[2.45,2.7,4]}/><meshStandardMaterial color="#1e5148"/></mesh>
  <mesh position={[0,9.35,0]}><octahedronGeometry args={[.4]}/><meshStandardMaterial color="#ffd166" emissive="#ffd166" emissiveIntensity={1.4}/></mesh>
  {[0,Math.PI/2,Math.PI,-Math.PI/2].map(ry=><mesh key={ry} position={[Math.sin(ry)*1.46,4.9,Math.cos(ry)*1.46]} rotation={[0,ry,0]}>
   <planeGeometry args={[2.15,2.15]}/><meshBasicMaterial map={tex}/>
  </mesh>)}
 </group>;
}

function GiantChristmasTree({dancing=false,lights=true}:{dancing?:boolean;lights?:boolean}){
 const starRef=useRef<T.Group>(null);
 const bulbsRef=useRef<T.Group>(null);
 const bulbData=useMemo(()=>{
  const arr:{x:number;y:number;z:number;c:string}[]=[];
  const palette=['#d66c72','#ffd99e','#a4c6a1','#b1d7ea','#e1a5a6','#fff0c9'];
  for(let i=0;i<56;i++){
   const y=2.5+(i/56)*10.5;
   const r=(1-(y-2)/12)*4.7+.34;
   const a=i*2.399;
   arr.push({x:Math.cos(a)*r,y,z:Math.sin(a)*r,c:palette[i%palette.length]});
  }
  return arr;
 },[]);

 useFrame(({clock})=>{
  const t=clock.elapsedTime,beat=christmasAudio.beat;
  if(starRef.current){
   starRef.current.rotation.y=Math.sin(t*.62)*.43;
   starRef.current.scale.setScalar(1+Math.sin(t*(dancing?6:2.4))*.12);
  }
  if(bulbsRef.current){
   bulbsRef.current.children.forEach((child,i)=>{
    const m=(child as T.Mesh).material as T.MeshStandardMaterial;
    m.emissiveIntensity=lights?.7+beat*.9+Math.sin(t*(dancing?4:1.7)+i*.9)*.27:0;
    child.scale.setScalar(lights?1+beat*.16:.74);
   });
  }
 });

 return <group position={[0,0,0]} scale={.88}>
  <ContactShadow position={[0,.012,0]} width={14} depth={14}/>
  <mesh position={[0,.25,0]}><cylinderGeometry args={[5.4,5.8,.5,24]}/><meshStandardMaterial color="#f2f6fb" roughness={.88}/></mesh>
  <mesh position={[0,1.4,0]}><cylinderGeometry args={[.9,1.2,2.8,10]}/><meshStandardMaterial color="#5c4033" roughness={.92}/></mesh>
  {[
   {y:3.6,r:4.8,h:4.2,c:'#184e42'},
   {y:6.1,r:3.9,h:3.9,c:'#1e5f4f'},
   {y:8.4,r:3.0,h:3.5,c:'#24705d'},
   {y:10.5,r:2.1,h:3.1,c:'#2d826c'},
   {y:12.4,r:1.25,h:2.5,c:'#339179'},
  ].map((tier,i)=><mesh key={i} position={[0,tier.y,0]}>
   <coneGeometry args={[tier.r,tier.h,14]}/><meshStandardMaterial color={tier.c} roughness={.82}/>
  </mesh>)}
  <group ref={bulbsRef}>
   {bulbData.map((b,i)=><mesh key={i} position={[b.x,b.y,b.z]}>
    <sphereGeometry args={[.24,10,8]}/>
    <meshStandardMaterial color={b.c} emissive={b.c} emissiveIntensity={1.25}/>
   </mesh>)}
  </group>
  <mesh ref={starRef} position={[0,14.2,0]}>
   <octahedronGeometry args={[.9,0]}/>
   <meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.9}/>
  </mesh>
  <mesh position={[0,.06,0]} rotation={[-Math.PI/2,0,0]}>
   <circleGeometry args={[7.4,32]}/><meshBasicMaterial color="#ffd580" transparent opacity={.14}/>
  </mesh>
  <pointLight position={[0,9,0]} color="#ffd580" intensity={26} distance={38} decay={2}/>
 </group>;
}

function MusicalFountain(){
 const jets=useRef<T.Mesh[]>([]);
 const ringMat=useRef<T.MeshBasicMaterial>(null);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  jets.current.forEach((m,i)=>{
   if(!m)return;
   const h=1.2+Math.sin(t*3.2+i*1.05)*.65;
   m.scale.set(1,h,1);
   m.position.y=.9+h*.5;
  });
  if(ringMat.current){
   ringMat.current.color.setHSL((t*.08)%1,.8,.65);
  }
 });
 return <group position={[0,0,12.5]}>
  <mesh position={[0,.42,0]}><cylinderGeometry args={[3.1,3.4,.84,28]}/><meshStandardMaterial color="#dce6f0" roughness={.65}/></mesh>
  <mesh position={[0,.84,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[2.75,28]}/><meshStandardMaterial color="#38bdf8" metalness={.45} roughness={.16}/></mesh>
  <mesh position={[0,.88,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.95,2.45,28]}/><meshBasicMaterial ref={ringMat} color="#7dd3fc" transparent opacity={.8}/></mesh>
  <mesh position={[0,1.45,0]}><cylinderGeometry args={[.35,.55,1.25,14]}/><meshStandardMaterial color="#e2e8f0"/></mesh>
  <mesh position={[0,2.15,0]}><sphereGeometry args={[.38,12,10]}/><meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={.7}/></mesh>
  {Array.from({length:6},(_,i)=>{
   const a=(i/6)*Math.PI*2;
   return <mesh key={i} ref={n=>{if(n)jets.current[i]=n;}} position={[Math.cos(a)*.85,1.3,Math.sin(a)*.85]} rotation={[Math.cos(a)*.45,a,Math.sin(a)*-.45]}>
    <cylinderGeometry args={[.04,.09,1.0,8]}/><meshBasicMaterial color="#e0f2fe" transparent opacity={.65}/>
   </mesh>;
  })}
 </group>;
}

function FramedWindow({x,y,z,w=1.85,h=2.0}:{x:number;y:number;z:number;w?:number;h?:number}){
 return <group position={[x,y,z]}>
  <mesh><boxGeometry args={[w,h,.14]}/><meshStandardMaterial color="#ffe8a3" emissive="#ffb703" emissiveIntensity={1.2}/></mesh>
  <mesh position={[0,0,.09]}><boxGeometry args={[w+.18,.12,.08]}/><meshStandardMaterial color="#4a2c20"/></mesh>
  <mesh position={[0,0,.09]}><boxGeometry args={[.12,h+.18,.08]}/><meshStandardMaterial color="#4a2c20"/></mesh>
  <mesh position={[0,h/2+.06,.06]}><boxGeometry args={[w+.28,.14,.12]}/><meshStandardMaterial color="#4a2c20"/></mesh>
  <mesh position={[0,-h/2-.08,.12]}><boxGeometry args={[w+.36,.18,.26]}/><meshStandardMaterial color="#eef6fb" roughness={.9}/></mesh>
 </group>;
}

function SantasWorkshop({hasSack,onInteract}:{hasSack:boolean;onInteract:(id:string)=>void}){
 return <group position={[0,0,-53]}>
  {/* Main timber lodge */}
  <mesh position={[0,4.2,0]}><boxGeometry args={[20,8.4,11.5]}/><meshStandardMaterial color="#8d242c" roughness={.78}/></mesh>
  {/* Trim fascia */}
  <mesh position={[0,8.35,0]}><boxGeometry args={[20.5,.38,12]}/><meshStandardMaterial color="#f4c95d" roughness={.55}/></mesh>
  {/* Symmetric pitched snow roof overhanging BOTH sides evenly */}
  <mesh position={[0,10.05,-3.35]} rotation={[.48,0,0]}><boxGeometry args={[22.2,.62,7.8]}/><meshStandardMaterial color="#eef6fb" roughness={.88}/></mesh>
  <mesh position={[0,10.05,3.35]} rotation={[-.48,0,0]}><boxGeometry args={[22.2,.62,7.8]}/><meshStandardMaterial color="#eef6fb" roughness={.88}/></mesh>
  <mesh position={[0,11.8,0]}><boxGeometry args={[22.4,.52,.7]}/><meshStandardMaterial color="#ffffff" roughness={.85}/></mesh>
  {/* Brick side gables */}
  {[-9.9,9.9].map(x=><mesh key={x} position={[x,9.65,0]} rotation={[0,Math.PI/2,0]}>
   <cylinderGeometry args={[0,5.6,3.2,4]}/><meshStandardMaterial color="#7f1d1d" roughness={.82}/>
  </mesh>)}
  {/* Chimney */}
  <mesh position={[6.5,11.2,-2.2]}><boxGeometry args={[1.8,4.4,1.8]}/><meshStandardMaterial color="#5b4642" roughness={.9}/></mesh>
  <ChimneySmoke x={6.5} y={13.6} z={-2.2}/>
  {/* Front warm porch deck + awning roof connecting all 4 pillars cleanly */}
  <mesh position={[0,.15,7.3]}><boxGeometry args={[17.8,.3,4.2]}/><meshStandardMaterial color="#c49a6c" roughness={.85}/></mesh>
  <mesh position={[0,4.85,7.5]} rotation={[-.16,0,0]}><boxGeometry args={[18.2,.36,4.0]}/><meshStandardMaterial color="#1b4332"/></mesh>
  <mesh position={[0,5.08,7.5]} rotation={[-.16,0,0]}><boxGeometry args={[18.4,.2,4.1]}/><meshStandardMaterial color="#eef6fb" roughness={.9}/></mesh>
  {/* Pillars placed cleanly beside windows, NEVER blocking them */}
  {[-8.4,-2.4,2.4,8.4].map(x=><mesh key={x} position={[x,2.55,8.7]}>
   <cylinderGeometry args={[.22,.22,4.7,12]}/><meshStandardMaterial color={Math.abs(x)>4?'#d62839':'#f4f1ea'}/>
  </mesh>)}
  {/* Double door */}
  <mesh position={[0,2.3,5.8]}><boxGeometry args={[3.4,4.2,.25]}/><meshStandardMaterial color="#3c261c"/></mesh>
  <mesh position={[0,2.5,5.96]}><torusGeometry args={[.72,.14,8,14]}/><meshStandardMaterial color="#1e6f5c"/></mesh>
  {/* Framed glowing windows */}
  {[-6.5,-4.0,4.0,6.5].map(x=><FramedWindow key={x} x={x} y={3.1} z={5.8} w={1.65} h={1.85}/>)}
  <WoodSign text="SANTA'S WORKSHOP" pos={[0,6.9,6.05]} width={7.2} bg="#1b4332"/>
  {/* Toy bench & gift sack */}
  <group position={[-5.2,0,10.6]} onClick={e=>{e.stopPropagation();onInteract('workbench');}}>
   <mesh position={[0,.65,0]}><boxGeometry args={[3.2,.22,1.6]}/><meshStandardMaterial color="#7f5539"/></mesh>
   <mesh position={[-1.2,.3,0]}><boxGeometry args={[.2,.6,1.2]}/><meshStandardMaterial color="#5c3d2e"/></mesh>
   <mesh position={[1.2,.3,0]}><boxGeometry args={[.2,.6,1.2]}/><meshStandardMaterial color="#5c3d2e"/></mesh>
   <mesh position={[-.6,1.05,0]}><boxGeometry args={[.65,.55,.65]}/><meshStandardMaterial color="#e63946"/></mesh>
   <mesh position={[.5,1.05,0]}><boxGeometry args={[.55,.55,.55]}/><meshStandardMaterial color="#2a9d8f"/></mesh>
  </group>
  <group position={[5.2,0,10.5]} onClick={e=>{e.stopPropagation();onInteract('sack');}}>
   <mesh position={[0,.75,0]}><sphereGeometry args={[.95,12,10]}/><meshStandardMaterial color={hasSack?'#2a9d8f':'#b52332'} roughness={.85}/></mesh>
   <mesh position={[0,1.6,0]}><cylinderGeometry args={[.3,.42,.28,8]}/><meshStandardMaterial color="#ffd166" emissive="#ffd166" emissiveIntensity={.4}/></mesh>
  </group>
  {/* Santa Claus greeting */}
  <group position={[0,0,10.2]} onClick={e=>{e.stopPropagation();onInteract('santa');}}>
   <WardrobeCharacter avatar={{outfit:'#c82333',skin:'#f5c9a9',hair:'#f5f5f7',accessory:'none',preset:'santa',hat:'santa',outfitStyle:'santa-suit',gloves:'cream',glasses:'gold',handheld:'bell'}} emote="wave" scale={1.15}/>
  </group>
  {/* Helper Elves */}
  <group position={[-3.3,0,9.8]} rotation={[0,.35,0]}>
   <WardrobeCharacter avatar={{outfit:'#1e6f5c',skin:'#f5c9a9',hair:'#8c5438',accessory:'none',preset:'elf',hat:'elf',outfitStyle:'elf-coat',scarf:'peppermint',gloves:'red',handheld:'gift-box'}} emote="cheer" scale={.85}/>
  </group>
  <group position={[3.3,0,9.8]} rotation={[0,-.35,0]}>
   <WardrobeCharacter avatar={{outfit:'#2a9d8f',skin:'#d99470',hair:'#4f2839',accessory:'none',preset:'elf',hat:'elf',outfitStyle:'elf-coat',scarf:'gold',gloves:'cream',handheld:'candy-cane'}} emote="dance" scale={.85}/>
  </group>
  <pointLight position={[0,5,11]} color="#ffbe6b" intensity={24} distance={30} decay={2}/>
 </group>;
}

function MarketStallMesh({stall,onInteract}:{stall:MarketStall;onInteract:(id:string)=>void}){
 return <group position={[stall.x,0,stall.z]} rotation={[0,stall.yaw,0]} onClick={e=>{e.stopPropagation();onInteract('stall:'+stall.id);}}>
  <Timber position={[0,.56,0]} size={[4.4,1.12,3.4]} color="#765653"/>
  <Timber position={[0,1.96,-1.57]} size={[4.4,2.03,.26]} color={stall.awning}/>
  {[-2.12,2.12].map(x=><Timber key={x} position={[x,1.58,-.14]} size={[.14,3.17,3.12]} color="#765653"/>)}
  {[-1.4,-.87,.96,1.51].map((x,i)=><group key={x} position={[x,1.23,1.82]} scale={.26+i%2*.075}>
   <Parcel color={i%2?stall.awning:'#b68268'} ribbon="#e6c396"/>
  </group>)}
  <mesh position={[0,1.15,1.72]}><boxGeometry args={[4.5,.2,1.1]}/><meshStandardMaterial color="#b08968"/></mesh>
  <Garland points={[[-2.3,2.99,2.26],[0,2.85,2.24],[2.3,2.99,2.26]]}/>
  <mesh position={[0,3.25,.2]} rotation={[.18,0,0]}><boxGeometry args={[5.0,.28,4.6]}/><meshStandardMaterial color={stall.awning}/></mesh>
  <mesh position={[0,3.45,.2]} rotation={[.18,0,0]}><boxGeometry args={[4.8,.16,4.2]}/><meshStandardMaterial color="#eef6fb"/></mesh>
  {[-1.9,1.9].map(x=><mesh key={x} position={[x,2.14,1.5]}><cylinderGeometry args={[.12,.12,1.88,8]}/><meshStandardMaterial color="#5c3d2e"/></mesh>)}
  <WoodSign text={stall.sign} pos={[0,2.88,2.64]} width={3.6} bg={stall.awning}/>
  {/* Shopkeeper */}
  <group position={[0,0,.6]} scale={1.04}>
   <WardrobeCharacter avatar={{outfit:stall.awning,skin:'#f5c9a9',hair:'#4f2839',accessory:'none',hat:'beanie',scarf:'gold'}} emote="wave"/>
  </group>
  {/* Warm interior glow */}
  <mesh position={[1.83,2.36,1.91]}><sphereGeometry args={[.16,8,6]}/><meshBasicMaterial color="#ffe599"/></mesh>
 </group>;
}

function VillageHouseMesh({house,delivered,onBell,onEnter}:{house:VillageHouse;delivered:boolean;onBell:(h:VillageHouse)=>void;onEnter:(h:VillageHouse)=>void}){
 return <group position={[house.x,0,house.z]}>
  <mesh position={[0,2.7,0]}><boxGeometry args={[9.4,5.4,7.8]}/><meshStandardMaterial color={house.wall} roughness={.82}/></mesh>
  <group position={[0,5.4,0]}><Gable width={10.1} depth={8.55} height={2.84} color={house.roof}/></group>
  {[ -4.58,4.58].map(x=><Timber key={x} position={[x,2.72,3.98]} size={[.27,5.48,.23]} color={house.trim}/>)}
  <Timber position={[0,4.91,3.99]} size={[9.43,.19,.22]} color={house.trim}/>
  <Garland points={[[-4.3,4.86,4.13],[-2.18,4.54,4.14],[0,4.83,4.13],[2.18,4.54,4.14],[4.3,4.86,4.13]]}/>
  {/* Chimney & smoke */}
  <mesh position={[2.8,7.3,-1.2]}><boxGeometry args={[1.1,2.6,1.1]}/><meshStandardMaterial color="#6e4c41"/></mesh>
  <ChimneySmoke x={2.8} y={8.7} z={-1.2}/>
  {/* Door */}
  <mesh position={[0,1.45,3.96]} onClick={e=>{e.stopPropagation();onEnter(house);}}><boxGeometry args={[1.7,2.9,.18]}/><meshStandardMaterial color="#4a2c20"/></mesh>
  <mesh position={[0,1.95,4.1]}><torusGeometry args={[.42,.08,8,12]}/><meshStandardMaterial color="#1e6f5c"/></mesh>
  {/* Interactive doorbell */}
  <mesh position={[1.15,1.55,4.08]} onClick={e=>{e.stopPropagation();onBell(house);}}>
   <sphereGeometry args={[.18,10,8]}/><meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={1.1}/>
  </mesh>
  {/* Framed windows */}
  {[-2.8,2.8].map(x=><FramedWindow key={x} x={x} y={2.6} z={3.92} w={1.65} h={1.65}/>)}
  {/* Porch light */}
  <mesh position={[0,3.25,4.3]}><sphereGeometry args={[.22,8,6]}/><meshBasicMaterial color="#fff3b0"/></mesh>
  {/* Delivered present on porch! */}
  {delivered&&<group position={[-1.4,.42,4.65]}>
   <mesh><boxGeometry args={[.85,.85,.85]}/><meshStandardMaterial color="#e63946"/></mesh>
   <mesh><boxGeometry args={[.88,.16,.16]}/><meshStandardMaterial color="#ffd166"/></mesh>
   <mesh><boxGeometry args={[.16,.88,.16]}/><meshStandardMaterial color="#ffd166"/></mesh>
  </group>}
 </group>;
}

function SnowmanPlot({stage,onClick}:{stage:number;onClick:()=>void}){
 return <group position={[42,0,10]} onClick={e=>{e.stopPropagation();onClick();}}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.03,0]}><ringGeometry args={[1.8,2.2,24]}/><meshBasicMaterial color="#7dd3fc" transparent opacity={.65}/></mesh>
  {stage>=1&&<mesh position={[0,.9,0]}><sphereGeometry args={[1.05,16,14]}/><meshStandardMaterial color="#f4f8fc" roughness={.88}/></mesh>}
  {stage>=2&&<mesh position={[0,2.25,0]}><sphereGeometry args={[.78,16,14]}/><meshStandardMaterial color="#f6faff" roughness={.86}/></mesh>}
  {stage>=3&&<mesh position={[0,3.3,0]}><sphereGeometry args={[.55,16,14]}/><meshStandardMaterial color="#ffffff" roughness={.84}/></mesh>}
  {stage>=4&&<>
   <mesh position={[0,3.3,.62]} rotation={[Math.PI/2,0,0]}><coneGeometry args={[.1,.48,10]}/><meshStandardMaterial color="#f77f00"/></mesh>
   <mesh position={[0,2.82,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.48,.11,8,16]}/><meshStandardMaterial color="#d62839"/></mesh>
   <mesh position={[0,3.88,0]}><cylinderGeometry args={[.56,.56,.08,16]}/><meshStandardMaterial color="#252830"/></mesh>
   <mesh position={[0,4.2,0]}><cylinderGeometry args={[.38,.36,.6,14]}/><meshStandardMaterial color="#252830"/></mesh>
   {[-.18,.18].map(x=><mesh key={x} position={[x,3.44,.48]}><sphereGeometry args={[.065,8,6]}/><meshStandardMaterial color="#1f2937"/></mesh>)}
  </>}
  {stage===0&&<mesh position={[0,.35,0]}><sphereGeometry args={[.42,10,8]}/><meshStandardMaterial color="#e6f2fa"/></mesh>}
 </group>;
}

function MiniCommunityTree({design,onClick}:{design:TreeDesign;onClick:()=>void}){
 return <group position={[-10.5,0,8]} onClick={e=>{e.stopPropagation();onClick();}}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.03,0]}><ringGeometry args={[2.1,2.45,24]}/><meshBasicMaterial color="#ffd166" transparent opacity={.72}/></mesh>
  <DecoratedTree3D design={design} scale={1.12}/>
 </group>;
}

function HolidayCarousel({time,onRide}:{time:RefObject<number>;onRide:()=>void}){
 const spin=useRef<T.Group>(null);
 useFrame(()=>{if(spin.current)spin.current.rotation.y=time.current*.45;});
 return <group position={[RACE_CENTER.x,0,RACE_CENTER.z]} onClick={e=>{e.stopPropagation();onRide();}}>
  <mesh position={[0,.35,0]}><cylinderGeometry args={[4.4,4.7,.7,20]}/><meshStandardMaterial color="#9e2a2b" roughness={.6}/></mesh>
  <group ref={spin}>
   <mesh position={[0,2.6,0]}><cylinderGeometry args={[.48,.65,4.2,12]}/><meshStandardMaterial color="#f4c95d" metalness={.6} roughness={.3}/></mesh>
   <mesh position={[0,4.9,0]}><coneGeometry args={[4.8,2.2,16]}/><meshStandardMaterial color="#b52332"/></mesh>
   <mesh position={[0,6.1,0]}><sphereGeometry args={[.38,10,8]}/><meshStandardMaterial color="#ffe066" emissive="#ffd166" emissiveIntensity={1.2}/></mesh>
   {Array.from({length:6},(_,i)=>{
    const a=(i/6)*Math.PI*2;
    return <group key={i} position={[Math.cos(a)*3.1,1.65+(i%2)*.4,Math.sin(a)*3.1]}>
     <mesh position={[0,.7,0]}><cylinderGeometry args={[.06,.06,3.2,6]}/><meshStandardMaterial color="#f4c95d"/></mesh>
     <group rotation={[0,-a,0]}>
      <mesh scale={[.43,.39,.78]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={i%2?'#d5c7b5':'#79959e'} roughness={.56}/></mesh>
      <mesh position={[0,.36,-.45]} rotation={[.34,0,0]} scale={[.23,.47,.26]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color={i%2?'#d5c7b5':'#79959e'}/></mesh>
      <mesh position={[0,.47,-.67]} rotation={[-.17,0,0]} scale={[.23,.21,.37]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color={i%2?'#e3d5be':'#86a7ab'}/></mesh>
      <Timber position={[0,.31,.15]} size={[.63,.12,.46]} color="#a45b69"/>
      {[-.23,.23].flatMap(x=>[-.38,.34].map(z=><Timber key={x+':'+z} position={[x,-.33,z]} size={[.09,.45,.11]} rotation={[z*.6,0,0]} color="#927e78"/>))}
     </group>
    </group>;
   })}
  </group>
 </group>;
}

function ForestCreatures({player,onFeed,fed}:{player:RefObject<{x:number;z:number}>;onFeed:()=>void;fed:boolean}){
 const deer=useRef<T.Group[]>([]);
 const bunnies=useRef<T.Group[]>([]);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  deer.current.forEach((g,i)=>{
   if(!g)return;
   const a=t*.22+i*2.1;
   const rx=i===0?-28:-28+Math.cos(a)*(8+i*3.2);
   const rz=i===0?49:48+Math.sin(a)*(7+i*2.5);
   g.position.set(rx,Math.abs(Math.sin(t*4+i))*.08,rz);
   const near=i===0&&Math.hypot(player.current.x-rx,player.current.z-rz)<5;
   g.rotation.y=near?Math.atan2(rx-player.current.x,rz-player.current.z):Math.atan2(-Math.sin(a)*(8+i*3.2),Math.cos(a)*(7+i*2.5))+Math.PI;
   g.rotation.x=fed&&near?Math.sin(t*4)*.07:0;
  });
  bunnies.current.forEach((b,i)=>{
   if(!b)return;
   b.position.y=Math.abs(Math.sin(t*3.6+i*1.8))*.45;
  });
 });
 return <group>
  {[0,1,2].map(i=><group key={i} ref={n=>{if(n)deer.current[i]=n;}} onClick={i===0?e=>{e.stopPropagation();onFeed();}:undefined}>
   <mesh position={[0,.82,0]}><boxGeometry args={[.5,.44,1.2]}/><meshStandardMaterial color={i===0?'#8c5a3c':'#9e6e4d'} roughness={.88}/></mesh>
   <mesh position={[0,1.28,-.65]}><boxGeometry args={[.3,.32,.46]}/><meshStandardMaterial color="#9c6a4a"/></mesh>
   {i===0&&<mesh position={[0,1.26,-.9]}><sphereGeometry args={[.07,8,6]}/><meshStandardMaterial color="#e63946" emissive="#e63946" emissiveIntensity={.85}/></mesh>}
   {[-1,1].map(s=><group key={s}>
    <mesh position={[s*.16,1.6,-.58]} rotation={[0,0,s*-.35]}><cylinderGeometry args={[.02,.03,.42,6]}/><meshStandardMaterial color="#5c3d2e"/></mesh>
    <mesh position={[s*.17,.36,-.35]}><cylinderGeometry args={[.06,.05,.65,6]}/><meshStandardMaterial color="#6c422a"/></mesh>
    <mesh position={[s*.17,.36,.35]}><cylinderGeometry args={[.06,.05,.65,6]}/><meshStandardMaterial color="#6c422a"/></mesh>
   </group>)}
  </group>)}
  {[[-22,38],[-34,42],[-18,52]].map(([x,z],i)=><group key={i} ref={n=>{if(n)bunnies.current[i]=n;}} position={[x,0,z]}>
   <mesh position={[0,.22,0]}><sphereGeometry args={[.22,10,8]}/><meshStandardMaterial color="#f6f9fd"/></mesh>
   <mesh position={[0,.46,.1]}><sphereGeometry args={[.16,10,8]}/><meshStandardMaterial color="#f6f9fd"/></mesh>
   {[-.07,.07].map(ex=><mesh key={ex} position={[ex,.68,.08]}><cylinderGeometry args={[.035,.045,.22,6]}/><meshStandardMaterial color="#fff1f2"/></mesh>)}
  </group>)}
 </group>;
}

function CozyHouseInterior({houseName,onExit,onOpenGift,giftOpened,onSit}:{houseName:string;onExit:()=>void;onOpenGift:()=>void;giftOpened:boolean;onSit:()=>void}){
 const flameRef=useRef<T.Mesh>(null);
 const lightRef=useRef<T.PointLight>(null);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  if(flameRef.current){
   flameRef.current.scale.set(1+Math.sin(t*13)*.12,1+Math.sin(t*17)*.22,1);
  }
  if(lightRef.current){
   lightRef.current.intensity=10+Math.sin(t*11)*2.2;
  }
 });
 return <group position={[0,0,0]}>
  <color attach="background" args={['#2b1d19']}/>
  <ambientLight intensity={.65} color="#ffd8b5"/>
  <pointLight ref={lightRef} position={[0,1.6,-3.4]} color="#ff9248" intensity={11} distance={16} decay={2}/>
  {/* Wooden floor & warm rug */}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}><planeGeometry args={[12,10]}/><meshStandardMaterial color="#6f4e37" roughness={.78}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.02,0]}><circleGeometry args={[2.6,28]}/><meshStandardMaterial color="#a83240" roughness={.92}/></mesh>
  {/* Walls */}
  <mesh position={[0,2.5,-4.6]}><boxGeometry args={[12,5,.3]}/><meshStandardMaterial color="#f0dcc4" roughness={.85}/></mesh>
  <mesh position={[-5.8,2.5,0]}><boxGeometry args={[.3,5,10]}/><meshStandardMaterial color="#e5cdb0" roughness={.85}/></mesh>
  <mesh position={[5.8,2.5,0]}><boxGeometry args={[.3,5,10]}/><meshStandardMaterial color="#e5cdb0" roughness={.85}/></mesh>
  {/* Fireplace */}
  <group position={[0,0,-4.1]}>
   <mesh position={[0,1.5,0]}><boxGeometry args={[2.8,3,1.1]}/><meshStandardMaterial color="#7f5539" roughness={.88}/></mesh>
   <mesh position={[0,.9,.35]}><boxGeometry args={[1.6,1.4,.5]}/><meshStandardMaterial color="#1a1210"/></mesh>
   <mesh ref={flameRef} position={[0,.65,.42]}><coneGeometry args={[.45,.95,7]}/><meshBasicMaterial color="#ff9f1c"/></mesh>
   <mesh position={[0,2.85,.1]}><boxGeometry args={[3.2,.24,1.3]}/><meshStandardMaterial color="#5c3d2e"/></mesh>
   {/* Stockings */}
   {[-.9,0,.9].map((x,i)=><mesh key={x} position={[x,2.25,.66]}><boxGeometry args={[.32,.6,.1]}/><meshStandardMaterial color={i===1?'#1e6f5c':'#c82333'}/></mesh>)}
  </group>
  {/* Indoor Christmas Tree */}
  <group position={[-3.3,0,-2.6]}>
   <mesh position={[0,1.2,0]}><coneGeometry args={[1.15,2.4,9]}/><meshStandardMaterial color="#1e6f5c"/></mesh>
   <mesh position={[0,2.2,0]}><coneGeometry args={[.85,1.8,9]}/><meshStandardMaterial color="#2a9d8f"/></mesh>
   <mesh position={[0,3.25,0]}><octahedronGeometry args={[.26]}/><meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={1.5}/></mesh>
  </group>
  {/* Hidden Gift */}
  <group position={[-2.1,.35,-1.8]} onClick={e=>{e.stopPropagation();onOpenGift();}}>
   <mesh><boxGeometry args={[.75,.75,.75]}/><meshStandardMaterial color={giftOpened?'#64748b':'#ef4983'}/></mesh>
   <mesh><boxGeometry args={[.78,.14,.14]}/><meshStandardMaterial color="#ffd166"/></mesh>
   <mesh position={[0,.46,0]} visible={!giftOpened}><sphereGeometry args={[.18,8,6]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1}/></mesh>
  </group>
  {/* Cozy Armchair */}
  <group position={[2.8,0,-2.1]} rotation={[0,-.5,0]} onClick={e=>{e.stopPropagation();onSit();}}>
   <mesh position={[0,.45,0]}><boxGeometry args={[1.4,.55,1.25]}/><meshStandardMaterial color="#9e2a2b" roughness={.9}/></mesh>
   <mesh position={[0,1.05,-.5]}><boxGeometry args={[1.4,1.1,.3]}/><meshStandardMaterial color="#9e2a2b" roughness={.9}/></mesh>
  </group>
  {/* Window looking out at night sky */}
  <mesh position={[3.3,2.5,-4.42]}><boxGeometry args={[2.1,1.7,.08]}/><meshStandardMaterial color="#1d3557" emissive="#38bdf8" emissiveIntensity={.4}/></mesh>
  <WoodSign text={houseName.toUpperCase()} pos={[0,4.15,-4.4]} width={4.8} bg="#5c2c2c"/>
  {/* Clickable door back outside */}
  <mesh position={[-5.57,1.3,1.9]} rotation={[0,Math.PI/2,0]} onClick={e=>{e.stopPropagation();onExit();}}>
   <boxGeometry args={[1.5,2.6,.2]}/><meshStandardMaterial color="#4a2c20"/>
  </mesh>
 </group>;
}

function VillagePaths(){
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.002,0]}>
   <circleGeometry args={[18.5,72]}/><meshStandardMaterial color="#a4b3c4" roughness={.87}/>
  </mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.012,0]}>
   <ringGeometry args={[17.4,18.4,72]}/><meshStandardMaterial color="#c2ceda" roughness={.87}/>
  </mesh>
  <group position={[RACE_CENTER.x,.014,RACE_CENTER.z]} rotation={[-Math.PI/2,0,0]} scale={[RACE_RADII.rx,RACE_RADII.rz,1]}>
   <mesh><ringGeometry args={[.867,1.133,100]}/><meshStandardMaterial color="#adbed1" roughness={.92}/></mesh>
  </group>
 </group>;
}

type VillagePanel='guide'|'tree'|'factory'|'rail'|'candle'|'reflection'|'music'|'events'|'sleigh';
type Passenger={car:number;seated:boolean;scenic:boolean};
type DispatchAnimation={started:number;color:string;ribbon:string};
type CeremonyRun={id:CeremonyId;started:number};
let railEpoch:number|undefined;
const maribel=villageActivities.find(item=>item.id==='chat-market')!;
const stationSpawn=(station:NonNullable<ReturnType<typeof railStation>>):[number,number,number]=>{
 const [x,z]=station.position;
 const point=resolveCollisions(x-Math.cos(station.yaw)*2.3,z+Math.sin(station.yaw)*2.3,.6);
 return [point.x,point.z,station.yaw];
};

type SceneProps={
 avatar:Avatar;
 emote:CharacterEmote;
 progress:VillageProgress;
 quality:QualityLevel;
 activeInterior:VillageHouse|null;
 vehicles:ActiveVehicle[];
 drivingId:string|null;
 raceActive:boolean;
 raceCheckpoint:number;
 snowballs:SnowballProjectile[];
 bursts:BurstEffect[];
 onInteract:(id:string)=>void;
 onToggleInterior:(house:VillageHouse|null)=>void;
 playerRef:RefObject<{x:number;y?:number;z:number;yaw:number;speed:number}>;
 teleportRef:RefObject<[number,number,number]|null>;
 onHudTick:(data:Omit<HudSnapshot,'zone'|'vehiclesCount'|'activeVehicle'>)=>void;
 onRacePass:(idx:number)=>void;
 onSnowballHit:(targetId:string,x:number,y:number,z:number)=>void;
 onFxRemoved:()=>void;
 onMoveUpdate:(x:number,z:number,yaw:number,vehicleProfile:string|null,speed:number)=>void;
 onOpenInteriorGift:()=>void;
 photoMode:boolean;
 photo:PhotoSettings;
 controlsPaused:boolean;
 adaptive:boolean;
 onAdaptiveQuality:(quality:QualityLevel)=>void;
 time:RefObject<number>;
 discovery:DiscoveryId|null;
 ride:VillageRide|null;
 fox:boolean;
 fed:boolean;
 lights:boolean;
 seated:boolean;
 toyRunning:boolean;
 carried:string|null;
 heldItem:Avatar['handheld'];
 onEndRide:()=>void;
 onCollectDiscovery:()=>void;
 onLanding:(x:number,y:number,z:number)=>void;
 timeMode:TimeOfDayMode;
 weatherMode:WeatherMode;
 firstPerson:boolean;
 castleInside:boolean;
 castleGift:boolean;
 activeCinematic:{id:CinematicId;started:number}|null;
 onExitCastle:()=>void;
 onCollectCastleGift:()=>void;
 churchInside:boolean;
 onEnterChurch:()=>void;
 onExitChurch:()=>void;
 onRingChurchBell:()=>void;
 onPlayBell:(index:number)=>void;
 candleColors:Record<CandleStation,readonly (string|null)[]>;
 onLightCandle:(station:CandleStation)=>void;
 bellStrikes:readonly number[];
 reflection:'sit'|'kneel'|null;
 reflecting:boolean;
 quietView:boolean;
 treeEditing:boolean;
 treeRotation:number;
 treePlacements:TreePlacement;
 treeSelected:string|null;
 onTreeSlot:(slot:string)=>void;
 railEpoch:number;
 passenger:Passenger|null;
 onPassengerSeat:()=>void;
 onConductor:()=>void;
 factoryDraft:FactoryDraft|null;
 factoryTesting:boolean;
 dispatchAnimation:DispatchAnimation|null;
 cargoColors:readonly string[];
 ceremonyKind:CeremonyKind|null;
 ceremonyId:CeremonyId|null;
 ceremonyStarted:number;
 onMountainExit:()=>void;
 onNorthCavern:()=>void;
 onNorthSleigh:()=>void;
 workshopInside:boolean;
 onEnterWorkshop:()=>void;
 onExitWorkshop:()=>void;
 onOpenWorkshopBench:()=>void;
 onToggleConveyor:()=>void;
 undergroundInside:boolean;
 onEnterCavern:()=>void;
 onExitCavern:()=>void;
 cavernSecret:boolean;
 onCollectCavernSecret:()=>void;
 chapelInside:boolean;
 onEnterChapel:()=>void;
 onExitChapel:()=>void;
 activeShop:'cocoa'|'ginger'|'scarf'|'bells'|null;
 onExitShop:()=>void;
 onShopAction:(shopId:'cocoa'|'ginger'|'scarf'|'bells')=>void;
 cocoaState:CocoaState;
 gingerState:GingerState;
 scarfState:ScarfState;
 bellState:BellState;
 onShopTap:(shopId:'cocoa'|'ginger'|'scarf'|'bells',bellIdx?:number)=>void;
 housePuzzleSolved:boolean;
 houseGearSteps:number[];
 houseGearsSolved:boolean;
 houseArtUrl:string|null;
 houseActiveKey:number|null;
 houseTargetKey:number;
 houseSecretFound:boolean;
 onHouseRotateGear:(idx:number)=>void;
 onHousePressKey:(idx:number)=>void;
 onHouseFindSecret:()=>void;
 onStartCinematic:(id:CinematicId)=>void;
 onEndCinematic:()=>void;
 obbyActive:boolean;
 obbyProgress:ObbyProgress;
 obbyYRef:RefObject<number>;
 fragileStateRef:RefObject<Map<string,number>>;
 onStartObby:(level?:number)=>void;
 onObbyCheckpoint:(platformId:string)=>void;
 onObbyCoin:(coinId:string)=>void;
 onObbyFall:(reason?:'sweeper'|'fall')=>void;
 onObbyBounce:(x:number,y:number,z:number)=>void;
 friends:FriendPeer[];
 treeDesign:TreeDesign;
 trainTurbo:boolean;
 onEnterTunnel:()=>void;
 chaosEnabled:boolean;
 complicationsRef:RefObject<ComplicationRuntime>;
 onChaosEvent:(toast:string|null,burst:{x:number;y:number;z:number;color:string}|null,coinDelta:number,sound:'boost'|'bounce'|'bonk'|'star'|'event'|null)=>void;
 onSpriteHit:(x:number,y:number,z:number)=>void;
};

const ChristmasSceneContent=memo(function ChristmasSceneContent({
 avatar,emote,progress,quality,activeInterior,vehicles,drivingId,raceActive,raceCheckpoint,
 snowballs,bursts,onInteract,onToggleInterior,playerRef,teleportRef,onHudTick,onRacePass,onSnowballHit,onFxRemoved,onMoveUpdate,onOpenInteriorGift,photoMode,
 photo,controlsPaused,adaptive,onAdaptiveQuality,time,discovery,ride,fox,fed,lights,seated,toyRunning,carried,heldItem,onEndRide,onCollectDiscovery,onLanding,
 timeMode,weatherMode,firstPerson,castleInside,castleGift,activeCinematic,onExitCastle,onCollectCastleGift,churchInside,onEnterChurch,onExitChurch,onRingChurchBell,onPlayBell,candleColors,onLightCandle,bellStrikes,reflection,reflecting,quietView,treeEditing,treeRotation,treePlacements,treeSelected,onTreeSlot,railEpoch,passenger,onPassengerSeat,onConductor,factoryDraft,factoryTesting,dispatchAnimation,cargoColors,ceremonyKind,ceremonyId,ceremonyStarted,onMountainExit,onNorthCavern,onNorthSleigh,workshopInside,onEnterWorkshop,onExitWorkshop,onOpenWorkshopBench,onToggleConveyor,undergroundInside,onEnterCavern,onExitCavern,cavernSecret,onCollectCavernSecret,chapelInside,onEnterChapel,onExitChapel,activeShop,onExitShop,onShopAction,cocoaState,gingerState,scarfState,bellState,onShopTap,housePuzzleSolved,houseGearSteps,houseGearsSolved,houseArtUrl,houseActiveKey,houseTargetKey,houseSecretFound,onHouseRotateGear,onHousePressKey,onHouseFindSecret,onStartCinematic,onEndCinematic,
 obbyActive,obbyProgress,obbyYRef,fragileStateRef,onStartObby,onObbyCheckpoint,onObbyCoin,onObbyFall,onObbyBounce,friends,treeDesign,trainTurbo,onEnterTunnel,chaosEnabled,complicationsRef,onChaosEvent,onSpriteHit,
}:SceneProps){
 const {camera,gl}=useThree();
 const charRef=useRef<T.Group>(null);
 const roomChar=useRef<T.Group>(null);
 const interiorPose=useRef({x:0,z:0,y:0,yaw:Math.PI});
 const interiorSpeed=useRef(0);
 const railDirection=useMemo(()=>new T.Vector3(),[]);
 const orbitAngle=useRef(0);
 const orbitAim=useMemo(()=>new T.Vector3(0,6.5,0),[]);
 const movingRoom=passenger&&!passenger.scenic?'cabin':churchInside?'church':workshopInside?'workshop':undergroundInside?'underground':chapelInside?'chapel':null;

 const walkSpeedRef=useRef(0);
 const jumpYRef=useRef(0);
 const jumpVelRef=useRef(0);
 const obbyGroundedRef=useRef(true);
 const obbyCoyoteRef=useRef(0);
 const obbyJumpBufferRef=useRef(0);
 const obbyJumpsLeftRef=useRef(2);
 const obbyEventCooldown=useRef(0);
 const flightAltRef=useRef(0);
 const flightVelYRef=useRef(0);
 const flightSideRef=useRef(0);
 const flightPitchRef=useRef(0);
 const flightBankRef=useRef(0);
 const camYawRef=useRef(0);
 const camPitchRef=useRef(.065);
 const camDistRef=useRef(11.25);
 const cameraAim=useMemo(()=>new T.Vector3(0,2.5,21),[]);
 const photoPan=useMemo(()=>new T.Vector3(),[]);
 const motion=useMemo(()=>new T.Vector2(),[]);
 const ridePosition=useMemo(()=>new T.Vector3(),[]);
 const marks=useRef<SurfaceMark[]>([]);
 const lastMark=useRef({x:0,z:21});
 const foot=useRef(1);
 const snapCamera=useRef(true);
 const roomKey=useRef<string|null>(null);
 const mouseMoved=useRef(false);
 const pinch=useRef<{points:Map<number,{x:number;y:number}>;distance:number}>({points:new Map(),distance:0});
 const renderSamples=useRef({frames:0,seconds:0,warmup:3});
 const dragRef=useRef<{x:number;y:number}|null>(null);
 const lastStepRef=useRef(0);
 const lastHudRef=useRef(0);
 const targetVec=useMemo(()=>new T.Vector3(),[]);
 const lookVec=useMemo(()=>new T.Vector3(),[]);
 const ballRefs=useRef<Map<number,T.Mesh>>(new Map());

 const activeVehicle=useMemo(()=>vehicles.find(v=>v.id===drivingId)??null,[vehicles,drivingId]);

 useEffect(()=>{
  const dom=gl.domElement;
  const clickTarget=dom.parentElement?.parentElement;
  const down=(e:KeyboardEvent)=>{
   if(controlsPaused||e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable]'))return;
   const k=e.key.toLowerCase();
   if(k===' '&&e.target instanceof HTMLButtonElement)return;
   if(k.startsWith('arrow')||k===' ')e.preventDefault();
   cvKeys.add(k);
   if(k===' '&&!e.repeat&&!photoMode&&!ride&&!seated&&!drivingId){
    if(obbyActive){
     obbyJumpBufferRef.current=.16;
    }else if(jumpYRef.current<=.01){
     jumpVelRef.current=8.2;
    }
   }
  };
  const up=(e:KeyboardEvent)=>cvKeys.delete(e.key.toLowerCase());
  const pDown=(e:PointerEvent)=>{
   const point={x:e.clientX,y:e.clientY};
   if(dragRef.current===null)mouseMoved.current=false;
   dragRef.current=point;
   if(e.pointerType==='touch'){
    pinch.current.points.set(e.pointerId,point);
    if(pinch.current.points.size===2){
     const [a,b]=[...pinch.current.points.values()];
     pinch.current.distance=Math.hypot(a.x-b.x,a.y-b.y);
    }
   }
  };
  const pMove=(e:PointerEvent)=>{
   if(pinch.current.points.has(e.pointerId)){
    pinch.current.points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch.current.points.size===2){
     const [a,b]=[...pinch.current.points.values()];
     const distance=Math.hypot(a.x-b.x,a.y-b.y);
     camDistRef.current=T.MathUtils.clamp(camDistRef.current+(pinch.current.distance-distance)*.032,4.2,24);
     pinch.current.distance=distance;
     mouseMoved.current=true;
     return;
    }
   }
   if(!dragRef.current)return;
   const dx=e.clientX-dragRef.current.x,dy=e.clientY-dragRef.current.y;
   dragRef.current={x:e.clientX,y:e.clientY};
   if(Math.abs(dx)+Math.abs(dy)>2)mouseMoved.current=true;
   camYawRef.current-=dx*.005;
   camPitchRef.current=T.MathUtils.clamp(camPitchRef.current-dy*.0038,-.10,1.07);
  };
  const pUp=(e?:PointerEvent)=>{dragRef.current=null;if(e)pinch.current.points.delete(e.pointerId);else pinch.current.points.clear();};
  const wheel=(e:WheelEvent)=>{camDistRef.current=T.MathUtils.clamp(camDistRef.current+e.deltaY*.008,4.2,24);};
  const blur=()=>{cvKeys.clear();touchDrive.fwd=0;touchDrive.strafe=0;flightTouch.climb=0;pUp();};
  const blockDragClick=(e:MouseEvent)=>{if(mouseMoved.current){e.stopImmediatePropagation();mouseMoved.current=false;}};
  window.addEventListener('keydown',down);
  window.addEventListener('keyup',up);
  dom.addEventListener('pointerdown',pDown);
  window.addEventListener('pointermove',pMove);
  window.addEventListener('pointerup',pUp);
  window.addEventListener('pointercancel',pUp);
  window.addEventListener('blur',blur);
  clickTarget?.addEventListener('click',blockDragClick,true);
  dom.addEventListener('wheel',wheel,{passive:true});
  return ()=>{
   blur();
   window.removeEventListener('keydown',down);
   window.removeEventListener('keyup',up);
   dom.removeEventListener('pointerdown',pDown);
   window.removeEventListener('pointermove',pMove);
   window.removeEventListener('pointerup',pUp);
   window.removeEventListener('pointercancel',pUp);
   window.removeEventListener('blur',blur);
   clickTarget?.removeEventListener('click',blockDragClick,true);
   dom.removeEventListener('wheel',wheel);
  };
 },[gl,drivingId,obbyActive,photoMode,controlsPaused,ride,seated]);
 useEffect(()=>{if(!photoMode)photoPan.set(0,0,0);},[photoMode,photoPan]);

 useFrame((_,rawDt)=>{
  const dt=Math.min(rawDt,.05);
  time.current+=Math.min(rawDt,.25);
  if(teleportRef.current){
   const [tx,tz,tyaw]=teleportRef.current;
   teleportRef.current=null;
   playerRef.current.x=tx;playerRef.current.z=tz;playerRef.current.y=villageGround(tx,tz);playerRef.current.yaw=tyaw;playerRef.current.speed=0;
   motion.set(0,0);jumpYRef.current=0;jumpVelRef.current=0;obbyJumpsLeftRef.current=2;obbyJumpBufferRef.current=0;obbyCoyoteRef.current=.15;obbyGroundedRef.current=true;
   camYawRef.current=tyaw;
   snapCamera.current=true;
   lastMark.current={x:tx,z:tz};
   if(activeVehicle){activeVehicle.x=tx;activeVehicle.z=tz;activeVehicle.yaw=tyaw;activeVehicle.speed=0;}
  }
  if(treeEditing){
   const entered=roomKey.current!=='tree';
   roomKey.current='tree';
   const angle=treeRotation+camYawRef.current;
   orbitAngle.current=entered?angle:T.MathUtils.damp(orbitAngle.current,angle,8,dt);
   targetVec.set(Math.sin(orbitAngle.current)*20,8+Math.sin(camPitchRef.current)*6,Math.cos(orbitAngle.current)*20);
   if(entered)camera.position.copy(targetVec);else camera.position.lerp(targetVec,1-Math.exp(-dt*10));
   camera.lookAt(orbitAim);
   snapCamera.current=true;
   return;
  }
  if(passenger?.scenic){
   const entered=roomKey.current!=='scenic';
   roomKey.current='scenic';
   const rail=christmasRailway.sample(trainSeconds(railEpoch));
   christmasRailway.pose(rail.distance-railCarOffsets[passenger.car],1.1,lookVec,railDirection);
   const inside=railTunnel(lookVec.x,lookVec.z);
   targetVec.copy(lookVec).addScaledVector(railDirection,inside?-2:-7);
   targetVec.y+=inside?2.75:4.6;
   if(!inside)targetVec.x+=3.2;
   if(entered)camera.position.copy(targetVec);else camera.position.lerp(targetVec,1-Math.exp(-dt*9));
   camera.lookAt(lookVec.x,lookVec.y+1.2,lookVec.z);
   onMoveUpdate(lookVec.x,lookVec.z,Math.atan2(-railDirection.x,-railDirection.z),null,0);
   snapCamera.current=true;
   return;
  }
  if(movingRoom){
   const key=movingRoom==='cabin'?`cabin:${passenger?.car}`:movingRoom;
   const entered=roomKey.current!==key;
   roomKey.current=key;
   const pose=interiorPose.current;
   if(entered){
    [pose.x,pose.z]=roomSpawns[movingRoom];
    pose.y=0;pose.yaw=0;camYawRef.current=0;
   }
   const frozen=controlsPaused||photoMode||reflecting||!!passenger?.seated;
   const fwd=frozen?0:Number(cvKeys.has('w')||cvKeys.has('arrowup'))-Number(cvKeys.has('s')||cvKeys.has('arrowdown'))+touchDrive.fwd;
   const side=frozen?0:Number(cvKeys.has('d')||cvKeys.has('arrowright'))-Number(cvKeys.has('a')||cvKeys.has('arrowleft'))+touchDrive.strafe;
   const yaw=camYawRef.current;
   const speed=movingRoom==='cabin'?2.3:4.4;
   const scale=dt*speed/Math.max(1,Math.hypot(fwd,side));
   const dx=(side*Math.cos(yaw)-fwd*Math.sin(yaw))*scale;
   const dz=(-fwd*Math.cos(yaw)-side*Math.sin(yaw))*scale;
   const surface=roomNavigation[movingRoom];
   const radius=movingRoom==='cabin'?.27:.33;
   if(!frozen&&surface.blocked(pose.x,pose.z,radius)){[pose.x,pose.z]=roomSpawns[movingRoom];}
   const stepX=moveOnSurface(surface,pose,dx,0,radius);
   const next=moveOnSurface(surface,stepX,0,dz,radius);
   interiorSpeed.current=dt>0?Math.hypot(next.x-pose.x,next.z-pose.z)/dt:0;
   pose.x=next.x;pose.z=next.z;
   if(interiorSpeed.current>.05)pose.yaw=Math.atan2(-dx,-dz);
   let drawX=pose.x,drawZ=pose.z,height=0;
   if(passenger?.seated){drawX=-1.24;drawZ=1.4;height=.55;}
   if(reflection==='sit'&&reflecting){drawX=movingRoom==='church'?3.1:2.2;drawZ=movingRoom==='church'?3.7:1.12;height=.56;}
   if(reflection==='kneel'&&reflecting){drawX=0;drawZ=movingRoom==='church'?-6.4:-2.35;height=-.23;}
   pose.y=T.MathUtils.damp(pose.y,height,9,dt);
   if(roomChar.current){
    roomChar.current.position.set(drawX,pose.y,drawZ);
    roomChar.current.rotation.y=pose.yaw+Math.PI;
    roomChar.current.visible=!quietView;
   }
   const distance=movingRoom==='cabin'?1.55:movingRoom==='underground'?8.4:movingRoom==='church'?7.2:movingRoom==='workshop'?6.2:4.6;
   const camY=quietView?2.12:movingRoom==='cabin'?2.34:movingRoom==='underground'?3.9:movingRoom==='church'?3.6:movingRoom==='workshop'?3.5:2.4;
   const lookY=movingRoom==='cabin'?1.35:movingRoom==='underground'?3.3:movingRoom==='church'?3.9:movingRoom==='workshop'?2.4:2.1;
   targetVec.set(drawX+Math.sin(yaw)*distance,camY,drawZ+Math.cos(yaw)*distance);
   if(movingRoom==='cabin'){targetVec.x=T.MathUtils.clamp(targetVec.x,-1.55,1.55);targetVec.z=T.MathUtils.clamp(targetVec.z,-3.56,3.75);}
   if(movingRoom==='church')targetVec.z=Math.min(targetVec.z,11.35);
   if(movingRoom==='workshop')targetVec.z=Math.min(targetVec.z,10.25);
   if(movingRoom==='chapel')targetVec.z=Math.min(targetVec.z,4.95);
   if(movingRoom==='underground')targetVec.z=Math.min(targetVec.z,13.9);
   if(quietView){targetVec.set(0,movingRoom==='church'?2.1:1.8,movingRoom==='church'?3.2:2.7);}
   if(entered)camera.position.copy(targetVec);else camera.position.lerp(targetVec,1-Math.exp(-dt*10));
   if(quietView)camera.lookAt(0,2,movingRoom==='church'?-9:-4);
   else camera.lookAt(drawX-Math.sin(yaw)*2,lookY,drawZ-Math.cos(yaw)*2);
   if(movingRoom==='cabin'&&passenger){
    const rail=christmasRailway.sample(trainSeconds(railEpoch));
    christmasRailway.pose(rail.distance-railCarOffsets[passenger.car],1.1,lookVec,railDirection);
    onMoveUpdate(lookVec.x,lookVec.z,Math.atan2(-railDirection.x,-railDirection.z),null,0);
   }else onMoveUpdate(playerRef.current.x,playerRef.current.z,yaw,null,0);
   snapCamera.current=true;
   return;
  }
  const insideAny=!!activeInterior||castleInside||churchInside||workshopInside||undergroundInside||chapelInside||!!activeShop;
  if(adaptive&&!photoMode&&!document.hidden&&!insideAny&&!discovery){
   const sample=renderSamples.current;
   if(sample.warmup>0)sample.warmup-=dt;
   else{
    sample.seconds+=rawDt;sample.frames++;
    if(sample.seconds>=2.8){
     const fps=sample.frames/sample.seconds;
     if(fps<28&&quality==='medium')onAdaptiveQuality('low');
     sample.seconds=0;sample.frames=0;
    }
   }
  }
  if(insideAny||(discovery&&discovery!=='rooftop')){
   const key=churchInside?'church':castleInside?'castle':workshopInside?'workshop':undergroundInside?'underground':chapelInside?'chapel':activeShop?`shop:${activeShop}`:(activeInterior?.id??discovery);
   const entered=key!==roomKey.current;
   roomKey.current=key;
   const angle=Math.sin(camYawRef.current*.45)*.55+(photoMode?photo.orbit*.3:0);
   if(churchInside){
    const sway=Math.sin(camYawRef.current*.55)*3.4+(photoMode?photo.orbit*2.6:0);
    targetVec.set(T.MathUtils.clamp(sway,-5.8,5.8),4.6,10.8);
    lookVec.set(0,4.5,-8.5);
   }else if(workshopInside){
    const sway=Math.sin(camYawRef.current*.55)*5.5+(photoMode?photo.orbit*3:0);
    targetVec.set(T.MathUtils.clamp(sway,-9.0,9.0),5.2,10.4);
    lookVec.set(0,2.2,-3.0);
   }else if(undergroundInside){
    const sway=Math.sin(camYawRef.current*.55)*6.5+(photoMode?photo.orbit*3:0);
    targetVec.set(T.MathUtils.clamp(sway,-10.0,10.0),5.2,12.8);
    lookVec.set(0,3.2,-18.0);
   }else if(chapelInside){
    const sway=Math.sin(camYawRef.current*.55)*2.0+(photoMode?photo.orbit*1.6:0);
    targetVec.set(T.MathUtils.clamp(sway,-3.5,3.5),2.45,4.2);
    lookVec.set(0,1.9,-3.5);
   }else if(castleInside){
    const sway=Math.sin(camYawRef.current*.55)*2.8+(photoMode?photo.orbit*2.2:0);
    targetVec.set(T.MathUtils.clamp(sway,-5.2,5.2),3.55,5.6);
    lookVec.set(0,2.15,-3.6);
   }else if(activeShop){
    const sway=Math.sin(camYawRef.current*.55)*1.9+(photoMode?photo.orbit*1.6:0);
    targetVec.set(T.MathUtils.clamp(sway,-3.2,3.2),2.55,3.55);
    lookVec.set(0,1.8,-1.85);
   }else if(activeInterior){
    const sway=Math.sin(camYawRef.current*.55)*2.0+(photoMode?photo.orbit*1.4:0);
    targetVec.set(T.MathUtils.clamp(sway,-3.2,3.2),2.85,4.15);
    lookVec.set(0,2.1,-2.6);
   }else{
    const range=photoMode?T.MathUtils.clamp(photo.zoom,5.6,13):9.8;
    targetVec.set(Math.sin(angle)*range,3.72,Math.cos(angle)*range);
    lookVec.set(0,1.54,-1.2);
   }
   if(entered)camera.position.copy(targetVec);
   else camera.position.lerp(targetVec,1-Math.exp(-dt*12));
   camera.lookAt(lookVec);
   onMoveUpdate(playerRef.current.x,playerRef.current.z,camYawRef.current,null,0);
   snapCamera.current=true;
   return;
  }

  roomKey.current=null;


  const forward=(cvKeys.has('w')||cvKeys.has('arrowup')?1:0)-(cvKeys.has('s')||cvKeys.has('arrowdown')?1:0)+touchDrive.fwd;
  const lateral=(cvKeys.has('d')||cvKeys.has('arrowright')?1:0)-(cvKeys.has('a')||cvKeys.has('arrowleft')?1:0)+touchDrive.strafe;
  const locked=photoMode||controlsPaused||!!ride||!!discovery||seated;
  const fwd=locked?0:forward,strafe=locked?0:lateral;
  const yaw=camYawRef.current;
  const sprinting=cvKeys.has('shift');
  const onIce=isOnFrozenLake(playerRef.current.x,playerRef.current.z);
  let {x:vx,z:vz,yaw:vyaw}=playerRef.current;
  let speedOut=0;
  let heightY=0;

  if(ride){
   vyaw=rideTransform(ride,time.current,ridePosition,trainTurbo);
   vx=ridePosition.x;vz=ridePosition.z;
   if(ride.type==='sleigh'){
    const climb=(cvKeys.has(' ')?1:0)+(cvKeys.has('r')?1:0)-(cvKeys.has('shift')?1:0)-(cvKeys.has('q')?1:0)+flightTouch.climb;
    const steerWidth=(cvKeys.has('d')||cvKeys.has('arrowright')?1:0)-(cvKeys.has('a')||cvKeys.has('arrowleft')?1:0)+touchDrive.strafe;
    flightVelYRef.current=T.MathUtils.damp(flightVelYRef.current,T.MathUtils.clamp(climb,-1,1)*18,6,dt);
    flightAltRef.current=T.MathUtils.clamp(flightAltRef.current+flightVelYRef.current*dt,-2,65);
    flightSideRef.current=T.MathUtils.clamp(flightSideRef.current+steerWidth*14*dt,-18,18);
    vx+=Math.cos(vyaw)*flightSideRef.current;
    vz-=Math.sin(vyaw)*flightSideRef.current;
    heightY=Math.max(villageGround(vx,vz)+2,ridePosition.y+flightAltRef.current);
   }else{
    flightSideRef.current=0;
    heightY=ridePosition.y;
   }
   if(!photoMode)camYawRef.current+=Math.atan2(Math.sin(vyaw-yaw),Math.cos(vyaw-yaw))*dt*2.4;
   if(time.current-ride.started>=rideLengths[ride.type]&&(ride.type!=='train'||time.current%14<3.5))onEndRide();
  }else if(discovery==='rooftop'){
   vx=11.5;vz=-9;heightY=9.1;
  }else if(activeVehicle){
   const def=getVehicleById(activeVehicle.type);
   const flying=def.hoverHeight>0;
   activeVehicle.braking=Math.abs(activeVehicle.speed)>1&&Math.sign(fwd)!==Math.sign(activeVehicle.speed);
   if(photoMode||controlsPaused)activeVehicle.speed=0;
   else advanceVehicle(activeVehicle,def,fwd,strafe,onIce,dt);
   const nextX=activeVehicle.x-Math.sin(activeVehicle.yaw)*activeVehicle.speed*dt;
   const nextZ=activeVehicle.z-Math.cos(activeVehicle.yaw)*activeVehicle.speed*dt;
   if(flying){
    const climb=T.MathUtils.clamp((cvKeys.has(' ')?1:0)+(cvKeys.has('r')?1:0)-(cvKeys.has('shift')?1:0)-(cvKeys.has('q')?1:0)+flightTouch.climb,-1,1);
    const targetVelY=climb*19;
    flightVelYRef.current=T.MathUtils.damp(flightVelYRef.current,targetVelY,6.5,dt);
    flightAltRef.current=T.MathUtils.clamp(flightAltRef.current+flightVelYRef.current*dt,0,70);
    // Lateral sky width drift even when hovering slowly!
    const latX=Math.cos(activeVehicle.yaw)*strafe*9.5*dt;
    const latZ=-Math.sin(activeVehicle.yaw)*strafe*9.5*dt;
    const wideX=nextX+latX,wideZ=nextZ+latZ;
    flightPitchRef.current=T.MathUtils.damp(flightPitchRef.current,T.MathUtils.clamp(flightVelYRef.current*.028,-.32,.38),7,dt);
    flightBankRef.current=T.MathUtils.damp(flightBankRef.current,-strafe*.24,7,dt);
    const totalAlt=def.hoverHeight+flightAltRef.current;
    const resolved=totalAlt>3.2?{x:wideX,z:wideZ}:resolveCollisions(wideX,wideZ,def.radius);
    activeVehicle.x=resolved.x;activeVehicle.z=resolved.z;
    activeVehicle.pitch=flightPitchRef.current;
    activeVehicle.bank=flightBankRef.current;
   }else{
    flightAltRef.current=0;flightVelYRef.current=0;flightSideRef.current=0;flightPitchRef.current=0;flightBankRef.current=0;
    const resolved=resolveCollisions(nextX,nextZ,def.radius);
    if(crossesRiver(resolved.x,resolved.z)){
     activeVehicle.speed=0;
    }else{
     if(Math.hypot(resolved.x-nextX,resolved.z-nextZ)>.15)activeVehicle.speed*=.78;
     activeVehicle.x=resolved.x;activeVehicle.z=resolved.z;
    }
   }
   vx=activeVehicle.x;vz=activeVehicle.z;vyaw=activeVehicle.yaw;
   speedOut=Math.abs(activeVehicle.speed);
   heightY=def.hoverHeight+(flying?flightAltRef.current+Math.sin(time.current*2.8)*.32:0)+villageGround(vx,vz);
   if(!photoMode)camYawRef.current+=Math.atan2(Math.sin(vyaw-yaw),Math.cos(vyaw-yaw))*dt*3.2;
  }else if(obbyActive){
   const baseSpeed=sprinting?11.5:8.4;
   const moveLen=Math.max(1,Math.hypot(fwd,strafe));
   const sin=Math.sin(yaw),cos=Math.cos(yaw);
   const dx=(-sin*fwd+cos*strafe)/moveLen*baseSpeed;
   const dz=(-cos*fwd-sin*strafe)/moveLen*baseSpeed;
   motion.x=locked?0:T.MathUtils.damp(motion.x,dx,20,dt);
   motion.y=locked?0:T.MathUtils.damp(motion.y,dz,20,dt);
   vx+=motion.x*dt;vz+=motion.y*dt;
   speedOut=locked?0:Math.hypot(motion.x,motion.y);
   if(Math.hypot(dx,dz)>.05){
    const desiredYaw=Math.atan2(-dx,-dz);
    const delta=Math.atan2(Math.sin(desiredYaw-vyaw),Math.cos(desiredYaw-vyaw));
    vyaw+=delta*Math.min(1,16*dt);
   }
   // Process buffered jump (supports coyote time + crisp double-jump!)
   obbyJumpBufferRef.current=Math.max(0,obbyJumpBufferRef.current-dt);
   if(obbyJumpBufferRef.current>0){
    if(obbyGroundedRef.current||obbyCoyoteRef.current>0){
     jumpVelRef.current=10.6;
     obbyGroundedRef.current=false;
     obbyCoyoteRef.current=0;
     obbyJumpsLeftRef.current=1;
     obbyJumpBufferRef.current=0;
     onLanding(vx,obbyYRef.current+.1,vz);
    }else if(obbyJumpsLeftRef.current>0){
     jumpVelRef.current=10.2;
     obbyJumpsLeftRef.current=0;
     obbyJumpBufferRef.current=0;
     onLanding(vx,obbyYRef.current+.1,vz);
    }
   }
   const prevY=obbyYRef.current;
   const tNow=time.current;
   // Predict next feet Y with gravity BEFORE swept landing check (prevents tunneling & bounce jitter!)
   const nextVel=obbyGroundedRef.current?0:Math.max(-22,jumpVelRef.current-22*dt);
   const nextY=obbyGroundedRef.current?prevY-.04:prevY+nextVel*dt;
   let grounded=false;
   for(const p of obbyPlatforms){
    if(p.kind==='fragile'){
     const hitAt=fragileStateRef.current.get(p.id);
     if(hitAt!==undefined&&tNow-hitAt>=1.15&&tNow-hitAt<3.8)continue;
    }
    const cur=getObbyPlatformPosition(p,tNow);
    const prev=getObbyPlatformPosition(p,tNow-dt);
    const top=cur.y+p.h*.5;
    if(p.sweeper&&tNow-obbyEventCooldown.current>.9){
     const ang=tNow*p.sweeper.speed+p.sweeper.phase;
     const lx=vx-cur.x,lz=vz-cur.z;
     const u=lx*Math.cos(ang)-lz*Math.sin(ang);
     const v=lx*Math.sin(ang)+lz*Math.cos(ang);
     const barY=top+p.sweeper.height;
     if(Math.abs(u)<=p.sweeper.length*.5+.26&&Math.abs(v)<=.44&&prevY<barY+.42&&prevY+1.45>barY-.35){
      obbyEventCooldown.current=tNow;
      onObbyFall('sweeper');
      break;
     }
    }
    const overlap=Math.abs(vx-cur.x)<=p.w*.5+.52&&Math.abs(vz-cur.z)<=p.d*.5+.52;
    const sweptHit=nextVel<=0&&prevY>=top-.45&&nextY<=top+.35;
    const stayOn=obbyGroundedRef.current&&Math.abs(prevY-top)<.65;
    if(overlap&&(sweptHit||stayOn)){
     obbyYRef.current=top;
     jumpVelRef.current=0;
     grounded=true;
     obbyJumpsLeftRef.current=2;
     if(p.kind==='moving'){vx+=cur.x-prev.x;vz+=cur.z-prev.z;}
     if(p.kind==='fragile'&&!fragileStateRef.current.has(p.id))fragileStateRef.current.set(p.id,tNow);
     if(p.kind==='bounce'){
      jumpVelRef.current=p.bounceVel??15.8;
      grounded=false;
      obbyJumpsLeftRef.current=1;
      onObbyBounce(cur.x,top,cur.z);
     }else if((p.kind==='checkpoint'||p.kind==='goal')&&tNow-obbyEventCooldown.current>.6){
      obbyEventCooldown.current=tNow;
      onObbyCheckpoint(p.id);
     }
     break;
    }
   }
   if(grounded){
    obbyGroundedRef.current=true;
    obbyCoyoteRef.current=.22;
   }else{
    obbyGroundedRef.current=false;
    obbyCoyoteRef.current=Math.max(0,obbyCoyoteRef.current-dt);
    jumpVelRef.current=nextVel;
    obbyYRef.current=nextY;
   }
   heightY=obbyYRef.current;
   for(const coin of obbyCoins){
    if(obbyProgress.collectedCoins.includes(coin.id))continue;
    if(Math.hypot(vx-coin.x,heightY+1-coin.y,vz-coin.z)<1.85)onObbyCoin(coin.id);
   }
   const lvlMeta=obbyLevels[obbyProgress.currentLevel-1]??obbyLevels[0];
   if(obbyYRef.current<lvlMeta.spawn[1]-11.5&&tNow-obbyEventCooldown.current>.8){
    obbyEventCooldown.current=tNow;
    onObbyFall('fall');
   }
  }else{
   const comp=locked?null:stepComplications(complicationsRef.current,chaosEnabled,vx,jumpYRef.current,vz,dt,time.current);
   const baseSpeed=(sprinting?11.5:7.6)*(comp?.speedMult??1);
   const moveLen=Math.max(1,Math.hypot(fwd,strafe));
   const sin=Math.sin(yaw),cos=Math.cos(yaw);
   const hasMoveInput=Math.hypot(fwd,strafe)>.05;
   const pushScale=hasMoveInput?1:0;
   const dx=(-sin*fwd+cos*strafe)/moveLen*baseSpeed+(comp?.pushX??0)*pushScale+(comp?.knockX??0);
   const dz=(-cos*fwd-sin*strafe)/moveLen*baseSpeed+(comp?.pushZ??0)*pushScale+(comp?.knockZ??0);
   const grip=(onIce||comp?.extraSlippery)?3.4:17;
   motion.x=locked?0:T.MathUtils.damp(motion.x,dx,grip,dt);
   motion.y=locked?0:T.MathUtils.damp(motion.y,dz,grip,dt);
   const resolved=resolveCollisions(vx+motion.x*dt,vz+motion.y*dt,.65);
   if(!locked&&!crossesRiver(resolved.x,resolved.z)){
    speedOut=Math.hypot(resolved.x-vx,resolved.z-vz)/Math.max(dt,.001);
    vx=resolved.x;vz=resolved.z;
   }
   if(comp?.bounceVel!==null&&comp?.bounceVel!==undefined){
    jumpVelRef.current=comp.bounceVel;
    jumpYRef.current=Math.max(jumpYRef.current,.06);
   }
   if(comp&&(comp.toast||comp.burst||comp.coinDelta||comp.sound)){
    onChaosEvent(comp.toast,comp.burst,comp.coinDelta,comp.sound);
   }
   if(Math.hypot(dx,dz)>.05){
    const desiredYaw=Math.atan2(-dx,-dz);
    const delta=Math.atan2(Math.sin(desiredYaw-vyaw),Math.cos(desiredYaw-vyaw));
    vyaw+=delta*Math.min(1,13*dt);
   }
   if(jumpYRef.current>0||jumpVelRef.current>0){
    jumpYRef.current+=jumpVelRef.current*dt;
    jumpVelRef.current-=22*dt;
    if(jumpYRef.current<=0){
     jumpYRef.current=0;jumpVelRef.current=0;
     onLanding(vx,villageGround(vx,vz)+.14,vz);
    }
   }
   heightY=villageGround(vx,vz)+jumpYRef.current;
   const now=performance.now();
   if(speedOut>1&&jumpYRef.current<=.02&&now-lastStepRef.current>(sprinting?235:325)){
    lastStepRef.current=now;
    christmasAudio.playFootstep(onIce);
   }
  }

  if(!ride&&!discovery&&!onIce&&jumpYRef.current===0&&speedOut>1&&
      Math.hypot(vx-lastMark.current.x,vz-lastMark.current.z)>(activeVehicle?.75:1.07)){
   const wheel=!!activeVehicle;
   const makeMark=(side:number)=>{
    const offset=side*(wheel?.58:.18);
    const x=vx+Math.cos(vyaw)*offset,z=vz-Math.sin(vyaw)*offset;
    addSurfaceMark(marks.current,{x,y:villageGround(x,z),z,yaw:vyaw,time:time.current,wheel});
   };
   if(wheel){makeMark(-1);makeMark(1);}
   else{makeMark(foot.current);foot.current*=-1;}
   lastMark.current={x:vx,z:vz};
  }

  if(discovery!=='rooftop'){playerRef.current.x=vx;playerRef.current.y=heightY;playerRef.current.z=vz;playerRef.current.yaw=vyaw;playerRef.current.speed=speedOut;}
  walkSpeedRef.current=speedOut;
  if(charRef.current){
   charRef.current.position.set(vx,heightY+(seated?.32:0),vz);
   charRef.current.rotation.y=vyaw+Math.PI;
  }
  if(photoMode){
   const photoYaw=camYawRef.current+photo.orbit;
   photoPan.x+=(-Math.sin(photoYaw)*forward+Math.cos(photoYaw)*lateral)*dt*5.5;
   photoPan.z+=(-Math.cos(photoYaw)*forward-Math.sin(photoYaw)*lateral)*dt*5.5;
   photoPan.y=T.MathUtils.clamp(photoPan.y+((cvKeys.has('r')?1:0)-(cvKeys.has('q')?1:0))*dt*3,-1,9);
   const length=Math.hypot(photoPan.x,photoPan.z);
   if(length>14){photoPan.x*=14/length;photoPan.z*=14/length;}
  }
  if(activeCinematic){
   const meta=cinematicMeta[activeCinematic.id];
   const elapsed=(Date.now()-activeCinematic.started)/1000;
   if(elapsed>=meta.duration){onEndCinematic();}
   else{
    cinematicCameraTarget(activeCinematic.id,elapsed/meta.duration,targetVec,lookVec);
    camera.position.lerp(targetVec,1-Math.exp(-dt*3.5));
    cameraAim.lerp(lookVec,1-Math.exp(-dt*4));
    camera.lookAt(cameraAim);
    return;
   }
  }
  if(obbyActive){
   if(camPitchRef.current<.28)camPitchRef.current=T.MathUtils.lerp(camPitchRef.current,.34,dt*3.2);
   if(camDistRef.current<12.2)camDistRef.current=T.MathUtils.lerp(camDistRef.current,12.6,dt*2.4);
  }
  const roof=discovery==='rooftop';
  const orbit=camYawRef.current+(photoMode?photo.orbit:roof?Math.PI*.78:0);
  if(firstPerson&&!photoMode&&!roof&&!ride&&!activeInterior&&!castleInside&&!churchInside&&!workshopInside&&!undergroundInside&&!chapelInside&&!activeShop){
   const eyeY=heightY+(activeVehicle?1.65:1.56);
   camera.position.set(vx,eyeY,vz);
   lookVec.set(vx-Math.sin(orbit)*12,eyeY+Math.sin(camPitchRef.current)*6,vz-Math.cos(orbit)*12);
   camera.lookAt(lookVec);
  }else{
   const dist=photoMode?T.MathUtils.clamp(photo.zoom+camDistRef.current-11.25,3.6,26):activeVehicle?Math.max(camDistRef.current,11.2):camDistRef.current;
   const reach=dist*Math.cos(camPitchRef.current);
   const aimY=heightY+(ride?1.36:2.7);
   lookVec.set(vx+photoPan.x,aimY+photoPan.y,vz+photoPan.z);
   targetVec.set(lookVec.x+Math.sin(orbit)*reach,lookVec.y+.12+Math.sin(camPitchRef.current)*dist,lookVec.z+Math.cos(orbit)*reach);
   if(!roof&&!ride){
    for(let i=2;i<=11;i++){
     const fraction=i/11;
     const cx=T.MathUtils.lerp(lookVec.x,targetVec.x,fraction),cz=T.MathUtils.lerp(lookVec.z,targetVec.z,fraction);
     const blocked=villageColliders.some(c=>c.kind==='box'?Math.abs(cx-c.x)<c.hw+.38&&Math.abs(cz-c.z)<c.hd+.38:
      Math.hypot(cx-c.x,cz-c.z)<c.r+.38&&c.z!==12.5);
     if(blocked){targetVec.lerp(lookVec,1-(i-1)/11);break;}
    }
   }
   targetVec.y=Math.max(villageGround(targetVec.x,targetVec.z)+.72,targetVec.y);
   if(snapCamera.current){camera.position.copy(targetVec);cameraAim.copy(lookVec);snapCamera.current=false;}
   else{camera.position.lerp(targetVec,1-Math.exp(-dt*(photoMode?6:10)));cameraAim.lerp(lookVec,1-Math.exp(-dt*11));}
   camera.lookAt(cameraAim);
  }

  // Race checkpoint check
  if(raceActive&&!ride&&!discovery&&!photoMode){
   const cp=raceCheckpoints[raceCheckpoint];
   if(cp&&Math.hypot(vx-cp.x,vz-cp.z)<6.2)onRacePass(raceCheckpoint);
  }

  // Advance snowball projectiles
  let fxChanged=false;
  for(let i=snowballs.length-1;i>=0;i--){
   const sb=snowballs[i];
   sb.life-=dt;
   sb.vy-=13*dt;
   sb.x+=sb.vx*dt;sb.y+=sb.vy*dt;sb.z+=sb.vz*dt;
   const mesh=ballRefs.current.get(sb.id);
   if(mesh)mesh.position.set(sb.x,sb.y,sb.z);
   let hit=false;
   for(const tgt of snowballTargets){
    if(Math.hypot(sb.x-tgt.x,sb.y-tgt.y,sb.z-tgt.z)<1.9){
     hit=true;
     onSnowballHit(tgt.id,tgt.x,tgt.y,tgt.z);
     break;
    }
   }
   if(!hit&&chaosEnabled&&tryHitSpriteWithSnowball(complicationsRef.current,sb.x,sb.y,sb.z,time.current)){
    hit=true;
    onSpriteHit(sb.x,sb.y,sb.z);
   }
   if(hit||sb.y<villageGround(sb.x,sb.z)+.1||sb.life<=0){snowballs.splice(i,1);fxChanged=true;}
  }

  // Advance burst sparkles
  for(let i=bursts.length-1;i>=0;i--){
   const b=bursts[i];
   b.age+=dt;
   if(b.age>.75){bursts.splice(i,1);fxChanged=true;}
  }
  if(fxChanged)onFxRemoved();

  onMoveUpdate(vx,vz,camYawRef.current,activeVehicle?getVehicleById(activeVehicle.type).soundProfile:ride?.type==='sleigh'?'sleigh':null,ride?.type==='sleigh'?10:speedOut);

  const now=performance.now();
  if(now-lastHudRef.current>95){
   lastHudRef.current=now;
   onHudTick({x:vx,z:vz,yaw:vyaw,speed:speedOut,altitude:Math.max(0,heightY-villageGround(vx,vz)),onIce});
  }
 });

 const treeCount=quality==='low'?115:quality==='high'?210:158;
 const snowCount=quality==='low'?480:quality==='high'?1700:980;
 const depth=photoMode&&photo.focus>0&&<EffectComposer multisampling={0}>
  <DepthOfField worldFocusDistance={photo.zoom} worldFocusRange={3.7} bokehScale={photo.focus*3.5} resolutionScale={.65}/>
 </EffectComposer>;

 const roomAvatar=<group ref={roomChar}><WardrobeCharacter avatar={{...avatar,handheld:heldItem??avatar.handheld}}
  emote={reflecting&&reflection==='kneel'?'kneel':emote} walkSpeed={interiorSpeed} seated={!!passenger?.seated||reflecting&&reflection==='sit'}/></group>;
 if(treeEditing)return <>
  <color attach="background" args={['#111c31']}/>
  <ambientLight intensity={1.38} color="#dbe9ff"/>
  <directionalLight position={[4,8,9]} intensity={2.1} color="#fff0d2"/>
  <GrandChristmasTreeV5 design={treeDesign} placements={treePlacements} onSlot={onTreeSlot} selected={treeSelected}/>
 </>;
 if(passenger&&!passenger.scenic)return <><PassengerCabin epoch={railEpoch} car={passenger.car} onSeat={onPassengerSeat} onSpeak={onConductor}/>{roomAvatar}</>;
 if(castleInside){
  return <><CastleInterior onExit={onExitCastle} onCollect={onCollectCastleGift} collected={castleGift}/>
   <group position={[0,0,2.2]} rotation={[0,Math.PI,0]}><WardrobeCharacter avatar={{...avatar,handheld:heldItem??avatar.handheld}} emote={emote}/></group>
   {depth}</>;
 }
 if(churchInside){
  return <><CathedralInteriorV5 onExit={onExitChurch} onRingHymn={onRingChurchBell} candleColors={candleColors} bellStrikes={bellStrikes} onLightCandle={onLightCandle} onRingBell={onPlayBell} onOrgan={midi=>christmasAudio.playOrgan(midi)}/>
   {roomAvatar}
   {ceremonyId&&ceremonyId!=='tree'&&ceremonyId!=='procession'&&<FestivalGuests variant={ceremonyKind==='choir'?'choir':'congregation'}/>}
   {ceremonyKind==='choir'&&<pointLight position={[-4,4,-7]} intensity={25} color="#ffc97c" distance={11}/>}
   {depth}</>;
 }
 if(workshopInside){
  return <><WorkshopInteriorV5 onExit={onExitWorkshop} onOpenBench={onOpenWorkshopBench} conveyorRunning={toyRunning}
   onToggleConveyor={onToggleConveyor} draft={factoryDraft} testing={factoryTesting} dispatch={dispatchAnimation}/>
   {roomAvatar}{depth}</>;
 }
 if(undergroundInside){
  return <><UndergroundCavernV5 onExit={onExitCavern} onStartSleighRun={onEnterTunnel} secretCollected={cavernSecret}
   onCollectSecret={onCollectCavernSecret} railEpoch={railEpoch} onMountainExit={onMountainExit}/>
   {roomAvatar}{depth}</>;
 }
 if(chapelInside){
  return <><MountainChapelInteriorV5 onExit={onExitChapel} colors={candleColors.chapel} onCandle={()=>onLightCandle('chapel')}/>
   {roomAvatar}{depth}</>;
 }
 if(activeShop){
  return <><InteractiveShopWorld shopId={activeShop} cocoa={cocoaState} ginger={gingerState} scarf={scarfState} bell={bellState} onTapCocoa={()=>onShopTap('cocoa')} onTapCookie={()=>onShopTap('ginger')} onWeaveScarf={()=>onShopTap('scarf')} onStrikeBell={idx=>onShopTap('bells',idx)}/>
   <group position={[2.6,0,1.6]} rotation={[0,Math.PI+.45,0]}><WardrobeCharacter avatar={{...avatar,handheld:heldItem??avatar.handheld}} emote={emote}/></group>
   {depth}</>;
 }
 if(activeInterior){
  return <><UniqueHouseWorld
    houseId={activeInterior.id}
    puzzleSolved={housePuzzleSolved}
    gearSteps={houseGearSteps}
    gearsSolved={houseGearsSolved}
    artDataUrl={houseArtUrl}
    activeKey={houseActiveKey}
    targetKey={houseTargetKey}
    secretFound={houseSecretFound}
    onRotateGear={onHouseRotateGear}
    onPressKey={onHousePressKey}
    onFindSecret={onHouseFindSecret}
    onExit={()=>onToggleInterior(null)}
   />
   <group position={[seated?2.8:3.1,seated?.45:0,0.4]} rotation={[0,Math.PI+.45,0]}><WardrobeCharacter avatar={{...avatar,handheld:heldItem??avatar.handheld}} emote={emote} seated={seated}/></group>
   {depth}
  </>;
 }
 if(discovery&&discovery!=='rooftop'){
  return <><DiscoveryRoom id={discovery} toyRunning={toyRunning} onToggleToy={()=>onInteract('toy-toggle')} collected={progress.keepsakes.includes(discovery)} onCollect={onCollectDiscovery}/>{depth}</>;
 }

 const tod=resolveTimeOfDay(timeMode,time.current);
 const skyP=timePresets[tod.current];
 const wNow=resolveWeather(weatherMode,time.current);
 const fogNear=wNow==='fog'?24:wNow==='storm'?30:skyP.fogNear;
 const fogFar=wNow==='fog'?125:wNow==='storm'?152:skyP.fogFar;
 const showStars=skyP.starOpacity>.05;
 const lightingActive=activeCinematic?.id==='tree-lighting'?lights||((Date.now()-activeCinematic.started)/1000>2.5):lights;

 return <>
  <V3SkySync skyTop={skyP.skyTop} skyHorizon={skyP.skyHorizon} fogColor={skyP.fogColor} fogNear={fogNear} fogFar={fogFar}/>
  <hemisphereLight args={[skyP.hemiSky,skyP.hemiGround,skyP.hemiIntensity]}/>
  <directionalLight position={[-32,26+skyP.sunElevation*36,-37]} intensity={skyP.keyIntensity} color={skyP.keyColor}/>
  <directionalLight position={[24,14,41]} intensity={skyP.fillIntensity} color={skyP.fillColor}/>
  <VillageSky time={time} boosted={progress.shrineUnlocked||activeCinematic?.id==='observatory-aurora'||activeCinematic?.id==='merry-christmas-sky'} hideDome={tod.current!=='night'} showAurora={skyP.auroraStrength>.04||activeCinematic?.id==='merry-christmas-sky'}/>
  <MerryChristmasSkyShow active={activeCinematic?.id==='merry-christmas-sky'} started={activeCinematic?.started??0}/>
  <StarlightSkyBeacon position={[4.2,0,5.8]} onActivate={()=>onStartCinematic('merry-christmas-sky')}/>
  {showStars&&<Stars radius={157} depth={33} count={quality==='low'?570:1290} factor={2.45*skyP.starOpacity} saturation={.12} fade speed={.45}/>}
  <VillageLandscape compact={quality==='low'||quality==='medium'}><VillagePaths/></VillageLandscape>
  <FrostedPineForest count={treeCount}/>
  <Snowfall playerRef={playerRef} count={snowCount} time={time} weatherMode={ceremonyKind==='lighting'?'snow':weatherMode}/>
  <StreetDressing onInteract={onInteract}/>
  <VillageLife time={time} player={playerRef} fox={fox} received={progress.keepsakes.includes('courier')} trainTurbo={trainTurbo} hideTrainConsist onInteract={onInteract}/>
  <PolarExpressConsistV5 epoch={railEpoch} cargoColors={cargoColors} onInteract={onInteract}/>
  <RailwayNetworkV5 onInteract={onInteract}/>
  <GrandTunnelPortalV5 onEnterCavern={onEnterCavern} onEnterSleigh={onEnterTunnel} onNorthCavern={onNorthCavern} onNorthSleigh={onNorthSleigh}/>
  <SantasCastle onEnter={()=>onInteract('castle-enter')} onSleighFlight={()=>onStartCinematic('sleigh-flight')}/>
  <GrandCathedralV5 onEnter={onEnterChurch} onRingBell={onRingChurchBell}/>
  <ChristmasGardensV5/>
  <WorldComplications3D runtimeRef={complicationsRef} enabled={chaosEnabled} time={time}/>
  <MountainChapelV5 onEnter={onEnterChapel}/>
  <WorkshopCargoAnnexV5 onEnterWorkshop={onEnterWorkshop}/>
  <NorthernLightsObservatory onGaze={()=>onStartCinematic('observatory-aurora')}/>
  <GingerbreadVillage onInteract={onInteract}/>
  <FestivalIsland onFireworks={()=>onStartCinematic('festival-fireworks')}/>
  <WinterResort onSkiRun={()=>onStartCinematic('ski-run')}/>
  {obbyActive&&<PolarObbyCourse timeRef={time} progress={obbyProgress} fragileState={fragileStateRef} onStartObby={()=>onStartObby()}/>}
  <ObbyLandingShadow active={obbyActive} playerRef={playerRef} obbyYRef={obbyYRef} timeRef={time} fragileState={fragileStateRef}/>
  <RemoteFriends peers={friends}/>
  <DiscoveryBreadcrumbs playerRef={playerRef}/>
  <SurfaceMarks marks={marks} time={time}/>

  {discovery==='rooftop'&&<group position={[11.5,8.9,-9]} onClick={e=>{e.stopPropagation();onCollectDiscovery();}}>
   <Timber position={[0,0,0]} size={[4.6,.3,4.6]} color="#72627d" snow/>
   <group position={[-1.4,.32,1.15]}><Parcel opened={progress.keepsakes.includes('rooftop')} color="#a18ac2"/></group>
  </group>}

  {/* Grand Christmas Plaza */}
  <GrandChristmasTreeV5 lights={ceremonyId==='tree'?ceremonyKind==='lighting':lightingActive}
   dancing={emote==='dance'||ceremonyKind==='lighting'} design={treeDesign} placements={treePlacements} onDecorate={()=>onInteract('grand-tree')}/>
  {ceremonyId==='tree'&&<FestivalGuests variant="plaza"/>}
  {ceremonyId==='procession'&&<FestivalGuests variant="procession" lantern walking={ceremonyKind==='procession'}
   walkStarted={ceremonyKind==='gather'?0:ceremonyStarted+christmasCeremonies.procession.cues[0].duration*1000}
   walkDuration={christmasCeremonies.procession.cues[1].duration}/>}
  <MusicalFountain/>
  <CountdownClockTower/>
  <MiniCommunityTree design={treeDesign} onClick={()=>onInteract('mini-tree')}/>
  {musicalBells.map(b=>{
   const rung=progress.bellsRung.includes(b.id);
   return <group key={b.id} position={[b.x,0,b.z]} onClick={e=>{e.stopPropagation();onInteract(b.id);}}>
    <mesh position={[0,1.65,0]}><cylinderGeometry args={[.1,.14,3.3,8]}/><meshStandardMaterial color="#4a3728"/></mesh>
    <mesh position={[0,3.25,0]}><boxGeometry args={[1.1,.18,.18]}/><meshStandardMaterial color="#4a3728"/></mesh>
    <mesh position={[0,2.75,0]}><coneGeometry args={[.42,.65,12]}/><meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={rung?.75:.22} metalness={.8} roughness={.2}/></mesh>
   </group>;
  })}

  {/* Plaza dancing villagers */}
  {[[-6.5,-2.2,1.1,'#e63946'],[6.2,1.8,-2.1,'#2a9d8f'],[-2.5,7.2,2.8,'#9365ef']].map(([x,z,ry,col],i)=><group key={i} position={[x as number,0,z as number]} rotation={[0,ry as number,0]} scale={.9}>
   <WardrobeCharacter avatar={{outfit:col as string,skin:'#f5c9a9',hair:'#4f2839',accessory:'none',hat:i===0?'santa':i===1?'beanie':'earmuffs',scarf:'gold'}} emote={i===0?'dance':'wave'}/>
  </group>)}

  {/* Santa's Workshop */}
  <SantasWorkshop hasSack={progress.hasDeliverySack} onInteract={onInteract}/>

  {/* Secret North Star Shrine */}
  <group position={[0,0,-86]} onClick={e=>{e.stopPropagation();onInteract('shrine');}}>
   <mesh position={[0,.35,0]}><cylinderGeometry args={[5.5,6.2,.7,20]}/><meshStandardMaterial color="#334155"/></mesh>
   <mesh position={[0,2.8,0]} rotation={[0,Math.PI/4,0]}><octahedronGeometry args={[1.35]}/><meshStandardMaterial color={progress.shrineUnlocked?'#ffe066':'#64748b'} emissive={progress.shrineUnlocked?'#ffd166':'#38bdf8'} emissiveIntensity={progress.shrineUnlocked?1.7:.25}/></mesh>
   {progress.shrineUnlocked&&<mesh position={[0,20,0]}><cylinderGeometry args={[1.1,2.2,40,16,1,true]}/><meshBasicMaterial color="#ffe066" transparent opacity={.16} side={T.DoubleSide} depthWrite={false}/></mesh>}
   <WoodSign text={progress.shrineUnlocked?'AURORA SANCTUARY':'NORTH STAR SHRINE'} pos={[0,5.2,0]} width={5.4} bg="#1e3a5f"/>
  </group>

  {/* Christmas Market */}
  {marketStalls.map(stall=><MarketStallMesh key={stall.id} stall={stall} onInteract={onInteract}/>)}

  {/* Pier deck */}
  {Array.from({length:10},(_,i)=><Timber key={i} position={[24.3+i*.55,.095,-10]} size={[.52,.2,3.15]} color={i%2?'#80695e':'#6d5754'}/>)}
  <SnowmanPlot stage={progress.snowmanStage} onClick={()=>onInteract('snowman')}/>
  {snowballTargets.map(t=><group key={t.id} position={[t.x,0,t.z]}>
   <mesh position={[0,1.2,0]}><cylinderGeometry args={[.1,.12,2.4,6]}/><meshStandardMaterial color="#5c3d2e"/></mesh>
   <mesh position={[0,t.y,0]} rotation={[0,-Math.PI/2,0]}><cylinderGeometry args={[1.05,1.05,.18,18]}/><meshStandardMaterial color="#e63946"/></mesh>
   <mesh position={[-.11,t.y,0]} rotation={[0,-Math.PI/2,0]}><cylinderGeometry args={[.65,.65,.04,16]}/><meshStandardMaterial color="#ffffff"/></mesh>
   <mesh position={[-.14,t.y,0]} rotation={[0,-Math.PI/2,0]}><cylinderGeometry args={[.28,.28,.04,14]}/><meshStandardMaterial color="#e63946"/></mesh>
  </group>)}

  {/* Enchanted Forest & Secret Aurora Cabin */}
  <ForestCreatures player={playerRef} fed={fed} onFeed={()=>onInteract('reindeer')}/>
  <group position={[-48,0,64]} onClick={e=>{e.stopPropagation();onInteract('secret-cabin');}}>
   <mesh position={[0,2.4,0]}><boxGeometry args={[8.5,4.8,6.8]}/><meshStandardMaterial color="#6f4e37" roughness={.88}/></mesh>
   <mesh position={[0,5.9,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[6.8,3.1,4]}/><meshStandardMaterial color="#eef6fb"/></mesh>
   <mesh position={[0,1.4,3.45]}><boxGeometry args={[1.5,2.6,.18]}/><meshStandardMaterial color="#ffcf70" emissive="#ffb703" emissiveIntensity={1.1}/></mesh>
   <ChimneySmoke x={2.4} y={7.4} z={-1}/>
   <WoodSign text="AURORA CABIN" pos={[0,4.2,3.6]} width={4.2} bg="#164e63"/>
  </group>

  {/* Winter Adventure Park */}
  <HolidayCarousel time={time} onRide={()=>onInteract('carousel')}/>
  {/* Sledding Hill Ramp */}
  <group position={[10,0,62]} rotation={[0,-.45,0]}>
   <WoodSign text="SLEDDING HILL" pos={[0,3.15,2]} width={3.55} bg="#3b2f63"/>
   {[-1.45,1.45].map(x=><Timber key={x} position={[x,1.58,1.95]} size={[.15,3.16,.16]} color="#66556a" snow/>)}
  </group>
  {/* Scenic Overlook Deck */}
  <group position={[70,0,32]}>
   <mesh position={[0,.32,0]}><boxGeometry args={[9,.64,7]}/><meshStandardMaterial color="#6f4e37"/></mesh>
   <mesh position={[0,.75,0]}><boxGeometry args={[9.4,.18,7.4]}/><meshStandardMaterial color="#b08968"/></mesh>
   <WoodSign text="SCENIC OVERLOOK" pos={[0,3.2,-3.4]} width={4.8} bg="#1e3a5f"/>
  </group>
  {/* Race Checkpoints */}
  {raceCheckpoints.map(cp=>{
   const active=raceActive&&raceCheckpoint===cp.index;
   const color=active?'#ffd166':raceActive&&cp.index<raceCheckpoint?'#4ade80':'#38bdf8';
   return <group key={cp.index} position={[cp.x,0,cp.z]} rotation={[0,cp.yaw,0]}>
    <mesh position={[-3.4,2.8,0]}><cylinderGeometry args={[.22,.28,5.6,8]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={active?1.2:.4}/></mesh>
    <mesh position={[3.4,2.8,0]}><cylinderGeometry args={[.22,.28,5.6,8]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={active?1.2:.4}/></mesh>
    <mesh position={[0,5.6,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.24,.24,7.0,8]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={active?1.4:.4}/></mesh>
   </group>;
  })}

  {/* Residential Street Houses */}
  {villageHouses.map(h=><VillageHouseMesh key={h.id} house={h} delivered={progress.deliveredHouses.includes(h.id)} onBell={house=>onInteract('bell:'+house.id)} onEnter={house=>onToggleInterior(house)}/>)}

  {/* Hidden Presents */}
  {hiddenPresents.map(g=>{
   if(carried===g.id)return null;
   const opened=progress.openedGifts.includes(g.id);
   return <group key={g.id} position={[g.x,0,g.z]} onClick={e=>{e.stopPropagation();onInteract(g.id);}}>
    <Parcel color={g.color} ribbon={g.ribbon} opened={opened}/>
    {!opened&&<mesh position={[0,1.14,0]}><octahedronGeometry args={[.145]}/><meshStandardMaterial color="#ffe0a1" emissive="#ffb56c" emissiveIntensity={.78}/></mesh>}
   </group>;
  })}

  {/* Collectible Christmas Stars */}
  {christmasStars.map(st=>{
   if(progress.stars.includes(st.id))return null;
   return <group key={st.id} position={[st.x,villageGround(st.x,st.z)+st.y,st.z]} onClick={e=>{e.stopPropagation();onInteract(st.id);}}>
    <Finial position={[0,0,0]} size={.47}/>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,-.34,0]}><ringGeometry args={[.69,.72,28]}/><meshBasicMaterial color="#fff3b0" transparent opacity={.37} side={T.DoubleSide}/></mesh>
   </group>;
  })}

  {/* Scenic Photo Spot rings */}
  {photoSpots.map(ps=><mesh key={ps.id} position={[ps.x,.05,ps.z]} rotation={[-Math.PI/2,0,0]}>
   <ringGeometry args={[1.35,1.58,24]}/><meshBasicMaterial color="#ffe082" transparent opacity={.26}/>
  </mesh>)}

  {/* Parked & Active Vehicles */}
  {vehicles.map(v=>{
   if(v.id===drivingId)return null;
   const def=getVehicleById(v.type);
   return <group key={v.id} position={[v.x,villageGround(v.x,v.z)+def.hoverHeight,v.z]} rotation={[0,v.yaw,0]} onClick={e=>{e.stopPropagation();onInteract('vehicle:'+v.id);}}>
    <VehicleModel type={v.type} colorOverride={v.color} speed={0} steer={0}/>
   </group>;
  })}

  {/* Player (on foot OR driving inside vehicle!) */}
  <group ref={charRef} position={[0,0,21]} visible={!firstPerson||photoMode||!!ride}>
   {activeVehicle&&<group rotation={[0,Math.PI,0]}>
    <VehicleModel type={activeVehicle.type} colorOverride={activeVehicle.color} motion={activeVehicle} headlights/>
   </group>}
   {ride?.type==='sleigh'&&<group position={[0,-.48,0]} rotation={[0,Math.PI,0]}><VehicleModel type="sleigh" speed={8}/></group>}
   <ContactShadow position={[0,.028,0]} width={2.2} depth={1.9}/>
   <group position={[0,activeVehicle?getVehicleById(activeVehicle.type).seatHeight-.28:0,activeVehicle?-.1:0]}>
    <WardrobeCharacter avatar={{...avatar,handheld:carried?'gift-box':heldItem??avatar.handheld}} walkSpeed={walkSpeedRef} emote={emote} seated={seated||!!ride} driving={!!activeVehicle}/>
   </group>
  </group>

  {/* Live Snowball projectiles */}
  {snowballs.map(sb=><mesh key={sb.id} ref={n=>{if(n)ballRefs.current.set(sb.id,n);else ballRefs.current.delete(sb.id);}} position={[sb.x,sb.y,sb.z]}>
   <sphereGeometry args={[.22,10,8]}/><meshStandardMaterial color="#f8fbff" roughness={.85}/>
  </mesh>)}

  {bursts.map(b=><group key={b.id} position={[b.x,b.y,b.z]}>
   <ParticleBurst effect={b} compact={quality==='low'}/>
  </group>)}
  {depth}
 </>;
});

export function ChristmasVillageExperience({onExit,active=true}:{onExit:()=>void;active?:boolean}){
 const [avatar,setAvatar]=useState<Avatar>(()=>loadSavedAvatar());
 const [emote,setEmote]=useState<CharacterEmote>('none');
 const [progress,setProgress]=useState<VillageProgress>(()=>loadProgress());
 const [audioSettings,setAudioSettings]=useState<AudioSettings>(()=>loadAudioSettings());
 const [audioReady,setAudioReady]=useState(false);
 const [qualityHint,setQualityHint]=useState<QualityLevel|'auto'>('auto');
 const [quality,setQuality]=useState<QualityLevel>(()=>typeof window!=='undefined'&&window.matchMedia('(pointer: coarse)').matches?'low':'medium');
 const [controlsPaused,setControlsPaused]=useState(false);
 const [photo,setPhoto]=useState<PhotoSettings>(defaultPhotoSettings);
 const [discovery,setDiscovery]=useState<DiscoveryId|null>(null);
 const [ride,setRide]=useState<VillageRide|null>(null);
 const [fox,setFox]=useState(false);
 const [fed,setFed]=useState(false);
 const [toyRunning,setToyRunning]=useState(true);
 const [lights,setLights]=useState(true);
 const [seated,setSeated]=useState(false);
 const [carried,setCarried]=useState<string|null>(null);
 const [heldItem,setHeldItem]=useState<Avatar['handheld']>();
 const [dialogue,setDialogue]=useState<{id:string;index:number}|null>(null);
 const time=useRef(0);
 const progressRef=useRef(progress);
 const discoveryReturn=useRef<[number,number,number]|null>(null);
 const rideReturn=useRef<[number,number,number]|null>(null);
 const emoteTimer=useRef(0);
 const sceneAction=useRef<(id:string)=>void>(()=>{});
 const onSceneAction=useCallback((id:string)=>sceneAction.current(id),[]);
 const [activeInterior,setActiveInterior]=useState<VillageHouse|null>(null);
 const [drivingId,setDrivingId]=useState<string|null>(null);
 const [toast,setToast]=useState('');
 const [photoMode,setPhotoMode]=useState(false);
 const [timeMode,setTimeMode]=useState<TimeOfDayMode>(()=>loadV3Env().timeMode);
 const [weatherMode,setWeatherMode]=useState<WeatherMode>(()=>loadV3Env().weatherMode);
 const [firstPerson,setFirstPerson]=useState(false);
 const [castleInside,setCastleInside]=useState(false);
 const [churchInside,setChurchInside]=useState(false);

 const [workshopInside,setWorkshopInside]=useState(false);
 const [undergroundInside,setUndergroundInside]=useState(false);
 const [chapelInside,setChapelInside]=useState(false);
 const [activeShop,setActiveShop]=useState<'cocoa'|'ginger'|'scarf'|'bells'|null>(null);
 const [chaosEnabled,setChaosEnabled]=useState(true);
 const complicationsRef=useRef<ComplicationRuntime>(createComplicationRuntime());
 const [chaosHud,setChaosHud]=useState({score:0,combo:0,event:'none' as string});
 const lastChaosHud=useRef(0);
 const [cocoaState,setCocoaState]=useState<CocoaState>({base:'dark',frothed:false,frothBonus:false,toppings:['marshmallows'],served:0});
 const [gingerState,setGingerState]=useState<GingerState>({shape:'man',baked:'raw',toppings:['icing'],boxed:0});
 const [scarfState,setScarfState]=useState<ScarfState>({color:'red',pattern:'striped',rows:1,crafted:0});
 const [bellState,setBellState]=useState<BellState>({songIdx:0,step:0,streak:0,completed:0,activeBell:null,lastHitAt:0});
 const [houseProgress,setHouseProgress]=useState(()=>loadHouseProgress());
 const [houseTiles,setHouseTiles]=useState<number[]>(()=>generateShuffledTiles());
 const [housePuzzleMoves,setHousePuzzleMoves]=useState(0);
 const [houseSelectedTile,setHouseSelectedTile]=useState<number|null>(null);
 const [houseGears,setHouseGears]=useState<{steps:number[];targets:number[]}>(()=>generateGearState());
 const [houseArtUrl,setHouseArtUrl]=useState<string|null>(()=>loadHouseArt());
 const [houseSongIdx,setHouseSongIdx]=useState(0);
 const [houseSongStep,setHouseSongStep]=useState(0);
 const [houseSongsWon,setHouseSongsWon]=useState(0);
 const [houseFreePlay,setHouseFreePlay]=useState(false);
 const [houseActiveKey,setHouseActiveKey]=useState<number|null>(null);
 const housePuzzleSolved=houseTiles.every((v,i)=>v===i);
 const houseGearsSolved=houseGears.steps.every(s=>s%4===0);
 const markHouseComplete=useCallback((hid:string,field?:'puzzleWins'|'gearWins'|'artSaved')=>{
  setHouseProgress(prev=>{
   const next={
    ...prev,
    completedHouses:prev.completedHouses.includes(hid)?prev.completedHouses:[...prev.completedHouses,hid],
    puzzleWins:field==='puzzleWins'?prev.puzzleWins+1:prev.puzzleWins,
    gearWins:field==='gearWins'?prev.gearWins+1:prev.gearWins,
    artSaved:field==='artSaved'?prev.artSaved+1:prev.artSaved,
   };
   saveHouseProgress(next);
   return next;
  });
 },[]);
 const handleHouseSelectTile=useCallback((idx:number)=>{
  if(housePuzzleSolved)return;
  if(houseSelectedTile===null){setHouseSelectedTile(idx);christmasAudio.playBell(0);return;}
  if(houseSelectedTile===idx){setHouseSelectedTile(null);return;}
  setHouseTiles(prev=>{
   const next=[...prev];
   [next[houseSelectedTile],next[idx]]=[next[idx],next[houseSelectedTile]];
   if(next.every((v,i)=>v===i)){
    markHouseComplete('mint','puzzleWins');
    christmasAudio.playCelebrate();
    showToast("🧩 Grandmother's Christmas postcard restored! +40 coins");
    awardCoins(40,'Memory Keeper');
   }else{
    christmasAudio.playBell(2);
   }
   return next;
  });
  setHousePuzzleMoves(m=>m+1);
  setHouseSelectedTile(null);
 },[housePuzzleSolved,houseSelectedTile,markHouseComplete]);
 const handleHouseRotateGear=useCallback((idx:number)=>{
  setHouseGears(prev=>{
   const steps=[...prev.steps];
   steps[idx]=(steps[idx]+1)%4;
   christmasAudio.playBell(steps[idx]%4===0?3:1);
   if(steps.every(s=>s%4===0)){
    markHouseComplete('cranberry','gearWins');
    christmasAudio.playCelebrate();
    showToast('⚙️ Clockwork running! All 4 brass gears aligned! +45 coins');
    awardCoins(45,'Clockwork Inventor');
   }
   return {...prev,steps};
  });
 },[markHouseComplete]);
 const handleHousePressKey=useCallback((idx:number)=>{
  const song=villaSongs[houseSongIdx%villaSongs.length];
  setHouseActiveKey(idx);
  window.setTimeout(()=>setHouseActiveKey(k=>k===idx?null:k),260);
  try{christmasAudio.playOrgan(song.midis[idx]??64,false);}catch{}
  if(houseFreePlay)return;
  const want=song.notes[houseSongStep]??0;
  if(idx===want){
   if(houseSongStep+1>=song.notes.length){
    setHouseSongStep(0);
    setHouseSongsWon(w=>w+1);
    markHouseComplete('blue');
    christmasAudio.playCelebrate();
    showToast(`🎹 Played "${song.name}"! +45 coins`);
    awardCoins(45,'Starlight Musician');
   }else{
    setHouseSongStep(s=>s+1);
   }
  }else{
   setHouseSongStep(0);
   showToast(`🎵 Try glowing key ${want+1} (${song.labels[want]})!`);
  }
 },[houseFreePlay,houseSongIdx,houseSongStep,markHouseComplete]);
 const handleHouseFindSecret=useCallback(()=>{
  if(!activeInterior)return;
  const meta=houseMetaMap[activeInterior.id];
  if(!meta)return;
  if(houseProgress.secretsFound.includes(meta.secretId)){
   showToast(meta.secretReward);
   return;
  }
  setHouseProgress(prev=>{
   const next={...prev,secretsFound:[...prev.secretsFound,meta.secretId]};
   saveHouseProgress(next);
   return next;
  });
  christmasAudio.playStarCollect();
  showToast(`🔑 ${meta.secretLabel}: ${meta.secretReward}`);
  awardCoins(30,'Secret Finder');
 },[activeInterior,houseProgress.secretsFound]);
 const [activeCinematic,setActiveCinematic]=useState<{id:CinematicId;started:number}|null>(null);
 const [obbyActive,setObbyActive]=useState(false);
 const [arcadeMode,setArcadeMode]=useState<ArcadeMode>(null);
 const [sleighMode,setSleighMode]=useState<SleighMode>('timed');
 const [sleighPaused,setSleighPaused]=useState(false);
 const [arcadeHud,setArcadeHud]=useState<ArcadeHudState|null>(null);
 const [arcadeProgress,setArcadeProgress]=useState<ArcadeProgress>(()=>loadArcadeProgress());
 const [treeDesign,setTreeDesign]=useState<TreeDesign>(()=>loadTreeDesign());
 const [workshopProgress,setWorkshopProgress]=useState<WorkshopProgress>(()=>loadWorkshopProgress());
 const [studioOpen,setStudioOpen]=useState<null|'tree'|'workshop'>(null);
 const [epoch,setEpoch]=useState(()=>typeof window==='undefined'?0:(railEpoch??=performance.now()));
 const [v6,setV6]=useState(loadV6);
 const v6Ref=useRef(v6);
 const [sacred,setSacred]=useState(loadSacred);
 const sacredRef=useRef(sacred);
 const [panel,setPanel]=useState<VillagePanel|null>(null);
 const [treeKind,setTreeKind]=useState<OrnamentKind>('bauble');
 const [treeColor,setTreeColor]=useState<string>(decorationColors[0]);
 const [treeRotation,setTreeRotation]=useState(0);
 const [treeSelected,setTreeSelected]=useState<string|null>(null);
 const [treeMode,setTreeMode]=useState<'place'|'move'|'remove'>('place');
 const [treeUndo,setTreeUndo]=useState<TreePlacement[]>([]);
 const [stationWait,setStationWait]=useState<string|null>(null);
 const [passenger,setPassenger]=useState<Passenger|null>(null);
 const [exitRequested,setExitRequested]=useState(false);
 const [stationVisit,setStationVisit]=useState<string|null>(null);
 const [rail,setRail]=useState<RailState>(()=>christmasRailway.sample(0));
 const lastTrainStop=useRef<string|null>(null);
 const cancelDeparture=useRef<(()=>void)|undefined>(undefined);
 const [candleStation,setCandleStation]=useState<CandleStation>('west');
 const [reflection,setReflection]=useState<'sit'|'kneel'|null>(null);
 const [quietView,setQuietView]=useState(false);
 const [bellStrikes,setBellStrikes]=useState<number[]>([]);
 const [ceremony,setCeremony]=useState<CeremonyRun|null>(null);
 const [ceremonyTime,setCeremonyTime]=useState(0);
 const [eventComplete,setEventComplete]=useState('');
 const [processionLantern,setProcessionLantern]=useState(false);
 const [factoryTest,setFactoryTest]=useState(false);
 const factoryTimer=useRef(0);
 const [dispatchAnimation,setDispatchAnimation]=useState<DispatchAnimation|null>(null);
 const cavernExit=useRef<[number,number,number]>([-13.7,12.6,0]);
 const arcadeExit=useRef<[number,number,number]|null>(null);
 const lastBell=useRef(0);
 const [trainTurbo,setTrainTurbo]=useState(false);
 const [arcadeRunKey,setArcadeRunKey]=useState(1);
 const arcadeInputRef=useRef<ArcadeActionInput>({fire:false,left:false,right:false,jump:false});
 const [obbyProgress,setObbyProgress]=useState<ObbyProgress>(()=>loadObbyProgress());
 const [obbyElapsedMs,setObbyElapsedMs]=useState(0);
 const obbyProgressRef=useRef(obbyProgress);
 const obbyActiveRef=useRef(obbyActive);
 const obbyStartMsRef=useRef(0);
 const obbyYRef=useRef(obbyLevels[0].spawn[1]);
 const fragileStateRef=useRef<Map<string,number>>(new Map());
 const [roomCode,setRoomCode]=useState<string>(()=>{
  if(typeof window==='undefined')return '';
  const param=new URLSearchParams(window.location.search).get('room')||'';
  return param.trim().toLowerCase().replace(/[^a-z0-9-]+/g,'').slice(0,32);
 });
 const [friendName,setFriendName]=useState<string>(()=>{
  if(typeof window==='undefined')return 'Player';
  return localStorage.getItem('wonderlaand-guest-name')||'Player';
 });
 const [friends,setFriends]=useState<FriendPeer[]>([]);
 const visitorIdRef=useRef<string>('');
 if(!visitorIdRef.current&&typeof window!=='undefined'){
  let id=sessionStorage.getItem('wonderlaand-visitor-id');
  if(!id){id=`p-${Math.random().toString(36).slice(2,10)}`;sessionStorage.setItem('wonderlaand-visitor-id',id);}
  visitorIdRef.current=id;
 }
 useEffect(()=>{obbyProgressRef.current=obbyProgress;},[obbyProgress]);
 useEffect(()=>{obbyActiveRef.current=obbyActive;},[obbyActive]);
 const [raceActive,setRaceActive]=useState(false);
 const [raceCheckpoint,setRaceCheckpoint]=useState(0);
 const [raceStartAt,setRaceStartAt]=useState(0);
 const [,setFxVersion]=useState(0);
 const bumpFx=useCallback(()=>setFxVersion(v=>v+1),[]);
 useEffect(()=>{
  if(!active||(timeMode!=='auto'&&weatherMode!=='auto'))return;
  const id=window.setInterval(()=>bumpFx(),5000);
  return ()=>window.clearInterval(id);
 },[active,bumpFx,timeMode,weatherMode]);
 const [hud,setHud]=useState<HudSnapshot>({x:0,z:21,yaw:0,speed:0,onIce:false,zone:villageZones[0],vehiclesCount:parkedVehicles.length,activeVehicle:null});
 const [prompt,setPrompt]=useState<InteractionPrompt|null>(null);

 const playerRef=useRef<{x:number;y?:number;z:number;yaw:number;speed:number}>({x:0,y:0,z:21,yaw:0,speed:0});
 const teleportRef=useRef<[number,number,number]|null>(null);
 const vehiclesRef=useRef<ActiveVehicle[]>(parkedVehicles.map(v=>({...v,speed:0,steer:0})));
 const snowballsRef=useRef<SnowballProjectile[]>([]);
 const burstsRef=useRef<BurstEffect[]>([]);
 const nextProjId=useRef(1);
 const canvasWrapRef=useRef<HTMLDivElement>(null);
 const toastTimer=useRef<number>(0);

 const showToast=useCallback((msg:string)=>{
  setToast(msg);
  window.clearTimeout(toastTimer.current);
  toastTimer.current=window.setTimeout(()=>setToast(''),3200);
 },[]);

 const updateV6=useCallback((change:(previous:ChristmasV6Save)=>ChristmasV6Save)=>{
  const previous=v6Ref.current,next=change(previous);
  if(next===previous)return;
  v6Ref.current=next;
  setV6(next);
  if(!saveV6(next))showToast('Browser storage is unavailable. Changes are saved for this visit.');
 },[showToast]);
 const updateSacred=useCallback((change:(previous:SacredSave)=>SacredSave)=>{
  const next=change(sacredRef.current);
  sacredRef.current=next;
  setSacred(next);
  const saved=saveSacred(next);
  if(!saved)showToast('Browser storage is unavailable for this visit.');
  return saved;
 },[showToast]);
 const closePanel=useCallback(()=>{
  setPanel(null);setQuietView(false);setReflection(null);
  window.clearTimeout(factoryTimer.current);setFactoryTest(false);
 },[]);
 const ringBell=useCallback((index:number)=>{
  const now=performance.now();
  if(now-lastBell.current<145)return;
  lastBell.current=now;
  setBellStrikes(previous=>{const next=[...previous];next[index%4]=now;return next;});
  christmasAudio.playBell(index,44,-54);
 },[]);
 const openCandle=useCallback((station:CandleStation)=>{setCandleStation(station);setPanel('candle');},[]);
 const startCeremony=useCallback((id:CeremonyId)=>{
  setCeremonyTime(0);setEventComplete('');setCeremony({id,started:performance.now()});
  if(id!=='procession')setProcessionLantern(false);
 },[]);
 const chooseTreeSlot=useCallback((slot:string)=>{
  const previous=v6Ref.current.tree;
  if(treeMode==='move'&&!treeSelected){
   if(previous[slot])setTreeSelected(slot);else showToast('Choose a decoration you placed.');
   return;
  }
  const from=treeMode==='move'?treeSelected:null;
  const item=from?previous[from]:{kind:treeKind,color:treeColor};
  if(treeMode==='move'&&(!item||from===slot)){setTreeSelected(null);return;}
  if(treeMode!=='remove'&&(!item||!fitsTreeSlot(slot,item.kind))){
   showToast('Choose a matching branch, present space, or topper.');return;
  }
  const next={...previous,[slot]:treeMode==='remove'?null:item};
  if(from)next[from]=null;
  setTreeUndo(history=>[...history.slice(-24),previous]);setTreeSelected(slot);
  if(treeMode==='move')setTreeSelected(null);
  updateV6(save=>({...save,tree:next}));christmasAudio.playBell(2,0,0);
 },[showToast,treeColor,treeKind,treeMode,treeSelected,updateV6]);
 const changeDraft=useCallback((change:SetStateAction<FactoryDraft|null>)=>{
  updateV6(save=>{
   const draft=typeof change==='function'?change(save.draft):change;
   return draft===save.draft?save:{...save,draft};
  });
 },[updateV6]);
 const finishToy=useCallback((state:'kept'|'queued')=>{
  const draft=v6Ref.current.draft;
  const gift=draft&&giftFromDraft(draft,crypto.randomUUID(),state);
  if(!gift)return;
  updateV6(save=>({...save,draft:null,gifts:[...save.gifts,gift]}));
  setDispatchAnimation({started:performance.now(),color:gift.paint,ribbon:gift.ribbon});
  const work={toysMade:workshopProgress.toysMade+1,lastToy:gift.recipe,badgeEarned:true};
  saveWorkshopProgress(work);setWorkshopProgress(work);
  christmasAudio.playGiftOpen();
  showToast(state==='queued'?'Gift sent to the Workshop Cargo Depot.':'Gift added to storage.');
 },[showToast,updateV6,workshopProgress]);
 const moveGift=useCallback((action:'queue'|'load'|'unload'|'deliver',station:string|null,id?:string)=>{
  updateV6(save=>{
   const gifts=save.gifts.map(gift=>!id||gift.id===id?advanceGift(gift,action,station):gift);
   return gifts.some((gift,i)=>gift!==save.gifts[i])?{...save,gifts}:save;
  });
 },[updateV6]);
 const candleColors=useMemo(()=>Object.fromEntries(candleStations.map(station=>[
  station,Array.from({length:6},(_,i)=>sacred.candles[station]?.[i]?.color??null),
 ])) as Record<CandleStation,(string|null)[]>,[sacred.candles]);
 const cargoColors=useMemo(()=>v6.gifts.filter(gift=>gift.state==='cargo').map(gift=>gift.paint),[v6.gifts]);
 const cue=ceremony?ceremonyCue(christmasCeremonies[ceremony.id],ceremonyTime):null;
 const villageView=!passenger&&!arcadeMode&&!activeInterior&&!activeShop&&!castleInside&&!workshopInside&&
  !undergroundInside&&!chapelInside&&!churchInside&&!discovery;
 const ceremonyVisible=ceremony?.id==='tree'||ceremony?.id==='procession'?villageView:churchInside;

 useEffect(()=>{
  if(!activeCinematic)return;
  const duration=cinematicMeta[activeCinematic.id].duration*1000;
  const end=window.setTimeout(()=>setActiveCinematic(null),Math.max(0,activeCinematic.started+duration-Date.now()));
  return ()=>window.clearTimeout(end);
 },[activeCinematic]);

 useEffect(()=>{
  if(!active||!ceremony)return;
  const program=christmasCeremonies[ceremony.id];
  let activeIndex=0;
  const interval=window.setInterval(()=>{
   const elapsed=(performance.now()-ceremony.started)/1000;
   const step=ceremonyCue(program,elapsed);
   if(step){
    if(step.index!==activeIndex){activeIndex=step.index;setCeremonyTime(elapsed);}
   }
   else{
    setEventComplete(christmasCeremonies[ceremony.id].title+' complete.');
    setCeremony(null);setProcessionLantern(false);
   }
  },240);
  return ()=>window.clearInterval(interval);
 },[active,ceremony]);

 const lastProcession=useRef(-1);
 useEffect(()=>{
  if(!active||ceremony)return;
  const timer=window.setInterval(()=>{
   const seconds=trainSeconds(epoch);
   const occurrence=Math.floor(seconds/processionSchedule.period);
   const sinceStart=seconds%processionSchedule.period-processionSchedule.offset;
   if(!document.hidden&&occurrence!==lastProcession.current&&sinceStart>=0&&sinceStart<2.5){
    lastProcession.current=occurrence;
    startCeremony('procession');
   }
  },1000);
  return ()=>window.clearInterval(timer);
 },[active,ceremony,epoch,startCeremony]);

 const heardCue=useRef('');
 useEffect(()=>{
  if(!active||!ceremony||cue?.kind!=='lighting')return;
  const key=String(ceremony.started);
  if(heardCue.current===key)return;
  heardCue.current=key;
  setLights(true);
  if(villageView&&!photoMode&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   setActiveCinematic({id:'tree-lighting',started:Date.now()});
  }
 },[active,ceremony,cue?.kind,villageView,photoMode]);

 useEffect(()=>{
  if(!active||!ceremony||!cue||!ceremonyVisible||quietView||photoMode)return;
  const current=ceremonyCue(christmasCeremonies[ceremony.id],(performance.now()-ceremony.started)/1000);
  if(!current||current.index!==cue.index)return;
  const timers:number[]=[];
  const schedule=(ms:number,action:()=>void)=>{
   const delay=ms-current.elapsed*1000;
   if(delay>-200)timers.push(window.setTimeout(()=>{if(!document.hidden)action();},Math.max(0,delay)));
  };
  let stopRecording:(()=>void)|undefined;
  const speech=cue.kind==='reading'||cue.kind==='sermon';
  const volume=speech?audioSettings.dialogue:audioSettings.music;
  const track=cue.kind==='reading'?'reading':cue.kind==='sermon'?'reflection':
   cue.kind==='procession'||cue.kind==='lighting'?'procession':null;
  const duck=cue.kind==='quiet'||cue.kind==='choir'||track!==null&&volume>0;
  if(duck)christmasAudio.duckMusic(cue.kind==='quiet'?0:.08);
  if(cue.kind==='bells'){
   [0,2,4,5].forEach((note,i)=>schedule(i*530,()=>ringBell(note)));
  }else if(cue.kind==='choir'&&!audioSettings.muted&&volume>0){
   silentNight.forEach((note,i)=>schedule(i*720,()=>christmasAudio.playOrgan(note,true)));
  }else if(track&&audioReady&&!audioSettings.muted&&volume>0){
   stopRecording=christmasAudio.playRecording(track,performance.now()-current.elapsed*1000);
  }
  return ()=>{
   timers.forEach(timer=>window.clearTimeout(timer));
   if(duck)christmasAudio.duckMusic(1);
   stopRecording?.();
  };
 },[active,ceremony,cue?.index,ceremonyVisible,quietView,photoMode,ringBell,audioReady,audioSettings.muted,audioSettings.music,audioSettings.dialogue]);

 useEffect(()=>{
  if(active)return;
  closePanel();setPassenger(null);setStationWait(null);setExitRequested(false);setStationVisit(null);
  setCeremony(null);setProcessionLantern(false);setArcadeMode(null);setArcadeHud(null);setActiveCinematic(null);
 },[active,closePanel]);
 useEffect(()=>()=>window.clearTimeout(factoryTimer.current),[]);

 const spawnBurst=useCallback((x:number,y:number,z:number,color='#ffd166')=>{
  burstsRef.current.push({id:nextProjId.current++,x,y,z,color,age:0});
  bumpFx();
 },[bumpFx]);

 const ensureAudio=useCallback(async()=>{
  if(audioReady||!active)return;
  const ok=await christmasAudio.init(audioSettings);
  if(ok)setAudioReady(true);
 },[active,audioReady,audioSettings]);

 useEffect(()=>{
  if(!active||audioReady)return;
  const onGesture=()=>{void ensureAudio();};
  window.addEventListener('pointerdown',onGesture);
  window.addEventListener('keydown',onGesture);
  window.addEventListener('click',onGesture);
  return ()=>{
   window.removeEventListener('pointerdown',onGesture);
   window.removeEventListener('keydown',onGesture);
   window.removeEventListener('click',onGesture);
  };
 },[active,audioReady,ensureAudio]);

 useEffect(()=>{
  if(active)return;
  setAudioReady(false);
  setToast('');
  christmasAudio.stop();
  window.clearTimeout(toastTimer.current);
  window.clearTimeout(emoteTimer.current);
  setEmote('none');
  touchDrive.fwd=0;touchDrive.strafe=0;
 },[active]);

 useEffect(()=>()=>{
  christmasAudio.stop();
  window.clearTimeout(toastTimer.current);
  window.clearTimeout(emoteTimer.current);
  touchDrive.fwd=0;touchDrive.strafe=0;
 },[]);

 const updateProgress=useCallback((fn:(prev:VillageProgress)=>VillageProgress)=>{
  const previous=progressRef.current;
  let next=fn(previous);
  if(next===previous)return;
  if(!next.shrineUnlocked&&(next.stars.length>=5||next.openedGifts.length>=4||next.deliveredHouses.length>=4)){
   next={...next,shrineUnlocked:true};
   christmasAudio.playCelebrate();
   showToast('The North Star Shrine has awakened behind the workshop.');
  }
  progressRef.current=next;
  setProgress(next);
  saveProgress(next);
 },[showToast]);

 const updateAvatar=useCallback((next:Avatar)=>{
  setHeldItem(undefined);
  setAvatar(next);
  saveAvatar(next);
  useMultiplayer.getState().setAvatar(next);
 },[]);

 const updateAudio=useCallback((next:AudioSettings)=>{
  setAudioSettings(next);
  saveAudioSettings(next);
  christmasAudio.updateSettings(next);
  if(!audioReady&&!next.muted)void christmasAudio.init(next).then(ok=>ok&&setAudioReady(true));
 },[audioReady]);

 const triggerEmote=useCallback((next:CharacterEmote)=>{
  setEmote(next);
  void ensureAudio();
  if(next==='dance'&&Math.hypot(playerRef.current.x,playerRef.current.z)<14){
   updateProgress(p=>p.dancedAtTree?p:{...p,dancedAtTree:true});
   spawnBurst(0,2.5,0,'#ff75a0');
   christmasAudio.playCelebrate();
   showToast('💃 You danced under the Grand Christmas Tree!');
  }
  window.clearTimeout(emoteTimer.current);
  if(next==='wave'||next==='cheer'||next==='jump'||next==='sip'||next==='laugh')emoteTimer.current=window.setTimeout(()=>setEmote('none'),2600);
 },[ensureAudio,spawnBurst,showToast,updateProgress]);

 const throwSnowball=useCallback(()=>{
  void ensureAudio();
  const {x,z,yaw}=playerRef.current;
  if(activeInterior||castleInside||churchInside||activeShop||discovery||ride||photoMode||drivingId)return;
  const speed=26;
  snowballsRef.current.push({
   id:nextProjId.current++,
   x:x-Math.sin(yaw)*.9,y:villageGround(x,z)+1.45,z:z-Math.cos(yaw)*.9,
   vx:-Math.sin(yaw)*speed,vy:4.8,vz:-Math.cos(yaw)*speed,life:2.2,
  });
  bumpFx();
  christmasAudio.playSnowball(false);
 },[activeInterior,activeShop,bumpFx,castleInside,churchInside,discovery,drivingId,ensureAudio,photoMode,ride]);

 const handleSnowballHit=useCallback((_targetId:string,x:number,y:number,z:number)=>{
  christmasAudio.playSnowball(true);
  spawnBurst(x,y,z,'#ffffff');
  updateProgress(p=>({...p,snowballHits:p.snowballHits+1}));
  showToast('🎯 Bullseye snowball hit!');
 },[spawnBurst,showToast,updateProgress]);

 const handleRacePass=useCallback((idx:number)=>{
  if(idx!==0){
   setRaceCheckpoint((idx+1)%raceCheckpoints.length);
   christmasAudio.playBell(idx,playerRef.current.x,playerRef.current.z);
   showToast(`🏁 Checkpoint ${idx+1}/${raceCheckpoints.length}!`);
  }else{
   const elapsed=Date.now()-raceStartAt;
   setRaceActive(false);setRaceCheckpoint(0);
   christmasAudio.playCelebrate();
   spawnBurst(playerRef.current.x,2,playerRef.current.z,'#4ade80');
   updateProgress(p=>({...p,bestRaceMs:p.bestRaceMs===null?elapsed:Math.min(p.bestRaceMs,elapsed)}));
   showToast(`🏆 Lap complete in ${(elapsed/1000).toFixed(1)}s!`);
  }
 },[raceStartAt,spawnBurst,showToast,updateProgress]);

 const stopDriving=useCallback(()=>{
  const vehicle=vehiclesRef.current.find(v=>v.id===drivingId);
  if(vehicle){
   vehicle.speed=0;vehicle.steer=0;vehicle.braking=false;
   const x=vehicle.x+Math.cos(vehicle.yaw)*1.9,z=vehicle.z-Math.sin(vehicle.yaw)*1.9;
   const exit=resolveCollisions(x,z,.65);
   if(!crossesRiver(exit.x,exit.z))teleportRef.current=[exit.x,exit.z,vehicle.yaw];
  }
  setDrivingId(null);
 },[drivingId]);

 const leaveDiscovery=useCallback(()=>{
  if(discoveryReturn.current)teleportRef.current=discoveryReturn.current;
  discoveryReturn.current=null;
  setDiscovery(null);setSeated(false);setPrompt(null);
 },[]);

 const endRide=useCallback(()=>{
  if(!ride)return;
  const {x,z,yaw}=playerRef.current;
  if(ride.type==='carousel'||ride.type==='wheel')teleportRef.current=rideReturn.current;
  else if(ride.type==='train'){
   const station=trainStops.reduce((a,b)=>Math.hypot(x-a.x,z-a.z)<=Math.hypot(x-b.x,z-b.z)?a:b);
   teleportRef.current=[station.x-2.2,station.z,station.yaw];
  }else teleportRef.current=[x,z,yaw];
  rideReturn.current=null;
  setRide(null);setPrompt(null);
  showToast('Back on the trail.');
 },[ride,showToast]);

 const visitStation=useCallback((id:string)=>{
  const station=railStation(id);
  if(!station)return;
  teleportRef.current=stationSpawn(station);
  setChurchInside(false);setChapelInside(false);setUndergroundInside(false);setWorkshopInside(false);
  setCastleInside(false);setActiveInterior(null);setActiveShop(null);setDiscovery(null);setObbyActive(false);
  setDrivingId(null);setRide(null);setPassenger(null);setSeated(false);setStationWait(null);setExitRequested(false);
  setStationVisit(id);setPanel('rail');
 },[]);
 const boardTrain=useCallback((id:string)=>{
  const station=railStation(id);
  if(!station)return;
  const {x,z}=playerRef.current;
  if(Math.hypot(x-station.position[0],z-station.position[1])>7.5){
   showToast('Visit the platform to board the North Star Express.');return;
  }
  const current=christmasRailway.sample(trainSeconds(epoch));
  setStationVisit(id);setRail(current);setPanel('rail');
  if(current.stoppedAt!==id){
   const eta=christmasRailway.untilStop(id,trainSeconds(epoch))??0;
   if(eta>60){
    const targetWait=50;
    const nextEpoch=epoch-(eta-targetWait)*1000;
    railEpoch=nextEpoch;
    setEpoch(nextEpoch);
    setRail(christmasRailway.sample(trainSeconds(nextEpoch)));
    showToast(`🚂 Express skipping stops — arriving in ${targetWait}s!`);
   }
   setStationWait(id);
   return;
  }
  setStationWait(null);setExitRequested(false);setDrivingId(null);setRide(null);setSeated(false);
  setPassenger({car:2,seated:false,scenic:false});setPrompt(null);
  christmasAudio.playHorn('sleigh');showToast('All aboard the North Star Express!');
 },[epoch,showToast]);
 const leaveTrain=useCallback(()=>{
  const station=railStation(christmasRailway.sample(trainSeconds(epoch)).stoppedAt);
  if(!station){setExitRequested(value=>!value);return;}
  if(station.id==='train-market')moveGift('unload',station.id);
  teleportRef.current=stationSpawn(station);
  setPassenger(null);setExitRequested(false);setStationVisit(station.id);setPanel('rail');
  showToast(`Arrived at ${station.label}.`);
 },[epoch,moveGift,showToast]);
 useEffect(()=>()=>{
  cancelDeparture.current?.();
  cancelDeparture.current=undefined;
  lastTrainStop.current=null;
 },[active]);
 useEffect(()=>{
  if(!active)return;
  const tick=()=>{
   const current=christmasRailway.sample(trainSeconds(epoch));
   if((villageView||passenger)&&lastTrainStop.current&&!current.stoppedAt&&current.speed<3){
    const station=railStation(lastTrainStop.current);
    cancelDeparture.current?.();
    cancelDeparture.current=christmasAudio.playRecording('express-departure',performance.now(),passenger?undefined:station?.position);
   }
   lastTrainStop.current=current.stoppedAt;
   if(current.stoppedAt==='train'&&v6Ref.current.gifts.some(gift=>gift.state==='queued'))moveGift('load','train');
   if(panel==='rail'||passenger||stationWait){
    setRail(before=>before.next===current.next&&before.stoppedAt===current.stoppedAt&&Math.ceil(before.seconds)===Math.ceil(current.seconds)?before:current);
   }
   if(stationWait){
    const station=railStation(stationWait)!;
    const {x,z}=playerRef.current;
    if(Math.hypot(x-station.position[0],z-station.position[1])>7.5)setStationWait(null);
    else if(current.stoppedAt===stationWait)boardTrain(stationWait);
   }
   if(passenger&&exitRequested&&current.stoppedAt)leaveTrain();
  };
  tick();
  const timer=window.setInterval(tick,220);
  return ()=>window.clearInterval(timer);
 },[active,boardTrain,epoch,exitRequested,leaveTrain,moveGift,panel,passenger,stationWait,villageView]);

 const collectDiscovery=useCallback(()=>{
  if(!discovery||progressRef.current.keepsakes.includes(discovery))return;
  updateProgress(p=>({...p,keepsakes:addUnique(p.keepsakes,discovery)}));
  christmasAudio.playGiftOpen();
  showToast(`Found ${discoveries[discovery].reward}. Added to your journal.`);
 },[discovery,showToast,updateProgress]);

 const spawnAndRideVehicle=useCallback((type:VehicleType,color?:string)=>{
  void ensureAudio();
  if(activeInterior||castleInside||churchInside||activeShop||discovery||ride)return;
  setSeated(false);setDrivingId(null);
  const {x,z,yaw}=playerRef.current;
  let existing=vehiclesRef.current.find(v=>v.type===type);
  if(!existing){
   existing={id:'spawned-'+type,type,x,z,yaw,speed:0,steer:0,color};
   vehiclesRef.current.push(existing);
   bumpFx();
  }else{
   existing.x=x;existing.z=z;existing.yaw=yaw;existing.speed=0;if(color)existing.color=color;
  }
  setDrivingId(existing.id);
  christmasAudio.playHorn(getVehicleById(type).soundProfile);
  showToast(`Hopped into ${getVehicleById(type).name}!`);
 },[activeInterior,activeShop,bumpFx,castleInside,churchInside,discovery,ensureAudio,ride,showToast]);

 const handleInteract=useCallback((id:string)=>{
  void ensureAudio();
  if(id.startsWith('vehicle:')){
   const vid=id.slice(8);
   const v=vehiclesRef.current.find(item=>item.id===vid);
   if(v&&!drivingId){
    setSeated(false);
    teleportRef.current=[v.x,v.z,v.yaw];
    setDrivingId(vid);
    christmasAudio.playHorn(getVehicleById(v.type).soundProfile);
   }
   return;
  }
  if(id.startsWith('gift-')){
   const gift=hiddenPresents.find(g=>g.id===id);
   if(!gift)return;
   if(progress.openedGifts.includes(id)){showToast(`${gift.label} already opened (${gift.reward}).`);return;}
   updateProgress(p=>({...p,openedGifts:addUnique(p.openedGifts,id)}));
   if(carried===id)setCarried(null);
   christmasAudio.playGiftOpen();
   spawnBurst(gift.x,1.2,gift.z,gift.ribbon);
   showToast(`🎁 Opened ${gift.label}! Found: ${gift.reward}`);
   return;
  }
  if(id.startsWith('star-')){
   const st=christmasStars.find(s=>s.id===id);
   if(!st||progress.stars.includes(id))return;
   updateProgress(p=>({...p,stars:addUnique(p.stars,id)}));
   christmasAudio.playStarCollect();
   spawnBurst(st.x,villageGround(st.x,st.z)+st.y,st.z,'#ffe066');
   showToast(`⭐ Collected ${st.label}! (${progress.stars.length+1}/${christmasStars.length})`);
   return;
  }
  if(id.startsWith('bell-')){
   const bell=musicalBells.find(b=>b.id===id);
   if(!bell)return;
   christmasAudio.playBell(bell.index,bell.x,bell.z);
   spawnBurst(bell.x,2.8,bell.z,'#ffd166');
   updateProgress(p=>p.bellsRung.includes(id)?p:{...p,bellsRung:[...p.bellsRung,id]});
   showToast(`🔔 Rang ${bell.label}!`);
   return;
  }
  if(id==='snowman'){
   if(progress.snowmanStage>=4){showToast('☃️ Frosty looks merry & complete!');return;}
   const next=progress.snowmanStage+1;
   updateProgress(p=>({...p,snowmanStage:next}));
   christmasAudio.playSnowball(true);
   spawnBurst(42,1.6+next*.5,10,'#ffffff');
   showToast(['Rolled base snowball!','Added the middle snowball!','Placed the snowman head!','☃️ Finished with carrot nose, scarf & hat!'][next-1]);
   return;
  }
  if(id==='mini-tree'){
   setStudioOpen('tree');
   christmasAudio.playBell(3,-10.5,8);
   return;
  }
  if(id==='sack'||id==='santa'||id==='workbench'){
   if(id==='santa'){
    christmasAudio.playCelebrate();
    showToast('🎅 "Ho ho ho! Try the Toy-Making Bench or grab the gift sack!"');
    return;
   }
   if(id==='workbench'){
    setStudioOpen('workshop');
    christmasAudio.playGiftOpen();
    return;
   }
   updateProgress(p=>({...p,hasDeliverySack:true}));
   christmasAudio.playGiftOpen();
   showToast('🎒 Picked up Santa\'s Gift Sack! Deliver presents to all 4 houses!');
   return;
  }
  if(id.startsWith('stall:')){
   const stall=marketStalls.find(s=>s.id===id.slice(6));
   if(!stall)return;
   christmasAudio.playBell(2,stall.x,stall.z);
   if(stall.id==='cocoa')setHeldItem('cocoa');
   updateProgress(p=>p.marketItems.includes(stall.id)?p:{...p,marketItems:[...p.marketItems,stall.id]});
   showToast(`${stall.icon} ${stall.note}`);
   return;
  }
  if(id.startsWith('bell:')){
   const house=villageHouses.find(h=>h.id===id.slice(5));
   if(!house)return;
   christmasAudio.playDoorbell(house.bellVariant,house.doorX,house.doorZ);
   if(progress.hasDeliverySack&&!progress.deliveredHouses.includes(house.id)){
    updateProgress(p=>({...p,deliveredHouses:[...p.deliveredHouses,house.id]}));
    spawnBurst(house.doorX,1.5,house.doorZ+1,'#ffd166');
    showToast(`🎁 Delivered present to ${house.name} (${house.resident})!`);
   }else{
    showToast(`🔔 Ding-dong! ${house.resident} played a Christmas jingle.`);
   }
   return;
  }
  if(id==='secret-cabin'){
   updateProgress(p=>p.visitedInteriors.includes('aurora-cabin')?p:{...p,visitedInteriors:[...p.visitedInteriors,'aurora-cabin']});
   setSeated(false);setPrompt(null);
   setActiveInterior({id:'aurora-cabin',name:'Aurora Cabin',wall:'#6f4e37',roof:'#eef6fb',trim:'#ffd166',x:-48,z:64,doorX:-48,doorZ:69,bellVariant:0,resident:'Forest Keeper'});
   return;
  }
  if(Object.hasOwn(discoveries,id)){
   const key=id as DiscoveryId;
   const {x,z,yaw}=playerRef.current;
   discoveryReturn.current=[x,z,yaw];
   setDiscovery(key);setPrompt(null);
   updateProgress(p=>p.discoveries.includes(key)?p:{...p,discoveries:[...p.discoveries,key]});
   christmasAudio.playStarCollect();
   showToast(discoveries[key].name);
   return;
  }
  if(id==='tree-switch'){
   setLights(value=>!value);
   christmasAudio.playBell(1,6.3,-8.6);
   return;
  }
  if(id==='bench'||id==='indoor-sit'){
   setSeated(value=>!value);
   if(!seated&&id==='bench')teleportRef.current=[7.8,18.21,.35];
   return;
  }
  if(id==='reindeer'){
   setFed(true);
   christmasAudio.playNearbyChime(-28,49);
   spawnBurst(-28,1.55,49,'#f8d4a2');
   showToast('Juniper crunched the apple and shook her sleigh bells.');
   return;
  }
  if(id==='fox'){
   setFox(value=>!value);
   christmasAudio.playGreeting();
   showToast(fox?'Pip curled up beside the lantern.':'Pip will follow you around the village.');
   return;
  }
  if(id==='cocoa-sip'){
   setHeldItem('cocoa');triggerEmote('sip');
   christmasAudio.playGreeting();
   showToast('The cocoa is warm enough to thaw your mittens.');
   return;
  }
  if(id==='piano'){
   const scale=[0,1,2,4,3,2,1,0];
   scale.forEach((note,index)=>window.setTimeout(()=>christmasAudio.playBell(note,-48.8,7),index*135));
   spawnBurst(-48.8,1.9,7,'#e4bfe4');
   showToast('Maribel’s winter tune');
   return;
  }
  if(id==='event-gift'){
   if(worldEventProgress(time.current,villageEvents.gift)===null||progress.keepsakes.includes('courier'))return;
   updateProgress(p=>({...p,keepsakes:addUnique(p.keepsakes,'courier')}));
   christmasAudio.playGiftOpen();spawnBurst(-5.8,1.1,22.8);
   showToast('The courier left you a brass North Star ticket.');
   return;
  }
  if(id.startsWith('chat-')){
   const lines:Record<string,string[]>={
    'chat-market':['Maribel · “Try the cocoa by the brazier. I left an extra mug.”','Maribel · “Peppermint posts beyond my bakery lead somewhere sweeter.”'],
    'chat-workshop':['Spruce · “Hear that ticking? The toys keep moving after the workshop closes.”','Spruce · “Look for the brass gear behind the workshop. It opens from this side.”'],
    'chat-plaza':['Elsie · “The clock sounds different from up on the roof.”','Elsie · “Watch the northern sky after the bells. Sometimes the lights dance back.”'],
   };
   const choices=lines[id];
   if(!choices)return;
   const index=dialogue?.id===id?(dialogue.index+1)%choices.length:0;
   setDialogue({id,index});christmasAudio.playGreeting();triggerEmote(index===1?'laugh':'wave');showToast(choices[index]);
   return;
  }
  if(id==='tunnel-portal'||id==='sleigh-north'){
   arcadeExit.current=id==='sleigh-north'?[-24.8,-15,Math.PI]:[-24.8,13.3,0];
   setPanel('sleigh');
   return;
  }
  if(railStation(id)){boardTrain(id);return;}
  if(id==='grand-tree'){setPanel('tree');setTreeMode('place');setTreeSelected(null);return;}
  if(id==='market-gift-delivery'){
   const {x,z}=playerRef.current;
   if(Math.hypot(x-maribel.x,z-maribel.z)>4.2)return;
   if(v6Ref.current.gifts.some(gift=>gift.state==='unloaded')){
    moveGift('deliver','train-market');
    christmasAudio.playGiftOpen();showToast('Maribel received your workshop gifts.');
   }
   return;
  }
  if(id==='carousel'||id==='wheel'||id==='sightseeing'){
   const type:VillageRide['type']=id==='sightseeing'?'sleigh':id;
   const {x,z,yaw}=playerRef.current;
   rideReturn.current=[x,z,yaw];
   setRide({type,started:time.current});setPrompt(null);setSeated(false);
   christmasAudio.playHorn('sleigh');
   showToast(type==='sleigh'?'Sleigh tour to Silverglass Falls':type==='wheel'?'Lantern wheel':'Holiday carousel');
   return;
  }
  if(id==='castle-enter'){
   setCastleInside(true);setChurchInside(false);setWorkshopInside(false);setUndergroundInside(false);setChapelInside(false);setActiveShop(null);setActiveInterior(null);setDiscovery(null);
   christmasAudio.playCelebrate();showToast("🏰 Welcome to Santa's Castle Grand Hall!");
   return;
  }
  if(id==='church-enter'){
   setChurchInside(true);setCastleInside(false);setWorkshopInside(false);setUndergroundInside(false);setChapelInside(false);setActiveShop(null);setActiveInterior(null);setDiscovery(null);
   christmasAudio.playBell(0,44,-44);showToast('⛪ Welcome inside St. Nicholas Cathedral.');
   return;
  }
  if(id==='workshop-enter'){
   setWorkshopInside(true);setChurchInside(false);setCastleInside(false);setUndergroundInside(false);setChapelInside(false);setActiveShop(null);setActiveInterior(null);setDiscovery(null);
   christmasAudio.playBell(3,0,-50);showToast("🧸 Welcome inside Santa's Workshop!");
   return;
  }
  if(id==='cavern-enter'||id==='cavern-north'){
   cavernExit.current=id==='cavern-north'?[-13.65,-15.4,Math.PI]:[-13.65,13.7,0];
   setDrivingId(null);setRide(null);
   setUndergroundInside(true);setChurchInside(false);setCastleInside(false);setWorkshopInside(false);setChapelInside(false);setActiveShop(null);setActiveInterior(null);setDiscovery(null);
   christmasAudio.playStarCollect();showToast('💎 Entered the Underground Crystal Caverns!');
   return;
  }
  if(id==='chapel-enter'){
   setChapelInside(true);setChurchInside(false);setCastleInside(false);setWorkshopInside(false);setUndergroundInside(false);setActiveShop(null);setActiveInterior(null);setDiscovery(null);
   christmasAudio.playBell(4,98,-18);showToast('⛰️ Welcome to Silverglass Mountain Chapel.');
   return;
  }
  if(id.startsWith('shop-enter:')){
   const sid=id.slice(11) as 'cocoa'|'ginger'|'scarf'|'bells';
   setActiveShop(sid);setChurchInside(false);setCastleInside(false);setWorkshopInside(false);setUndergroundInside(false);setChapelInside(false);setActiveInterior(null);setDiscovery(null);
   const st=marketStalls.find(s=>s.id===sid);
   christmasAudio.playBell(2,st?.x??-44,st?.z??-6);
   showToast(`🛍️ Stepped inside ${st?.name??'the shop'}!`);
   return;
  }
  if(id==='shrine'){
   if(!progress.shrineUnlocked){
    showToast(`✨ Collect ${Math.max(0,5-progress.stars.length)} more stars to awaken the North Star Shrine!`);
    return;
   }
   christmasAudio.playCelebrate();
   spawnBurst(0,3.2,-86,'#ffe066');
   showToast('✨ The Aurora Shrine bathes Christmas Village in golden light!');
  }
 },[boardTrain,carried,dialogue,drivingId,ensureAudio,fox,moveGift,progress,seated,spawnBurst,showToast,triggerEmote,updateProgress]);

 const enterHouse=useCallback((house:VillageHouse|null)=>{
  if(house&&Math.hypot(playerRef.current.x-house.doorX,playerRef.current.z-house.doorZ)>5.2)return;
  setSeated(false);setPrompt(null);
  setActiveInterior(house);
  if(house){
   updateProgress(p=>p.visitedInteriors.includes(house.id)?p:{...p,visitedInteriors:[...p.visitedInteriors,house.id]});
   showToast(`🔥 Welcome inside ${house.name}!`);
  }
 },[showToast,updateProgress]);

 const interactions=useMemo(()=>{
  const items:WorldInteraction[]=[];
  const put=(id:string,label:string,icon:string,x:number,z:number,reach:number)=>items.push({id,label,icon,x,z,reach});
  for(const st of christmasStars)if(!progress.stars.includes(st.id))put(st.id,`Collect ${st.label}`,'⭐',st.x,st.z,3.6);
  for(const g of hiddenPresents)if(!progress.openedGifts.includes(g.id)&&carried!==g.id){
   put(g.id,`Open ${g.label}`,'🎁',g.x,g.z,3.4);
   const item=items.at(-1)!;
   item.secondary={label:'Carry',action:()=>{setCarried(g.id);setHeldItem(undefined);christmasAudio.playGiftOpen();}};
  }
  for(const b of musicalBells)put(b.id,`Ring ${b.label}`,'🔔',b.x,b.z,3.2);
  put('snowman',progress.snowmanStage<4?`Build Snowman (${progress.snowmanStage}/4)`:'Admire Snowman','☃️',42,10,3.6);
  put('mini-tree',progress.miniTreeStage<4?`Decorate Tree (${progress.miniTreeStage}/4)`:'Admire Tree','🎄',-10.5,8,3.8);
  put('sack',progress.hasDeliverySack?'Gift Sack Ready':'Take Gift Sack','🎒',5.2,-42.5,3.8);
  put('santa','Talk to Santa Claus','🎅',0,-42.8,3.6);
  put('workbench','Wrap a toy gift','🧸',-5.2,-42.4,3.6);
  for(const stall of marketStalls){
   put('stall:'+stall.id,`Visit ${stall.name}`,stall.icon,stall.x,stall.z,4.8);
   items.at(-1)!.secondary={label:'Enter shop',action:()=>{setActiveShop(stall.id as 'cocoa'|'ginger'|'scarf'|'bells');christmasAudio.playBell(2,stall.x,stall.z);}};
  }
  put('church-enter','Enter St. Nicholas Church','⛪',44,-42.5,5.8);
  put('workshop-enter',"Enter Santa's Workshop",'🧸',0,-47.2,5.0);
  put('cavern-enter','Explore Crystal Caverns','💎',-14.4,11.9,5.1);
  put('cavern-north','Explore Crystal Caverns','💎',-14.4,-15.2,5.1);
  put('sleigh-north','Start a magical sleigh run','🛷',-25.6,-15.2,4.8);
  put('grand-tree','Decorate the grand Christmas tree','🎄',0,4.8,5.4);
  for(const stop of christmasRailway.stops){
   const [x,z]=stop.position;put(stop.id,'North Star Express · '+stop.label,'🚂',x,z,5);
  }
  if(v6.gifts.some(gift=>gift.state==='unloaded')){
   put('market-gift-delivery','Deliver factory gifts to Maribel','🎁',maribel.x,maribel.z,4);
  }
  put('chapel-enter','Enter Mountain Chapel','⛰️',98,-13.5,5.8);
  for(const h of villageHouses){
   put('bell:'+h.id,progress.hasDeliverySack&&!progress.deliveredHouses.includes(h.id)?`Deliver gift to ${h.name}`:`Ring ${h.name} doorbell`,'🔔',h.doorX,h.doorZ,3.8);
   items.at(-1)!.secondary={label:'Go inside',action:()=>enterHouse(h)};
  }
  put('secret-cabin','Enter Aurora Cabin','🔥',-48,69,4.8);
  put('castle-enter',"Enter Santa's Castle",'🏰',0,-99.5,4.8);
  put('cin:merry-christmas-sky','Launch Merry Christmas Sky Show','✨',4.2,5.8,6.2);
  put('cin:observatory-aurora','Gaze through Telescope','🔭',92,-64,12);
  put('cin:festival-fireworks','Launch Festival Fireworks','🎆',84,57.4,5.5);
  put('cin:ski-run','Start Downhill Sled Run','🎿',7,67,5.2);
  put('cin:sleigh-flight',"Launch Santa's Sleigh Flight",'🛷',11.2,-96.8,5.5);
  put('shrine',progress.shrineUnlocked?'Channel Aurora Light':'North Star Shrine','✨',0,-86,3.6);
  if(!raceActive)put('start-race','Start Race Lap','🏁',raceCheckpoints[0].x,raceCheckpoints[0].z,6.5);
  return items.concat(villageActivities.filter(item=>!railStation(item.id)&&(item.id!=='fox'||!fox)));
 },[carried,enterHouse,fox,progress,raceActive,v6.gifts]);

 const visibleInteractions=useCallback(()=>interactions.filter(item=>item.id!=='event-gift'||(
  !progress.keepsakes.includes('courier')&&worldEventProgress(time.current,villageEvents.gift)!==null)),[interactions,progress.keepsakes]);

 const computePrompt=useCallback((x:number,z:number):InteractionPrompt|null=>{
  if(passenger)return null;
  if(seated)return {id:'stand',label:'Stand up',icon:'🪑'};
  if(ride)return {id:'leave-ride',label:'Leave ride',icon:'↩'};
  if(discovery)return progress.keepsakes.includes(discovery)
   ?{id:'exit-discovery',label:'Return to the village',icon:'↩',secondary:discovery==='factory'?{label:toyRunning?'Pause conveyor':'Run conveyor',action:()=>setToyRunning(value=>!value)}:undefined}
   :{id:'collect-discovery',label:`Collect ${discoveries[discovery].reward}`,icon:'✨',secondary:{label:'Return',action:leaveDiscovery}};
  if(castleInside)return {id:'exit-castle',label:'Exit back to village',icon:'🚪'};
  if(churchInside)return {id:'exit-church',label:'Exit cathedral',icon:'🚪'};
  if(workshopInside)return {id:'exit-workshop',label:"Exit Santa's Workshop",icon:'🚪'};
  if(undergroundInside)return {id:'exit-cavern',label:'Return to city boulevard',icon:'🚪'};
  if(chapelInside)return {id:'exit-chapel',label:'Exit Mountain Chapel',icon:'🚪'};
  if(activeShop){
   const st=marketStalls.find(s=>s.id===activeShop)!;
   return {id:'exit-shop',label:`Exit ${st.name}`,icon:'🚪',secondary:{label:`Get ${st.item}`,action:()=>handleInteract('stall:'+activeShop)}};
  }
  if(activeInterior)return {id:'exit-house',label:'Exit back to village',icon:'🚪',secondary:{label:'Sit by fire',action:()=>setSeated(true)}};
  if(carried)return {id:carried,label:'Open the present you’re carrying',icon:'🎁'};
  const objects=visibleInteractions();
  const vehicles=drivingId?[]:vehiclesRef.current.map(v=>{
   const def=getVehicleById(v.type);
   return {id:'vehicle:'+v.id,label:`Ride ${def.name}`,icon:def.icon,key:'F',x:v.x,z:v.z,reach:3.4};
  });
  return nearestInteraction([...objects,...vehicles],x,z);
 },[activeInterior,activeShop,carried,castleInside,chapelInside,churchInside,discovery,drivingId,handleInteract,leaveDiscovery,passenger,progress.keepsakes,ride,seated,toyRunning,undergroundInside,visibleInteractions,workshopInside]);

 const activate=useCallback((id:string)=>{
  if(id.startsWith('cin:')){
   const cid=id.slice(4) as CinematicId;
   setActiveCinematic({id:cid,started:Date.now()});
   christmasAudio.playCelebrate();
   showToast(`${cinematicMeta[cid].icon} ${cinematicMeta[cid].title}`);
   return;
  }
  if(id==='collect-discovery'){collectDiscovery();return;}
  if(id==='exit-discovery'){leaveDiscovery();return;}
  if(id==='exit-castle'){setCastleInside(false);return;}
  if(id==='exit-church'){closePanel();setChurchInside(false);return;}
  if(id==='exit-workshop'){closePanel();setWorkshopInside(false);return;}
  if(id==='exit-cavern'){closePanel();teleportRef.current=cavernExit.current;setUndergroundInside(false);return;}
  if(id==='exit-chapel'){closePanel();setChapelInside(false);return;}
  if(id==='exit-shop'){setActiveShop(null);return;}
  if(id==='exit-house'){enterHouse(null);return;}
  if(id==='stand'){setSeated(false);return;}
  if(id==='leave-ride'){endRide();return;}
  if(id==='start-race'){
   setRaceActive(true);setRaceCheckpoint(1);setRaceStartAt(Date.now());
   showToast('Race started. Follow the lit arches and finish where you started.');
   return;
  }
  handleInteract(id);
 },[closePanel,collectDiscovery,endRide,enterHouse,handleInteract,leaveDiscovery,showToast]);

 useEffect(()=>{
  sceneAction.current=(id)=>{
   if(photoMode||ride||passenger||panel)return;
   if(activeInterior||castleInside||churchInside||activeShop){if(id==='indoor-sit')activate(id);return;}
   if(discovery){if(id==='toy-toggle')setToyRunning(value=>!value);return;}
   const {x,z}=playerRef.current;
   const point=id.startsWith('vehicle:')?vehiclesRef.current.find(v=>v.id===id.slice(8)):visibleInteractions().find(item=>item.id===id);
   const reach=point&&'reach' in point?point.reach:3.4;
   if(point&&Math.hypot(x-point.x,z-point.z)<=reach+.62)activate(id);
  };
 },[activate,activeInterior,activeShop,castleInside,churchInside,discovery,panel,passenger,photoMode,ride,visibleInteractions]);

 const handleKeyAction=useCallback((e:KeyboardEvent)=>{
  if(e.repeat||e.key!=='Escape'&&e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,button,[contenteditable]'))return;
  const k=e.key.toLowerCase();
  if(k==='escape'&&activeCinematic){setActiveCinematic(null);return;}
  if(k==='escape'&&photoMode){setPhotoMode(false);return;}
  if(panel||arcadeMode||controlsPaused||e.defaultPrevented)return;
  if(passenger){if(k==='f')leaveTrain();return;}
  if(k==='c'){setFirstPerson(v=>!v);showToast(firstPerson?'Third-person camera':'First-person camera');return;}
  if(k==='v'){setPhotoMode(value=>!value);return;}
  if(photoMode)return;
  if(k==='f'){
   if(ride){endRide();return;}
   if(drivingId){stopDriving();return;}
   if(prompt?.id.startsWith('vehicle:'))activate(prompt.id);
  }else if(k==='h'&&!activeInterior&&!castleInside&&!churchInside&&!activeShop&&!discovery){
   const vehicle=vehiclesRef.current.find(item=>item.id===drivingId);
   christmasAudio.playHorn(vehicle?getVehicleById(vehicle.type).soundProfile:'sleigh');
  }else if(k==='e'&&prompt)activate(prompt.id);
 },[activate,activeInterior,activeShop,arcadeMode,castleInside,churchInside,controlsPaused,discovery,drivingId,endRide,leaveTrain,panel,passenger,photoMode,prompt,ride,stopDriving]);

 useEffect(()=>{
  if(!active)return;
  window.addEventListener('keydown',handleKeyAction);
  return ()=>window.removeEventListener('keydown',handleKeyAction);
 },[active,handleKeyAction]);

 const handleTeleport=useCallback((zone:VillageZone)=>{
  closePanel();setPassenger(null);setStationWait(null);setExitRequested(false);setStationVisit(null);setDrivingId(null);setActiveCinematic(null);
  teleportRef.current=[...zone.teleport];
  setActiveInterior(null);setCastleInside(false);setChurchInside(false);setWorkshopInside(false);setUndergroundInside(false);setChapelInside(false);setActiveShop(null);setDiscovery(null);setRide(null);setSeated(false);setPrompt(null);
  updateProgress(p=>p.visitedZones.includes(zone.id)?p:{...p,visitedZones:[...p.visitedZones,zone.id]});
  showToast(`${zone.icon} Arrived at ${zone.name}`);
 },[closePanel,showToast,updateProgress]);

 const capturePhoto=useCallback(async()=>{
  void ensureAudio();
  const canvas=canvasWrapRef.current?.querySelector('canvas');
  if(!canvas)return;
  try{
   await downloadWorldPhoto(canvas,photo,'Christmas Village');
   christmasAudio.playShutter();
   const nearSpot=photoSpots.find(ps=>Math.hypot(playerRef.current.x-ps.x,playerRef.current.z-ps.z)<8);
   if(nearSpot){
    updateProgress(p=>({...p,photoPostcards:addUnique(p.photoPostcards,nearSpot.id)}));
    showToast(`Postcard saved from ${nearSpot.label}.`);
   }else showToast('Holiday snapshot saved.');
  }catch{
   showToast('Screenshot download is unavailable in this browser.');
  }
 },[ensureAudio,photo,showToast,updateProgress]);

 const land=useCallback((x:number,y:number,z:number)=>{
  spawnBurst(x,y,z,'#d7e9fa');
  christmasAudio.playFootstep(isOnFrozenLake(x,z));
 },[spawnBurst]);

 const updateObbyProgress=useCallback((fn:(prev:ObbyProgress)=>ObbyProgress)=>{
  const prev=obbyProgressRef.current;
  const next=fn(prev);
  if(next===prev)return;
  obbyProgressRef.current=next;
  setObbyProgress(next);
  saveObbyProgress(next);
 },[]);

 const startObby=useCallback((level?:number)=>{
  void ensureAudio();
  const target=Math.max(1,Math.min(10,level??obbyProgressRef.current.currentLevel));
  const meta=obbyLevels[target-1];
  setDrivingId(null);setRide(null);setSeated(false);
  setActiveInterior(null);setCastleInside(false);setChurchInside(false);setWorkshopInside(false);setUndergroundInside(false);setChapelInside(false);setActiveShop(null);setDiscovery(null);
  fragileStateRef.current.clear();
  obbyYRef.current=meta.spawn[1];
  teleportRef.current=[meta.spawn[0],meta.spawn[2],target<=4?0:target<=7?Math.PI/2:target<=9?Math.PI:-Math.PI/2];
  updateObbyProgress(p=>({...p,currentLevel:target}));
  setObbyActive(true);
  obbyStartMsRef.current=Date.now();
  setObbyElapsedMs(0);
  christmasAudio.playCelebrate();
  showToast(`🎮 Polar Obby · Level ${target}: ${meta.title}`);
 },[ensureAudio,showToast,updateObbyProgress]);

 const exitObby=useCallback(()=>{
  setObbyActive(false);
  teleportRef.current=[0,21,0];
  obbyYRef.current=0;
  showToast('Returned to Christmas Village Plaza!');
 },[showToast]);

 const handleObbyCheckpoint=useCallback((platformId:string)=>{
  const plat=obbyPlatforms.find(p=>p.id===platformId);
  if(!plat)return;
  if(plat.kind==='goal'){
   const elapsed=obbyStartMsRef.current?Date.now()-obbyStartMsRef.current:0;
   const already=obbyProgressRef.current.completedLevels.includes(10);
   updateObbyProgress(p=>({
    ...p,
    currentLevel:10,
    unlockedLevel:10,
    completedLevels:p.completedLevels.includes(10)?p.completedLevels:[...p.completedLevels,10].sort((a,b)=>a-b),
    coins:p.coins+(already?25:150),
    badges:addUnique(p.badges,'Obby Master'),
    bestTotalMs:p.bestTotalMs===null?elapsed:Math.min(p.bestTotalMs,elapsed),
    champion:true,
   }));
   christmasAudio.playCelebrate();
   spawnBurst(plat.x,plat.y+2.6,plat.z,'#fde047');
   showToast(already?'🏆 Polar Citadel cleared again! +25 coins!':'🏆 OBBY MASTER! You beat all 10 levels! +150 coins!');
   return;
  }
  const prevLvl=plat.level-1;
  const cur=obbyProgressRef.current;
  if(plat.level<=cur.currentLevel&&cur.unlockedLevel>=plat.level)return;
  const prevMeta=prevLvl>=1?obbyLevels[prevLvl-1]:null;
  const isNew=plat.level>cur.unlockedLevel;
  updateObbyProgress(p=>({
   ...p,
   currentLevel:plat.level,
   unlockedLevel:Math.max(p.unlockedLevel,plat.level),
   completedLevels:prevLvl>=1?(p.completedLevels.includes(prevLvl)?p.completedLevels:[...p.completedLevels,prevLvl].sort((a,b)=>a-b)):p.completedLevels,
   coins:p.coins+(isNew&&prevMeta?prevMeta.rewardCoins:0),
   badges:isNew&&prevMeta?.badge?addUnique(p.badges,prevMeta.badge):p.badges,
  }));
  christmasAudio.playCelebrate();
  spawnBurst(plat.x,plat.y+2.2,plat.z,'#4ade80');
  const nextMeta=obbyLevels[plat.level-1];
  showToast(`✅ Checkpoint ${plat.level}/10: ${nextMeta.title}${isNew&&prevMeta?` (+${prevMeta.rewardCoins} coins${prevMeta.badge?` · ${prevMeta.badge}!`:''})`:''}`);
 },[spawnBurst,showToast,updateObbyProgress]);

 const handleObbyCoin=useCallback((coinId:string)=>{
  if(obbyProgressRef.current.collectedCoins.includes(coinId))return;
  const c=obbyCoins.find(item=>item.id===coinId);
  updateObbyProgress(p=>({
   ...p,
   coins:p.coins+5,
   collectedCoins:addUnique(p.collectedCoins,coinId),
  }));
  christmasAudio.playStarCollect();
  if(c)spawnBurst(c.x,c.y,c.z,'#fde047');
 },[spawnBurst,updateObbyProgress]);

 const handleObbyFall=useCallback((reason:'sweeper'|'fall'='fall')=>{
  const lvl=obbyProgressRef.current.currentLevel;
  const meta=obbyLevels[lvl-1]??obbyLevels[0];
  fragileStateRef.current.clear();
  obbyYRef.current=meta.spawn[1];
  teleportRef.current=[meta.spawn[0],meta.spawn[2],lvl<=4?0:lvl<=7?Math.PI/2:lvl<=9?Math.PI:-Math.PI/2];
  updateObbyProgress(p=>({...p,falls:p.falls+1}));
  christmasAudio.playSnowball(true);
  spawnBurst(meta.spawn[0],meta.spawn[1]+.6,meta.spawn[2],'#ef4444');
  showToast(reason==='sweeper'?'🍭 Bonked by the peppermint sweeper! Back to checkpoint.':'❄️ Fell! Respawned at Level '+lvl+'.');
 },[spawnBurst,showToast,updateObbyProgress]);

 const handleObbyBounce=useCallback((x:number,y:number,z:number)=>{
  christmasAudio.playBell(5,x,z);
  spawnBurst(x,y+.4,z,'#22d3ee');
 },[spawnBurst]);

 // Friend Co-op Room Sync (instant BroadcastChannel + Turso /api/worlds/room fallback)
 useEffect(()=>{
  if(!active||!roomCode)return;
  const peerMap=new Map<string,FriendPeer>();
  const myId=visitorIdRef.current;
  const merge=(peers:FriendPeer[])=>{
   const cutoff=Date.now()-18000;
   for(const [k,v] of peerMap)if(v.updatedAt<cutoff)peerMap.delete(k);
   for(const p of peers){
    if(p.visitorId===myId||p.updatedAt<cutoff)continue;
    peerMap.set(p.visitorId,p);
   }
   setFriends([...peerMap.values()]);
  };
  let channel:BroadcastChannel|null=null;
  if(typeof BroadcastChannel!=='undefined'){
   channel=new BroadcastChannel('wonderlaand-room-'+roomCode);
   channel.onmessage=ev=>{
    const data=ev.data;
    if(data&&typeof data.visitorId==='string'&&data.visitorId!==myId)merge([{...data,updatedAt:Date.now()}]);
   };
  }
  const makePayload=()=>({
   room:roomCode,
   visitorId:myId,
   name:friendName||'Player',
   x:playerRef.current.x,
   y:playerRef.current.y??0,
   z:playerRef.current.z,
   yaw:playerRef.current.yaw,
   obbyLevel:obbyActiveRef.current?obbyProgressRef.current.currentLevel:0,
   avatar,
  });
  const bcTimer=window.setInterval(()=>{
   if(channel)channel.postMessage(makePayload());
  },250);
  const poll=async()=>{
   try{
    const res=await fetch('/api/worlds/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(makePayload())});
    if(res.ok){
     const data=await res.json() as {players?:FriendPeer[]};
     if(Array.isArray(data.players))merge(data.players);
    }
   }catch{}
  };
  void poll();
  const apiTimer=window.setInterval(()=>void poll(),1300);
  return ()=>{
   window.clearInterval(bcTimer);
   window.clearInterval(apiTimer);
   channel?.close();
  };
 },[active,avatar,friendName,roomCode]);

 const updateRoomCode=useCallback((raw:string)=>{
  const clean=raw.trim().toLowerCase().replace(/[^a-z0-9-]+/g,'').slice(0,32);
  setRoomCode(clean);
  setFriends([]);
  if(typeof window!=='undefined'){
   const url=new URL(window.location.href);
   if(clean)url.searchParams.set('room',clean);
   else url.searchParams.delete('room');
   window.history.replaceState(null,'',url.pathname+url.search+url.hash);
  }
 },[]);

 const createRoom=useCallback(()=>{
  const code=`santa-${Math.floor(1000+Math.random()*9000)}`;
  updateRoomCode(code);
  showToast(`👥 Room ${code} created! Copy the link to invite friends.`);
 },[showToast,updateRoomCode]);

 const copyInviteLink=useCallback(async()=>{
  let code=roomCode;
  if(!code){
   code=`santa-${Math.floor(1000+Math.random()*9000)}`;
   updateRoomCode(code);
  }
  const url=new URL(window.location.href);
  url.searchParams.set('room',code);
  try{
   await navigator.clipboard.writeText(url.toString());
   showToast('📋 Invite link copied! Send it to your friend.');
  }catch{
   showToast(`Share this link: ${url.pathname}${url.search}`);
  }
 },[roomCode,showToast,updateRoomCode]);

 const onHudTick=useCallback((data:Omit<HudSnapshot,'zone'|'vehiclesCount'|'activeVehicle'>)=>{
  if(obbyActiveRef.current&&obbyStartMsRef.current>0)setObbyElapsedMs(Date.now()-obbyStartMsRef.current);
  const zone=detectZone(data.x,data.z);
  const av=drivingId?vehiclesRef.current.find(v=>v.id===drivingId)??null:null;
  setHud(previous=>previous.zone===zone&&previous.speed===0&&data.speed===0&&previous.x===data.x&&previous.z===data.z&&previous.yaw===data.yaw&&Math.round(previous.altitude??0)===Math.round(data.altitude??0)&&previous.activeVehicle?.id===av?.id&&previous.vehiclesCount===vehiclesRef.current.length?previous:{...data,zone,vehiclesCount:vehiclesRef.current.length,activeVehicle:av?{id:av.id,type:av.type,name:getVehicleById(av.type).name,icon:getVehicleById(av.type).icon}:null});
  const next=computePrompt(data.x,data.z);
  setPrompt(previous=>previous?.id===next?.id&&previous?.label===next?.label&&previous?.secondary?.label===next?.secondary?.label?previous:next);
  if(!progress.visitedZones.includes(zone.id)){
   updateProgress(p=>p.visitedZones.includes(zone.id)?p:{...p,visitedZones:[...p.visitedZones,zone.id]});
  }
 },[computePrompt,drivingId,progress.visitedZones,updateProgress]);

 useEffect(()=>{
  setPrompt(computePrompt(playerRef.current.x,playerRef.current.z));
 },[computePrompt]);

 const onMoveUpdate=useCallback((x:number,z:number,yaw:number,profile:string|null,speed:number)=>{
  christmasAudio.updateListener(x,z,yaw,!!activeInterior||castleInside||churchInside||workshopInside||undergroundInside||chapelInside||!!activeShop||!!discovery);
  christmasAudio.updateVehicle(profile as ReturnType<typeof getVehicleById>['soundProfile']|null,speed);
 },[activeInterior,activeShop,castleInside,chapelInside,churchInside,discovery,undergroundInside,workshopInside]);

 const dpr=quality==='low'?.68:Math.min(typeof window==='undefined'?1:window.devicePixelRatio,quality==='high'?1.8:1.35);
 const filterCss=photoMode?photoFilterCss(photo):'none';
 const unlockedCount=villageAchievements.filter(a=>a.check(progress)).length;

 const resetArcadeInput=()=>{
  arcadeInputRef.current={fire:false,left:false,right:false,up:false,down:false,jump:false};
 };
 const startArcade=useCallback((mode:ArcadeMode,course?:SleighMode)=>{
  if(mode==='tunnel'&&!course){
   arcadeExit.current=undergroundInside?cavernExit.current:[-24.8,13.3,0];
   setArcadeMode(null);setArcadeHud(null);setPanel('sleigh');
   return;
  }
  if(mode==='tunnel'&&course)setSleighMode(course);
  if(mode!=='tunnel')arcadeExit.current=null;
  setSleighPaused(false);
  setToast('');setPrompt(null);
  closePanel();setPassenger(null);setStationWait(null);setExitRequested(false);
  void ensureAudio();
  if(mode==='obby'){
   setArcadeMode(null);setArcadeHud(null);
   setObbyActive(true);
   const target=Math.max(1,Math.min(10,obbyProgressRef.current.currentLevel));
   const meta=obbyLevels[target-1];
   setDrivingId(null);setRide(null);setSeated(false);
   setActiveInterior(null);setCastleInside(false);setChurchInside(false);setWorkshopInside(false);setUndergroundInside(false);setChapelInside(false);setActiveShop(null);setDiscovery(null);
   fragileStateRef.current.clear();
   obbyYRef.current=meta.spawn[1];
   teleportRef.current=[meta.spawn[0],meta.spawn[2],target<=4?0:target<=7?Math.PI/2:target<=9?Math.PI:-Math.PI/2];
   obbyStartMsRef.current=Date.now();
   setObbyElapsedMs(0);
   christmasAudio.playCelebrate();
   showToast(`🎮 Polar Obby · Level ${target}: ${meta.title}`);
   return;
  }
  setObbyActive(false);setDrivingId(null);setRide(null);setSeated(false);
  setActiveInterior(null);setCastleInside(false);setChurchInside(false);setWorkshopInside(false);setUndergroundInside(false);setChapelInside(false);setActiveShop(null);setDiscovery(null);
  resetArcadeInput();
  setArcadeHud(null);
  setArcadeRunKey(k=>k+1);
  setArcadeMode(mode);
  if(mode)christmasAudio.playCelebrate();
 },[closePanel,ensureAudio,showToast,undergroundInside]);

 const handleArcadeWin=useCallback((mode:'liminal'|'train'|'arena'|'tunnel',coins:number,badge:string,score:number)=>{
  setArcadeProgress(prev=>{
   const next:ArcadeProgress={
    ...prev,
    coins:prev.coins+coins,
    badges:prev.badges.includes(badge)?prev.badges:[...prev.badges,badge],
    liminalWins:prev.liminalWins+(mode==='liminal'?1:0),
    trainWins:prev.trainWins+(mode==='train'?1:0),
    trainBest:mode==='train'?Math.max(prev.trainBest,score):prev.trainBest,
    arenaWins:prev.arenaWins+(mode==='arena'?1:0),
    arenaBestWave:mode==='arena'?Math.max(prev.arenaBestWave,3):prev.arenaBestWave,
    tunnelWins:prev.tunnelWins+(mode==='tunnel'?1:0),
    tunnelBest:mode==='tunnel'?Math.max(prev.tunnelBest,score):prev.tunnelBest,
   };
   saveArcadeProgress(next);
   return next;
  });
  showToast(`🏆 Victory! Earned ${badge} + ${coins} coins!`);
 },[showToast]);

 const awardCoins=(coins:number,badge?:string)=>{
  setArcadeProgress(prev=>{
   const next={...prev,coins:prev.coins+coins,badges:badge&&!prev.badges.includes(badge)?[...prev.badges,badge]:prev.badges};
   saveArcadeProgress(next);return next;
  });
 };
 const onBellHit=(idx:number)=>{
  christmasAudio.playBell(idx,-52,3);
  setBellState(prev=>{
   const song=bellSongs[prev.songIdx];
   const ok=song.notes[prev.step]===idx;
   if(ok&&prev.step+1>=song.notes.length){
    christmasAudio.playCelebrate();
    awardCoins(50,'Bell Virtuoso');
    setHeldItem('bell');
    showToast(`🔔 Bravo! Played ${song.name}! +50 coins & Bell Virtuoso!`);
    return {songIdx:(prev.songIdx+1)%bellSongs.length,step:0,streak:prev.streak+1,completed:prev.completed+1,activeBell:idx,lastHitAt:Date.now()};
   }
   return {...prev,step:ok?prev.step+1:0,streak:ok?prev.streak+1:0,activeBell:idx,lastHitAt:Date.now()};
  });
 };
 const openPlayableWorld=(wid:'cocoa'|'ginger'|'scarf'|'bells'|'workshop'|'church'|'cavern'|'chapel')=>{
  setArcadeMode(null);setObbyActive(false);setDrivingId(null);setRide(null);setSeated(false);
  setActiveInterior(null);setCastleInside(false);setDiscovery(null);
  setChurchInside(wid==='church');
  setWorkshopInside(wid==='workshop');
  setUndergroundInside(wid==='cavern');
  setChapelInside(wid==='chapel');
  setActiveShop(wid==='cocoa'||wid==='ginger'||wid==='scarf'||wid==='bells'?wid:null);
  christmasAudio.playCelebrate();
 };

 const handleArcadeSound=useCallback((kind:'shoot'|'hit'|'hurt'|'pickup'|'win')=>{
  if(kind==='shoot')christmasAudio.playSnowball(false);
  else if(kind==='hit')christmasAudio.playSnowball(true);
  else if(kind==='hurt')christmasAudio.playBell(0,0,0);
  else if(kind==='pickup')christmasAudio.playStarCollect();
  else christmasAudio.playCelebrate();
 },[]);

 const openVillageDestination=(destination:'tree'|'factory'|'church'|'chapel'|'cavern')=>{
  const [zone,action]={
   tree:['plaza','grand-tree'],factory:['workshop','workshop-enter'],church:['church','church-enter'],
   chapel:['chapel','chapel-enter'],cavern:['tunnel','cavern-enter'],
  }[destination];
  handleTeleport(villageZones.find(item=>item.id===zone)!);
  if(destination==='church')teleportRef.current=[44,-39.5,0];
  if(destination==='chapel')teleportRef.current=[98,-12,0];
  if(destination==='factory')teleportRef.current=[0,-44.3,0];
  activate(action);
  if(destination==='factory')setPanel('factory');
 };
 const openSleighCourse=()=>{
  arcadeExit.current=undergroundInside?cavernExit.current:[-24.8,13.3,0];
  setPanel('sleigh');
 };
 const finishArcade=(scenicExit=false)=>{
  if(scenicExit)teleportRef.current=[99.2,-42,Math.PI];
  else if(arcadeExit.current)teleportRef.current=arcadeExit.current;
  resetArcadeInput();
  arcadeExit.current=null;
  setArcadeMode(null);setArcadeHud(null);
 };
 const railHere=railStation(rail.stoppedAt),railNext=railStation(rail.next);
 const exitCurrentInterior=()=>passenger?leaveTrain():castleInside?activate('exit-castle'):churchInside?activate('exit-church'):
  workshopInside?activate('exit-workshop'):undergroundInside?activate('exit-cavern'):chapelInside?activate('exit-chapel'):
  activeShop?activate('exit-shop'):discovery?leaveDiscovery():enterHouse(null);
 const joinProcession=()=>{
  if(processionLantern){setProcessionLantern(false);closePanel();return;}
  if(ceremony?.id!=='procession')return;
  const [gather,walk]=christmasCeremonies.procession.cues;
  const elapsed=(performance.now()-ceremony.started)/1000;
  const {x,z,yaw}=processionPosition((elapsed-gather.duration)/walk.duration);
  const point=resolveCollisions(x-2.5,z+2,.65);
  handleTeleport(villageZones[0]);
  teleportRef.current=[point.x,point.z,yaw];
  setProcessionLantern(true);
 };
 const visitMaribel=()=>{
  handleTeleport(villageZones.find(zone=>zone.id==='market')!);
  const approach=resolveCollisions(maribel.x+1.5,maribel.z+.5,.65);
  teleportRef.current=[approach.x,approach.z,-Math.PI/2];
 };
 const receiveCocoa=()=>{setHeldItem('cocoa');triggerEmote('sip');showToast('The lounge attendant serves a mug of hot chocolate.');};
 const speakConductor=()=>showToast(`Conductor · ${railHere?'We are at '+railHere.label:'Our next stop is '+railNext?.label}.`);
 const seatPassenger=()=>setPassenger(previous=>previous?{...previous,seated:!previous.seated}:previous);

 return <div id={active?'main':undefined} className="cv-root" data-quiet={quietView||undefined} inert={!active} style={{visibility:active?undefined:'hidden'}}>
  <div ref={canvasWrapRef} className="cv-canvas" style={{filter:filterCss}}>
   <Canvas frameloop={active?'always':'never'} camera={{position:[0,6,30],fov:55,near:.12,far:300}} dpr={dpr} gl={{antialias:quality!=='low',preserveDrawingBuffer:true}}>
    {arcadeMode==='liminal'?<LiminalTrainGame avatar={avatar} controlsPaused={controlsPaused||!active} inputRef={arcadeInputRef} runKey={arcadeRunKey} onHud={setArcadeHud} onWin={(c,b,sc)=>handleArcadeWin('liminal',c,b,sc)} onSound={handleArcadeSound}/>:
     arcadeMode==='train'?<MonsterTrainDefense avatar={avatar} controlsPaused={controlsPaused||!active} inputRef={arcadeInputRef} runKey={arcadeRunKey} onHud={setArcadeHud} onWin={(c,b,sc)=>handleArcadeWin('train',c,b,sc)} onSound={handleArcadeSound}/>:
     arcadeMode==='arena'?<ToyboxArenaGame avatar={avatar} controlsPaused={controlsPaused||!active} inputRef={arcadeInputRef} runKey={arcadeRunKey} onHud={setArcadeHud} onWin={(c,b,sc)=>handleArcadeWin('arena',c,b,sc)} onSound={handleArcadeSound}/>:
     arcadeMode==='yard'?<WorkshopYardGame key={arcadeRunKey} controlsPaused={controlsPaused||sleighPaused||!active} inputRef={arcadeInputRef} onHud={setArcadeHud} onSound={handleArcadeSound}/>:
     arcadeMode==='tunnel'?<SleighTunnelGame key={arcadeRunKey} avatar={avatar} controlsPaused={controlsPaused||!active} inputRef={arcadeInputRef} runKey={arcadeRunKey}
      mode={sleighMode} paused={sleighPaused} epoch={epoch} onHud={setArcadeHud} onWin={(c,b,sc)=>handleArcadeWin('tunnel',c,b,sc)} onSound={handleArcadeSound}
      onRecord={(seconds,score)=>updateV6(save=>{
       const previous=save.records[sleighMode];
       return {...save,records:{...save.records,[sleighMode]:{
        seconds:Math.min(seconds,previous?.seconds??Infinity),score:Math.max(score,previous?.score??0),
       }}};
      })}/>:
    <ChristmasSceneContent
     avatar={avatar}
     emote={emote}
     progress={progress}
     quality={quality}
     activeInterior={activeInterior}
     vehicles={vehiclesRef.current}
     drivingId={drivingId}
     raceActive={raceActive}
     raceCheckpoint={raceCheckpoint}
     snowballs={snowballsRef.current}
     bursts={burstsRef.current}
     onInteract={onSceneAction}
     onToggleInterior={enterHouse}
     playerRef={playerRef}
     teleportRef={teleportRef}
     onHudTick={onHudTick}
     onRacePass={handleRacePass}
     onSnowballHit={handleSnowballHit}
     onFxRemoved={bumpFx}
     onMoveUpdate={onMoveUpdate}
     onOpenInteriorGift={()=>activate('gift-house')}
     photoMode={photoMode}
     photo={photo} controlsPaused={controlsPaused||(!passenger&&!!panel&&panel!=='tree')||!!studioOpen||!active} adaptive={qualityHint==='auto'} onAdaptiveQuality={setQuality} time={time} discovery={discovery}
     ride={ride} fox={fox} fed={fed} lights={lights} seated={seated} toyRunning={toyRunning} heldItem={processionLantern?'lantern':heldItem} carried={carried}
     onEndRide={endRide} onCollectDiscovery={collectDiscovery} onLanding={land}
     timeMode={timeMode}
     weatherMode={weatherMode}
     firstPerson={firstPerson}
     castleInside={castleInside}
     castleGift={progress.keepsakes.includes('castle-crown')}
     activeCinematic={activeCinematic}
     onExitCastle={()=>setCastleInside(false)}
     onCollectCastleGift={()=>{
      updateProgress(p=>({...p,keepsakes:addUnique(p.keepsakes,'castle-crown')}));
      christmasAudio.playGiftOpen();
      showToast('👑 Found the Royal North Star Crown in Santa\'s Castle!');
     }}
     churchInside={churchInside}
     onEnterChurch={()=>activate('church-enter')}
     onExitChurch={()=>activate('exit-church')}
     onRingChurchBell={()=>setPanel('music')} onPlayBell={ringBell}
     candleColors={candleColors} bellStrikes={bellStrikes} onLightCandle={openCandle}
     reflection={reflection} reflecting={panel==='reflection'} quietView={quietView}
     treeEditing={panel==='tree'} treeRotation={treeRotation} treePlacements={v6.tree}
     treeSelected={treeSelected} onTreeSlot={chooseTreeSlot}
     railEpoch={epoch} passenger={passenger} onPassengerSeat={seatPassenger} onConductor={speakConductor}
     factoryDraft={v6.draft} factoryTesting={factoryTest} dispatchAnimation={dispatchAnimation} cargoColors={cargoColors}
     ceremonyKind={cue?.kind??null} ceremonyId={ceremony?.id??null}
     ceremonyStarted={ceremony?.started??0}
     workshopInside={workshopInside}
     onEnterWorkshop={()=>activate('workshop-enter')}
     onExitWorkshop={()=>activate('exit-workshop')}
     onOpenWorkshopBench={()=>setPanel('factory')}
     onToggleConveyor={()=>setToyRunning(value=>!value)}
     undergroundInside={undergroundInside}
     onEnterCavern={()=>activate('cavern-enter')}
     onNorthCavern={()=>activate('cavern-north')}
     onNorthSleigh={()=>activate('sleigh-north')}
     onExitCavern={()=>activate('exit-cavern')}
     onMountainExit={()=>{closePanel();setUndergroundInside(false);teleportRef.current=[99.2,-42,Math.PI];}}
     cavernSecret={progress.keepsakes.includes('cavern-present')}
     onCollectCavernSecret={()=>{
      updateProgress(p=>({...p,keepsakes:addUnique(p.keepsakes,'cavern-present')}));
      christmasAudio.playGiftOpen();
      showToast('Discovered the Crystal Cavern Secret Present.');
     }}
     chapelInside={chapelInside}
     onEnterChapel={()=>activate('chapel-enter')}
     onExitChapel={()=>activate('exit-chapel')}
     activeShop={activeShop}
     onExitShop={()=>setActiveShop(null)}
     cocoaState={cocoaState}
     gingerState={gingerState}
     scarfState={scarfState}
     bellState={bellState}
     onShopTap={(sid,bellIdx)=>{
      if(sid==='cocoa'){setCocoaState(p=>({...p,toppings:p.toppings.includes('cream')?p.toppings:[...p.toppings,'cream']}));christmasAudio.playBell(3,-39,-15);}
      else if(sid==='ginger'){setGingerState(p=>({...p,toppings:p.toppings.includes('gumdrops')?p.toppings:[...p.toppings,'gumdrops']}));christmasAudio.playBell(4,-39,3);}
      else if(sid==='scarf'){setScarfState(p=>({...p,rows:Math.min(3,p.rows+1)}));christmasAudio.playBell(2,-52,-15);}
      else if(sid==='bells'&&bellIdx!==undefined){onBellHit(bellIdx);}
     }}
     housePuzzleSolved={housePuzzleSolved}
     houseGearSteps={houseGears.steps}
     houseGearsSolved={houseGearsSolved}
     houseArtUrl={houseArtUrl}
     houseActiveKey={houseActiveKey}
     houseTargetKey={houseFreePlay?-1:(villaSongs[houseSongIdx%villaSongs.length].notes[houseSongStep]??-1)}
     houseSecretFound={!!(activeInterior&&houseMetaMap[activeInterior.id]&&houseProgress.secretsFound.includes(houseMetaMap[activeInterior.id].secretId))}
     onHouseRotateGear={handleHouseRotateGear}
     onHousePressKey={handleHousePressKey}
     onHouseFindSecret={handleHouseFindSecret}
     onShopAction={sid=>{
      handleInteract('stall:'+sid);
      if(sid==='cocoa')setHeldItem('cocoa');
      else if(sid==='scarf')updateAvatar({...avatar,scarf:'red'});
      else if(sid==='bells')setHeldItem('bell');
     }}
     onStartCinematic={cid=>{
      setActiveCinematic({id:cid,started:Date.now()});
      christmasAudio.playCelebrate();
      showToast(`${cinematicMeta[cid].icon} ${cinematicMeta[cid].title}`);
     }}
     onEndCinematic={()=>setActiveCinematic(null)}
     obbyActive={obbyActive}
     obbyProgress={obbyProgress}
     obbyYRef={obbyYRef}
     fragileStateRef={fragileStateRef}
     onStartObby={startObby}
     onObbyCheckpoint={handleObbyCheckpoint}
     onObbyCoin={handleObbyCoin}
     onObbyFall={handleObbyFall}
     onObbyBounce={handleObbyBounce}
     friends={friends}
     treeDesign={treeDesign}
     trainTurbo={trainTurbo}
     onEnterTunnel={openSleighCourse}
     chaosEnabled={chaosEnabled}
     complicationsRef={complicationsRef}
     onChaosEvent={(msg,burst,coins,sound)=>{
      if(burst)spawnBurst(burst.x,burst.y,burst.z,burst.color);
      if(coins>0)awardCoins(coins);
      if(sound==='boost'||sound==='bounce'||sound==='star')christmasAudio.playStarCollect();
      else if(sound==='event')christmasAudio.playCelebrate();
      else if(sound==='bonk')christmasAudio.playSnowball(true);
      if(msg)showToast(msg);
      const now=performance.now();
      if(now-lastChaosHud.current>120){
       lastChaosHud.current=now;
       const rt=complicationsRef.current;
       setChaosHud({score:rt.score,combo:rt.combo,event:rt.event});
      }
     }}
     onSpriteHit={(x,y,z)=>{
      spawnBurst(x,y,z,'#c084fc');
      christmasAudio.playSnowball(true);
      awardCoins(15,'Sprite Bonker');
      showToast('🎯 Bonked a Frost Sprite! +15 Coins & +60 pts!');
      const rt=complicationsRef.current;
      setChaosHud({score:rt.score,combo:rt.combo,event:rt.event});
     }}
    />}
   </Canvas>
  </div>

  <ChristmasVillageHUD
   hud={hud}
   prompt={panel||passenger||arcadeMode?null:prompt}
   interiorMovement={!!passenger&&!passenger.scenic||churchInside||chapelInside||workshopInside||undergroundInside}
   toast={toast}
   avatar={avatar}
   emote={emote}
   progress={progress}
   unlockedCount={unlockedCount}
   audioSettings={audioSettings}
   audioReady={audioReady}
   quality={qualityHint}
   photoMode={photoMode}
   photo={photo}
   discovery={discovery}
   ride={ride?.type??null}
   onControlsPaused={setControlsPaused}
   raceActive={raceActive}
   raceCheckpoint={raceCheckpoint}
   activeInterior={activeInterior}
   interiorOverlay={passenger?{title:'North Star Express',subtitle:railHere?`At ${railHere.label}`:`Next ${railNext?.label??'station'}`,icon:'🚂'}:churchInside?{title:'St. Nicholas Cathedral',subtitle:'Ribbed Nave · Nativity · Votive Candles',icon:'⛪'}:workshopInside?{title:"Santa's Toy Factory",subtitle:'8 Rooms · Conveyor · Mini Train · Dispatch',icon:'🧸'}:undergroundInside?{title:'Underground Crystal Caverns',subtitle:'Frozen Waterfall · Viaduct · Secret Vault',icon:'💎'}:chapelInside?{title:'Silverglass Mountain Chapel',subtitle:'Alpine Sanctuary Overlooking the Valley',icon:'⛰️'}:castleInside?{title:"Santa's Castle Grand Hall",subtitle:'Royal Palace · Find the Crown',icon:'🏰'}:activeShop?{title:marketStalls.find(s=>s.id===activeShop)?.name??'Market Shop',subtitle:'Interactive Shop Interior',icon:marketStalls.find(s=>s.id===activeShop)?.icon??'🛍️'}:null}
   obbyActive={obbyActive}
   obbyProgress={obbyProgress}
   obbyElapsedMs={obbyElapsedMs}
   arcadeMode={arcadeMode}
   arcadeHud={arcadeHud}
   arcadeProgress={arcadeProgress}
   onStartArcade={startArcade}
   onExitArcade={()=>finishArcade()}
   onScenicArcadeExit={()=>finishArcade(true)}
   arcadePaused={sleighPaused}
   onPauseArcade={()=>{resetArcadeInput();setSleighPaused(value=>!value);}}
   onReplayArcade={()=>{resetArcadeInput();setSleighPaused(false);setArcadeHud(null);setArcadeRunKey(k=>k+1);}}
   onArcadeInput={(patch)=>{Object.assign(arcadeInputRef.current,patch);}}
   trainTurbo={trainTurbo}
   onToggleTrainTurbo={()=>{setTrainTurbo(v=>{const next=!v;showToast(next?'⚡ Polar Express Turbo 2× ON!':'🚂 Polar Express Normal Speed');christmasAudio.playHorn('sleigh');return next;});}}
   onTrainWhistle={()=>{christmasAudio.playHorn('sleigh');christmasAudio.playBell(4,playerRef.current.x,playerRef.current.z);showToast('🎺 Choo-choo! All aboard the Polar Express!');}}
   onOpenTreeStudio={()=>setStudioOpen('tree')}
   onOpenWorkshopStudio={()=>setStudioOpen('workshop')}
   onOpenWorld={openPlayableWorld}
   chaosHud={{enabled:chaosEnabled,score:chaosHud.score,combo:chaosHud.combo,eventLabel:mysteryEventMeta[chaosHud.event as keyof typeof mysteryEventMeta]?.label??''}}
   onToggleChaos={()=>setChaosEnabled(v=>{const next=!v;showToast(next?'🎭 Chaos Mode ON: snowballs, wind, sprites & events!':'🌿 Chill Mode: peaceful village stroll (boosts stay!)');return next;})}
   onStartObby={startObby}
   onExitObby={exitObby}
   onResetObby={()=>{
    const fresh={currentLevel:1,unlockedLevel:1,completedLevels:[],coins:0,collectedCoins:[],badges:[],falls:0,bestTotalMs:null,champion:false};
    updateObbyProgress(()=>fresh);
    if(obbyActive)startObby(1);
    else showToast('Obby progress reset.');
   }}
   roomCode={roomCode}
   friendName={friendName}
   friends={friends}
   onSetRoomCode={updateRoomCode}
   onCreateRoom={createRoom}
   onSetFriendName={name=>{
    const clean=name.slice(0,24);
    setFriendName(clean);
    if(typeof window!=='undefined')try{localStorage.setItem('wonderlaand-guest-name',clean);}catch{}
   }}
   onCopyInviteLink={copyInviteLink}
   onExit={onExit}
   onUpdateAvatar={updateAvatar}
   onEmote={triggerEmote}
   onSpawnVehicle={spawnAndRideVehicle}
   onExitVehicle={stopDriving}
   onHorn={()=>{const v=vehiclesRef.current.find(i=>i.id===drivingId);christmasAudio.playHorn(v?getVehicleById(v.type).soundProfile:'sleigh');}}
   onThrowSnowball={throwSnowball}
   onStartRace={()=>{setActiveInterior(null);setDiscovery(null);setRide(null);setSeated(false);teleportRef.current=[raceCheckpoints[0].x,raceCheckpoints[0].z,raceCheckpoints[0].yaw+Math.PI];activate('start-race');}}
   onTeleport={handleTeleport}
   onInteractPrompt={()=>{if(prompt)activate(prompt.id);}}
   onUpdateAudio={updateAudio}
   onEnableAudio={()=>void ensureAudio()}
   onQualityChange={next=>{
    setQualityHint(next);
    setQuality(next==='auto'?(window.matchMedia('(pointer: coarse)').matches?'low':'medium'):next);
   }}
   onTogglePhotoMode={()=>setPhotoMode(p=>!p)}
   onPhotoChange={setPhoto}
   onCapturePhoto={capturePhoto}
   onTouchDrive={(fwd,strafe)=>{touchDrive.fwd=fwd;touchDrive.strafe=strafe;}}
   onFlightClimb={climb=>{flightTouch.climb=climb;}}
   onExitInterior={exitCurrentInterior}
   onJump={()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:' '}))}
   timeMode={timeMode}
   weatherMode={weatherMode}
   firstPerson={firstPerson}
   activeCinematic={activeCinematic?.id??null}
   onTimeModeChange={mode=>{setTimeMode(mode);saveV3Env(mode,weatherMode);}}
   onWeatherModeChange={mode=>{setWeatherMode(mode);saveV3Env(timeMode,mode);}}
   onToggleFirstPerson={()=>setFirstPerson(v=>!v)}
   onStartCinematic={cid=>{
    setCastleInside(false);setActiveInterior(null);setDiscovery(null);
    setActiveCinematic({id:cid,started:Date.now()});
    christmasAudio.playCelebrate();
    showToast(`${cinematicMeta[cid].icon} ${cinematicMeta[cid].title}`);
   }}
   onSkipCinematic={()=>setActiveCinematic(null)}
  />
  {!panel&&!controlsPaused&&!studioOpen&&!photoMode&&!arcadeMode&&!obbyActive&&!passenger&&
   <button type="button" className="cv-chip cv-v6-launch" onClick={()=>setPanel('guide')}>Village activities</button>}
  {!panel&&!controlsPaused&&!photoMode&&!arcadeMode&&<div className="cv-v6-actions">
   {workshopInside&&<><Chip action={()=>setPanel('factory')}>{v6.draft?'Resume toy':'Start a toy'}</Chip><Chip action={()=>startArcade('yard')}>Drive the yard engine</Chip></>}
   {(churchInside||chapelInside)&&<>
    {churchInside?<><Chip action={()=>openCandle('west')}>West candles</Chip><Chip action={()=>openCandle('east')}>East candles</Chip></>:<Chip action={()=>openCandle('chapel')}>Chapel candles</Chip>}
    <Chip action={()=>setPanel('reflection')}>Prayer and reflection</Chip>
    {churchInside&&<><Chip action={()=>setPanel('music')}>Bell tower and organ</Chip><Chip action={()=>setPanel('events')}>Cathedral services</Chip></>}
   </>}
   {undergroundInside&&<Chip action={openSleighCourse}>Magical sleigh course</Chip>}
   {passenger&&<Chip action={()=>setPanel('rail')}>Passenger controls</Chip>}
  </div>}
  {panel&&!controlsPaused&&<>
   {panel==='guide'&&<ActivityPanel title="Village activities" onClose={closePanel}>
    <Chips>
     <Chip action={()=>openVillageDestination('tree')}>Decorate the grand tree</Chip>
     <Chip action={()=>openVillageDestination('factory')}>Santa’s Toy Factory</Chip>
     <Chip action={()=>{setStationVisit(null);setPanel('rail');}}>North Star railway</Chip>
     <Chip action={()=>openVillageDestination('cavern')}>City tunnel and caverns</Chip>
     <Chip action={()=>openVillageDestination('church')}>Visit St. Nicholas Cathedral</Chip>
     <Chip action={()=>openVillageDestination('chapel')}>Visit the Mountain Chapel</Chip>
     <Chip action={()=>setPanel('events')}>Christmas events</Chip>
    </Chips>
    {v6.gifts.some(gift=>gift.state==='unloaded')&&<Chip action={visitMaribel}>Take the gifts to Maribel</Chip>}
   </ActivityPanel>}
   {panel==='tree'&&<ActivityPanel title="Grand Christmas tree" onClose={closePanel}>
    <p>Choose a decoration, then tap an attachment point on the tree. You can also select a point below.</p>
    <OrnamentInventory kind={treeKind} color={treeColor} setKind={kind=>{setTreeKind(kind);setTreeMode('place');}} setColor={setTreeColor}/>
    <Chips>
     <Chip action={()=>setTreeRotation(value=>value-Math.PI/4)}>Rotate left</Chip><Chip action={()=>setTreeRotation(value=>value+Math.PI/4)}>Rotate right</Chip>
     {(['place','move','remove'] as const).map(mode=><Chip key={mode} pressed={treeMode===mode} action={()=>{setTreeMode(mode);setTreeSelected(null);}}>{mode}</Chip>)}
     <Chip disabled={!treeUndo.length} action={()=>{
      const previous=treeUndo.at(-1);if(!previous)return;
      updateV6(save=>({...save,tree:previous}));setTreeUndo(history=>history.slice(0,-1));setTreeSelected(null);
     }}>Undo</Chip>
    </Chips>
    <label>Attachment point <select aria-label="Attachment point" value="" onChange={event=>chooseTreeSlot(event.target.value)}>
     <option value="" disabled>Choose a point</option>
     {treeSlots.map(slot=><option key={slot} value={slot}>{slot.replace('-', ' ')}{v6.tree[slot]===null?' · empty':v6.tree[slot]?` · ${v6.tree[slot].kind}`:''}</option>)}
    </select></label>
    {treeMode==='move'&&<p role="status">{treeSelected?'Select a destination for '+treeSelected+'.':'Select an ornament you placed to move it.'}</p>}
    <label>Fairy light pattern <select value={treeDesign.lights} onChange={event=>{
     const next={...treeDesign,lights:event.target.value as TreeDesign['lights']};setTreeDesign(next);saveTreeDesign(next);
    }}><option value="warm">Warm glow</option><option value="aurora">Aurora</option><option value="chase">Chase</option><option value="sparkle">Sparkle</option></select></label>
    <Chip action={()=>{closePanel();startCeremony('tree');}}>Start tree lighting ceremony</Chip>
   </ActivityPanel>}
   {panel==='factory'&&<ActivityPanel title="Santa’s Toy Factory" onClose={closePanel}>
    <FactoryControls draft={v6.draft} change={changeDraft} onFinish={finishToy} gifts={v6.gifts} onQueue={id=>moveGift('queue',null,id)} onDepot={()=>visitStation('train')}
     onTest={(name,complete)=>{
      window.clearTimeout(factoryTimer.current);setFactoryTest(true);triggerEmote('wave');christmasAudio.playBell(2,0,-48);
      factoryTimer.current=window.setTimeout(()=>{complete();setFactoryTest(false);showToast(name+' passed.');},name.includes('lap')?2800:1500);
     }}/>
   </ActivityPanel>}
   {panel==='rail'&&<ActivityPanel title={passenger?'North Star Express · Passenger':'North Star Express · Route'} onClose={closePanel}>
    <p className="cv-v6-status" aria-live="polite">{railHere?`At ${railHere.label} · departs in ${Math.ceil(rail.seconds)}s`:`Next stop ${railNext?.label??''} · ${Math.ceil(rail.seconds)}s`}</p>
    {passenger?<>
     <p>{passenger.car===2?'Starlight Passenger Coach':passenger.car===3?'Hot Chocolate Lounge':'Observation Car'}</p>
     <Chips>
      <Chip pressed={passenger.seated} action={seatPassenger}>{passenger.seated?'Stand up':'Take a seat'}</Chip>
      <Chip pressed={passenger.scenic} action={()=>setPassenger({...passenger,scenic:!passenger.scenic})}>{passenger.scenic?'Cabin view':'Cinematic view'}</Chip>
      <Chip action={speakConductor}>Talk to conductor</Chip>
      <Chip action={()=>christmasAudio.playHorn('sleigh')}>Sound the whistle</Chip>
     </Chips>
     <Chips>{[2,3,5].map(car=><Chip key={car} pressed={passenger.car===car} action={()=>setPassenger({car,seated:false,scenic:false})}>
      {car===2?'Coach':car===3?'Cocoa lounge':'Observation car'}
     </Chip>)}</Chips>
     {passenger.car===3&&<Chips><Chip action={receiveCocoa}>Hot chocolate</Chip><Chip action={()=>{christmasAudio.playGiftOpen();showToast('The attendant offers a Christmas cookie.');}}>Christmas cookie</Chip></Chips>}
     <p>Use WASD, arrows, or touch controls to walk the aisle.</p>
     {rail.stoppedAt==='train-market'&&v6.gifts.some(gift=>gift.state==='cargo')&&<Chip action={()=>moveGift('unload','train-market')}>Unload gifts for Maribel</Chip>}
     <Chip action={leaveTrain}>{railHere?'Disembark at '+railHere.label:exitRequested?'Cancel next-stop exit':'Disembark at next station'}</Chip>
    </>:<>
     {stationVisit&&<p>{railStation(stationVisit)?.label}{stationWait&&rail.stoppedAt!==stationVisit?
     ' · boards in '+Math.ceil(christmasRailway.untilStop(stationVisit,trainSeconds(epoch))??0)+'s':''}</p>}
     {stationVisit&&<Chip action={()=>stationWait?setStationWait(null):boardTrain(stationVisit)}>
      {stationWait?'Cancel boarding request':rail.stoppedAt===stationVisit?'Board North Star Express':'Wait for North Star Express'}
     </Chip>}
     {stationVisit==='train'&&<>
      <p>{v6.gifts.filter(gift=>gift.state==='queued').length} gifts waiting · {cargoColors.length} loaded on the train</p>
      <Chip action={()=>startArcade('yard')}>Drive the yard engine</Chip>
     </>}
     {stationVisit==='train-market'&&v6.gifts.some(gift=>gift.state==='unloaded')&&<Chip action={visitMaribel}>Visit Maribel to deliver gifts</Chip>}
     <details open={!stationVisit}><summary>Stations in route order</summary>
      <ol>{christmasRailway.stops.map(stop=><li key={stop.id}><Chip action={()=>visitStation(stop.id)}>{stop.label}</Chip></li>)}</ol>
     </details>
    </>}
   </ActivityPanel>}
   {panel==='candle'&&<ActivityPanel title={candleStation==='chapel'?'Mountain Chapel candles':candleStation==='east'?'East votive candles':'West votive candles'} onClose={closePanel}>
    <CandleControls key={candleStation} station={candleStation} sacred={sacred} onPlace={(slot,candle)=>{
     updateSacred(previous=>({...previous,candles:{...previous.candles,[candleStation]:{...previous.candles[candleStation],[slot]:candle}}}));
    }} onRemove={slot=>updateSacred(previous=>{
     const station={...previous.candles[candleStation]};delete station[slot];
     return {...previous,candles:{...previous.candles,[candleStation]:station}};
    })}/>
   </ActivityPanel>}
   {panel==='reflection'&&<ActivityPanel title="Prayer and reflection" onClose={closePanel}>
    <Chip pressed={quietView} action={()=>setQuietView(value=>!value)}>Quiet camera</Chip>
    <ReflectionControls prayer={sacred.prayer} onSave={prayer=>{if(updateSacred(previous=>({...previous,prayer})))showToast('Private reflection saved on this browser.');}}
     pose={reflection} onPose={setReflection} volume={audioSettings.music} onVolume={music=>updateAudio({...audioSettings,music})}/>
   </ActivityPanel>}
   {panel==='music'&&<ActivityPanel title="Cathedral bells and pipe organ" onClose={closePanel}>
    <h3>Carillon ropes</h3>
    <Chips>{[0,1,2,3].map(note=><Chip key={note} action={()=>ringBell(note)}>Ring bell {note+1}</Chip>)}</Chips>
    <Chip action={()=>{closePanel();setActiveCinematic({id:'bell-tower-view',started:Date.now()});setChurchInside(false);}}>View from the bell tower</Chip>
    <h3>Pipe organ</h3>
    <Chips>{['C','D','E','F','G','A','B','High C'].map((note,i)=><Chip key={note} action={()=>christmasAudio.playOrgan([60,62,64,65,67,69,71,72][i])}>{note}</Chip>)}</Chips>
    <Chip action={()=>{closePanel();if(!churchInside)activate('church-enter');startCeremony('choir');}}>Hear Silent Night</Chip>
   </ActivityPanel>}
   {panel==='events'&&<ActivityPanel title="Christmas events" onClose={closePanel}>
    <Chips>
     <Chip action={()=>{openVillageDestination('church');closePanel();startCeremony('service');}}>Start Christmas service</Chip>
     <Chip action={()=>{openVillageDestination('church');closePanel();startCeremony('choir');}}>Listen to the choir</Chip>
     <Chip action={()=>{openVillageDestination('church');closePanel();startCeremony('vigil');}}>Join Christmas Eve vigil</Chip>
     <Chip action={()=>{handleTeleport(villageZones[0]);startCeremony('procession');}}>Start candlelight procession</Chip>
    </Chips>
    {ceremony?.id==='procession'&&<Chip action={joinProcession}>{processionLantern?'Return lantern':'Join with a lantern'}</Chip>}
    {ceremony&&<Chip action={()=>{setCeremony(null);setProcessionLantern(false);closePanel();}}>End this event</Chip>}
    {eventComplete&&<p>{eventComplete}</p>}
   </ActivityPanel>}
   {panel==='sleigh'&&<ActivityPanel title="Magical sleigh course" onClose={closePanel}>
    <p>Follow the crystal lanes and collect gifts. Green gates save your checkpoint.</p>
    <Chips>{(Object.keys(sleighCourses) as SleighMode[]).map(mode=><Chip key={mode} action={()=>startArcade('tunnel',mode)}>{sleighCourses[mode].label}</Chip>)}</Chips>
    <Chip action={()=>{if(!undergroundInside)openVillageDestination('cavern');else closePanel();}}>Explore the caverns freely</Chip>
    {Object.entries(v6.records).length>0&&<details><summary>Personal bests</summary><ul>
     {(Object.keys(sleighCourses) as SleighMode[]).map(mode=>{
      const best=v6.records[mode];
      return best&&<li key={mode}>{sleighCourses[mode].label} · {best.seconds.toFixed(1)}s · {best.score} pts</li>;
     })}
    </ul></details>}
   </ActivityPanel>}
  </>}
  {cue&&ceremonyVisible&&!quietView&&
   <div className="cv-v6-caption" role="status"><strong>{cue.title}</strong>{cue.text}</div>}
  {ceremony?.id==='procession'&&villageView&&!panel&&!controlsPaused&&<div className="cv-v6-actions">
   <Chip action={joinProcession}>{processionLantern?'Return lantern':'Join with a lantern'}</Chip>
   {cue?.kind==='bells'&&<Chip action={()=>{openVillageDestination('church');startCeremony('service');}}>Enter cathedral for service</Chip>}
  </div>}
  {activeShop&&<InteractiveShopPanel
   shopId={activeShop}
   cocoa={cocoaState}
   ginger={gingerState}
   scarf={scarfState}
   bell={bellState}
   onCocoaChange={setCocoaState}
   onServeCocoa={bonus=>{
    setCocoaState(p=>({...p,frothed:false,frothBonus:false,served:p.served+1}));
    setHeldItem('cocoa');triggerEmote('sip');
    awardCoins(bonus?50:35,'Cocoa Barista');
    christmasAudio.playCelebrate();
    showToast(bonus?'✨ Perfect froth! Served custom cocoa +50 coins!':'☕ Hot cocoa served! +35 coins');
   }}
   onGingerChange={setGingerState}
   onBoxCookie={golden=>{
    setGingerState(p=>({...p,baked:'raw',boxed:p.boxed+1}));
    awardCoins(golden?55:40,'Master Baker');
    christmasAudio.playGiftOpen();
    showToast(golden?'✨ Golden crisp cookie boxed! +55 coins!':'🍪 Cookie boxed & sold! +40 coins');
   }}
   onScarfChange={fn=>{setScarfState(fn);christmasAudio.playBell(1,-52,-15);}}
   onWearScarf={()=>{
    updateAvatar({...avatar,scarf:scarfState.color});
    setScarfState(p=>({...p,rows:0,crafted:p.crafted+1}));
    awardCoins(35,'Village Tailor');
    christmasAudio.playCelebrate();
    showToast('🧣 Woven scarf equipped live on your avatar! +35 coins');
   }}
   onBellHit={onBellHit}
   onNextSong={()=>setBellState(p=>({...p,songIdx:(p.songIdx+1)%bellSongs.length,step:0,streak:0}))}
   onExit={()=>setActiveShop(null)}
  />}
  {activeInterior&&<UniqueHousePanel
   houseId={activeInterior.id}
   houseName={activeInterior.name}
   tiles={houseTiles}
   puzzleMoves={housePuzzleMoves}
   puzzleSolved={housePuzzleSolved}
   selectedTile={houseSelectedTile}
   gearSteps={houseGears.steps}
   gearsSolved={houseGearsSolved}
   songIdx={houseSongIdx}
   songStep={houseSongStep}
   songsWon={houseSongsWon}
   freePlay={houseFreePlay}
   secretFound={!!(houseMetaMap[activeInterior.id]&&houseProgress.secretsFound.includes(houseMetaMap[activeInterior.id].secretId))}
   artDataUrl={houseArtUrl}
   progress={houseProgress}
   onSelectTile={handleHouseSelectTile}
   onShufflePuzzle={()=>{setHouseTiles(generateShuffledTiles());setHousePuzzleMoves(0);setHouseSelectedTile(null);christmasAudio.playBell(1);}}
   onRotateGear={handleHouseRotateGear}
   onResetGears={()=>{setHouseGears(generateGearState());christmasAudio.playBell(1);}}
   onPressKey={handleHousePressKey}
   onNextSong={()=>{setHouseSongIdx(i=>(i+1)%villaSongs.length);setHouseSongStep(0);}}
   onToggleFreePlay={()=>setHouseFreePlay(f=>!f)}
   onSaveArt={url=>{setHouseArtUrl(url);saveHouseArt(url);markHouseComplete('cream','artSaved');christmasAudio.playBell(4);showToast('🎨 Artwork displayed live on the 3D easel!');}}
   onFindSecret={handleHouseFindSecret}
   onExit={()=>enterHouse(null)}
  />}
  {studioOpen==='tree'&&<TreeDecorationModal
   design={treeDesign}
   onChange={next=>{setTreeDesign(next);saveTreeDesign(next);}}
   onComplete={next=>{
    const first=!treeDesign.completed;
    setTreeDesign(next);saveTreeDesign(next);
    updateProgress(p=>({...p,miniTreeStage:4}));
    if(first){
     setArcadeProgress(prev=>{
      const up={...prev,coins:prev.coins+120,badges:prev.badges.includes('Master Decorator')?prev.badges:[...prev.badges,'Master Decorator']};
      saveArcadeProgress(up);return up;
     });
    }
    setStudioOpen(null);
    spawnBurst(-10.5,3.2,8,'#fde047');
    christmasAudio.playCelebrate();
    showToast(first?'🎄 Tree complete! Master Decorator badge + 120 coins!':'🎄 Village Community Tree updated!');
   }}
   onClose={()=>setStudioOpen(null)}
   onChime={n=>christmasAudio.playBell(n,-10.5,8)}
  />}
  {studioOpen==='workshop'&&<ToyWorkshopModal
   progress={workshopProgress}
   onShipToy={(bp:ToyBlueprint)=>{
    const first=!workshopProgress.badgeEarned;
    const next:WorkshopProgress={toysMade:workshopProgress.toysMade+1,lastToy:bp,badgeEarned:true};
    setWorkshopProgress(next);saveWorkshopProgress(next);
    updateProgress(p=>({...p,hasDeliverySack:true}));
    setArcadeProgress(prev=>{
     const up={...prev,coins:prev.coins+60,badges:prev.badges.includes('Master Toymaker')?prev.badges:[...prev.badges,'Master Toymaker']};
     saveArcadeProgress(up);return up;
    });
    spawnBurst(-5.2,1.6,-42.4,'#fde047');
    christmasAudio.playGiftOpen();
    showToast(first?`🧸 Shipped #${next.toysMade}! Master Toymaker badge + 60 coins!`:`🧸 Shipped toy #${next.toysMade} down Santa's chute! +60 coins`);
   }}
   onClose={()=>setStudioOpen(null)}
   onChime={n=>christmasAudio.playBell(n,-5.2,-42.4)}
  />}
 </div>;
}
