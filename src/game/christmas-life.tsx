'use client';

import {useFrame,useThree} from '@react-three/fiber';
import {memo,useEffect,useLayoutEffect,useMemo,useRef,useState,type RefObject} from 'react';
import * as T from 'three';
import {characterPresets} from './avatar';
import {buildRibbon,Garland,Lantern,LanternPools,Timber,useGeometry,villageCurve,WindowPane} from './christmas-landscape';
import {activityById,discoveries,paradeRoute,trainRoute,trainStops,villageEvents,villageGround,type DiscoveryId} from './christmas-village-v2';
import {christmasAudio} from './christmas-audio';
import {worldEventProgress} from './world-activities';
import {VehicleModel} from './vehicle-models';
import {WardrobeCharacter} from './wardrobe-avatar';

type Point=[number,number,number];
export type VillageRide={type:'train'|'carousel'|'wheel'|'sleigh';started:number;station?:number};
export const rideLengths={train:36,carousel:18,wheel:25,sleigh:25};
const trainCurve=villageCurve(trainRoute,true);
const paradeCurve=villageCurve(paradeRoute);
const sleighCurve=villageCurve([[12,-39],[24,-36],[46,-32],[69,-30],[88,-33],[97,-40],[103,-52]]);
const stationProgress=[0,.26,.56].map((_,i)=>{
 const stop=trainStops[i];
 let best=Infinity,progress=0;
 for(let j=0;j<300;j++){
  const p=trainCurve.getPointAt(j/300),d=Math.hypot(p.x-stop.x,p.z-stop.z);
  if(d<best){best=d;progress=j/300;}
 }
 return progress;
});
const stationPeriod=14;
export function trainPhase(time:number,turbo=false){
 const period=turbo?6.5:13;
 return (time/period)%1;
}
export function trainBoarding(_time:number,_station:number){
 return true;
}

const ridePoint=new T.Vector3(),rideTangent=new T.Vector3();
export function rideTransform(ride:VillageRide,time:number,out:T.Vector3,turbo=false){
 const elapsed=time-ride.started;
 if(ride.type==='carousel'){
  const angle=time*.45+Math.PI/3;
  out.set(40+Math.cos(angle)*3.1,1.96,48-Math.sin(angle)*3.1);
  return angle+Math.PI;
 }
 if(ride.type==='wheel'){
  const angle=time*.27+Math.PI*.5;
  out.set(53+Math.cos(angle)*5.2,6.1+Math.sin(angle)*5.2-.35,61);
  return Math.PI;
 }
 const isTrain=ride.type==='train';
 const curve=isTrain?trainCurve:sleighCurve;
 const phase=isTrain?(trainPhase(time,turbo)+1-.0155)%1:T.MathUtils.smoothstep(elapsed,0,rideLengths.sleigh);
 curve.getPointAt(phase,ridePoint);
 curve.getTangentAt(phase,rideTangent);
 const y=villageGround(ridePoint.x,ridePoint.z)+(isTrain?1.13:1+Math.sin(phase*Math.PI)*8);
 out.set(ridePoint.x,y,ridePoint.z);
 return Math.atan2(-rideTangent.x,-rideTangent.z);
}

export function Parcel({color='#a63d51',ribbon='#f3c985',opened=false}:{color?:string;ribbon?:string;opened?:boolean}){
 const lid=useRef<T.Group>(null);
 const jump=useRef(0);
 const prev=useRef(opened);
 useFrame((_,dt)=>{
  if(opened!==prev.current){jump.current=1;prev.current=opened;}
  const l=lid.current;
  if(!l)return;
  jump.current=Math.max(0,jump.current-dt*1.6);
  l.position.y=T.MathUtils.damp(l.position.y,opened?.75:.62,8,dt)+Math.sin(jump.current*Math.PI)*dt*.95;
  l.rotation.z=T.MathUtils.damp(l.rotation.z,opened?-.88:0,7,dt);
  l.position.x=T.MathUtils.damp(l.position.x,opened?.38:0,7,dt);
 });
 return <>
  <Timber position={[0,.29,0]} size={[.87,.58,.81]} color={color}/>
  <Timber position={[0,.29,0]} size={[.18,.60,.83]} color={ribbon}/>
  <Timber position={[0,.29,0]} size={[.89,.60,.15]} color={ribbon}/>
  <group ref={lid} position={[opened?.38:0,opened?.75:.62,0]} rotation={[0,0,opened?-.88:0]}>
   <Timber position={[0,0,0]} size={[.96,.13,.91]} color={color}/>
   <Timber position={[0,.075,0]} size={[.2,.035,.93]} color={ribbon}/>
   {[-1,1].map(side=><mesh key={side} position={[side*.13,.13,0]} rotation={[.18,0,side*.37]} scale={[1,.47,1]}>
    <torusGeometry args={[.13,.035,6,13]}/><meshStandardMaterial color={ribbon} roughness={.42}/>
   </mesh>)}
  </group>
 </>;
}

function Bench({x,z,onSit}:{x:number;z:number;onSit:()=>void}){
 return <group position={[x,0,z]} rotation={[0,-.36,0]} onClick={e=>{e.stopPropagation();onSit();}}>
  <Timber position={[0,.58,0]} size={[2.8,.16,.78]} color="#8f6650"/>
  <Timber position={[0,1.14,-.35]} size={[2.8,.36,.13]} color="#8f6650" snow/>
  {[-1.02,1.02].map(px=><Timber key={px} position={[px,.39,0]} size={[.15,.77,.64]} color="#373747"/>)}
 </group>;
}

