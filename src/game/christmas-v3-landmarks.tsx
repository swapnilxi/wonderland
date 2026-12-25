'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import * as T from 'three';
import { Lantern, Timber, WindowPane } from './christmas-landscape';
import { snowHeight, villageGround } from './christmas-village-v2';

type Vec3=[number,number,number];

/**
 * 1. Santa's Castle — Elevated fairytale winter palace crowning the northern ridge
 */
export function SantasCastle({onEnter,onSleighFlight}:{onEnter:()=>void;onSleighFlight:()=>void}){
 const baseY=villageGround(0,-104);
 const bannerRefs=useRef<T.Mesh[]>([]);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  bannerRefs.current.forEach((m,i)=>{
   if(m)m.rotation.z=Math.sin(t*2.6+i)*.14;
  });
 });
 return <group position={[0,baseY,-104]}>
  {/* Raised stone palace terrace + grand red-carpet staircase */}
  <mesh position={[0,1.2,0]}><boxGeometry args={[28,2.4,19]}/><meshStandardMaterial color="#4b5a73" roughness={.82}/></mesh>
  <mesh position={[0,2.46,0]}><boxGeometry args={[28.4,.2,19.4]}/><meshStandardMaterial color="#dbe8f4" roughness={.9}/></mesh>
  {/* Grand red carpet stair descending toward North Star Shrine */}
  {Array.from({length:5},(_,i)=><mesh key={i} position={[0,.25+i*.48,10.2+(4-i)*1.1]}>
   <boxGeometry args={[6.2,.52,1.25]}/><meshStandardMaterial color={i%2===0?'#7c8ea8':'#6d7f9a'} roughness={.8}/>
  </mesh>)}
  <mesh position={[0,1.3,12.2]} rotation={[.42,0,0]}><boxGeometry args={[3.2,.08,5.8]}/><meshStandardMaterial color="#9e2a2b" roughness={.92}/></mesh>
  {/* Main castle keep */}
  <Timber position={[0,7.2,-1.2]} size={[17,9.6,10.5]} color="#d8dee9"/>
  <Timber position={[0,12.1,-1.2]} size={[17.8,.5,11.2]} color="#f4c95d"/>
  {/* Grand central spire */}
  <mesh position={[0,16.4,-1.2]}><cylinderGeometry args={[3.3,3.8,8.5,10]}/><meshStandardMaterial color="#cbd5e1" roughness={.72}/></mesh>
  <mesh position={[0,23.2,-1.2]}><coneGeometry args={[4.2,6.4,10]}/><meshStandardMaterial color="#1d4e89" roughness={.48} metalness={.15}/></mesh>
  <mesh position={[0,23.6,-1.2]}><coneGeometry args={[3.8,4.6,10]}/><meshStandardMaterial color="#e8f3fa" roughness={.9}/></mesh>
  <mesh position={[0,26.8,-1.2]}><octahedronGeometry args={[.95]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.6}/></mesh>
  {/* 4 fairytale corner turrets */}
  {[[-9.6,4.2],[9.6,4.2],[-9.6,-5.8],[9.6,-5.8]].map(([tx,tz],i)=><group key={i} position={[tx,2.4,tz]}>
   <mesh position={[0,5.2,0]}><cylinderGeometry args={[2.1,2.4,10.4,10]}/><meshStandardMaterial color="#e2e8f0" roughness={.74}/></mesh>
   <mesh position={[0,10.5,0]}><cylinderGeometry args={[2.35,2.35,.55,10]}/><meshStandardMaterial color="#f4c95d"/></mesh>
   <mesh position={[0,13.4,0]}><coneGeometry args={[2.65,5.4,10]}/><meshStandardMaterial color={i<2?'#9e2a2b':'#1e6f5c'} roughness={.5}/></mesh>
   <mesh position={[0,13.8,0]}><coneGeometry args={[2.2,3.4,10]}/><meshStandardMaterial color="#eef6fb" roughness={.9}/></mesh>
   {/* Waving turret flag */}
   <mesh position={[0,16.4,0]}><cylinderGeometry args={[.06,.06,2.2,6]}/><meshStandardMaterial color="#f4c95d"/></mesh>
   <mesh ref={n=>{if(n)bannerRefs.current[i]=n;}} position={[.58,16.95,0]}>
    <boxGeometry args={[1.1,.52,.06]}/><meshStandardMaterial color={i%2===0?'#e63946':'#f4c95d'}/>
   </mesh>
   <mesh position={[0,7.2,2.15]}><sphereGeometry args={[.42,10,8]}/><meshBasicMaterial color="#ffe8a3"/></mesh>
  </group>)}
  {/* Castle glowing arched windows */}
  {[-5.2,-2.2,2.2,5.2].map(x=><WindowPane key={x} position={[x,8.2,4.1]} width={1.65} height={2.3}/>)}
  {/* Central rose window */}
  <mesh position={[0,11.2,4.15]}><torusGeometry args={[1.25,.16,8,20]}/><meshStandardMaterial color="#f4c95d" metalness={.7}/></mesh>
  <mesh position={[0,11.2,4.08]}><circleGeometry args={[1.2,20]}/><meshBasicMaterial color="#ffd580"/></mesh>
  {/* Interactive grand palace entrance */}
  <group position={[0,2.5,4.15]} onClick={e=>{e.stopPropagation();onEnter();}}>
   <mesh position={[0,2.1,0]}><boxGeometry args={[3.8,4.2,.32]}/><meshStandardMaterial color="#5e2129" roughness={.65}/></mesh>
   <mesh position={[0,2.4,.2]}><torusGeometry args={[.95,.14,8,16]}/><meshStandardMaterial color="#f4c95d" metalness={.75}/></mesh>
  </group>
  {/* Sleigh Launch Balcony */}
  <group position={[11.2,2.5,7.2]} onClick={e=>{e.stopPropagation();onSleighFlight();}}>
   <Timber position={[0,.15,0]} size={[4.2,.3,3.2]} color="#6f4e37" snow/>
   <mesh position={[0,.65,0]}><octahedronGeometry args={[.55]}/><meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={1.4}/></mesh>
  </group>
  <Lantern x={-3.6} z={9.2} y={2.5}/>
  <Lantern x={3.6} z={9.2} y={2.5}/>
  <pointLight position={[0,9,7]} color="#ffd580" intensity={24} distance={36} decay={2}/>
 </group>;
}

/**
 * 2. Northern Lights Observatory — East mountain peak panorama & animated constellations
 */
