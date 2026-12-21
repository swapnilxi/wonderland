'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as T from 'three';
import {
 getObbyPlatformPosition,
 obbyCoins,
 obbyPlatforms,
 type ObbyPlatform,
 type ObbyProgress,
} from './christmas-obby';
import type { Avatar } from './avatar';
import { WardrobeCharacter } from './wardrobe-avatar';

export type FriendPeer={
 visitorId:string;
 name:string;
 x:number;
 y:number;
 z:number;
 yaw:number;
 obbyLevel:number;
 avatar:Avatar;
 updatedAt:number;
};

function makeLabelTexture(text:string){
 const c=document.createElement('canvas');
 c.width=512;c.height=96;
 const ctx=c.getContext('2d')!;
 ctx.fillStyle='rgba(143,21,38,0.88)';
 ctx.beginPath();ctx.roundRect(8,8,496,80,40);ctx.fill();
 ctx.strokeStyle='#fffaf7';ctx.lineWidth=6;ctx.stroke();
 ctx.fillStyle='#fffaf7';ctx.font='bold 40px system-ui,sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(text,256,50,470);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 return t;
}

function NameTag({text}:{text:string}){
 const tex=useMemo(()=>makeLabelTexture(text),[text]);
 useEffect(()=>()=>tex.dispose(),[tex]);
 return <sprite position={[0,2.25,0]} scale={[2.9,.54,1]}>
  <spriteMaterial map={tex} transparent depthTest={false}/>
 </sprite>;
}

/** Renders live friends joining the same Christmas Village room! */
export function RemoteFriends({peers}:{peers:FriendPeer[]}){
 return <group>
  {peers.map(peer=><group key={peer.visitorId} position={[peer.x,peer.y,peer.z]} rotation={[0,peer.yaw+Math.PI,0]}>
   <WardrobeCharacter avatar={peer.avatar} scale={1}/>
   <NameTag text={`${peer.name}${peer.obbyLevel>0?` · Lv${peer.obbyLevel}`:''}`}/>
  </group>)}
 </group>;
}