function Hearth(){
 const flame=useRef<T.Group>(null);
 useFrame(({clock})=>{if(flame.current)flame.current.scale.y=.93+Math.sin(clock.elapsedTime*10)*.13;});
 return <group position={[-46.6,0,-14.4]}>
  <mesh position={[0,.19,0]}><cylinderGeometry args={[1.03,.8,.38,10]}/><meshStandardMaterial color="#575369" roughness={.85}/></mesh>
  <group ref={flame}>
   {[[-.26,.55,.03],[.21,.55,.13],[0,.68,-.12]].map(([x,y,z],i)=><mesh key={i} position={[x,y,z]} scale={[.45,.8+i*.1,.38]} rotation={[0,0,x]}>
    <octahedronGeometry args={[.63]}/><meshBasicMaterial color={i===2?'#ffe19b':'#e68e55'}/>
   </mesh>)}
  </group>
  <pointLight position={[0,1.4,0]} color="#ffad69" intensity={5} distance={11} decay={2}/>
 </group>;
}

function Crystal({position,scale=1,color='#72d8e7'}:{position:Point;scale?:number;color?:string}){
 return <group position={position} scale={scale}>
  {[-1,0,1].map((side,i)=><mesh key={i} position={[side*.38,.46+(side===0?.15:0),i*.09]} rotation={[.08,0,-side*.36]} scale={[.43,side===0?1.55:1,.48]}>
   <octahedronGeometry args={[.63,0]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={.38} roughness={.23} metalness={.27}/>
  </mesh>)}
 </group>;
}

export function Gable({width,depth,height,color='#425573'}:{width:number;depth:number;height:number;color?:string}){
 return <>
  {[-1,1].map(side=><Timber key={side} position={[side*width*.25,height*.5,0]} size={[Math.hypot(width*.5,height),.24,depth]} rotation={[0,0,-side*Math.atan2(height,width*.5)]} color={color} snow/>)}
 </>;
}

function GingerHouse({position,scale=1,color='#a8674b'}:{position:Point;scale?:number;color?:string}){
 return <group position={position} scale={scale}>
  <Timber position={[0,1.2,0]} size={[3.1,2.4,2.75]} color={color}/>
  <group position={[0,2.42,0]}><Gable width={3.6} depth={3.28} height={1.25} color="#73434a"/></group>
  <Timber position={[0,.72,1.44]} size={[.75,1.44,.12]} color="#69404f"/>
  <group position={[-.91,1.35,1.42]} scale={.53}><WindowPane position={[0,0,0]}/></group>
  <group position={[.91,1.35,1.42]} scale={.53}><WindowPane position={[0,0,0]}/></group>
  <Garland points={[[-1.56,2.1,1.48],[0,1.96,1.53],[1.56,2.1,1.48]]}/>
 </group>;
}

function RockArch({x,z,onClick,ginger=false}:{x:number;z:number;onClick:()=>void;ginger?:boolean}){
 return <group position={[x,villageGround(x,z),z]} onClick={e=>{e.stopPropagation();onClick();}}>
  {Array.from({length:9},(_,i)=>{
   const a=i/8*Math.PI;
   return <mesh key={i} position={[Math.cos(a)*2.25,.68+Math.sin(a)*2.9,i%2*.16]} rotation={[i*.24,0,a]} scale={[1.2,1.34,1.55]}>
    <dodecahedronGeometry args={[1.04,0]}/><meshStandardMaterial color={ginger?i%2?'#945658':'#bf7c62':i%2?'#515e76':'#66758a'} roughness={.88}/>
   </mesh>;
  })}
  <mesh position={[0,1.62,-.61]}><planeGeometry args={[3.22,3.1]}/><meshBasicMaterial color={ginger?'#422033':'#19344b'}/></mesh>
  {!ginger&&<Crystal position={[-2.83,.08,1.4]} scale={1.1}/>}
  <Lantern x={2.8} z={1.5} y={0} short color={ginger?'#ffe1a3':'#a6ffef'}/>
 </group>;
}

const trailLanterns:[number,number,string?][]=[
 [-7,20],[7,20],[-7,-17],[7,-17],[-17,-4],[-32,-8],[-45,-19],[-43,9],[-42,-28],[-55,-30],[19,-12],[25,-7],
 [-15,28],[-17,36],[-24,43],[-32,48],[-38,54],[-45,55],[-54,56],[-58,63],[-49,69],
 [17,34],[25,41],[33,44],[47,52],[51,37],[65,30],[70,25],[91,15],[96,-27,'#a6ffef'],[97,-37,'#a6ffef'],[100,-41,'#a6ffef'],
 [12,-59],[10,-64],[6,-73],[3,-80],[-59,13],[-65,19],[-71,23],
];

const lanternPools:[number,number,number][]=trailLanterns.map(([x,z],i)=>[x,z,i<12?6.2:3.6]);
lanternPools.push([0,-43,15],[-46.6,-14.4,9],[0,0,18]);

export const StreetDressing=memo(function StreetDressing({onInteract}:{onInteract:(id:string)=>void}){
 return <>
  <LanternPools points={lanternPools}/>
  {trailLanterns.map(([x,z,color],i)=><Lantern key={i} x={x} z={z} short={i>12} color={color}/>)}
  <Bench x={7.8} z={18} onSit={()=>onInteract('bench')}/>
  <Bench x={-42.8} z={-13} onSit={()=>onInteract('cocoa-sip')}/>
  <Hearth/>
  <group position={[-48.8,0,7]} onClick={e=>{e.stopPropagation();onInteract('piano');}}>
   {[-.8,.8].map(x=><Timber key={x} position={[x,1.25,0]} size={[.14,2.5,.16]} color="#684e53"/>)}
   <Timber position={[0,2.47,0]} size={[1.84,.22,.41]} color="#674b50" snow/>
   {Array.from({length:6},(_,i)=><mesh key={i} position={[(i-2.5)*.23,1.82+i*.038,0]}>
    <cylinderGeometry args={[.067,.067,.84-i*.076,8]}/><meshStandardMaterial color={i%2?'#d6ab74':'#b69265'} metalness={.69} roughness={.28}/>
   </mesh>)}
  </group>
  <Garland points={[[ -51,3.9,-9],[-46,3,-8],[-39,3.9,-9]]}/>
  <Garland points={[[ -51,3.9,1],[-46,3,2],[-39,3.9,1]]}/>
  <Garland points={[[-14.5,9.8,19],[0,9.05,19],[14.5,9.8,19]]}/>
  {[-14.5,14.5].map(x=><Timber key={x} position={[x,4.95,19]} size={[.18,9.9,.18]} color="#3e3a4c"/>)}
  <group position={[6.3,0,-8.6]} onClick={e=>{e.stopPropagation();onInteract('tree-switch');}}>
   <Timber position={[0,.55,0]} size={[.19,1.1,.24]}/>
   <Timber position={[0,1.17,0]} size={[.54,.42,.28]} color="#a07749"/>
   <mesh position={[0,1.19,.2]}><sphereGeometry args={[.12,9,7]}/><meshBasicMaterial color="#f7c97b"/></mesh>
  </group>
  <group position={[12.7,0,-63]} onClick={e=>{e.stopPropagation();onInteract('factory');}}>
   <Timber position={[0,.13,0]} size={[2.55,.27,2.55]} color="#574239"/>
   <mesh position={[0,.3,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.75,.1,8,16]}/><meshStandardMaterial color="#bd9b66" metalness={.58} roughness={.39}/></mesh>
   {[-.9,.9].map(x=><Timber key={x} position={[x,.65,0]} size={[.12,1.3,2.55]} color="#695249"/>)}
  </group>
  <RockArch x={101} z={-44} onClick={()=>onInteract('crystals')}/>
  <RockArch x={-73} z={23} ginger onClick={()=>onInteract('gingerbread')}/>
  <group position={[14.2,0,-9]} rotation={[0,Math.PI/2,0]} onClick={e=>{e.stopPropagation();onInteract('rooftop');}}>
   <Timber position={[0,1.1,0]} size={[1.15,2.2,.17]} color="#685450"/>
   <mesh position={[0,1.04,.15]}><torusGeometry args={[.17,.035,7,12]}/><meshStandardMaterial color="#d6ab61" metalness={.55} roughness={.35}/></mesh>
  </group>
  <group position={[70,1,32]} onClick={e=>{e.stopPropagation();onInteract('snowglobe');}}>
   <Timber position={[0,.38,0]} size={[.6,.76,.58]} color="#725653"/>
   <mesh position={[0,1,0]}><sphereGeometry args={[.36,18,12]}/><meshPhysicalMaterial color="#83bdda" emissive="#447f99" emissiveIntensity={.42} metalness={.27} roughness={.13} clearcoat={1}/></mesh>
  </group>
  {Array.from({length:7},(_,i)=><Timber key={i} position={[70+(i-3)*1.35,1.2,28.7]} size={[1.33,.18,.12]} color="#61494a" snow/>)}
  <GingerHouse position={[-58,0,14]} scale={.92}/>
  <GingerHouse position={[-66,0,22]} scale={.7} color="#925964"/>
 </>;
});

function Locomotive(){
 const steam=useRef<T.Group>(null);
 const wheels=useRef<T.Mesh[]>([]);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  wheels.current.forEach(w=>{if(w)w.rotation.x=-t*8;});
  if(steam.current){
   steam.current.children.forEach((p,i)=>{
    const phase=(t*1.6+i*.33)%1;
    p.position.set(0,1.98+phase*2.1,-1.04+phase*.95);
    p.scale.setScalar(.35+phase*.95);
   });
  }
 });
 return <group>
  <Timber position={[0,.39,.28]} size={[1.72,.28,3.65]} color="#1f1c2e"/>
  {/* Snowplow cowcatcher */}
  <mesh position={[0,.32,-1.72]} rotation={[Math.PI*.18,0,0]}><coneGeometry args={[.88,.72,4]}/><meshStandardMaterial color="#f5d07a" metalness={.72} roughness={.25}/></mesh>
  {/* Boiler & glowing golden trim */}
  <mesh position={[0,1.02,-.46]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.54,.58,2.1,16]}/><meshStandardMaterial color="#1f3a5f" roughness={.38} metalness={.35}/></mesh>
  <mesh position={[0,1.02,-.46]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.56,.045,8,18]}/><meshStandardMaterial color="#fde047" metalness={.85}/></mesh>
  <Timber position={[0,1.18,1.12]} size={[1.56,1.68,1.32]} color="#991b22"/>
  <Timber position={[0,2.04,1.12]} size={[1.82,.18,1.58]} color="#fffaf7" snow/>
  <group position={[0,1.35,1.8]} scale={.45}><WindowPane position={[0,0,0]}/></group>
  <mesh position={[0,1.76,-1.08]}><cylinderGeometry args={[.22,.14,.74,10]}/><meshStandardMaterial color="#27272a" metalness={.5}/></mesh>
  {/* Blazing golden headlight & volumetric cone beam shining through tunnel! */}
  <mesh position={[0,1.08,-1.56]}><sphereGeometry args={[.26,12,8]}/><meshBasicMaterial color="#fef08a"/></mesh>
  <mesh position={[0,1.05,-4.6]} rotation={[Math.PI/2,0,0]}>
   <coneGeometry args={[1.65,5.8,14,1,true]}/><meshBasicMaterial color="#fde68a" transparent opacity={.16} side={T.DoubleSide} depthWrite={false}/>
  </mesh>
  {/* Animated chugging white steam puffs */}
  <group ref={steam}>
   {[0,1,2].map(i=><mesh key={i}><sphereGeometry args={[.36,8,6]}/><meshBasicMaterial color="#f8fafc" transparent opacity={.52} depthWrite={false}/></mesh>)}
  </group>
  {/* Spinning brass wheels */}
  {[-.82,.82].flatMap((x,xi)=>[-1.12,.08,1.12].map((z,zi)=><mesh key={x+':'+z} ref={n=>{if(n)wheels.current[xi*3+zi]=n;}} position={[x,.32,z]} rotation={[0,0,Math.PI/2]}>
   <cylinderGeometry args={[.31,.31,.13,14]}/><meshStandardMaterial color="#f4c95d" metalness={.72} roughness={.28}/>
  </mesh>))}
 </group>;
}