export function NorthernLightsObservatory({onGaze}:{onGaze:()=>void}){
 const x=92,z=-64;
 const baseY=Math.max(snowHeight(x,z),3.8);
 const domeRef=useRef<T.Group>(null);
 const starsRingRef=useRef<T.Group>(null);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  if(domeRef.current)domeRef.current.rotation.y=Math.sin(t*.18)*.42;
  if(starsRingRef.current){
   starsRingRef.current.rotation.y=t*.14;
   starsRingRef.current.rotation.x=Math.sin(t*.2)*.08;
  }
 });
 return <group position={[x,baseY,z]} onClick={e=>{e.stopPropagation();onGaze();}}>
  {/* Deep stone cliff plinth extending into mountain slope (zero gap from any angle!) */}
  <mesh position={[0,-3.2,0]}><cylinderGeometry args={[9.2,11.6,8.2,24]}/><meshStandardMaterial color="#3b495e" roughness={.9}/></mesh>
  <mesh position={[0,.6,0]}><cylinderGeometry args={[9.2,9.8,1.2,24]}/><meshStandardMaterial color="#475569" roughness={.84}/></mesh>
  <mesh position={[0,1.26,0]}><cylinderGeometry args={[9.0,9.0,.18,24]}/><meshStandardMaterial color="#dce8f2" roughness={.88}/></mesh>
  {/* Continuous handrail + 12 posts */}
  <mesh position={[0,2.28,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[8.6,.12,8,28]}/><meshStandardMaterial color="#cbd5e1" roughness={.6}/></mesh>
  {Array.from({length:12},(_,i)=>{
   const a=(i/12)*Math.PI*2;
   return <Timber key={i} position={[Math.cos(a)*8.6,1.8,Math.sin(a)*8.6]} size={[.22,1.15,.22]} color="#64748b"/>;
  })}
  {/* Observatory rotunda tower */}
  <mesh position={[0,4.6,0]}><cylinderGeometry args={[4.8,5.3,6.6,18]}/><meshStandardMaterial color="#e2e8f0" roughness={.65}/></mesh>
  <mesh position={[0,7.9,0]}><cylinderGeometry args={[5.15,5.15,.45,18]}/><meshStandardMaterial color="#d4a34a" metalness={.65} roughness={.28}/></mesh>
  {/* Rotating copper dome + telescope aperture */}
  <group ref={domeRef} position={[0,8.1,0]}>
   <mesh><sphereGeometry args={[4.9,22,16,0,Math.PI*2,0,Math.PI*.52]}/><meshStandardMaterial color="#2a7c82" metalness={.55} roughness={.32}/></mesh>
   {/* Giant refracting brass telescope */}
   <group position={[0,1.8,2.9]} rotation={[-.46,0,0]}>
    <mesh><cylinderGeometry args={[.42,.58,5.2,12]}/><meshStandardMaterial color="#e0b35e" metalness={.82} roughness={.2}/></mesh>
    <mesh position={[0,2.7,0]}><cylinderGeometry args={[.52,.44,.45,12]}/><meshStandardMaterial color="#a8e4ff" emissive="#38bdf8" emissiveIntensity={.7}/></mesh>
   </group>
  </group>
  {/* Animated constellation halo floating above the observatory */}
  <group ref={starsRingRef} position={[0,14.5,0]}>
   <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[7.2,.06,6,36]}/><meshBasicMaterial color="#93c5fd" transparent opacity={.48}/></mesh>
   {Array.from({length:8},(_,i)=>{
    const a=(i/8)*Math.PI*2;
    return <mesh key={i} position={[Math.cos(a)*7.2,Math.sin(a*2)*.65,Math.sin(a)*7.2]}>
     <octahedronGeometry args={[.35]}/><meshBasicMaterial color="#fef08a"/>
    </mesh>;
   })}
  </group>
  {/* Warm arched observation windows */}
  {[0,Math.PI/2,Math.PI,-Math.PI/2].map(ry=><group key={ry} position={[Math.sin(ry)*5.05,4.2,Math.cos(ry)*5.05]} rotation={[0,ry,0]}>
   <WindowPane position={[0,0,0]} width={1.5} height={2.1}/>
  </group>)}
  <pointLight position={[0,6,6]} color="#7dd3fc" intensity={16} distance={28} decay={2}/>
 </group>;
}

/**
 * 3. Gingerbread Village — Confectionery district in the west glade
 */
