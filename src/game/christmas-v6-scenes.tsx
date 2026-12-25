'use client';

import {useFrame} from '@react-three/fiber';
import {useMemo,useRef,type RefObject} from 'react';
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

export function PassengerCabin({epoch,car,onSeat,onSpeak}:{
 epoch:number;car:number;onSeat:()=>void;onSpeak:()=>void;
}){
 const scenery=useRef<T.Group>(null);
 const windowLight=useRef<T.MeshBasicMaterial>(null);
 const point=useMemo(()=>new T.Vector3(),[]);
 useFrame(()=>{
  const state=christmasRailway.sample(trainSeconds(epoch));
  christmasRailway.point(state.distance-railCarOffsets[car],point);
  if(scenery.current)scenery.current.position.z=(state.distance%5)-5;
  if(windowLight.current)windowLight.current.color.set(railTunnel(point.x,point.z)?'#20354d':'#7199b8');
 });
 return <group name="north-star-passenger-interior">
  <color attach="background" args={['#16263c']}/>
  <ambientLight intensity={1.38} color="#fff1d2"/>
  <pointLight position={[0,2.35,0]} intensity={22} distance={9} color="#ffd488"/>
  <Timber position={[0,-.11,0]} size={[3.75,.2,8]} color="#774932"/>
  <Timber position={[0,-.005,0]} size={[1.44,.012,7.8]} color="#8b223d"/>
  <Timber position={[0,2.93,0]} size={[3.8,.19,8]} color="#432838"/>
  <Timber position={[0,1.4,-3.94]} size={[3.8,2.8,.15]} color="#592e37"/>
  <Timber position={[0,1.1,-3.82]} size={[1.28,2.2,.1]} color="#895946"/>
  {[1,-1].map(side=><group key={side}>
   <Timber position={[side*1.87,.52,0]} size={[.12,1.04,8]} color="#703847"/>
   <Timber position={[side*1.87,2.53,0]} size={[.12,.7,8]} color="#703847"/>
   {[-3.9,-1.95,0,1.95,3.9].map(z=><Timber key={z} position={[side*1.87,1.63,z]} size={[.12,1.2,.19]} color="#e1af65"/>)}
   {[-2.5,-.6,1.4,2.8].map(z=><group key={z} position={[side*1.29,0,z]} onClick={e=>{e.stopPropagation();onSeat();}}>
    <Timber position={[0,.36,0]} size={[.88,.55,.57]} color={car===3?'#1a5e5d':'#a8294e'}/>
    <Timber position={[0,.75,.27]} size={[.92,.82,.15]} color={car===3?'#174847':'#78253c'}/>
   </group>)}
  </group>)}
  <mesh position={[-4.7,2,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[25,6]}/><meshBasicMaterial ref={windowLight} color="#718ca4"/></mesh>
  <group ref={scenery}>
   {Array.from({length:5},(_,i)=><mesh key={i} position={[-3.8,.8,(i-2)*5]}><coneGeometry args={[1.25,3.8,5]}/><meshStandardMaterial color="#214253"/></mesh>)}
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
