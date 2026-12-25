'use client';

import {useFrame} from '@react-three/fiber';
import {useEffect,useMemo,useRef,type RefObject} from 'react';
import * as T from 'three';
import {characterPresets} from './avatar';
import {villageGround} from './christmas-village-v2';
import {christmasRailway,railCarOffsets,railTunnel,trainSeconds} from './christmas-railway';
import {Timber} from './christmas-landscape';
import {processionPosition} from './christmas-ceremonies';
import {WardrobeCharacter} from './wardrobe-avatar';
import type {NavigationSurface} from './gameplay/navigation';

type Obstacle=readonly [x:number,z:number,halfWidth:number,halfDepth:number];
function room(bounds:readonly [number,number,number,number],obstacles:readonly Obstacle[]):NavigationSurface{
 const [left,right,back,front]=bounds;
 const blocked=(x:number,z:number,r:number)=>x-r<left||x+r>right||z-r<back||z+r>front||
  obstacles.some(([cx,cz,hx,hz])=>Math.abs(x-cx)<hx+r&&Math.abs(z-cz)<hz+r);
 return {height:()=>0,blocked,resolve:(x,z)=>({x,z})};
}

export const roomNavigation={
 church:room([-9.2,9.2,-7.8,10.9],[
  ...[-4.2,4.2].flatMap(x=>[-2.2,-.2,1.8,3.8,5.8].map(z=>[x,z,2.15,.54] as const)),
  [-7.4,-1.6,1.15,.55],[7.4,-1.6,1.15,.55],[-7,-5,1.13,.46],[-9,4.2,1.15,1.5],[8.6,-7.2,1.9,.9],
 ]),
 workshop:room([-13.2,13.2,-9.8,10.15],[
  [-9.8,-5.8,2.1,1.1],[0,-2,5.8,1.05],[7.8,-5.8,2.2,1.1],[-9.5,3.2,2.9,1.9],
  [1.8,3.4,2.3,1.1],[10.8,2.2,.9,3.6],[1.5,8.2,2.9,1.2],[-9.8,8.8,1.4,.45],
 ]),
 underground:room([-11.8,13.5,-34.5,13.8],[
  [0,-24,4.45,.8],[-10,-16,1.1,1.9],[0,-16,1.1,1.9],[10,-16,1.1,1.9],[11.2,-21,2.4,2.4],
 ]),
 chapel:room([-5.5,5.5,-4.9,4.9],[
  [0,-3.5,1.6,.6],...[-2.2,2.2].flatMap(x=>[-.6,1.2].map(z=>[x,z,1.3,.35] as const)),
 ]),
 cabin:room([-.85,.85,-3.2,3.2],[]),
};

export const roomSpawns={church:[0,9],workshop:[-4.2,7.5],underground:[0,11.7],chapel:[0,3.9],cabin:[0,1.4]} as const;
const conductor=characterPresets.find(preset=>preset.id==='conductor')?.defaults;
const singers=characterPresets.filter(preset=>['elf','mrs-claus','cheeky-kid'].includes(preset.id));