export function GingerbreadVillage({onInteract}:{onInteract:(id:string)=>void}){
 const windmill=useRef<T.Group>(null);
 useFrame(({clock})=>{if(windmill.current)windmill.current.rotation.z=clock.elapsedTime*.65;});
 const baseY=villageGround(-82,16);
 const cottages:[Vec3,string,string][]=[
  [[-82,0,10],'#c9835b','#f472b6'],
  [[-92,0,22],'#b87358','#38bdf8'],
  [[-74,0,28],'#d49263','#ffd166'],
 ];
 return <group position={[0,baseY,0]}>
  {/* Confectionery stone courtyard */}
  <mesh position={[-82,.04,19]} rotation={[-Math.PI/2,0,0]}>
   <circleGeometry args={[14,28]}/><meshStandardMaterial color="#e8d5c4" roughness={.92}/>
  </mesh>
  {/* Gingerbread Cottages with scalloped icing roofs & gumdrops */}
  {cottages.map(([pos,wall,accent],idx)=><group key={idx} position={pos} rotation={[0,idx===0?.2:idx===1?-.45:Math.PI-.3,0]} onClick={e=>{e.stopPropagation();onInteract('gingerbread');}}>
   <Timber position={[0,1.9,0]} size={[5.4,3.8,4.6]} color={wall}/>
   {/* Icing trim roof */}
   <mesh position={[0,4.6,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[4.4,2.5,4]}/><meshStandardMaterial color="#fffaf5" roughness={.82}/></mesh>
   <mesh position={[0,3.85,0]}><boxGeometry args={[5.7,.28,4.9]}/><meshStandardMaterial color="#fff8e8" roughness={.85}/></mesh>
   {/* Gumdrops along roof rim */}
   {[-1.8,-.6,.6,1.8].map((gx,k)=><mesh key={k} position={[gx,4.05,2.42]}>
    <sphereGeometry args={[.22,8,6]}/><meshStandardMaterial color={k%2?accent:'#ef4444'} emissive={k%2?accent:'#ef4444'} emissiveIntensity={.35}/>
   </mesh>)}
   {/* Wafer door + sugar windows */}
   <mesh position={[0,1.05,2.35]}><boxGeometry args={[1.25,2.1,.16]}/><meshStandardMaterial color="#7f3b4a"/></mesh>
   {[-1.6,1.6].map(wx=><WindowPane key={wx} position={[wx,2.05,2.32]} width={1.05} height={1.15}/>)}
  </group>)}
  {/* Spinning Peppermint Windmill */}
  <group position={[-88,0,6]}>
   <mesh position={[0,4.4,0]}><cylinderGeometry args={[1.2,1.9,8.8,10]}/><meshStandardMaterial color="#f8e1d4" roughness={.8}/></mesh>
   <mesh position={[0,9.5,0]}><coneGeometry args={[1.6,2.2,10]}/><meshStandardMaterial color="#e63946"/></mesh>
   <group ref={windmill} position={[0,7.2,1.5]}>
    {[0,Math.PI/2,Math.PI,-Math.PI/2].map(a=><mesh key={a} rotation={[0,0,a]} position={[Math.sin(a)*2.2,Math.cos(a)*2.2,0]}>
     <boxGeometry args={[.65,4.2,.12]}/><meshStandardMaterial color={a===0||a===Math.PI?'#e63946':'#fffaf5'}/>
    </mesh>)}
   </group>
  </group>
  {/* Giant Lollipop Candy Garden */}
  {[[-74,12,'#f472b6'],[-79,24,'#38bdf8'],[-88,16,'#ffd166'],[-84,26,'#4ade80']].map(([lx,lz,c],i)=><group key={i} position={[lx as number,0,lz as number]}>
   <mesh position={[0,1.6,0]}><cylinderGeometry args={[.1,.1,3.2,8]}/><meshStandardMaterial color="#fffaf5"/></mesh>
   <mesh position={[0,3.2,0]} rotation={[Math.PI/2,0,i*.4]}><cylinderGeometry args={[.82,.82,.22,16]}/><meshStandardMaterial color={c as string} emissive={c as string} emissiveIntensity={.35}/></mesh>
  </group>)}
  <Lantern x={-76} z={17} color="#ffccd5"/>
 </group>;
}

/**
 * 4. Festival Island — Amusement stage, floating sky lanterns & fireworks trigger
 */
export function FestivalIsland({onFireworks}:{onFireworks:()=>void}){
 const lanternsRef=useRef<T.Group>(null);
 const stageRef=useRef<T.Group>(null);
 const skyLanterns=useMemo(()=>Array.from({length:12},(_,i)=>({
  x:(Math.sin(i*1.9)*7.5),
  z:(Math.cos(i*2.3)*6.5),
  speed:.55+(i%4)*.18,
  offset:i*2.1,
 })),[]);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  if(lanternsRef.current){
   lanternsRef.current.children.forEach((c,i)=>{
    const d=skyLanterns[i];
    if(!d)return;
    const h=((t*d.speed+d.offset)%18);
    c.position.set(d.x+Math.sin(t*.7+i)*.9,3.5+h,d.z+Math.cos(t*.6+i)*.8);
   });
  }
  if(stageRef.current){
   stageRef.current.children.forEach((c,i)=>{
    c.position.y=1.15+Math.abs(Math.sin(t*5.5+i))*.28;
   });
  }
 });
 return <group position={[84,0,52]}>
  {/* Raised snow island platform grounded into terrain + timber boardwalk with pilings */}
  <mesh position={[0,-1.1,0]}><cylinderGeometry args={[12.5,15.8,3.9,24]}/><meshStandardMaterial color="#475569" roughness={.9}/></mesh>
  <mesh position={[0,.45,0]}><cylinderGeometry args={[12.5,13.6,.95,24]}/><meshStandardMaterial color="#e6eff7" roughness={.9}/></mesh>
  <mesh position={[0,.9,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[10.8,11.6,28]}/><meshBasicMaterial color="#ffd166" transparent opacity={.45}/></mesh>
  {/* Connecting boardwalk back toward Adventure Park + support pilings */}
  <Timber position={[-13.5,.35,-1.5]} size={[9.5,.28,3.6]} color="#6f4e37"/>
  {[-17,-14,-11].flatMap(px=>[-2.8,-.2].map(pz=><Timber key={px+':'+pz} position={[px,-.55,pz]} size={[.28,1.8,.28]} color="#4a3728"/>))}
  {/* Illuminated Festive Performance Stage with 4 corner gold pillars */}
  <Timber position={[0,1.25,-2.5]} size={[8.6,.5,5.2]} color="#5e2129"/>
  {[-3.9,3.9].flatMap(sx=>[-4.7,-.3].map(sz=><Timber key={sx+':'+sz} position={[sx,3.6,sz]} size={[.24,4.6,.24]} color="#f4c95d"/>))}
  <Timber position={[0,5.8,-2.5]} size={[9.2,.38,5.6]} color="#b52332" snow/>
  {/* Animated glowing stage orbs / festive dancers */}
  <group ref={stageRef} position={[0,0,-2.5]}>
   {[-2.2,0,2.2].map((dx,i)=><mesh key={i} position={[dx,1.5,0]}>
    <capsuleGeometry args={[.3,.7,6,10]}/><meshStandardMaterial color={i===1?'#ffd166':i===0?'#38bdf8':'#f472b6'} emissive={i===1?'#ffb703':i===0?'#0284c7':'#db2777'} emissiveIntensity={.75}/>
   </mesh>)}
  </group>
  {/* Fireworks Trigger Podium */}
  <group position={[0,.9,5.4]} onClick={e=>{e.stopPropagation();onFireworks();}}>
   <Timber position={[0,.55,0]} size={[1.1,1.1,1.1]} color="#3b2f63"/>
   <mesh position={[0,1.35,0]}><octahedronGeometry args={[.42]}/><meshStandardMaterial color="#ff9f43" emissive="#ff6b6b" emissiveIntensity={1.6}/></mesh>
  </group>
  {/* Drifting warm paper sky lanterns */}
  <group ref={lanternsRef}>
   {skyLanterns.map((_,i)=><mesh key={i}>
    <cylinderGeometry args={[.32,.26,.55,8]}/><meshBasicMaterial color="#ffe599" transparent opacity={.85}/>
   </mesh>)}
  </group>
  <Lantern x={-6.5} z={6.2} y={.9}/>
  <Lantern x={6.5} z={6.2} y={.9}/>
  <pointLight position={[0,5,0]} color="#ffd580" intensity={18} distance={30} decay={2}/>
 </group>;
}

/**
 * 5. Winter Resort & Alpine Ski Lodge — Slalom course & cocoa terrace
 */