const trainBed=()=>buildRibbon(trainCurve,1.75,.021,260);
const railAt=(offset:number)=>()=>{
 const points=Array.from({length:170},(_,i):[number,number]=>{
  const p=trainCurve.getPointAt(i/170),t=trainCurve.getTangentAt(i/170);
  return [p.x+t.z*offset,p.z-t.x*offset];
 });
 return buildRibbon(villageCurve(points,true),.075,.107,260);
};
const leftRail=railAt(-.6),rightRail=railAt(.6);
const ties=Array.from({length:155},(_,i)=>{
 const p=trainCurve.getPointAt(i/155),t=trainCurve.getTangentAt(i/155);
 return {x:p.x,z:p.z,yaw:Math.atan2(t.x,t.z)};
});

function WonderlandExpress({time,turbo=false,hideConsist=false,onInteract}:{time:RefObject<number>;turbo?:boolean;hideConsist?:boolean;onInteract:(id:string)=>void}){
 const train=useRef<T.Group>(null);
 const tieRef=useRef<T.InstancedMesh>(null);
 const cars=useRef<T.Group[]>([]);
 const bed=useGeometry(trainBed),left=useGeometry(leftRail),right=useGeometry(rightRail);
 const nextChime=useRef(-1);
 useLayoutEffect(()=>{
  const tmp=new T.Object3D();
  ties.forEach(({x,z,yaw},i)=>{tmp.position.set(x,villageGround(x,z)+.055,z);tmp.rotation.y=yaw;tmp.updateMatrix();tieRef.current?.setMatrixAt(i,tmp.matrix);});
  if(tieRef.current){tieRef.current.instanceMatrix.needsUpdate=true;tieRef.current.computeBoundingSphere();}
 },[]);
 useFrame(()=>{
  const phase=trainPhase(time.current,turbo);
  trainCurve.getPointAt(phase,ridePoint);trainCurve.getTangentAt(phase,rideTangent);
  train.current?.position.set(ridePoint.x,villageGround(ridePoint.x,ridePoint.z)+.09,ridePoint.z);
  if(train.current)train.current.rotation.y=Math.atan2(-rideTangent.x,-rideTangent.z);
  cars.current.forEach((car,i)=>{
   trainCurve.getPointAt((phase+1-(i+1)*.017)%1,ridePoint);
   trainCurve.getTangentAt((phase+1-(i+1)*.017)%1,rideTangent);
   car.position.set(ridePoint.x,villageGround(ridePoint.x,ridePoint.z)+.09,ridePoint.z);
   car.rotation.y=Math.atan2(-rideTangent.x,-rideTangent.z);
  });
  const leg=Math.floor(time.current/(turbo?6.5:13));
  if(nextChime.current!==leg){
   nextChime.current=leg;
   const station=trainStops[leg%3];
   christmasAudio.playNearbyChime(station.x,station.z);
  }
 });
 return <>
  <mesh geometry={bed}><meshStandardMaterial color="#6b6875" roughness={.76} side={T.DoubleSide}/></mesh>
  {[left,right].map(geometry=><mesh key={geometry.uuid} geometry={geometry}><meshStandardMaterial color="#cbd5e1" metalness={.68} roughness={.25} side={T.DoubleSide}/></mesh>)}
  <instancedMesh ref={tieRef} args={[undefined,undefined,ties.length]}><boxGeometry args={[2.15,.09,.17]}/><meshStandardMaterial color="#534852" roughness={.83}/></instancedMesh>
  <group ref={train} visible={!hideConsist} onClick={e=>{e.stopPropagation();onInteract('train-plaza');}}><Locomotive/></group>
  {['#991b22','#1e4b5b','#7f1d28'].map((color,i)=><group key={color+i} visible={!hideConsist} ref={n=>{if(n)cars.current[i]=n;}} onClick={e=>{e.stopPropagation();onInteract('train-plaza');}}>
   <Timber position={[0,.78,0]} size={[1.72,1.12,3.05]} color={color}/>
   <Timber position={[0,1.38,0]} size={[1.82,.16,3.16]} color="#fffaf7" snow/>
   <Timber position={[0,.48,0]} size={[1.76,.1,3.08]} color="#fde68a"/>
   {[-.85,0,.85].map(wz=>[-.88,.88].map(wx=><mesh key={wz+':'+wx} position={[wx,.92,wz]}>
    <boxGeometry args={[.04,.46,.58]}/><meshBasicMaterial color="#fde68a"/>
   </mesh>))}
  </group>)}
  {trainStops.map((stop,i)=><group key={stop.label} position={[stop.x,.02,stop.z]} onClick={e=>{e.stopPropagation();onInteract(['train','train-lake','train-plaza'][i]);}}>
   <Timber position={[-1.48,.18,0]} size={[.76,.34,3.3]} color="#69554e" snow/>
   <Lantern x={-1.83} z={1.1} short/>
  </group>)}
 </>;
}

