'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as T from 'three';
import { getVehicleById, type VehicleType } from './vehicles';

function ReindeerFigure({x,z,lead=false,speedRef}:{x:number;z:number;lead?:boolean;speedRef?:number}){
 const body=useRef<T.Group>(null);
 useFrame(({clock})=>{
  if(!body.current)return;
  const active=(speedRef??0)>.3;
  body.current.position.y=active?Math.abs(Math.sin(clock.elapsedTime*9+x))*.12:Math.sin(clock.elapsedTime*2+x)*.02;
  body.current.rotation.x=active?Math.sin(clock.elapsedTime*9+x)*.07:0;
 });
 return <group ref={body} position={[x,0,z]}>
  <mesh position={[0,.78,0]}><boxGeometry args={[.5,.42,1.15]}/><meshStandardMaterial color="#8c5a3c" roughness={.85}/></mesh>
  <mesh position={[0,1.12,-.52]} rotation={[.4,0,0]}><boxGeometry args={[.28,.45,.32]}/><meshStandardMaterial color="#8c5a3c"/></mesh>
  <mesh position={[0,1.32,-.7]}><boxGeometry args={[.3,.28,.48]}/><meshStandardMaterial color="#9c6a4a"/></mesh>
  <mesh position={[0,1.3,-.95]}><sphereGeometry args={[.075,10,8]}/><meshStandardMaterial color={lead?'#e63946':'#2c1f1a'} emissive={lead?'#e63946':'#000'} emissiveIntensity={lead?.9:0}/></mesh>
  {[-1,1].map(s=><group key={s}>
   <mesh position={[s*.15,1.62,-.6]} rotation={[0,0,s*-.35]}><cylinderGeometry args={[.02,.03,.42,6]}/><meshStandardMaterial color="#5c3d2e"/></mesh>
   <mesh position={[s*.26,1.72,-.6]} rotation={[0,0,s*-.95]}><cylinderGeometry args={[.015,.022,.22,6]}/><meshStandardMaterial color="#5c3d2e"/></mesh>
   <mesh position={[s*.17,.36,-.35]}><cylinderGeometry args={[.06,.05,.62,6]}/><meshStandardMaterial color="#6c422a"/></mesh>
   <mesh position={[s*.17,.36,.35]}><cylinderGeometry args={[.06,.05,.62,6]}/><meshStandardMaterial color="#6c422a"/></mesh>
  </group>)}
 </group>;
}

/**
 * Global modular 3D vehicle renderer usable across any Wonderland world.
 */