function buildWindowSkyTexture(inTunnel:boolean):T.CanvasTexture{
 const c=document.createElement('canvas');
 c.width=1024;c.height=320;
 const ctx=c.getContext('2d')!;
 const g=ctx.createLinearGradient(0,0,0,320);
 if(inTunnel){
  g.addColorStop(0,'#091628');g.addColorStop(.5,'#112d4a');g.addColorStop(1,'#184163');
  ctx.fillStyle=g;ctx.fillRect(0,0,1024,320);
  // Ice crystal tunnel glow bands
  for(let i=0;i<14;i++){
   const x=(i/14)*1024+30;
   const cg=ctx.createRadialGradient(x,150+Math.sin(i*1.7)*40,4,x,150+Math.sin(i*1.7)*40,68);
   cg.addColorStop(0,'rgba(125,211,252,0.42)');cg.addColorStop(1,'rgba(14,165,233,0)');
   ctx.fillStyle=cg;ctx.fillRect(x-70,70,140,170);
  }
 }else{
  g.addColorStop(0,'#07142b');g.addColorStop(.48,'#153059');g.addColorStop(.82,'#345982');g.addColorStop(1,'#d4e7f5');
  ctx.fillStyle=g;ctx.fillRect(0,0,1024,320);
  // Shimmering aurora ribbons
  for(const [oy,col] of [[86,'rgba(74,222,128,0.28)'],[112,'rgba(56,189,248,0.24)'],[132,'rgba(192,132,252,0.18)']] as const){
   ctx.strokeStyle=col;ctx.lineWidth=34;ctx.lineCap='round';ctx.beginPath();
   for(let x=0;x<=1024;x+=32)ctx[x===0?'moveTo':'lineTo'](x,oy+Math.sin(x*.008+oy)*22);
   ctx.stroke();
  }
  // Twinkling stars
  ctx.fillStyle='#fff9db';
  for(let i=0;i<90;i++){
   const sx=(i*137.5)%1024,sy=(i*67.3)%165,r=.8+(i%3)*.65;
   ctx.globalAlpha=.45+((i*17)%55)/100;
   ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  // Bright crescent/full moon
  const mg=ctx.createRadialGradient(230,68,8,230,68,54);
  mg.addColorStop(0,'#fff8dc');mg.addColorStop(.45,'rgba(255,243,191,0.5)');mg.addColorStop(1,'rgba(255,243,191,0)');
  ctx.fillStyle=mg;ctx.fillRect(170,10,120,120);
  ctx.fillStyle='#fffbeb';ctx.beginPath();ctx.arc(230,68,20,0,Math.PI*2);ctx.fill();
  // Distant snow-capped mountain range
  ctx.fillStyle='#1d3557';ctx.beginPath();ctx.moveTo(0,320);
  for(let x=0;x<=1024;x+=64)ctx.lineTo(x,205-Math.abs(Math.sin(x*.011))*58-((x%192===0)?20:0));
  ctx.lineTo(1024,320);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(235,246,255,0.65)';ctx.beginPath();ctx.moveTo(0,320);
  for(let x=0;x<=1024;x+=64)ctx.lineTo(x,226-Math.abs(Math.sin(x*.011))*42);
  ctx.lineTo(1024,320);ctx.closePath();ctx.fill();
 }
 const tex=new T.CanvasTexture(c);
 tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=T.RepeatWrapping;
 return tex;
}

export function PassengerCabin({epoch,car,onSeat,onSpeak}:{
 epoch:number;car:number;onSeat:()=>void;onSpeak:()=>void;
}){
 const nearScenery=useRef<T.Group>(null);
 const farScenery=useRef<T.Group>(null);
 const snowRef=useRef<T.Group>(null);
 const windowMatL=useRef<T.MeshBasicMaterial>(null);
 const windowMatR=useRef<T.MeshBasicMaterial>(null);
 const point=useMemo(()=>new T.Vector3(),[]);
 const outdoorTex=useMemo(()=>buildWindowSkyTexture(false),[]);
 const tunnelTex=useMemo(()=>buildWindowSkyTexture(true),[]);
 useEffect(()=>()=>{outdoorTex.dispose();tunnelTex.dispose();},[outdoorTex,tunnelTex]);

 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  const state=christmasRailway.sample(trainSeconds(epoch));
  christmasRailway.point(state.distance-railCarOffsets[car],point);
  const inTun=railTunnel(point.x,point.z);
  const tex=inTun?tunnelTex:outdoorTex;
  if(windowMatL.current&&windowMatL.current.map!==tex){windowMatL.current.map=tex;windowMatL.current.needsUpdate=true;}
  if(windowMatR.current&&windowMatR.current.map!==tex){windowMatR.current.map=tex;windowMatR.current.needsUpdate=true;}
  // Dual-layer parallax scrolling as the train travels!
  if(nearScenery.current)nearScenery.current.position.z=((state.distance*1.1)%12)-6;
  if(farScenery.current)farScenery.current.position.z=((state.distance*.45)%20)-10;
  // Gentle diagonal falling snow outside both windows
  if(snowRef.current){
   snowRef.current.children.forEach((child,i)=>{
    const speed=3.5+(i%4)*1.1;
    const pz=((t*speed+i*1.9)%14)-7;
    const py=2.8-((t*1.1+i*.7)%2.5);
    child.position.set(i%2===0?-2.95:2.95,py,pz);
   });
  }
  outdoorTex.offset.x=(state.distance*.002)%1;
 });

 const trees=[-12,-6,0,6,12];
 return <group name="north-star-passenger-interior">
  <color attach="background" args={['#101c30']}/>
  <ambientLight intensity={1.32} color="#fff1d2"/>
  <pointLight position={[0,2.35,0]} intensity={24} distance={10} color="#ffd488"/>
  <Timber position={[0,-.11,0]} size={[3.75,.2,8]} color="#774932"/>
  <Timber position={[0,-.005,0]} size={[1.44,.012,7.8]} color="#8b223d"/>
  <Timber position={[0,2.93,0]} size={[3.8,.19,8]} color="#432838"/>
  <Timber position={[0,1.4,-3.94]} size={[3.8,2.8,.15]} color="#592e37"/>
  <Timber position={[0,1.1,-3.82]} size={[1.28,2.2,.1]} color="#895946"/>
  {[1,-1].map(side=><group key={side}>
   <Timber position={[side*1.87,.52,0]} size={[.12,1.04,8]} color="#703847"/>
   <Timber position={[side*1.87,2.53,0]} size={[.12,.7,8]} color="#703847"/>
   {/* Cozy glowing fairy-light bulbs tucked along the upper window cornice! */}
   {[-3.2,-2.2,-1.2,-.2,.8,1.8,2.8].map((bz,bi)=><mesh key={bz} position={[side*1.76,2.19,bz]}>
    <sphereGeometry args={[.042,8,6]}/><meshBasicMaterial color={bi%2===0?'#fde68a':'#fef08a'} toneMapped={false}/>
   </mesh>)}
   {[-3.9,-1.95,0,1.95,3.9].map(z=><Timber key={z} position={[side*1.87,1.63,z]} size={[.12,1.2,.19]} color="#e1af65"/>)}
   {[-2.5,-.6,1.4,2.8].map(z=><group key={z} position={[side*1.29,0,z]} onClick={e=>{e.stopPropagation();onSeat();}}>
    <Timber position={[0,.36,0]} size={[.88,.55,.57]} color={car===3?'#1a5e5d':'#a8294e'}/>
    <Timber position={[0,.75,.27]} size={[.92,.82,.15]} color={car===3?'#174847':'#78253c'}/>
   </group>)}
  </group>)}

  {/* Panoramic Aurora / Moon / Mountain Sky Backdrop on BOTH sides of the train! */}
  <mesh position={[-5.4,1.95,0]} rotation={[0,Math.PI/2,0]}>
   <planeGeometry args={[28,6.2]}/><meshBasicMaterial ref={windowMatL} map={outdoorTex} toneMapped={false}/>
  </mesh>
  <mesh position={[5.4,1.95,0]} rotation={[0,-Math.PI/2,0]}>
   <planeGeometry args={[28,6.2]}/><meshBasicMaterial ref={windowMatR} map={outdoorTex} toneMapped={false}/>
  </mesh>

  {/* Distant Parallax Snow Cottages with Warm Lit Windows & Pine Clusters */}
  <group ref={farScenery}>
   {[-14,-4,6,16].map((z,i)=><group key={z} position={[-4.5,.45,z]}>
    <mesh position={[0,.65,0]}><boxGeometry args={[1.4,1.3,1.8]}/><meshStandardMaterial color={i%2===0?'#8b2635':'#3b5a78'}/></mesh>
    <mesh position={[0,1.55,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[1.38,.95,4]}/><meshStandardMaterial color="#f1f7fc"/></mesh>
    <mesh position={[.72,.7,.35]}><boxGeometry args={[.06,.45,.45]}/><meshBasicMaterial color="#ffe599" toneMapped={false}/></mesh>
    <mesh position={[.72,.7,-.35]}><boxGeometry args={[.06,.45,.45]}/><meshBasicMaterial color="#ffe599" toneMapped={false}/></mesh>
   </group>)}
  </group>

  {/* Midground Snow-Dusted Layered Pines & Glowing Railway Lampposts gliding past! */}
  <group ref={nearScenery}>
   {trees.map((z,i)=><group key={z}>
    {[-3.45,3.45].map((x,side)=><group key={side} position={[x,.15,z+(side?3:0)]}>
     <mesh position={[0,.55,0]}><cylinderGeometry args={[.16,.24,1.1,6]}/><meshStandardMaterial color="#5c3e27"/></mesh>
     {[0,1,2].map(lvl=><group key={lvl} position={[0,1.25+lvl*.78,0]}>
      <mesh><coneGeometry args={[1.18-lvl*.24,1.4,7]}/><meshStandardMaterial color="#1f4d43"/></mesh>
      <mesh position={[0,.34,0]}><coneGeometry args={[.88-lvl*.2,.68,7]}/><meshStandardMaterial color="#e8f3fa"/></mesh>
     </group>)}
     {/* Warm golden railway lantern post every other tree */}
     {i%2===0&&<group position={[side?-0.9:0.9,0,2.6]}>
      <mesh position={[0,1.3,0]}><cylinderGeometry args={[.05,.07,2.6,6]}/><meshStandardMaterial color="#2b2738"/></mesh>
      <mesh position={[0,2.65,0]}><sphereGeometry args={[.2,8,6]}/><meshBasicMaterial color="#ffe08a" toneMapped={false}/></mesh>
     </group>}
    </group>)}
   </group>)}
  </group>

  {/* Drifting exterior snowflakes streaking past both windows */}
  <group ref={snowRef}>
   {Array.from({length:24},(_,i)=><mesh key={i}>
    <sphereGeometry args={[.045,5,4]}/><meshBasicMaterial color="#f0f9ff" transparent opacity={.85}/>
   </mesh>)}
  </group>

  {conductor&&<group position={[1.19,0,-2.85]} rotation={[0,-.4,0]} scale={.86}
   onClick={e=>{e.stopPropagation();onSpeak();}}><WardrobeCharacter avatar={conductor}/></group>}
  {singers.slice(0,2).map((guest,i)=><group key={guest.id} position={[-1.22,.52,-.6-i*1.9]} scale={.83}>
   <WardrobeCharacter avatar={guest.defaults} seated/>
  </group>)}
 </group>;
}