function LanternWheel({time,onInteract}:{time:RefObject<number>;onInteract:(id:string)=>void}){
 const spin=useRef<T.Group>(null);
 const baskets=useRef<T.Group[]>([]);
 useFrame(()=>{
  const a=time.current*.27;
  if(spin.current)spin.current.rotation.z=a;
  baskets.current.forEach(group=>{group.rotation.z=-a;});
 });
 return <group position={[53,0,61]} onClick={e=>{e.stopPropagation();onInteract('wheel');}}>
  {[-1,1].map(s=><Timber key={s} position={[s*1.34,3,.02]} size={[.3,6.55,.6]} color="#82515c" rotation={[0,0,s*.4]}/>)}
  <group ref={spin} position={[0,6.1,0]}>
   <mesh><torusGeometry args={[5.13,.13,8,42]}/><meshStandardMaterial color="#ad8459" metalness={.62} roughness={.31}/></mesh>
   {Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4;
    return <group key={i} rotation={[0,0,a]}>
     <Timber position={[0,2.57,0]} size={[.075,5.14,.09]} color="#a78365"/>
     <group position={[0,5.2,0]} rotation={[0,0,-a]}>
      <group ref={n=>{if(n)baskets.current[i]=n;}}>
       <Timber position={[0,-.45,0]} size={[.97,.5,.74]} color={i%2?'#893b52':'#47766d'}/>
       <Timber position={[0,-.15,0]} size={[1,.08,.78]} color="#e5bc83"/>
      </group>
     </group>
     <mesh position={[0,4.93,.2]}><sphereGeometry args={[.15,8,6]}/><meshBasicMaterial color="#ffdfa1"/></mesh>
    </group>;
   })}
  </group>
 </group>;
}