function ObbyPlatformMesh({
 platform,
 timeRef,
 unlockedLevel,
 fragileState,
 onClick,
}: {
 platform:ObbyPlatform;
 timeRef:RefObject<number>;
 unlockedLevel:number;
 fragileState:RefObject<Map<string,number>>;
 onClick:()=>void;
}){
 const groupRef=useRef<T.Group>(null);
 const sweeperRef=useRef<T.Group>(null);
 const meshRef=useRef<T.Mesh>(null);
 const isCheckpoint=platform.kind==='checkpoint';
 const isGoal=platform.kind==='goal';
 const isBounce=platform.kind==='bounce';
 const isTrain=platform.kind==='train';
 const reached=isCheckpoint&&unlockedLevel>=platform.level;

 useFrame(({clock})=>{
  const t=timeRef.current;
  const pos=getObbyPlatformPosition(platform,t);
  if(groupRef.current)groupRef.current.position.set(pos.x,pos.y,pos.z);
  if(sweeperRef.current&&platform.sweeper){
   sweeperRef.current.rotation.y=t*platform.sweeper.speed+platform.sweeper.phase;
  }
  if(platform.kind==='fragile'&&meshRef.current){
   const hitAt=fragileState.current.get(platform.id);
   if(hitAt===undefined){
    meshRef.current.visible=true;
    meshRef.current.position.set(0,0,0);
   }else{
    const age=t-hitAt;
    if(age<1.15){
     meshRef.current.visible=true;
     meshRef.current.position.set(Math.sin(clock.elapsedTime*55)*.08,-age*.12,0);
    }else if(age<3.8){
     meshRef.current.visible=false;
    }else{
     fragileState.current.delete(platform.id);
     meshRef.current.visible=true;
     meshRef.current.position.set(0,0,0);
    }
   }
  }
 });

 const baseColor=isCheckpoint?(reached?'#16a34a':platform.color):platform.color;
 const emissiveColor=isGoal?'#f59e0b':isBounce?'#06b6d4':isCheckpoint&&reached?'#22c55e':platform.kind==='fragile'?'#38bdf8':'#000000';
 const emissiveIntensity=isGoal?.55:isBounce?.85:isCheckpoint&&reached?.65:platform.kind==='fragile'?.25:0;

 return <group ref={groupRef} position={[platform.x,platform.y,platform.z]} onClick={e=>{e.stopPropagation();onClick();}}>
  <mesh ref={meshRef}>
   <boxGeometry args={[platform.w,platform.h,platform.d]}/>
   <meshStandardMaterial
    color={baseColor}
    emissive={emissiveColor}
    emissiveIntensity={emissiveIntensity}
    roughness={platform.kind==='fragile'?.18:.55}
    transparent={platform.kind==='fragile'}
    opacity={platform.kind==='fragile'?.84:1}
   />
  </mesh>
  {/* Accent top trim border */}
  {platform.accent&&<mesh position={[0,platform.h*.5+.02,0]}>
   <boxGeometry args={[platform.w+.08,.08,platform.d+.08]}/>
   <meshStandardMaterial color={isCheckpoint&&reached?'#bbf7d0':platform.accent} roughness={.4}/>
  </mesh>}
  {/* Polar Express roof vents & golden side stripe */}
  {isTrain&&<>
   <mesh position={[0,0,platform.d*.5+.03]}><boxGeometry args={[platform.w,.18,.08]}/><meshStandardMaterial color="#fde68a" metalness={.7}/></mesh>
   <mesh position={[0,0,-platform.d*.5-.03]}><boxGeometry args={[platform.w,.18,.08]}/><meshStandardMaterial color="#fde68a" metalness={.7}/></mesh>
   <mesh position={[0,platform.h*.5+.12,0]}><boxGeometry args={[platform.w*.85,.12,platform.d*.75]}/><meshStandardMaterial color="#fffaf7" roughness={.9}/></mesh>
  </>}
  {/* Bounce pad glowing trampoline rings */}
  {isBounce&&<mesh position={[0,platform.h*.5+.09,0]} rotation={[-Math.PI/2,0,0]}>
   <torusGeometry args={[1.05,.12,8,20]}/><meshBasicMaterial color="#e0f2fe"/>
  </mesh>}
  {/* Checkpoint beacon pillar + floating level badge */}
  {isCheckpoint&&<group position={[0,platform.h*.5,0]}>
   <mesh position={[0,2.8,0]}><cylinderGeometry args={[.07,.07,5.6,8]}/><meshBasicMaterial color={reached?'#4ade80':'#fde68a'} transparent opacity={reached?.14:.08} depthWrite={false}/></mesh>
   <mesh position={[0,5.6,0]}><octahedronGeometry args={[.42]}/><meshStandardMaterial color={reached?'#4ade80':'#fde68a'} emissive={reached?'#22c55e':'#f59e0b'} emissiveIntensity={1.4}/></mesh>
   <CheckpointBadge level={platform.level}/>
  </group>}
  {/* Candy-cane starting arch flanking Level 1 spawn pad */}
  {platform.id==='l1-cp'&&<group position={[0,platform.h*.5,2.25]}>
   {[-2.4,2.4].map(sx=><mesh key={sx} position={[sx,2.75,0]}><cylinderGeometry args={[.16,.19,5.5,10]}/><meshStandardMaterial color="#dc2626"/></mesh>)}
   <mesh position={[0,5.5,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.18,.18,5.1,10]}/><meshStandardMaterial color="#fffaf7"/></mesh>
  </group>}
  {/* Spinning Peppermint Sweeper Bar Hazard */}
  {platform.sweeper&&<group ref={sweeperRef} position={[0,platform.h*.5+platform.sweeper.height,0]}>
   <mesh rotation={[0,0,Math.PI/2]}>
    <cylinderGeometry args={[.22,.22,platform.sweeper.length,10]}/><meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={.75}/>
   </mesh>
   {[-1,1].map(s=><mesh key={s} position={[s*platform.sweeper!.length*.5,0,0]}>
    <sphereGeometry args={[.3,10,8]}/><meshStandardMaterial color="#fffaf7" emissive="#fde68a" emissiveIntensity={.8}/>
   </mesh>)}
  </group>}
  {/* Level 10 Grand Victory Trophy Arch */}
  {isGoal&&<group position={[0,platform.h*.5,0]}>
   {[-3.6,3.6].map(sx=><mesh key={sx} position={[sx,3.2,0]}>
    <cylinderGeometry args={[.32,.38,6.4,10]}/><meshStandardMaterial color="#f59e0b" metalness={.8} roughness={.2}/>
   </mesh>)}
   <mesh position={[0,6.4,0]} rotation={[0,0,Math.PI/2]}>
    <cylinderGeometry args={[.34,.34,7.8,10]}/><meshStandardMaterial color="#fde68a" metalness={.8} roughness={.2}/>
   </mesh>
   <mesh position={[0,2.2,0]}>
    <octahedronGeometry args={[1.15]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.8}/>
   </mesh>
  </group>}
 </group>;
}

function makeCheckpointBadgeTexture(level:number){
 const c=document.createElement('canvas');
 c.width=192;c.height=96;
 const ctx=c.getContext('2d')!;
 ctx.fillStyle='rgba(153,27,34,0.92)';
 ctx.beginPath();ctx.roundRect(10,12,172,72,36);ctx.fill();
 ctx.strokeStyle='#fde68a';ctx.lineWidth=6;ctx.stroke();
 ctx.fillStyle='#fffaf7';ctx.font='bold 42px system-ui,sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(`LV ${level}`,96,49);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 return t;
}

function CheckpointBadge({level}:{level:number}){
 const tex=useMemo(()=>makeCheckpointBadgeTexture(level),[level]);
 useEffect(()=>()=>tex.dispose(),[tex]);
 return <sprite position={[0,7.35,0]} scale={[1.75,.88,1]}>
  <spriteMaterial map={tex} transparent depthTest={false}/>
 </sprite>;
}