export function WinterResort({onSkiRun}:{onSkiRun:()=>void}){
 return <group position={[-4,villageGround(-4,78),78]}>
  {/* A-frame alpine ski lodge */}
  <Timber position={[0,2.8,0]} size={[11.2,5.6,8.2]} color="#6f4e37"/>
  <mesh position={[0,7.2,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[8.6,4.4,4]}/><meshStandardMaterial color="#3d2c2e" roughness={.8}/></mesh>
  <mesh position={[0,7.7,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[7.9,3.5,4]}/><meshStandardMaterial color="#eef6fb" roughness={.92}/></mesh>
  {/* Panoramic sunlit cocoa terrace */}
  <Timber position={[0,.28,5.6]} size={[12.5,.55,4.6]} color="#9c6f4b"/>
  {[-3.4,3.4].map(tx=><group key={tx} position={[tx,.8,5.8]}>
   <mesh position={[0,0,0]}><cylinderGeometry args={[.75,.75,.12,12]}/><meshStandardMaterial color="#d4a373"/></mesh>
   <mesh position={[0,1.2,0]}><cylinderGeometry args={[.06,.06,2.4,6]}/><meshStandardMaterial color="#4a3728"/></mesh>
   <mesh position={[0,2.2,0]}><coneGeometry args={[1.3,.6,10]}/><meshStandardMaterial color={tx<0?'#b52332':'#1e6f5c'}/></mesh>
  </group>)}
  {/* Glowing chalet windows */}
  {[-3.2,0,3.2].map(wx=><WindowPane key={wx} position={[wx,2.9,4.15]} width={2.1} height={2.3}/>)}
  {/* Interactive Ski Run Start Gate */}
  <group position={[11,1.6,-11]} onClick={e=>{e.stopPropagation();onSkiRun();}}>
   {[-1.8,1.8].map(gx=><Timber key={gx} position={[gx,1.6,0]} size={[.18,3.2,.18]} color="#e63946"/>)}
   <Timber position={[0,3.1,0]} size={[3.9,.38,.2]} color="#1d3557"/>
   <mesh position={[0,.8,0]}><octahedronGeometry args={[.4]}/><meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.4}/></mesh>
  </group>
  {/* Slalom gate poles along sled slope */}
  {[[14,-15,'#e63946'],[17,-20,'#38bdf8'],[20,-26,'#e63946'],[22,-31,'#38bdf8']].map(([gx,gz,col],i)=><mesh key={i} position={[gx as number,villageGround(gx as number-4,gz as number+78)-villageGround(-4,78)+1.0,gz as number]}>
   <cylinderGeometry args={[.07,.07,2.1,6]}/><meshStandardMaterial color={col as string}/>
  </mesh>)}
  <Lantern x={-6.4} z={5.8} y={.3}/>
  <Lantern x={6.4} z={5.8} y={.3}/>
 </group>;
}

/**
 * 6. Railway Scenic Tunnel & Decorated Station Canopies (enhances V2 North Star Express)
 */
export function RailwayLandmarks({onEnterTunnel}:{onEnterTunnel?:()=>void}){
 const stops:[number,number,number][]=[[17,-30,0],[31,25,Math.PI/2],[-12,22,Math.PI]];
 return <group>
  {/* Grand Snow-Capped Polar Express Mountain Tunnel right along the west city boulevard (z: -13..+9) */}
  <group position={[-20,villageGround(-20,-2),-2]} onClick={e=>{e.stopPropagation();onEnterTunnel?.();}}>
   {Array.from({length:7},(_,i)=>{
    const az=-10+i*3.4;
    return <group key={i} position={[0,0,az]}>
     <mesh position={[0,2.55,0]}><torusGeometry args={[4.4,1.35,10,22,Math.PI]}/><meshStandardMaterial color={i===0||i===6?'#64748b':'#334155'} roughness={.88}/></mesh>
     <mesh position={[0,2.55,0]}><torusGeometry args={[3.22,.1,8,20,Math.PI]}/><meshBasicMaterial color={i%2?'#fde047':'#38bdf8'}/></mesh>
    </group>;
   })}
   {/* Continuous smooth snow-draped mountain tunnel ridge */}
   <mesh position={[0,6.65,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[3.5,3.5,21.5,14]}/><meshStandardMaterial color="#eef6fb" roughness={.92}/></mesh>
   {/* Festive City-Facing Tunnel Portals & Golden Lanterns */}
   {[-11.2,11.2].map(pz=><group key={pz} position={[0,0,pz]}>
    <mesh position={[-4.8,3.2,0]}><boxGeometry args={[1.1,6.4,1.1]}/><meshStandardMaterial color="#991b22"/></mesh>
    <mesh position={[4.8,3.2,0]}><boxGeometry args={[1.1,6.4,1.1]}/><meshStandardMaterial color="#991b22"/></mesh>
    <mesh position={[0,6.8,0]}><boxGeometry args={[10.8,.85,1.2]}/><meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={.45}/></mesh>
    <Lantern x={-4.6} z={pz>0?.95:-.95} y={1.4} color="#38bdf8"/>
    <Lantern x={4.6} z={pz>0?.95:-.95} y={1.4} color="#fde047"/>
   </group>)}
  </group>
  {/* Decorated timber station canopies */}
  {stops.map(([x,z,ry],i)=><group key={i} position={[x,villageGround(x,z),z]} rotation={[0,ry,0]}>
   <Timber position={[-2.1,1.65,0]} size={[.18,3.3,.18]} color="#4a3728"/>
   <Timber position={[-2.1,1.65,1.8]} size={[.18,3.3,.18]} color="#4a3728"/>
   <Timber position={[-2.1,1.65,-1.8]} size={[.18,3.3,.18]} color="#4a3728"/>
   <Timber position={[-2.1,3.35,0]} size={[2.2,.24,4.8]} color={i===0?'#7f1d1d':i===1?'#1e4b5b':'#5c3d6e'} snow/>
  </group>)}
 </group>;
}

/**
 * 7. Santa's Castle Grand Hall Interior (furnished palace hall + gift center + royal tree!)
 */
export function CastleInterior({onExit,onCollect,collected}:{onExit:()=>void;onCollect:()=>void;collected:boolean}){
 const flame=useRef<T.Mesh>(null);
 useFrame(({clock})=>{
  if(flame.current)flame.current.scale.set(1+Math.sin(clock.elapsedTime*12)*.1,1+Math.sin(clock.elapsedTime*16)*.22,1);
 });
 return <group>
  <color attach="background" args={['#241933']}/>
  <ambientLight intensity={.75} color="#fde6cf"/>
  <pointLight position={[0,4.5,-2]} color="#ffd580" intensity={22} distance={24} decay={2}/>
  {/* Marble checkered hall floor + royal carpet */}
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[18,14]}/><meshStandardMaterial color="#dce4ef" roughness={.35} metalness={.15}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.02,0]}><planeGeometry args={[3.8,13]}/><meshStandardMaterial color="#9e2a2b" roughness={.88}/></mesh>
  {/* Palace walls */}
  <Timber position={[0,4,-6.5]} size={[18,8,.4]} color="#e2e8f0"/>
  <Timber position={[-8.8,4,0]} size={[.4,8,14]} color="#cbd5e1"/>
  <Timber position={[8.8,4,0]} size={[.4,8,14]} color="#cbd5e1"/>
  {/* Twin royal staircases */}
  {[-5.2,5.2].map(sx=><group key={sx} position={[sx,0,-3.5]}>
   {Array.from({length:6},(_,i)=><Timber key={i} position={[0,.25+i*.48,i*.55]} size={[2.8,.48,.6]} color="#f4c95d"/>)}
  </group>)}
  {/* Towering royal fireplace */}
  <group position={[0,0,-5.8]}>
   <Timber position={[0,2.1,0]} size={[4.2,4.2,1.2]} color="#475569"/>
   <mesh position={[0,1.2,.4]}><boxGeometry args={[2.3,1.8,.6]}/><meshStandardMaterial color="#1a1210"/></mesh>
   <mesh ref={flame} position={[0,.9,.5]}><coneGeometry args={[.6,1.3,7]}/><meshBasicMaterial color="#ff9f1c"/></mesh>
  </group>
  {/* Glittering palace tree */}
  <group position={[-4.5,0,1.2]}>
   <mesh position={[0,2.2,0]}><coneGeometry args={[1.6,4.2,10]}/><meshStandardMaterial color="#1e6f5c"/></mesh>
   <mesh position={[0,3.6,0]}><coneGeometry args={[1.1,2.8,10]}/><meshStandardMaterial color="#2a9d8f"/></mesh>
   <mesh position={[0,5.2,0]}><octahedronGeometry args={[.42]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.6}/></mesh>
  </group>
  {/* Royal Gift Sorting Table + Crown Keepsake */}
  <group position={[3.8,0,1.2]} onClick={e=>{e.stopPropagation();onCollect();}}>
   <Timber position={[0,.65,0]} size={[3.6,.22,1.6]} color="#7f5539"/>
   <mesh position={[0,1.25,0]}><octahedronGeometry args={[.42]}/><meshStandardMaterial color={collected?'#94a3b8':'#ffe066'} emissive="#ffb703" emissiveIntensity={collected?.2:1.5}/></mesh>
  </group>
  {/* Exit portal door */}
  <mesh position={[0,1.8,5.8]} onClick={e=>{e.stopPropagation();onExit();}}>
   <boxGeometry args={[2.6,3.6,.22]}/><meshStandardMaterial color="#5e2129"/>
  </mesh>
 </group>;
}

/**
 * 8. St. Nicholas Snow Cathedral — Majestic Christmas Church with steeple, swinging bell, rose window & stained glass
 */