function Fox({following,player,onInteract}:{following:boolean;player:RefObject<{x:number;z:number}>;onInteract:(id:string)=>void}){
 const root=useRef<T.Group>(null),head=useRef<T.Group>(null),tail=useRef<T.Group>(null);
 useFrame(({clock},raw)=>{
  if(!root.current)return;
  const dt=Math.min(raw,.1),p=root.current.position;
  const target=player.current,t=clock.elapsedTime;
  if(following){
   const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
   if(d>20){p.x=target.x+2.6;p.z=target.z+1.5;}
   else if(d>2.35){
    const step=Math.min(d-2,dt*11);
    p.x+=dx/d*step;p.z+=dz/d*step;root.current.rotation.y=Math.atan2(-dx,-dz);
   }
   p.y=villageGround(p.x,p.z)+Math.abs(Math.sin(t*12))*Math.min(.19,Math.max(0,d-2)*.06);
  }else{p.set(-36,villageGround(-36,52),52);root.current.rotation.y=.9;}
  if(head.current)head.current.rotation.x=Math.sin(t*3.3)*.11;
  if(tail.current)tail.current.rotation.y=Math.sin(t*4.2)*.32;
 });
 return <group ref={root} position={[-36,0,52]} onClick={e=>{e.stopPropagation();onInteract('fox');}}>
  <mesh position={[0,.37,0]} scale={[.3,.27,.55]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#c8c9de"/></mesh>
  <group ref={head} position={[0,.55,-.38]}>
   <mesh scale={[.31,.27,.34]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#e7e8ee"/></mesh>
   {[-1,1].map(s=><group key={s}>
    <mesh position={[s*.2,.27,0]} rotation={[0,0,-s*.16]}><coneGeometry args={[.13,.35,5]}/><meshStandardMaterial color="#c5b1c5"/></mesh>
    <mesh position={[s*.14,.025,-.259]}><sphereGeometry args={[.039,7,6]}/><meshStandardMaterial color="#292539"/></mesh>
   </group>)}
   <mesh position={[0,-.08,-.33]}><sphereGeometry args={[.05,8,6]}/><meshStandardMaterial color="#49394b"/></mesh>
  </group>
  <group ref={tail} position={[0,.38,.4]}>
   <mesh position={[0,.1,.36]} rotation={[-.28,0,0]} scale={[.2,.19,.45]}><sphereGeometry args={[1,11,8]}/><meshStandardMaterial color="#e8e8ed"/></mesh>
  </group>
  {[-.16,.16].flatMap(x=>[-.28,.29].map(z=><Timber key={x+':'+z} position={[x,.16,z]} size={[.1,.28,.14]} color="#a29aae"/>) )}
 </group>;
}

const residentProfiles=[
 {home:[-6,-13.5],preset:7,walk:[[ -6,-13.5],[-9,-6],[-6,3],[-4,7]]},
 {home:[-45,4],preset:2,walk:[[-45,4],[-45,-4],[-47,-12],[-48,-18]]},
 {home:[10.5,-44],preset:3,walk:[[10.5,-44],[14,-38],[10,-33],[5,-37]]},
] as const;
function Resident({index,time,player,onInteract}:{index:number;time:RefObject<number>;player:RefObject<{x:number;z:number}>;onInteract:(id:string)=>void}){
 const group=useRef<T.Group>(null),speed=useRef(0);
 const profile=residentProfiles[index];
 const curve=useMemo(()=>villageCurve(profile.walk),[profile]);
 const {camera}=useThree();
 const greeted=useRef(false);
 const [dance,setDance]=useState(false);
 const danceRef=useRef(false);
 const [x,z]=profile.home;
 useFrame(()=>{
  if(!group.current)return;
  const t=time.current,position=group.current.position;
  group.current.visible=Math.hypot(camera.position.x-x,camera.position.z-z)<62;
  if(!group.current.visible)return;
  const playerPos=player.current;
  const distance=Math.hypot(playerPos.x-x,playerPos.z-z);
  const gather=index===0&&worldEventProgress(t,villageEvents.gathering)!==null;
  if(danceRef.current!==gather){danceRef.current=gather;setDance(gather);}
  const phase=(t+index*12)%81;
  const moving=phase>36&&phase<78&&distance>7;
  const progress=moving?Math.sin(T.MathUtils.smoothstep(phase,36,78)*Math.PI):gather?.91:0;
  curve.getPointAt(progress,ridePoint);
  curve.getTangentAt(progress,rideTangent);
  position.set(ridePoint.x,villageGround(ridePoint.x,ridePoint.z),ridePoint.z);
  speed.current=moving?2.2:0;
  group.current.rotation.y=distance<7?Math.atan2(playerPos.x-position.x,playerPos.z-position.z):Math.atan2(rideTangent.x,rideTangent.z)+(phase>57?Math.PI:0);
  if(distance<4.7&&!greeted.current){greeted.current=true;christmasAudio.playNearbyChime(x,z);}
  if(distance>9)greeted.current=false;
 });
 return <group ref={group} position={[x,0,z]} onClick={e=>{e.stopPropagation();onInteract(['chat-plaza','chat-market','chat-workshop'][index]);}}>
  <WardrobeCharacter avatar={characterPresets[profile.preset].defaults} walkSpeed={speed} emote={dance?'dance':'none'} scale={.84}/>
 </group>;
}

const fireworksPalette=[new T.Color('#ebbb88'),new T.Color('#badbd8'),new T.Color('#d0acd8')];
const fireworkCount=108;
function EventSky({time}:{time:RefObject<number>}){
 const sleigh=useRef<T.Group>(null),burst=useRef<T.Points>(null),trail=useRef<T.InstancedMesh>(null);
 const fireworks=useMemo(()=>{
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(fireworkCount*3),3));
  const colors=new Float32Array(fireworkCount*3);
  for(let i=0;i<fireworkCount;i++)fireworksPalette[Math.floor(i/36)].toArray(colors,i*3);
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  return geometry;
 },[]);
 const dummy=useMemo(()=>new T.Object3D(),[]);
 useEffect(()=>()=>fireworks.dispose(),[fireworks]);
 useFrame(()=>{
  const t=time.current;
  const fly=worldEventProgress(t,villageEvents.sleigh);
  if(sleigh.current){
   sleigh.current.visible=fly!==null;
   if(fly!==null)sleigh.current.position.set(-86+fly*174,17+Math.sin(fly*Math.PI)*10,-40-fly*26);
  }
  if(trail.current){
   trail.current.visible=fly!==null;
   if(fly!==null){
    for(let i=0;i<19;i++){
     const at=Math.max(0,fly-i*.0034);
     dummy.position.set(-86+at*174,17+Math.sin(at*Math.PI)*10-i*.018,-40-at*26+Math.sin(t*3-i)*.12);
     dummy.scale.setScalar((1-i/20)*.24);
     dummy.updateMatrix();trail.current.setMatrixAt(i,dummy.matrix);
    }
    trail.current.instanceMatrix.needsUpdate=true;
   }
  }
  if(!burst.current)return;
  const fire=worldEventProgress(t,villageEvents.fireworks);
  burst.current.visible=fire!==null;
  if(fire===null)return;
  const positions=fireworks.getAttribute('position');
  for(let i=0;i<fireworkCount;i++){
   const shell=Math.floor(i/36),idx=i%36;
   const f=(fire*3.5+shell*.24)%1;
   const a=idx*2.399,vertical=1-idx/17.5,side=Math.sqrt(Math.max(0,1-vertical*vertical));
   const rad=f*7;
   positions.setXYZ(i,-20+shell*19+Math.cos(a)*side*rad,27+shell*3+vertical*rad-f*f*3,-36-shell*8+Math.sin(a)*side*rad);
  }
  positions.needsUpdate=true;
 });
 return <>
  <group ref={sleigh} visible={false} rotation={[0,-Math.PI/2,0]} scale={2.5}><VehicleModel type="carriage" speed={12}/></group>
  <instancedMesh ref={trail} visible={false} frustumCulled={false} args={[undefined,undefined,19]}><octahedronGeometry args={[1]}/><meshBasicMaterial color="#fdc385"/></instancedMesh>
  <points ref={burst} geometry={fireworks} visible={false} frustumCulled={false}><pointsMaterial size={.34} vertexColors transparent opacity={.82} depthWrite={false} blending={T.AdditiveBlending}/></points>
 </>;
}