/** Projects a crisp landing target shadow ring directly onto the Obby pad beneath the player! */
export function ObbyLandingShadow({
 active,
 playerRef,
 obbyYRef,
 timeRef,
 fragileState,
}: {
 active:boolean;
 playerRef:RefObject<{x:number;z:number}>;
 obbyYRef:RefObject<number>;
 timeRef:RefObject<number>;
 fragileState:RefObject<Map<string,number>>;
}){
 const ringRef=useRef<T.Mesh>(null);
 useFrame(()=>{
  const mesh=ringRef.current;
  if(!mesh)return;
  if(!active){mesh.visible=false;return;}
  const px=playerRef.current.x,pz=playerRef.current.z,py=obbyYRef.current;
  const tNow=timeRef.current;
  let bestTop=-Infinity;
  for(const p of obbyPlatforms){
   if(p.kind==='fragile'){
    const hitAt=fragileState.current.get(p.id);
    if(hitAt!==undefined&&tNow-hitAt>=1.15&&tNow-hitAt<3.8)continue;
   }
   const cur=getObbyPlatformPosition(p,tNow);
   if(Math.abs(px-cur.x)<=p.w*.5+.35&&Math.abs(pz-cur.z)<=p.d*.5+.35){
    const top=cur.y+p.h*.5;
    if(top<=py+.35&&top>bestTop)bestTop=top;
   }
  }
  if(bestTop>-Infinity){
   mesh.visible=true;
   mesh.position.set(px,bestTop+.06,pz);
   const h=Math.max(0,py-bestTop);
   const sc=T.MathUtils.clamp(1-h*.06,.45,1.05);
   mesh.scale.set(sc,sc,1);
   const mat=mesh.material as T.MeshBasicMaterial;
   mat.opacity=T.MathUtils.clamp(.85-h*.07,.28,.85);
  }else{
   mesh.visible=false;
  }
 });
 return <mesh ref={ringRef} rotation={[-Math.PI/2,0,0]} renderOrder={5} visible={false}>
  <ringGeometry args={[.42,.74,28]}/><meshBasicMaterial color="#22d3ee" transparent opacity={.92} depthWrite={false} depthTest={false}/>
 </mesh>;
}

/** Complete floating 10-level Polar Obby obstacle course visible in the sky! */
export function PolarObbyCourse({
 timeRef,
 progress,
 fragileState,
 onStartObby,
}: {
 timeRef:RefObject<number>;
 progress:ObbyProgress;
 fragileState:RefObject<Map<string,number>>;
 onStartObby:()=>void;
}){
 const coinsRef=useRef<T.Group>(null);
 useFrame(({clock})=>{
  if(!coinsRef.current)return;
  const t=clock.elapsedTime;
  coinsRef.current.children.forEach((c,i)=>{
   c.rotation.y=t*2.4+i*.5;
   c.position.y=obbyCoins[i].y+Math.sin(t*3+i)*.18;
  });
 });
 return <group>
  {/* Starting Candy-Cane Gate & Ground Stair Pad */}
  <group position={[20,0,29]} onClick={e=>{e.stopPropagation();onStartObby();}}>
   {[-2.2,2.2].map(x=><mesh key={x} position={[x,2.4,0]}><cylinderGeometry args={[.22,.26,4.8,10]}/><meshStandardMaterial color="#dc2626"/></mesh>)}
   <mesh position={[0,4.8,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.26,.26,5.0,10]}/><meshStandardMaterial color="#fffaf7"/></mesh>
   <mesh position={[0,.12,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.8,2.25,24]}/><meshBasicMaterial color="#fde68a"/></mesh>
  </group>

  {/* All 10 Levels of Platforms */}
  {obbyPlatforms.map(p=><ObbyPlatformMesh key={p.id} platform={p} timeRef={timeRef} unlockedLevel={progress.unlockedLevel} fragileState={fragileState} onClick={onStartObby}/>)}

  {/* Floating golden directional arrows guiding jump path from pad to pad */}
  {obbyPlatforms.slice(0,-1).map((p,i)=>{
   const next=obbyPlatforms[i+1];
   const mx=(p.x+next.x)*.5,my=(p.y+next.y)*.5+1.05,mz=(p.z+next.z)*.5;
   const yaw=Math.atan2(next.x-p.x,next.z-p.z);
   return <group key={'arr-'+p.id} position={[mx,my,mz]} rotation={[0,yaw,0]}>
    <mesh rotation={[Math.PI/2,0,0]} scale={[1.25,1.15,.26]}><coneGeometry args={[.34,.82,4]}/><meshBasicMaterial color="#fde047" transparent opacity={.92}/></mesh>
   </group>;
  })}

  {/* Floating Collectible Coins along Jump Arcs */}
  <group ref={coinsRef}>
   {obbyCoins.map(c=>{
    const taken=progress.collectedCoins.includes(c.id);
    return <mesh key={c.id} position={[c.x,c.y,c.z]} visible={!taken}>
     <cylinderGeometry args={[.42,.42,.12,14]}/>
     <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.1} metalness={.85} roughness={.2}/>
    </mesh>;
   })}
  </group>
 </group>;
}