export function MajesticChurch({onEnter,onRingBell}:{onEnter:()=>void;onRingBell:()=>void}){
 const bellRef=useRef<T.Group>(null);
 useFrame(({clock})=>{
  if(bellRef.current)bellRef.current.rotation.z=Math.sin(clock.elapsedTime*1.6)*.18;
 });
 const baseY=villageGround(44,-54);
 return <group position={[44,baseY,-54]}>
  {/* Raised granite foundation & wide snow-dusted steps */}
  <mesh position={[0,.4,0]}><boxGeometry args={[15.8,.8,22.4]}/><meshStandardMaterial color="#586375" roughness={.88}/></mesh>
  {[0,1,2].map(i=><mesh key={i} position={[0,.15+i*.22,12.2-i*.85]}>
   <boxGeometry args={[7.2,.24,.95]}/><meshStandardMaterial color={i%2===0?'#cbd5e1':'#b6c2d2'} roughness={.8}/>
  </mesh>)}
  {/* Main vaulted limestone nave */}
  <Timber position={[0,5.2,-1.2]} size={[13.2,8.8,18.2]} color="#f4efe8"/>
  <Timber position={[0,9.65,-1.2]} size={[13.9,.38,18.8]} color="#b91c1c"/>
  {/* Snow-laden pitched slate roof */}
  <mesh position={[-3.8,11.95,-1.2]} rotation={[0,0,.52]}><boxGeometry args={[8.8,.55,19.4]}/><meshStandardMaterial color="#2f3f58" roughness={.78}/></mesh>
  <mesh position={[3.8,11.95,-1.2]} rotation={[0,0,-.52]}><boxGeometry args={[8.8,.55,19.4]}/><meshStandardMaterial color="#2f3f58" roughness={.78}/></mesh>
  <mesh position={[-3.8,12.25,-1.2]} rotation={[0,0,.52]}><boxGeometry args={[8.4,.28,19.1]}/><meshStandardMaterial color="#fffaf7" roughness={.92}/></mesh>
  <mesh position={[3.8,12.25,-1.2]} rotation={[0,0,-.52]}><boxGeometry args={[8.4,.28,19.1]}/><meshStandardMaterial color="#fffaf7" roughness={.92}/></mesh>
  {/* Side stone buttresses & stained glass lancet windows */}
  {[-6.9,6.9].map(sx=>[-6.5,-2.2,2.1,5.6].map(wz=><group key={sx+':'+wz} position={[sx,0,wz]}>
   <Timber position={[0,3.8,0]} size={[.85,6.8,.95]} color="#d6d3d1"/>
   <Timber position={[0,7.25,0]} size={[1.0,.35,1.1]} color="#fffaf7"/>
  </group>))}
  {[-6.7,6.7].map(sx=>[-4.4,0,4.0].map((wz,idx)=><mesh key={'w'+sx+':'+wz} position={[sx,4.9,wz]} rotation={[0,sx>0?Math.PI/2:-Math.PI/2,0]}>
   <planeGeometry args={[1.6,4.2]}/><meshStandardMaterial color={['#f87171','#60a5fa','#fde047'][idx]} emissive={['#ef4444','#3b82f6','#f59e0b'][idx]} emissiveIntensity={1.25}/>
  </mesh>))}
  {/* Soaring Bell Steeple & Spire */}
  <Timber position={[0,8.2,7.6]} size={[6.2,14.8,5.6]} color="#f8f4ee"/>
  <Timber position={[0,15.7,7.6]} size={[6.8,.48,6.2]} color="#991b1b"/>
  {/* Open Belfry arches + Swinging golden cathedral bell */}
  <group position={[0,17.4,7.6]} onClick={e=>{e.stopPropagation();onRingBell();}}>
   {[-2.2,2.2].flatMap(bx=>[-2.0,2.0].map(bz=><Timber key={bx+':'+bz} position={[bx,0,bz]} size={[.65,3.2,.65]} color="#f4efe8"/>))}
   <group ref={bellRef} position={[0,.8,0]}>
    <mesh position={[0,-.9,0]}><coneGeometry args={[.95,1.45,14]}/><meshStandardMaterial color="#f5d07a" metalness={.85} roughness={.2}/></mesh>
    <mesh position={[0,-1.55,0]}><sphereGeometry args={[.22,8,6]}/><meshStandardMaterial color="#b45309" metalness={.8}/></mesh>
   </group>
  </group>
  {/* Tall red-and-snow spire + glowing golden cross */}
  <mesh position={[0,22.4,7.6]}><coneGeometry args={[3.4,7.8,4]}/><meshStandardMaterial color="#991b1b" roughness={.48}/></mesh>
  <mesh position={[0,22.9,7.6]}><coneGeometry args={[2.95,5.8,4]}/><meshStandardMaterial color="#fffaf7" roughness={.9}/></mesh>
  <group position={[0,27.2,7.6]}>
   <mesh><boxGeometry args={[.35,2.6,.35]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.65}/></mesh>
   <mesh position={[0,.55,0]}><boxGeometry args={[1.65,.32,.35]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.65}/></mesh>
  </group>
  {/* Grand stained-glass Rose Window above oak portal */}
  <mesh position={[0,9.4,10.5]}><torusGeometry args={[1.75,.2,8,24]}/><meshStandardMaterial color="#f5d07a" metalness={.75}/></mesh>
  {['#ef4444','#3b82f6','#fde047','#10b981','#f97316','#a855f7','#ef4444','#3b82f6'].map((col,i)=><mesh key={col+i} position={[0,9.4,10.42]} rotation={[0,0,i*Math.PI/4]}>
   <circleGeometry args={[1.64,6,0,Math.PI/4]}/><meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.2}/>
  </mesh>)}
  {[0,Math.PI/4,Math.PI/2,3*Math.PI/4].map(a=><mesh key={a} position={[0,9.4,10.46]} rotation={[0,0,a]}>
   <boxGeometry args={[3.3,.09,.06]}/><meshStandardMaterial color="#f5d07a" metalness={.8}/>
  </mesh>)}
  {/* Enterable Grand Oak Cathedral Doors */}
  <group position={[0,2.8,10.48]} onClick={e=>{e.stopPropagation();onEnter();}}>
   <mesh><boxGeometry args={[3.8,4.6,.28]}/><meshStandardMaterial color="#5c1d24" roughness={.65}/></mesh>
   <mesh position={[0,.2,.18]}><torusGeometry args={[.85,.12,8,16]}/><meshStandardMaterial color="#1e6f5c"/></mesh>
   <mesh position={[0,.2,.2]}><sphereGeometry args={[.16,8,6]}/><meshBasicMaterial color="#e11d48"/></mesh>
  </group>
  <Lantern x={-3.5} z={11.5} y={.8} color="#ffe8a3"/>
  <Lantern x={3.5} z={11.5} y={.8} color="#ffe8a3"/>
  <pointLight position={[0,8,12]} color="#ffe5a3" intensity={24} distance={34} decay={2}/>
 </group>;
}

/**
 * 9. Enterable Candlelit Cathedral Interior
 */