function Parade({time}:{time:RefObject<number>}){
 const group=useRef<T.Group>(null);
 const march=useRef(4);
 const last=useRef(-1);
 useFrame(()=>{
  const t=time.current,phase=worldEventProgress(t,villageEvents.parade);
  if(!group.current)return;
  group.current.visible=phase!==null;
  if(phase===null)return;
  paradeCurve.getPointAt(phase,ridePoint);paradeCurve.getTangentAt(phase,rideTangent);
  group.current.position.set(ridePoint.x,villageGround(ridePoint.x,ridePoint.z),ridePoint.z);
  group.current.rotation.y=Math.atan2(rideTangent.x,rideTangent.z);
  const phrase=Math.floor(t/4);
  if(phrase!==last.current){last.current=phrase;christmasAudio.playNearbyChime(ridePoint.x,ridePoint.z);}
 });
 return <group ref={group} visible={false}>
  {[-1,1].map((s,i)=><group key={s} position={[s*1.45,0,1.2]}>
   <WardrobeCharacter avatar={characterPresets[i?1:3].defaults} walkSpeed={march} scale={.9}/>
  </group>)}
  <group position={[0,0,-1.7]} rotation={[0,Math.PI,0]}><VehicleModel type="christmas-car" speed={3.8}/></group>
 </group>;
}