export function FestivalGuests({variant,walkStarted=0,walkDuration=25,walking=false,lantern}:{variant:'plaza'|'procession'|'choir'|'congregation';walkStarted?:number;walkDuration?:number;walking?:boolean;lantern?:boolean}){
 const figures=useRef<(T.Group|null)[]>([]);
 const walkSpeed=useRef(2.7);
 const day=variant==='procession';
 useFrame(()=>{
  if(!day)return;
  const progress=(performance.now()-walkStarted)/1000/walkDuration;
  figures.current.forEach((figure,index)=>{
   if(!figure)return;
   const point=processionPosition(walking?progress-index*.028:walkStarted?1:0);
   const x=point.x+(index-1)*.9;
   figure.position.set(x,villageGround(x,point.z),point.z);
   figure.rotation.y=point.yaw+Math.PI;
  });
 });
 return <>{singers.map((guest,i)=>{
  const inside=variant==='choir'||variant==='congregation';
  const x=inside?-4.9+i*1.55:Math.cos(i*2.1)*7;
  const z=inside?(variant==='choir'?-7.7:-.2):Math.sin(i*2.1)*7.6;
  const y=inside?(variant==='congregation'?.58:.2):villageGround(x,z);
  return <group key={guest.id} ref={node=>{figures.current[i]=node;}} position={[x,y,z]} scale={.88} rotation={[0,inside?0:Math.atan2(x,z),0]}>
   <WardrobeCharacter avatar={lantern?{...guest.defaults,handheld:'lantern'}:guest.defaults}
    walkSpeed={walking?walkSpeed:undefined} seated={variant==='congregation'} emote={variant==='plaza'?'cheer':variant==='choir'?'sing':'none'}/>
  </group>;
 })}</>;
}

export function TrainBridgePass({epoch}:{epoch:number}){
 const train=useRef<T.Group>(null);
 const position=useMemo(()=>new T.Vector3(),[]);
 useFrame(()=>{
  if(!train.current)return;
  const state=christmasRailway.sample(trainSeconds(epoch));
  christmasRailway.point(state.distance,position);
  train.current.visible=railTunnel(position.x,position.z);
  train.current.position.x=T.MathUtils.mapLinear(position.z,-13.2,9.1,-16,16);
 });
 return <group ref={train} visible={false}>
  {['#991b22','#1e4b5b','#7f1d28'].map((color,i)=><group key={color} position={[-i*3.6,1,0]}>
   <Timber position={[0,0,0]} size={[3.1,1.45,1.3]} color={color}/>
   <mesh position={[0,.07,.67]}><boxGeometry args={[2.2,.47,.03]}/><meshBasicMaterial color="#ffe4a1"/></mesh>
  </group>)}
 </group>;
}