export function ChurchInterior({onExit,onRingHymn}:{onExit:()=>void;onRingHymn:()=>void}){
 return <group>
  <color attach="background" args={['#3b1c28']}/>
  <ambientLight intensity={1.05} color="#fff0dc"/>
  <hemisphereLight args={['#ffe8c8','#5c2a30',.75]}/>
  <pointLight position={[0,7.2,-4.5]} color="#ffd98a" intensity={34} distance={32} decay={2}/>
  <pointLight position={[0,6.2,2.2]} color="#ffe6b5" intensity={24} distance={26} decay={2}/>
  <pointLight position={[-6.8,4.6,-1.5]} color="#ff9e80" intensity={10} distance={14} decay={2}/>
  <pointLight position={[6.8,4.6,-1.5]} color="#90caf9" intensity={10} distance={14} decay={2}/>
  {/* Marble checkered floor & crimson aisle carpet */}
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[18,20]}/><meshStandardMaterial color="#f5efe6" roughness={.34}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.02,0]}><planeGeometry args={[3.4,19]}/><meshStandardMaterial color="#a61c24" roughness={.88}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[-1.78,.025,0]}><planeGeometry args={[.16,19]}/><meshStandardMaterial color="#f5d07a" roughness={.45}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[1.78,.025,0]}><planeGeometry args={[.16,19]}/><meshStandardMaterial color="#f5d07a" roughness={.45}/></mesh>
  {/* Walls, stone pilasters & vaulted ceiling arches */}
  <Timber position={[0,5,-8.5]} size={[18,10,.45]} color="#f3ebdf"/>
  <Timber position={[-8.8,5,0]} size={[.45,10,20]} color="#ece1d3"/>
  <Timber position={[8.8,5,0]} size={[.45,10,20]} color="#ece1d3"/>
  <Timber position={[0,9.2,0]} size={[18.2,.35,20]} color="#6b3438"/>
  {[-6,-2,2,5.6].map(az=><group key={az} position={[0,0,az]}>
   <Timber position={[-8.35,4.6,0]} size={[.55,9.2,.55]} color="#e6dac9"/>
   <Timber position={[8.35,4.6,0]} size={[.55,9.2,.55]} color="#e6dac9"/>
   <mesh position={[0,6.8,0]}><torusGeometry args={[8.35,.26,8,28,Math.PI]}/><meshStandardMaterial color="#e0ceb4" roughness={.65}/></mesh>
  </group>)}
  {/* Hanging golden nave chandeliers */}
  {[-2.2,2.0].map(cz=><group key={cz} position={[0,5.85,cz]}>
   <mesh position={[0,1.6,0]}><cylinderGeometry args={[.04,.04,3.2,6]}/><meshStandardMaterial color="#f5d07a" metalness={.85}/></mesh>
   <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.95,.07,8,20]}/><meshStandardMaterial color="#f5d07a" metalness={.85}/></mesh>
   {[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3;return <mesh key={i} position={[Math.cos(a)*1.05,.18,Math.sin(a)*1.05]}><sphereGeometry args={[.13,8,6]}/><meshBasicMaterial color="#ffe599"/></mesh>;})}
  </group>)}
  {/* Side glowing stained-glass lancet windows */}
  {[-8.5,8.5].map(sx=>[-4.5,-.5,3.5].map((wz,idx)=><group key={sx+':'+wz} position={[sx,4.6,wz]} rotation={[0,sx>0?-Math.PI/2:Math.PI/2,0]}>
   <mesh><planeGeometry args={[1.8,4.0]}/><meshStandardMaterial color={['#f87171','#60a5fa','#fde047'][idx]} emissive={['#ef4444','#3b82f6','#f59e0b'][idx]} emissiveIntensity={1.25}/></mesh>
   <mesh position={[0,2.0,0]}><circleGeometry args={[.9,14,0,Math.PI]}/><meshStandardMaterial color={['#fde047','#f472b6','#60a5fa'][idx]} emissive={['#f59e0b','#ec4899','#3b82f6'][idx]} emissiveIntensity={1.3}/></mesh>
   {[-.92,.92].map(fx=><mesh key={fx} position={[fx,0,.04]}><boxGeometry args={[.12,4.12,.1]}/><meshStandardMaterial color="#7d6140"/></mesh>)}
   {[-2.0,-.65,.65,2.0].map(fy=><mesh key={fy} position={[0,fy,.04]}><boxGeometry args={[1.94,.1,.1]}/><meshStandardMaterial color="#7d6140"/></mesh>)}
   <mesh position={[0,0,.04]}><boxGeometry args={[.09,4.05,.09]}/><meshStandardMaterial color="#7d6140"/></mesh>
  </group>))}
  {/* Radial multi-color stained-glass altar Rose Window */}
  <group position={[0,6.3,-8.2]}>
   {['#ef4444','#3b82f6','#fde047','#10b981','#f97316','#a855f7','#ef4444','#3b82f6'].map((col,i)=><mesh key={col+i} rotation={[0,0,i*Math.PI/4]}>
    <circleGeometry args={[2.35,8,0,Math.PI/4]}/><meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.45}/>
   </mesh>)}
   <mesh position={[0,0,.05]}><torusGeometry args={[2.42,.2,8,28]}/><meshStandardMaterial color="#f5d07a" metalness={.85}/></mesh>
   {[0,Math.PI/4,Math.PI/2,3*Math.PI/4].map(a=><mesh key={a} position={[0,0,.06]} rotation={[0,0,a]}>
    <boxGeometry args={[4.8,.11,.06]}/><meshStandardMaterial color="#f5d07a" metalness={.85}/>
   </mesh>)}
  </group>
  {/* Golden pipe organ */}
  {Array.from({length:11},(_,i)=><mesh key={i} position={[(i-5)*.46,2.15+(5-Math.abs(i-5))*.22,-7.85]}>
   <cylinderGeometry args={[.13,.13,3.2+(5-Math.abs(i-5))*.45,10]}/><meshStandardMaterial color="#f5d07a" metalness={.85} roughness={.22}/>
  </mesh>)}
  {/* Elevated sanctuary step, marble altar & crimson cloth */}
  <Timber position={[0,.16,-5.8]} size={[11.2,.32,4.4]} color="#e5ddd0"/>
  <Timber position={[0,.92,-5.8]} size={[5.4,1.25,1.8]} color="#fffaf7"/>
  <Timber position={[0,1.58,-5.8]} size={[5.5,.1,1.9]} color="#a61c24"/>
  <Timber position={[0,.92,-4.88]} size={[2.2,1.1,.08]} color="#a61c24"/>
  <mesh position={[0,1.05,-4.82]}><boxGeometry args={[.18,.78,.06]}/><meshStandardMaterial color="#f5d07a" metalness={.85}/></mesh>
  <mesh position={[0,1.18,-4.82]}><boxGeometry args={[.52,.18,.06]}/><meshStandardMaterial color="#f5d07a" metalness={.85}/></mesh>
  {/* Glowing altar candles & golden cross */}
  {[-2.0,-1.0,1.0,2.0].map(cx=><group key={cx} position={[cx,1.88,-5.8]}>
   <mesh><cylinderGeometry args={[.08,.08,.56,8]}/><meshStandardMaterial color="#fff8e8"/></mesh>
   <mesh position={[0,.36,0]}><sphereGeometry args={[.11,8,6]}/><meshBasicMaterial color="#ffd166"/></mesh>
  </group>)}
  <group position={[0,2.35,-5.8]}>
   <mesh><boxGeometry args={[.16,1.4,.16]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.2} metalness={.8}/></mesh>
   <mesh position={[0,.25,0]}><boxGeometry args={[.85,.16,.16]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.2} metalness={.8}/></mesh>
  </group>
  {/* Two rows of wooden pews with red cushions */}
  {[-4.2,4.2].map(px=>[-2.2,-.4,1.4,3.2].map(pz=><group key={px+':'+pz} position={[px,0,pz]}>
   <Timber position={[0,.48,0]} size={[4.2,.52,.82]} color="#6c3428"/>
   <Timber position={[0,.92,.3]} size={[4.2,.68,.18]} color="#592920"/>
   <Timber position={[0,.76,-.02]} size={[4.0,.08,.62]} color="#a61c24"/>
  </group>))}
  {/* Candlelit sanctuary Christmas trees with ornaments */}
  {[-6.5,6.5].map(tx=><group key={tx} position={[tx,.32,-6.0]}>
   <mesh position={[0,.45,0]}><cylinderGeometry args={[.22,.28,.9,8]}/><meshStandardMaterial color="#5c3a21"/></mesh>
   <mesh position={[0,1.65,0]}><coneGeometry args={[1.48,2.3,12]}/><meshStandardMaterial color="#1a5c49"/></mesh>
   <mesh position={[0,2.85,0]}><coneGeometry args={[1.15,2.0,12]}/><meshStandardMaterial color="#1e6f5c"/></mesh>
   <mesh position={[0,3.95,0]}><coneGeometry args={[.78,1.6,12]}/><meshStandardMaterial color="#2a9d8f"/></mesh>
   <mesh position={[0,4.95,0]}><octahedronGeometry args={[.36]}/><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.6}/></mesh>
   {[[.85,1.35,.5],[-.72,1.65,.65],[.5,2.65,.6],[-.48,3.1,.42],[.25,3.75,.45]].map(([ox,oy,oz],k)=><mesh key={k} position={[ox,oy,oz]}><sphereGeometry args={[.1,8,6]}/><meshBasicMaterial color={k%2?'#fde047':'#f87171'}/></mesh>)}
  </group>)}
  {/* Clickable Silent Night Hymn Bell on carved timber arch frame */}
  <group position={[5.6,.32,-3.6]} onClick={e=>{e.stopPropagation();onRingHymn();}}>
   {[-.62,.62].map(bx=><mesh key={bx} position={[bx,1.1,0]}><cylinderGeometry args={[.08,.11,2.2,8]}/><meshStandardMaterial color="#6c3428"/></mesh>)}
   <mesh position={[0,2.15,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.09,.09,1.45,8]}/><meshStandardMaterial color="#6c3428"/></mesh>
   <mesh position={[0,1.55,0]}><coneGeometry args={[.42,.72,14]}/><meshStandardMaterial color="#f5d07a" emissive="#f59e0b" emissiveIntensity={.35} metalness={.85} roughness={.2}/></mesh>
   <mesh position={[0,1.14,0]}><sphereGeometry args={[.12,8,6]}/><meshStandardMaterial color="#b45309"/></mesh>
  </group>
  {/* Exit doors (placed cleanly behind nave edge) */}
  <mesh position={[0,1.9,8.4]} onClick={e=>{e.stopPropagation();onExit();}}>
   <boxGeometry args={[2.8,3.8,.25]}/><meshStandardMaterial color="#5c1d24"/>
  </mesh>
 </group>;
}