const courierGift=activityById.get('event-gift')!;
export const VillageLife=memo(function VillageLife({time,player,fox,received,trainTurbo=false,hideTrainConsist=false,onInteract}:{time:RefObject<number>;player:RefObject<{x:number;z:number}>;fox:boolean;received:boolean;trainTurbo?:boolean;hideTrainConsist?:boolean;onInteract:(id:string)=>void}){
 const parcel=useRef<T.Group>(null);
 const bellWindow=useRef<number|null>(null);
 useFrame(()=>{
  const t=time.current;
  if(parcel.current)parcel.current.visible=worldEventProgress(t,villageEvents.gift)!==null;
  const bells=worldEventProgress(t,villageEvents.bells);
  if(bells!==null&&bellWindow.current===null)christmasAudio.playNearbyChime(11,-9);
  bellWindow.current=bells;
 });
 return <>
  {!hideTrainConsist&&<WonderlandExpress time={time} turbo={trainTurbo} onInteract={onInteract}/>}
  <LanternWheel time={time} onInteract={onInteract}/>
  <Fox following={fox} player={player} onInteract={onInteract}/>
  {[0,1,2].map(index=><Resident key={index} index={index} time={time} player={player} onInteract={onInteract}/>)}
  <EventSky time={time}/>
  <Parade time={time}/>
  <group ref={parcel} position={[courierGift.x,0,courierGift.z]} visible={false} onClick={e=>{e.stopPropagation();onInteract('event-gift');}}>
   <Parcel opened={received} color="#8e688e"/>
  </group>
 </>;
});

function Toyworks({running,onToggle}:{running:boolean;onToggle:()=>void}){
 const wheel=useRef<T.Group>(null),parcels=useRef<T.Group[]>([]);
 const time=useRef(0);
 useFrame((_,dt)=>{
  if(running)time.current+=Math.min(dt,.06);
  if(wheel.current)wheel.current.rotation.z=time.current*.72;
  parcels.current.forEach((p,i)=>{p.position.x=((time.current*.9+i*1.47)%7)-3.5;});
 });
 return <>
  <Timber position={[0,3,-4]} size={[13,6,.42]} color="#62536a"/>
  {[-5.4,5.4].map(x=><Timber key={x} position={[x,2,-1]} size={[.28,4,7]} color="#594860"/>)}
  {[-4,0,4].map(x=><WindowPane key={x} position={[x,2.8,-3.72]} width={1.5} height={2.3}/>)}
  <group position={[3.85,.1,.85]} onClick={e=>{e.stopPropagation();onToggle();christmasAudio.playGiftOpen();}}>
   <Timber position={[0,.47,0]} size={[.42,.97,.44]} color="#715266"/>
   <mesh position={[0,1.04,0]}><sphereGeometry args={[.15,9,7]}/><meshBasicMaterial color={running?'#b7e7a6':'#eb8e7f'}/></mesh>
  </group>
  <Timber position={[0,.7,-.86]} size={[8.1,1.3,1.82]} color="#794c61"/>
  <Timber position={[0,1.4,-.86]} size={[7.9,.13,1.45]} color="#474050"/>
  {[0,1,2,3].map(i=><group key={i} position={[0,1.46,-.87]} ref={n=>{if(n)parcels.current[i]=n;}} scale={.59}><Parcel color={['#ae6969','#569487','#8b6c9b','#e5a36e'][i]}/></group>)}
  <group ref={wheel} position={[3.5,2.4,-3.46]}>
   <mesh><torusGeometry args={[1.03,.17,7,18]}/><meshStandardMaterial color="#c99065" metalness={.6} roughness={.4}/></mesh>
   {Array.from({length:9},(_,i)=><group key={i} rotation={[0,0,i*Math.PI*2/9]}><Timber position={[0,1.04,0]} size={[.21,.46,.31]} color="#bb895b"/></group>)}
  </group>
 </>;
}