export function VehicleModel({
 type,
 colorOverride,
 speed:baseSpeed=0,
 steer:baseSteer=0,
 motion,
 headlights=false,
}: {
 type:VehicleType;
 colorOverride?:string;
 speed?:number;
 steer?:number;
 motion?:{speed:number;steer:number;braking?:boolean;pitch?:number;bank?:number};
 headlights?:boolean;
}){
 const def=getVehicleById(type);
 const steer=motion?.steer??baseSteer;
 const speed=motion?.speed??baseSpeed;
 const primary=colorOverride||def.primary;
 const wheels=useRef<T.Group[]>([]);
 const bodyRef=useRef<T.Group>(null);
 const steeringRef=useRef<T.Group>(null);
 const wingLRef=useRef<T.Mesh>(null);
 const wingRRef=useRef<T.Mesh>(null);
 const rearLights=useRef<(T.MeshStandardMaterial|null)[]>([]);

 useFrame(({clock},dt)=>{
  const speed=motion?.speed??baseSpeed,steer=motion?.steer??baseSteer;
  const t=clock.elapsedTime;
  rearLights.current.forEach(light=>{if(light)light.emissiveIntensity=motion?.braking?2.15:.56;});
  for(let i=0;i<wheels.current.length;i++){
   const w=wheels.current[i];
   if(!w)continue;
   w.rotation.x-=dt*speed*2.8;
   if(i<2&&(type==='car'||type==='christmas-car'))w.rotation.y=steer*.35;
  }
  if(steeringRef.current)steeringRef.current.rotation.y=steer*.42;
  if(wingLRef.current&&wingRRef.current){
   const flap=Math.sin(t*(Math.abs(speed)>1?6.5:2.8))*.16;
   wingLRef.current.rotation.z=.32+flap;
   wingRRef.current.rotation.z=-.32-flap;
  }
  if(bodyRef.current){
   if(type==='sleigh'||type==='carriage'){
    bodyRef.current.position.y=Math.sin(t*3.1)*.24;
    bodyRef.current.rotation.x=motion?.pitch??0;
    bodyRef.current.rotation.z=(motion?.bank??0)-steer*Math.min(1,Math.abs(speed)/16)*.22;
   }else{
    bodyRef.current.position.y=Math.abs(speed)>.4?Math.sin(t*18)*.02:0;
    bodyRef.current.rotation.z=-steer*Math.min(1,Math.abs(speed)/18)*.08;
   }
  }
 });

 if(type==='scooter'){
  return <group ref={bodyRef}>
   <mesh position={[0,.22,0]}><boxGeometry args={[.42,.08,1.35]}/><meshStandardMaterial color={primary} roughness={.45}/></mesh>
   <group ref={steeringRef} position={[0,.25,-.58]}>
    <mesh position={[0,.48,0]} rotation={[-.15,0,0]}><cylinderGeometry args={[.045,.05,.98,8]}/><meshStandardMaterial color={def.trim} metalness={.6} roughness={.28}/></mesh>
    <mesh position={[0,.92,-.06]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.035,.035,.68,8]}/><meshStandardMaterial color="#2c334a"/></mesh>
    {headlights&&<pointLight position={[0,.7,-.65]} intensity={3.2} distance={6} decay={2} color="#fff1b3"/>}
    <mesh position={[0,.86,-.13]}><sphereGeometry args={[.09,10,8]}/><meshStandardMaterial color="#fff3b0" emissive="#ffd166" emissiveIntensity={1}/></mesh>
   </group>
   {[-.55,.55].map((z,i)=><group key={z} ref={n=>{if(n)wheels.current[i]=n;}} position={[0,.19,z]}>
    <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.19,.19,.11,14]}/><meshStandardMaterial color="#242733"/></mesh>
    <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.1,.1,.13,10]}/><meshStandardMaterial color={def.accent}/></mesh>
   </group>)}
  </group>;
 }

 if(type==='bicycle'){
  return <group ref={bodyRef}>
   <mesh position={[0,.56,0]} rotation={[0,0,0]}><boxGeometry args={[.1,.1,1.15]}/><meshStandardMaterial color={primary} roughness={.4}/></mesh>
   <mesh position={[0,.52,.35]} rotation={[.28,0,0]}><cylinderGeometry args={[.04,.04,.65,8]}/><meshStandardMaterial color={primary}/></mesh>
   <mesh position={[0,.82,.42]}><boxGeometry args={[.26,.08,.34]}/><meshStandardMaterial color={def.trim}/></mesh>
   <group ref={steeringRef} position={[0,.56,-.58]}>
    <mesh position={[0,.28,0]}><cylinderGeometry args={[.04,.04,.58,8]}/><meshStandardMaterial color={primary}/></mesh>
    <mesh position={[0,.56,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.032,.032,.72,8]}/><meshStandardMaterial color={def.trim}/></mesh>
    <mesh position={[0,.44,-.24]}><boxGeometry args={[.36,.24,.24]}/><meshStandardMaterial color="#b07d4f"/></mesh>
    <mesh position={[.14,.62,0]}><sphereGeometry args={[.055,10,8]}/><meshStandardMaterial color="#f4c95d" metalness={.8} roughness={.2}/></mesh>
   </group>
   {[-.64,.64].map((z,i)=><group key={z} ref={n=>{if(n)wheels.current[i]=n;}} position={[0,.34,z]}>
    <mesh rotation={[0,Math.PI/2,0]}><torusGeometry args={[.31,.045,8,20]}/><meshStandardMaterial color="#252830"/></mesh>
    <mesh rotation={[0,Math.PI/2,0]}><torusGeometry args={[.27,.015,6,18]}/><meshStandardMaterial color="#dce4ef" metalness={.8} roughness={.2}/></mesh>
   </group>)}
  </group>;
 }

 if(type==='snowmobile'){
  return <group ref={bodyRef}>
   <mesh position={[0,.45,.15]}><boxGeometry args={[1.0,.46,2.1]}/><meshStandardMaterial color={primary} roughness={.38} metalness={.15}/></mesh>
   <mesh position={[0,.7,.45]}><boxGeometry args={[.65,.24,.95]}/><meshStandardMaterial color="#212529"/></mesh>
   <mesh position={[0,.86,-.42]} rotation={[-.5,0,0]}><boxGeometry args={[.88,.48,.08]}/><meshStandardMaterial color="#a8e4ff" transparent opacity={.65}/></mesh>
   <mesh position={[0,.24,.45]}><boxGeometry args={[.62,.28,1.55]}/><meshStandardMaterial color="#23262e" roughness={.95}/></mesh>
   {[-.58,.58].map(x=><mesh key={x} position={[x,.12,-.95]} rotation={[0,steer*.22,0]}>
    <boxGeometry args={[.24,.06,1.15]}/><meshStandardMaterial color="#212529" roughness={.45}/>
   </mesh>)}
   {[-.3,.3].map(x=><mesh key={x} position={[x,.62,-.92]}><sphereGeometry args={[.09,10,8]}/><meshStandardMaterial color="#fff3b0" emissive="#ffd166" emissiveIntensity={1.2}/></mesh>)}
  </group>;
 }

 if(type==='sleigh'){
  return <group ref={bodyRef}>
   <mesh position={[0,.44,0]}><boxGeometry args={[1.64,.42,2.55]}/><meshStandardMaterial color={primary} roughness={.36} metalness={.16}/></mesh>
   {/* Cushioned snow-white velvet seat & crimson candy trim */}
   <mesh position={[0,.67,.12]}><boxGeometry args={[1.42,.13,1.25]}/><meshStandardMaterial color="#fffaf7" roughness={.85}/></mesh>
   <mesh position={[0,.86,1.08]}><boxGeometry args={[1.66,.68,.38]}/><meshStandardMaterial color="#7f1d28" roughness={.4}/></mesh>
   <mesh position={[0,1.22,1.08]}><boxGeometry args={[1.74,.1,.44]}/><meshStandardMaterial color={def.accent} metalness={.78} roughness={.2}/></mesh>
   <mesh position={[0,.78,-1.18]} rotation={[-.32,0,0]}><boxGeometry args={[1.64,.56,.22]}/><meshStandardMaterial color={primary}/></mesh>
   <mesh position={[0,1.06,-1.24]}><boxGeometry args={[1.72,.09,.12]}/><meshStandardMaterial color={def.accent} metalness={.78} roughness={.2}/></mesh>
   {[-.86,.86].map(x=><group key={x}>
    <mesh position={[x,.74,0]}><boxGeometry args={[.12,.38,2.4]}/><meshStandardMaterial color={def.accent} metalness={.72} roughness={.22}/></mesh>
    <mesh position={[x,.12,0]}><boxGeometry args={[.12,.11,2.95]}/><meshStandardMaterial color={def.accent} metalness={.8} roughness={.18}/></mesh>
    <mesh position={[x,.29,-1.48]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.26,.06,8,14,Math.PI]}/><meshStandardMaterial color={def.accent} metalness={.8} roughness={.18}/></mesh>
   </group>)}
   {/* Hitch beams & golden reins to flying reindeer pair! */}
   {[-.52,.52].map(x=><group key={'rein-'+x}>
    <mesh position={[x,.52,-1.55]}><boxGeometry args={[.06,.06,1.4]}/><meshStandardMaterial color={def.accent} metalness={.7}/></mesh>
    <mesh position={[x,.98,-1.95]} rotation={[.12,0,0]}><boxGeometry args={[.03,.03,2.3]}/><meshStandardMaterial color="#f5d07a" metalness={.6}/></mesh>
   </group>)}
   <ReindeerFigure x={-.55} z={-2.85} lead speedRef={Math.max(6,Math.abs(speed))}/>
   <ReindeerFigure x={.55} z={-2.85} speedRef={Math.max(6,Math.abs(speed))}/>
   {/* Toy Sack on back + warm bow lantern + magical flight stardust ring */}
   <mesh position={[0,.96,.78]}><sphereGeometry args={[.48,12,10]}/><meshStandardMaterial color="#1e6f5c" roughness={.85}/></mesh>
   <mesh position={[0,.56,-1.36]}><sphereGeometry args={[.18,10,8]}/><meshStandardMaterial color="#fff6bd" emissive="#ffb703" emissiveIntensity={1.8}/></mesh>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.55,0]}><ringGeometry args={[1.15,1.8,24]}/><meshBasicMaterial color="#ffe082" transparent opacity={.26} side={T.DoubleSide} depthWrite={false}/></mesh>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,-2.05,0]}><circleGeometry args={[1.55,24]}/><meshBasicMaterial color="#ffe082" transparent opacity={.14} depthWrite={false}/></mesh>
  </group>;
 }

 if(type==='carriage'){
  return <group ref={bodyRef}>
   {/* Royal crimson & snow-white velvet sky cabin */}
   <mesh position={[0,.66,.65]}><boxGeometry args={[1.82,.64,2.4]}/><meshStandardMaterial color={primary} roughness={.42} metalness={.15}/></mesh>
   <mesh position={[0,1.02,.65]}><boxGeometry args={[1.9,.12,2.48]}/><meshStandardMaterial color={def.accent} metalness={.76} roughness={.22}/></mesh>
   {/* Warm glowing arched cabin windows */}
   {[-.93,.93].map(wx=><mesh key={wx} position={[wx,1.25,.65]}><boxGeometry args={[.06,.56,1.35]}/><meshStandardMaterial color="#ffe8a3" emissive="#ffb703" emissiveIntensity={1.2}/></mesh>)}
   {/* Ornate canopy roof + snow trim + crown finial */}
   <mesh position={[0,1.58,.65]}><boxGeometry args={[2.02,.22,2.45]}/><meshStandardMaterial color={def.accent} metalness={.68} roughness={.26}/></mesh>
   <mesh position={[0,1.74,.65]}><boxGeometry args={[1.86,.14,2.28]}/><meshStandardMaterial color="#fffaf7" roughness={.92}/></mesh>
   <mesh position={[0,2.04,.65]}><octahedronGeometry args={[.26]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.6}/></mesh>
   {[-.86,.86].flatMap(x=>[-.32,1.62].map(z=><mesh key={x+':'+z} position={[x,1.12,z]}><cylinderGeometry args={[.07,.07,.95,8]}/><meshStandardMaterial color={def.accent} metalness={.75}/></mesh>))}
   {/* Golden aerodynamic sky wings gently flapping while flying! */}
   <mesh ref={wingLRef} position={[-1.45,1.05,.65]} rotation={[.12,0,.32]}>
    <boxGeometry args={[1.15,.08,1.35]}/><meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={.75} transparent opacity={.88}/>
   </mesh>
   <mesh ref={wingRRef} position={[1.45,1.05,.65]} rotation={[.12,0,-.32]}>
    <boxGeometry args={[1.15,.08,1.35]}/><meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={.75} transparent opacity={.88}/>
   </mesh>
   {/* Coach glowing lanterns */}
   {[-.92,.92].map(x=><mesh key={x} position={[x,1.22,-.48]}><sphereGeometry args={[.15,8,6]}/><meshBasicMaterial color="#fff3c4"/></mesh>)}
   {/* Curved golden sky-runners + trailing stardust ribbons */}
   {[-.92,.92].map(x=><group key={'run-'+x}>
    <mesh position={[x,.12,.65]}><boxGeometry args={[.13,.11,2.95]}/><meshStandardMaterial color={def.accent} metalness={.84} roughness={.18}/></mesh>
    <mesh position={[x,.3,-.82]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.26,.065,8,14,Math.PI]}/><meshStandardMaterial color={def.accent} metalness={.84} roughness={.18}/></mesh>
    <mesh position={[x,.12,3.1]} rotation={[Math.PI/2,0,0]}><coneGeometry args={[.18,2.2,8]}/><meshBasicMaterial color="#ffe082" transparent opacity={.48} depthWrite={false}/></mesh>
   </group>)}
   {/* Hitch beams & golden reins to sky-galloping reindeer */}
   {[-.55,.55].map(x=><group key={x}>
    <mesh position={[x,.52,-1.05]}><boxGeometry args={[.07,.07,2.2]}/><meshStandardMaterial color="#f5d07a" metalness={.6}/></mesh>
    <mesh position={[x,1.04,-1.1]} rotation={[.12,0,0]}><boxGeometry args={[.03,.03,2.1]}/><meshStandardMaterial color="#fde68a"/></mesh>
   </group>)}
   <ReindeerFigure x={-.58} z={-2.25} lead speedRef={Math.max(8,Math.abs(speed))}/>
   <ReindeerFigure x={.58} z={-2.25} speedRef={Math.max(8,Math.abs(speed))}/>
   {/* Radiant hover halo below the coach */}
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.5,0]}><ringGeometry args={[1.35,2.2,28]}/><meshBasicMaterial color="#fde68a" transparent opacity={.34} side={T.DoubleSide} depthWrite={false}/></mesh>
  </group>;
 }

 // Default: car / christmas-car
 const isXmas=type==='christmas-car';
 return <group ref={bodyRef}>
  {headlights&&<pointLight position={[0,.64,-1.85]} intensity={5.5} decay={2} distance={8} color="#fff4cd"/>}
  <mesh position={[0,.52,0]}><boxGeometry args={[1.66,.54,2.85]}/><meshStandardMaterial color={primary} roughness={.36} metalness={.15}/></mesh>
  <mesh position={[0,.34,-1.4]}><boxGeometry args={[1.55,.15,.16]}/><meshStandardMaterial color={def.trim} metalness={.6} roughness={.25}/></mesh>
  <mesh position={[0,.34,1.4]}><boxGeometry args={[1.55,.15,.16]}/><meshStandardMaterial color={def.trim} metalness={.6} roughness={.25}/></mesh>
  <mesh position={[0,.98,-.36]}><boxGeometry args={[1.42,.38,.1]}/><meshStandardMaterial color="#bae6fd" transparent opacity={.72} metalness={.2} roughness={.1}/></mesh>
  {isXmas&&<>
   <mesh position={[0,1.42,.3]}><boxGeometry args={[1.5,.15,1.45]}/><meshStandardMaterial color={def.accent} roughness={.5}/></mesh>
   {[-.65,.65].flatMap(x=>[-.3,.85].map(z=><mesh key={x+':'+z} position={[x,1.06,z]}><cylinderGeometry args={[.05,.05,.72,8]}/><meshStandardMaterial color={def.trim}/></mesh>))}
   {/* Mini roof Christmas tree! */}
   <mesh position={[0,1.72,.3]}><coneGeometry args={[.35,.65,7]}/><meshStandardMaterial color="#2a9d8f"/></mesh>
   <mesh position={[0,2.08,.3]}><octahedronGeometry args={[.1]}/><meshStandardMaterial color="#ffd166" emissive="#ffd166" emissiveIntensity={1}/></mesh>
   {/* Front festive wreath */}
   <mesh position={[0,.62,-1.46]}><torusGeometry args={[.22,.06,8,14]}/><meshStandardMaterial color="#1e6f5c"/></mesh>
   <mesh position={[0,.8,-1.5]}><sphereGeometry args={[.06,8,6]}/><meshStandardMaterial color="#e63946"/></mesh>
  </>}
  {[-.58,.58].map(x=><group key={x}>
   <mesh position={[x,.62,-1.44]}><sphereGeometry args={[.13,10,8]}/><meshStandardMaterial color="#fff3b0" emissive="#ffd166" emissiveIntensity={1.4}/></mesh>
   <mesh position={[x,.58,1.44]}><boxGeometry args={[.24,.12,.06]}/><meshStandardMaterial ref={material=>{rearLights.current[x<0?0:1]=material;}} color="#cf3555" emissive="#ee3755" emissiveIntensity={.65}/></mesh>
  </group>)}
  {[-1,1].flatMap((z,j)=>[-1,1].map((x,i)=><group key={x+':'+z} ref={n=>{if(n)wheels.current[j*2+i]=n;}} position={[x*.84,.33,z*.94]}>
   <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.33,.33,.22,16]}/><meshStandardMaterial color="#23242b" roughness={.85}/></mesh>
   <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.18,.18,.24,10]}/><meshStandardMaterial color={def.trim} metalness={.65} roughness={.25}/></mesh>
  </group>))}
 </group>;
}