/**
 * 10. All 4 Enterable Christmas Market Shop Interiors
 */
export function MarketShopInterior({
 shopId,shopName,accent,onExit,onAction,
}: {
 shopId:'cocoa'|'ginger'|'scarf'|'bells';
 shopName:string;
 accent:string;
 onExit:()=>void;
 onAction:()=>void;
}){
 const isCocoa=shopId==='cocoa',isGinger=shopId==='ginger',isScarf=shopId==='scarf';
 return <group>
  <color attach="background" args={['#2b161b']}/>
  <ambientLight intensity={.82} color="#fff1dc"/>
  <pointLight position={[0,3.8,-1.5]} color="#ffd580" intensity={18} distance={20} decay={2}/>
  {/* Cozy floor + red-and-white striped rug */}
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[12,10]}/><meshStandardMaterial color="#7f5539" roughness={.78}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.02,0.8]}><planeGeometry args={[5.5,3.2]}/><meshStandardMaterial color={accent} roughness={.92}/></mesh>
  {/* Warm timber walls */}
  <Timber position={[0,2.5,-4.2]} size={[12,5,.3]} color="#fff7f0"/>
  <Timber position={[-5.8,2.5,0]} size={[.3,5,10]} color="#f5e6dc"/>
  <Timber position={[5.8,2.5,0]} size={[.3,5,10]} color="#f5e6dc"/>
  {/* Candy-striped trim band */}
  <Timber position={[0,4.55,-4.0]} size={[11.8,.45,.15]} color="#b91c1c"/>
  {/* Shop counter */}
  <Timber position={[0,.65,-1.6]} size={[6.6,1.3,1.25]} color="#7f1d28"/>
  <Timber position={[0,1.34,-1.6]} size={[6.9,.14,1.5]} color="#fffaf7"/>
  {/* Display shelf behind counter */}
  <Timber position={[0,2.4,-3.85]} size={[6.2,2.6,.45]} color="#5c3d2e"/>
  {/* Bespoke interactive counter centerpiece */}
  <group position={[0,1.72,-1.6]} onClick={e=>{e.stopPropagation();onAction();}}>
   {isCocoa?<><mesh><cylinderGeometry args={[.42,.38,.78,12]}/><meshStandardMaterial color="#d4a373" metalness={.65} roughness={.25}/></mesh><mesh position={[.75,-.15,0]}><cylinderGeometry args={[.18,.16,.34,10]}/><meshStandardMaterial color="#b91c1c"/></mesh></>:
    isGinger?<><mesh><boxGeometry args={[1.3,.14,.85]}/><meshStandardMaterial color="#f5d07a"/></mesh>{[-.35,0,.35].map(x=><mesh key={x} position={[x,.18,0]}><cylinderGeometry args={[.18,.18,.1,10]}/><meshStandardMaterial color="#c67e58"/></mesh>)}</>:
    isScarf?<><mesh><boxGeometry args={[.9,.38,.65]}/><meshStandardMaterial color="#b91c1c"/></mesh><mesh position={[.75,0,0]}><boxGeometry args={[.85,.32,.65]}/><meshStandardMaterial color="#1e6f5c"/></mesh></>:
    <>{[-.5,0,.5].map(x=><mesh key={x} position={[x,.05,0]}><coneGeometry args={[.26,.48,12]}/><meshStandardMaterial color="#f5d07a" metalness={.85} roughness={.2}/></mesh>)}</>}
  </group>
  {/* Wall menu/display items */}
  {[-2,-1,0,1,2].map(i=><mesh key={i} position={[i*1.0,2.75,-3.5]}>
   <boxGeometry args={[.65,.65,.32]}/><meshStandardMaterial color={i%2===0?accent:'#fffaf7'} emissive={i%2===0?accent:'#ffd166'} emissiveIntensity={.25}/>
  </mesh>)}
  {/* Sign */}
  <Timber position={[0,3.85,-3.9]} size={[5.2,.65,.12]} color={accent}/>
  {/* Exit door */}
  <mesh position={[0,1.35,3.8]} onClick={e=>{e.stopPropagation();onExit();}}>
   <boxGeometry args={[1.6,2.7,.22]}/><meshStandardMaterial color="#5c1d24"/>
  </mesh>
 </group>;
}

/**
 * Dynamic sky & lighting bridge driving smooth Morning / Afternoon / Evening / Night transitions
 */