function CrystalRoom(){
 return <>
  <Timber position={[0,4.2,-9]} size={[27,9.3,.65]} color="#243447"/>
  {[-1,1].map(side=><group key={side} position={[side*6.8,1.22,-.35]} rotation={[0,side*.4,side*.15]}>
   <mesh scale={[1.34,1.6,2.9]}><dodecahedronGeometry args={[1.6,0]}/><meshStandardMaterial color="#243447" roughness={.94}/></mesh>
   <Crystal position={[-side*1.1,-1,1.54]} scale={1.2} color="#95cbd8"/>
  </group>)}
  {Array.from({length:18},(_,i)=>{
   const angle=i*.68,dist=3.2+i%3*.83;
   return <group key={i} position={[Math.sin(angle)*dist,0,-2.8-Math.abs(Math.cos(angle)*dist)]}>
    <mesh position={[0,1.25,0]} scale={[.85,1.65,.82]} rotation={[.13,angle,.13]}><dodecahedronGeometry args={[1.25,0]}/><meshStandardMaterial color="#25364e" roughness={.83}/></mesh>
    <Crystal position={[0,.1,.75]} scale={.52+i%4*.31} color={i%3===0?'#b5a0e7':'#72d8e7'}/>
   </group>;
  })}
  <mesh position={[0,.027,-1.65]} rotation={[-Math.PI/2,0,0]} scale={[4.3,2.2,1]}><circleGeometry args={[1,40]}/><meshPhysicalMaterial color="#45677f" metalness={.55} roughness={.14} clearcoat={1}/></mesh>
 </>;
}

export function DiscoveryRoom({id,collected,onCollect,toyRunning,onToggleToy}:{id:DiscoveryId;collected:boolean;onCollect:()=>void;toyRunning:boolean;onToggleToy:()=>void}){
 const keepsake=useRef<T.Group>(null);
 useFrame(({clock})=>{
  if(keepsake.current){keepsake.current.rotation.y=clock.elapsedTime*.9;keepsake.current.position.y=.94+Math.sin(clock.elapsedTime*2.7)*.16;}
 });
 const color=discoveries[id].color;
 return <>
  <color attach="background" args={[id==='factory'?'#312439':id==='gingerbread'?'#3e304c':'#202d4a']}/>
  <ambientLight intensity={.77} color="#c2cfe4"/>
  <directionalLight position={[-2,5,3]} intensity={1.75} color={color}/>
  <pointLight position={[0,2,-2]} color={color} intensity={11} distance={11}/>
  <Timber position={[0,-.14,0]} size={[26,.28,22]} color={id==='factory'?'#664b58':id==='crystals'?'#5b7790':'#a4b3cd'} snow={id!=='factory'}/>
  {id==='factory'?<Toyworks running={toyRunning} onToggle={onToggleToy}/>:id==='crystals'?<CrystalRoom/>:id==='gingerbread'?<>
   <GingerHouse position={[-3.5,0,-2.7]} color="#a46b62"/>
   <GingerHouse position={[.5,0,-4.8]} scale={.8} color="#a4676c"/>
   <GingerHouse position={[3.65,0,-3.6]} color="#aa7458"/>
  </>:<>
   {[-4,-2,0,2,4].map((x,i)=><group key={x} position={[x,.25,-3-i%2]}>
    <mesh position={[0,1.15,0]}><coneGeometry args={[.94,2.58,10]}/><meshStandardMaterial color={i%2?'#4e7578':'#576f8b'} roughness={.9}/></mesh>
    <mesh position={[0,1.66,0]}><coneGeometry args={[.62,1.59,10]}/><meshStandardMaterial color="#d2dced"/></mesh>
   </group>)}
   <mesh position={[0,-.28,-1]}><sphereGeometry args={[6.7,44,24]}/><meshPhysicalMaterial color="#b6ccf1" roughness={.1} side={T.BackSide} transparent opacity={.16} depthWrite={false}/></mesh>
  </>}
  <group position={[0,0,1.25]} onClick={e=>{e.stopPropagation();onCollect();}}>
   <Timber position={[0,.22,0]} size={[1.15,.44,1]} color="#574a67"/>
   <group ref={keepsake} position={[0,1,0]}>
    <mesh scale={collected?.48:1}><octahedronGeometry args={[.47,0]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={collected?.13:.65} roughness={.29}/></mesh>
   </group>
  </group>
 </>;
}