export function V3SkySync({
 skyTop,skyHorizon,fogColor,fogNear,fogFar,
}: {
 skyTop:string;skyHorizon:string;fogColor:string;fogNear:number;fogFar:number;
}){
 const top=useMemo(()=>new T.Color(skyTop),[skyTop]);
 const horizon=useMemo(()=>new T.Color(skyHorizon),[skyHorizon]);
 const fog=useMemo(()=>new T.Color(fogColor),[fogColor]);
 const bgRef=useRef<T.Color>(null);
 const fogRef=useRef<T.Fog>(null);
 const matRef=useRef<T.ShaderMaterial>(null);
 const uniforms=useMemo(()=>({uTop:{value:new T.Color(skyTop)},uHorizon:{value:new T.Color(skyHorizon)}}),[]);
 useFrame((_,dt)=>{
  const k=Math.min(1,dt*1.8);
  if(matRef.current){
   matRef.current.uniforms.uTop.value.lerp(top,k);
   matRef.current.uniforms.uHorizon.value.lerp(horizon,k);
  }
  if(bgRef.current)bgRef.current.lerp(horizon,k);
  if(fogRef.current){
   fogRef.current.color.lerp(fog,k);
   fogRef.current.near=T.MathUtils.lerp(fogRef.current.near,fogNear,k);
   fogRef.current.far=T.MathUtils.lerp(fogRef.current.far,fogFar,k);
  }
 });
 return <>
  <color ref={bgRef} attach="background" args={[skyHorizon]}/>
  <fog ref={fogRef} attach="fog" args={[fogColor,fogNear,fogFar]}/>
  <mesh renderOrder={-11}>
   <sphereGeometry args={[248,32,16]}/>
   <shaderMaterial
    ref={matRef}
    side={T.BackSide}
    depthWrite={false}
    uniforms={uniforms}
    vertexShader={`varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
    fragmentShader={`uniform vec3 uTop; uniform vec3 uHorizon; varying vec3 vDir; void main(){ float h=clamp(vDir.y+0.14,0.0,1.0); vec3 c=mix(uHorizon,uTop,smoothstep(0.0,0.68,h)); gl_FragColor=vec4(c,1.0); }`}
   />
  </mesh>
 </>;
}

/** Cinematic sweeping camera paths (skippable anytime) */
export function cinematicCameraTarget(
 id:'merry-christmas-sky'|'sleigh-flight'|'tree-lighting'|'observatory-aurora'|'festival-fireworks'|'ski-run'|'cathedral-candlelight'|'choir-procession'|'workshop-dispatch'|'express-journey'|'mountain-chapel'|'bell-tower-view'|'underground-sleigh',
 t:number,
 outPos:T.Vector3,
 outLook:T.Vector3,
){
 if(id==='merry-christmas-sky'){
  // Position camera INSIDE z=19 plaza garland so zero overhead wire slices across "MERRY CHRISTMAS" or fireworks!
  if(t<0.8){
   const k=T.MathUtils.smoothstep(t,0,0.18);
   const sway=Math.sin(t*Math.PI*1.1)*1.8;
   outPos.set(sway,T.MathUtils.lerp(4.9,4.2,k),T.MathUtils.lerp(22,17.2,k));
   outLook.set(sway*0.2,T.MathUtils.lerp(11,30.5,k),T.MathUtils.lerp(0,-30,k));
  }else{
   const back=T.MathUtils.smoothstep(t,0.8,1.0);
   outPos.set(T.MathUtils.lerp(0.6,0,back),T.MathUtils.lerp(4.2,5.8,back),T.MathUtils.lerp(17.2,31,back));
   outLook.set(0,T.MathUtils.lerp(30.5,3.2,back),T.MathUtils.lerp(-30,18,back));
  }
 }else if(id==='sleigh-flight'){
  const a=t*.72;
  outPos.set(Math.sin(a)*58,18+Math.sin(t*1.9)*5,-12+Math.cos(a)*68);
  outLook.set(0,6,-52);
 }else if(id==='tree-lighting'){
  const a=t*Math.PI*1.35;
  outPos.set(Math.sin(a)*20,6.5+t*4.5,Math.cos(a)*20);
  outLook.set(0,6.5,0);
 }else if(id==='observatory-aurora'){
  outPos.set(92+Math.sin(t*Math.PI)*18,22,-44);
  outLook.set(0,14,-68);
 }else if(id==='festival-fireworks'){
  outPos.set(84+Math.sin(t*.9)*18,12,72);
  outLook.set(84,12,48);
 }else if(id==='cathedral-candlelight'){
  const a=(t-.5)*.9;
  outPos.set(44+Math.sin(a)*24,10.5+t*5,-22+Math.cos(a)*10);
  outLook.set(44,11.5,-48);
 }else if(id==='choir-procession'){
  outPos.set(T.MathUtils.lerp(4,34,t),T.MathUtils.lerp(6.5,9.5,t),T.MathUtils.lerp(12,-28,t));
  outLook.set(T.MathUtils.lerp(24,44,t),8.5,T.MathUtils.lerp(-32,-52,t));
 }else if(id==='workshop-dispatch'){
  outPos.set(T.MathUtils.lerp(-6,24,t),7.5+Math.sin(t*Math.PI)*2.5,T.MathUtils.lerp(-30,-38,t));
  outLook.set(4,4,-50);
 }else if(id==='express-journey'){
  const a=t*Math.PI*2;
  outPos.set(Math.sin(a)*46,16,Math.cos(a)*42);
  outLook.set(0,3,-6);
 }else if(id==='mountain-chapel'){
  outPos.set(112-t*14,15.5,-6+Math.sin(t*Math.PI)*12);
  outLook.set(44,10,-42);
 }else if(id==='bell-tower-view'){
  const a=t*Math.PI*1.6;
  outPos.set(44+Math.sin(a)*20,28,-46+Math.cos(a)*20);
  outLook.set(14,8,-16);
 }else if(id==='underground-sleigh'){
  outPos.set(-20+Math.sin(t*Math.PI)*8,7.2,24-t*12);
  outLook.set(-20,3.2,-2);
 }else{
  // ski-run sweeping downhill!
  const f=Math.min(1,t);
  outPos.set(T.MathUtils.lerp(10,24,f),T.MathUtils.lerp(11,5.5,f),T.MathUtils.lerp(72,38,f));
  outLook.set(T.MathUtils.lerp(16,38,f),2.2,T.MathUtils.lerp(56,28,f));
 }
}

/** Gentle floating trail particles leading toward secret destinations */
export function DiscoveryBreadcrumbs({playerRef}:{playerRef:RefObject<{x:number;z:number}>}){
 const ref=useRef<T.Group>(null);
 const trails=useMemo<[number,number,string][]>(()=>[
  [0,-78,'#ffe066'],[0,-90,'#ffe066'], // Castle
  [82,-54,'#7dd3fc'],[88,-60,'#7dd3fc'], // Observatory
  [-62,18,'#f472b6'],[-72,20,'#f472b6'], // Gingerbread
  [72,48,'#ff9f43'],[78,50,'#ff9f43'], // Festival Island
  [2,70,'#4ade80'],[6,74,'#4ade80'], // Ski Lodge
 ],[]);
 useFrame(({clock})=>{
  if(!ref.current)return;
  const t=clock.elapsedTime;
  const px=playerRef.current.x,pz=playerRef.current.z;
  ref.current.children.forEach((m,i)=>{
   const [x,z]=trails[i];
   m.visible=Math.hypot(x-px,z-pz)<62;
   m.position.y=villageGround(x,z)+1.1+Math.sin(t*2.4+i)*.45;
  });
 });
 return <group ref={ref}>
  {trails.map(([x,z,c],i)=><mesh key={i} position={[x,1,z]}>
   <octahedronGeometry args={[.22]}/><meshBasicMaterial color={c} transparent opacity={.78}/>
  </mesh>)}
 </group>;
}
