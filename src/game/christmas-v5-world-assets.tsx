'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import * as T from 'three';
import { Garland, Lantern, Timber, useGeometry, WindowPane } from './christmas-landscape';
import { Parcel } from './christmas-life';
import { treeThemeColors, type TreeDesign } from './christmas-tree-studio';
import { v5RailwayBridges, v5RailwaySignals, v5RailwayStations, v5TreeOrnamentSlots } from './christmas-v5-registry';
import { villageGround } from './christmas-village-v2';
import { christmasAudio } from './christmas-audio';
import { christmasRailway, railCarOffsets, railStation, trainSeconds } from './christmas-railway';
import { v5CarriageSpecs } from './christmas-v5-registry';
import type { Ornament, TreePlacement } from './christmas-v6-progress';

function TreeOrnament({item,lights}:{item:Ornament;lights:boolean}){
 const {kind,color}=item;
 return <mesh rotation={kind==='ribbon'?[0,0,.45]:undefined}>
  {kind==='bell'?<coneGeometry args={[.25,.4,10]}/>:kind==='icicle'?<octahedronGeometry args={[.25]}/>:kind==='ribbon'?<torusGeometry args={[.24,.09,8,18]}/>:<sphereGeometry args={[kind==='light'?.16:.27,12,10]}/>}
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={lights?(kind==='light'?1.9:.3):0} roughness={.28} metalness={.36}/>
 </mesh>;
}

/**
 * Wonderland V5 — Magnificent Grand Christmas Tree Centerpiece
 * Sculpted 6-tier evergreen boughs, spiraling golden tinsel garlands, festive crimson velvet ribbons,
 * brass jingle bells, 24 distinct ornament attachment points live-linked to TreeDesign,
 * radiant multi-point 3D Bethlehem star topper, circular stone-and-brass stepped plaza ring,
 * and rich cluster of uniquely wrapped presents around the base!
 */
export function GrandChristmasTreeV5({
 dancing = false,
 lights = true,
 design,
 onDecorate, placements, onSlot, selected,
}: {
 dancing?: boolean;
 lights?: boolean;
 design?: TreeDesign;
 onDecorate?: () => void;
 placements?:TreePlacement;
 onSlot?:(slot:string)=>void;
 selected?:string|null;
}) {
 const starRef = useRef<T.Group>(null);
 const bulbsRef = useRef<T.InstancedMesh>(null);
 const bulb=useMemo(()=>new T.Object3D(),[]);
 const bulbColor=useMemo(()=>new T.Color(),[]);
 const bulbFrame=useRef(-1);

 const palette = design ? treeThemeColors[design.theme] : ['#d62839', '#f4c95d', '#38bdf8', '#f8fafc'];
 const garlandColor = design?.garland === 'silver' ? '#e2e8f0' : design?.garland === 'crimson' ? '#dc2626' : '#f4c95d';

 // Spiral golden garland tube winding gracefully around the tree
 const spiralCurve = useMemo(() => {
  const pts: T.Vector3[] = [];
  const turns = 4.6;
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
   const f = i / steps;
   const y = 2.6 + f * 10.2;
   const r = (1 - f * 0.84) * 4.55 + 0.16;
   const a = f * Math.PI * 2 * turns;
   pts.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  return new T.CatmullRomCurve3(pts);
 }, []);

 // 60 twinkling fairy lights distributed naturally along the boughs
 const fairyLights = useMemo(
  () =>
   Array.from({ length: 60 }, (_, i) => {
    const f = i / 60;
    const y = 2.4 + f * 10.8;
    const r = (1 - f * 0.86) * 4.78 + 0.12;
    const a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r] as [number, number, number];
   }),
  [],
 );

 useFrame(({ clock }) => {
  const t = clock.elapsedTime;
  const beat = christmasAudio.beat;
  if (starRef.current) {
   starRef.current.rotation.y = t * 0.38;
   starRef.current.scale.setScalar(1 + Math.sin(t * (dancing ? 6 : 2.2)) * 0.1);
  }
  if (bulbsRef.current&&Math.floor(t*24)!==bulbFrame.current) {
   bulbFrame.current=Math.floor(t*24);
   const mode = design?.lights ?? 'warm';
   const bulbs=bulbsRef.current;
   fairyLights.forEach(([x,y,z],i)=>{
    let color='#475569',size=.65;
    if(lights){
     if(mode==='aurora'){color=['#5eead4','#7dd3fc','#c084fc'][i%3];size=.9+Math.sin(t*2.8+i*.4)*.28;}
     else if(mode==='chase'){const lit=Math.floor(t*7)%10===i%10;color=lit?'#ffffff':palette[i%palette.length];size=lit?1.5:.72;}
     else if(mode==='sparkle'){color=palette[i%palette.length];size=.68+Math.abs(Math.sin(t*5.2+i*1.3))*.62+beat*.22;}
     else{color=i%2?'#ffd166':'#ffe6a3';size=.88+Math.sin(t*2.3+i)*.2+beat*.22;}
    }
    bulb.position.set(x,y,z);bulb.scale.setScalar(size);bulb.updateMatrix();
    bulbs.setMatrixAt(i,bulb.matrix);bulbs.setColorAt(i,bulbColor.set(color));
   });
   bulbs.instanceMatrix.needsUpdate=true;
   if(bulbs.instanceColor)bulbs.instanceColor.needsUpdate=true;
  }
 });

 const hit=(slot:string)=>onSlot?{onClick:(e:{stopPropagation:()=>void})=>{e.stopPropagation();onSlot(slot);}}:{};
 const marker=(slot:string)=>onSlot&&<mesh>
  <sphereGeometry args={[slot==='topper'?.85:.48,10,8]}/>
  <meshBasicMaterial color={selected===slot?'#fff4bc':'#75e4ff'} transparent opacity={selected===slot?.46:.21} depthWrite={false}/>
 </mesh>;
 const presentSpecs: [number, number, number, string, string, number][] = [
  [3.6, 0.25, 2.8, '#dc2626', '#fde047', 1.15],
  [-3.8, 0.25, 2.2, '#1e6f5c', '#f8fafc', 1.05],
  [2.1, 0.25, 4.1, '#2563eb', '#fde047', 0.95],
  [-2.2, 0.25, -3.9, '#9333ea', '#fde68a', 1.12],
  [4.1, 0.25, -2.0, '#d97706', '#fffaf7', 0.9],
  [-4.2, 0.25, -1.6, '#be123c', '#f5d07a', 1.2],
  [0.2, 0.25, -4.4, '#0f766e', '#fde047', 1.0],
  [-0.8, 0.25, 4.4, '#b91c1c', '#f4c95d', 0.88],
 ];

 return <group name="v5:tree:grand-plaza-centerpiece" position={[0, 0, 0]} scale={0.92} onClick={e => { if (onDecorate) { e.stopPropagation(); onDecorate(); } }}>
  {/* Ornate stepped circular stone & brass ceremonial ring */}
  <mesh position={[0, 0.14, 0]}><cylinderGeometry args={[6.15, 6.45, 0.28, 36]} /><meshStandardMaterial color="#cbd5e1" roughness={0.78} /></mesh>
  <mesh position={[0, 0.34, 0]}><cylinderGeometry args={[5.5, 5.75, 0.24, 36]} /><meshStandardMaterial color="#9e1b24" roughness={0.82} /></mesh>
  <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[5.55, 0.085, 8, 36]} /><meshStandardMaterial color="#f5d07a" metalness={0.82} roughness={0.25} /></mesh>
  {/* Snow bed ring around tree skirt */}
  <mesh position={[0, 0.49, 0]}><cylinderGeometry args={[5.2, 5.3, 0.1, 32]} /><meshStandardMaterial color="#eef6fb" roughness={0.92} /></mesh>

  {/* Trunk */}
  <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.85, 1.15, 2.8, 12]} /><meshStandardMaterial color="#5c4033" roughness={0.92} /></mesh>

  {/* 6 lush evergreen bough tiers with subtle snow-dusted skirts */}
  {[
   { y: 3.1, r: 4.95, h: 3.4, c: '#16463c' },
   { y: 4.9, r: 4.25, h: 3.2, c: '#1a5447' },
   { y: 6.7, r: 3.48, h: 3.0, c: '#1e6252' },
   { y: 8.5, r: 2.72, h: 2.8, c: '#23715e' },
   { y: 10.2, r: 1.98, h: 2.5, c: '#28806a' },
   { y: 11.9, r: 1.24, h: 2.3, c: '#2e8f77' },
  ].map((tier, i) => (
   <group key={i} position={[0, tier.y, 0]}>
    <mesh><coneGeometry args={[tier.r, tier.h, 16]} /><meshStandardMaterial color={tier.c} roughness={0.82} /></mesh>
    {/* Subtle frosted rim */}
    <mesh position={[0, -tier.h * 0.25, 0]}><coneGeometry args={[tier.r * 0.99, tier.h * 0.26, 16]} /><meshStandardMaterial color="#e6f2fa" roughness={0.92} transparent opacity={0.42} /></mesh>
   </group>
  ))}

  {/* Spiraling Golden Garland */}
  {design?.garland !== 'none' && (
   <mesh>
    <tubeGeometry args={[spiralCurve, 72, 0.085, 6, false]} />
    <meshStandardMaterial color={garlandColor} metalness={design?.garland === 'crimson' ? 0.15 : 0.78} roughness={0.28} emissive={garlandColor} emissiveIntensity={lights ? 0.25 : 0} />
   </mesh>
  )}

  {/* 24 Sculpted Ornament Attachment Slots (v5:tree:ornament:01..24) */}
  {v5TreeOrnamentSlots.map((slot, i) => {
   const col = palette[i % palette.length];
   const key='ornament-'+(i+1),item=placements?.[key];
   return <group key={slot.id} name={slot.id} position={slot.position as [number, number, number]} {...hit(key)}>
    {marker(key)}
    {item===null?null:item?<TreeOrnament item={item} lights={lights}/>:slot.kind === 'bell' ? (
     <mesh rotation={[0.15, i, 0]}><coneGeometry args={[0.24, 0.36, 10]} /><meshStandardMaterial color="#f5d07a" metalness={0.85} roughness={0.2} emissive="#f59e0b" emissiveIntensity={lights ? 0.28 : 0} /></mesh>
    ) : slot.kind === 'icicle' ? (
     <mesh><coneGeometry args={[0.12, 0.56, 6]} /><meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={lights ? 0.55 : 0.1} roughness={0.18} /></mesh>
    ) : slot.kind === 'finial' ? (
     <mesh><octahedronGeometry args={[0.28, 0]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={lights ? 0.45 : 0.08} metalness={0.62} roughness={0.22} /></mesh>
    ) : (
     <mesh><sphereGeometry args={[0.26, 12, 10]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={lights ? 0.36 : 0.05} metalness={0.68} roughness={0.2} /></mesh>
    )}
   </group>;
  })}

  <instancedMesh ref={bulbsRef} args={[undefined,undefined,fairyLights.length]} frustumCulled={false}>
   <sphereGeometry args={[.12,7,6]}/>
   <meshBasicMaterial toneMapped={false}/>
  </instancedMesh>

  {/* Radiant Multi-Point 3D Bethlehem Star Topper */}
  <group ref={starRef} name="v5:tree:star-topper" position={[0, 13.75, 0]} {...hit('topper')}>
   {marker('topper')}
   {placements?.topper!==null&&<>
   {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map(a => (
    <mesh key={a} rotation={[0, 0, a]}>
     <boxGeometry args={[0.26, 2.05, 0.22]} />
     <meshStandardMaterial color={placements?.topper?.color??'#ffe066'} emissive={placements?.topper?.color??'#ffb703'} emissiveIntensity={lights?1.85:.1} metalness={0.8} roughness={0.18} />
    </mesh>
   ))}
   <mesh><octahedronGeometry args={[0.58, 0]} /><meshBasicMaterial color="#fff7cc" /></mesh>
   </>}
  </group>

  {/* Lush Collection of Distinctly Wrapped Presents around Tree Base */}
  {presentSpecs.map(([x,y,z,col,rib,sc],i)=>{
   const key='present-'+(i+1),item=placements?.[key];
   return <group key={key} position={[x,y,z]} rotation={[0,i*.72,0]} scale={sc} {...hit(key)}>
    {marker(key)}
    {item!==null&&<Parcel color={item?.color??col} ribbon={rib}/>}
   </group>;
  })}

  <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
   <circleGeometry args={[8.5, 36]} /><meshBasicMaterial color="#ffd580" transparent opacity={0.15} />
  </mesh>
  <pointLight position={[0, 9.5, 0]} color="#ffd580" intensity={30} distance={42} decay={2} />
 </group>;
}

/**
 * Wonderland V5 — Christmas Gardens & Cathedral Cloister Vista
 * Connects the Grand Plaza, Santa's Workshop, and St. Nicholas Cathedral without blocking
 * the critical sightline toward the Cathedral's rose window & twin spires!
 */
export function ChristmasGardensV5() {
 return <group name="v5:garden:cathedral-parterre" position={[26, 0, -35]}>
  {/* Soft rounded snow-rimmed stone terrace (zero harsh dark corners!) */}
  <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
   <circleGeometry args={[6.4, 32]} /><meshStandardMaterial color="#cfdbe8" roughness={0.86} />
  </mesh>
  {/* Central brass & snow-rimmed reflection font */}
  <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[2.1, 2.3, 0.56, 24]} /><meshStandardMaterial color="#cbd5e1" roughness={0.72} /></mesh>
  <mesh position={[0, 0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.75, 24]} /><meshStandardMaterial color="#5ec4ee" metalness={0.55} roughness={0.16} /></mesh>
  <mesh position={[0, 1.0, 0]}><octahedronGeometry args={[0.38]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.25} /></mesh>
  {/* Flanking glowing garden pergolas pulled wide so Cathedral rose window stays 100% unobstructed */}
  {[-7.4, 7.4].map((ox, i) => (
   <group key={i} position={[ox, 0, i === 0 ? 1.5 : -2.5]} rotation={[0, -0.35, 0]}>
    <mesh position={[0, 2.6, 0]}><torusGeometry args={[2.5, 0.12, 8, 20, Math.PI]} /><meshStandardMaterial color="#684a3c" /></mesh>
    <Garland points={[[-2.45, 2.55, 0], [0, 5.05, 0], [2.45, 2.55, 0]]} color="#ffe5a3" />
    {[-2.85, 2.85].map(tx => (
     <group key={tx} position={[tx, 0, 0]}>
      <mesh position={[0, 0.65, 0]}><coneGeometry args={[0.72, 1.25, 10]} /><meshStandardMaterial color="#1f5c4a" roughness={0.86} /></mesh>
      <mesh position={[0, 1.25, 0]}><coneGeometry args={[0.48, 0.9, 10]} /><meshStandardMaterial color="#eef6fb" roughness={0.93} /></mesh>
     </group>
    ))}
   </group>
  ))}
  <Lantern x={-4.8} z={3.2} short color="#ffe8a3" />
  <Lantern x={4.8} z={-3.2} short color="#ffe8a3" />
 </group>;
}

/**
 * Wonderland V5 — Hero Polar Express Locomotive + Tender + 4 Distinct Carriages
 * Features animated spoked wheels & connecting side rods, flared brass stack, cowcatcher,
 * blazing headlamp + beam, coal tender, illuminated passenger coach, hot chocolate lounge car,
 * gift cargo flatcar with wrapped presents, and panoramic observation tail car!
 */
export function HeroLocomotiveV5({distance}:{distance:RefObject<number>}) {
 const steam = useRef<T.Group>(null);
 const wheels = useRef<T.Mesh[]>([]);
 const rods = useRef<T.Mesh[]>([]);
 useFrame(({ clock }) => {
  const t = clock.elapsedTime;
  wheels.current.forEach(w => { if (w) w.rotation.x = -distance.current/.33; });
  rods.current.forEach((r, i) => {
   if (r) {
    r.position.y = 0.34 + Math.sin(distance.current/.33 + i * Math.PI) * 0.1;
    r.position.z = -0.05 + Math.cos(distance.current/.33 + i * Math.PI) * 0.1;
   }
  });
  if (steam.current) {
   steam.current.children.forEach((p, i) => {
    const phase = (t * 1.5 + i * 0.25) % 1;
    p.position.set(0, 2.08 + phase * 2.35, -1.16 + phase * 1.15);
    p.scale.setScalar(0.32 + phase * 1.05);
   });
  }
 });

 return <group name="v5:train:locomotive">
  <Timber position={[0, 0.4, 0.28]} size={[1.82, 0.32, 4.15]} color="#161b2e" />
  {/* Brass-trimmed snowplow cowcatcher */}
  <mesh position={[0, 0.34, -1.96]} rotation={[Math.PI * 0.18, 0, 0]}>
   <coneGeometry args={[0.96, 0.85, 4]} /><meshStandardMaterial color="#f5d07a" metalness={0.78} roughness={0.22} />
  </mesh>
  {/* Deep midnight-blue riveted boiler & twin golden bands */}
  <mesh position={[0, 1.08, -0.52]} rotation={[Math.PI / 2, 0, 0]}>
   <cylinderGeometry args={[0.58, 0.62, 2.45, 18]} /><meshStandardMaterial color="#183254" roughness={0.34} metalness={0.42} />
  </mesh>
  {[-1.25, -0.35, 0.45].map(bz => (
   <mesh key={bz} position={[0, 1.08, bz]} rotation={[Math.PI / 2, 0, 0]}>
    <torusGeometry args={[0.61, 0.048, 8, 20]} /><meshStandardMaterial color="#f5d07a" metalness={0.86} />
   </mesh>
  ))}
  {/* Festive wreath on locomotive nose */}
  <mesh position={[0, 1.08, -1.78]}>
   <torusGeometry args={[0.38, 0.09, 8, 16]} /><meshStandardMaterial color="#1b5e43" roughness={0.85} />
  </mesh>
  {/* Crimson cab with glowing interior window panes */}
  <Timber position={[0, 1.24, 1.32]} size={[1.72, 1.78, 1.48]} color="#991b22" />
  <Timber position={[0, 2.18, 1.32]} size={[1.98, 0.18, 1.76]} color="#eef5fb" snow />
  <group position={[0, 1.42, 2.08]} scale={0.45}><WindowPane position={[0, 0, 0]} /></group>
  {/* Flared brass-rimmed smokestack & steam dome */}
  <mesh position={[0, 1.88, -1.16]}><cylinderGeometry args={[0.26, 0.15, 0.82, 12]} /><meshStandardMaterial color="#27272a" metalness={0.6} /></mesh>
  <mesh position={[0, 2.28, -1.16]}><cylinderGeometry args={[0.3, 0.24, 0.14, 12]} /><meshStandardMaterial color="#f5d07a" metalness={0.85} /></mesh>
  <mesh position={[0, 1.72, -0.25]}><sphereGeometry args={[0.28, 12, 10]} /><meshStandardMaterial color="#f5d07a" metalness={0.85} roughness={0.22} /></mesh>
  {/* Blazing golden headlamp & volumetric light cone */}
  <mesh position={[0, 1.15, -1.8]}><sphereGeometry args={[0.26, 12, 8]} /><meshBasicMaterial color="#fef08a" /></mesh>
  <mesh position={[0, 1.05, -5.1]} rotation={[Math.PI / 2, 0, 0]}>
   <coneGeometry args={[1.85, 6.4, 14, 1, true]} /><meshBasicMaterial color="#fde68a" transparent opacity={0.14} side={T.DoubleSide} depthWrite={false} />
  </mesh>
  {/* Animated rising steam puffs */}
  <group ref={steam}>
   {[0, 1, 2, 3].map(i => (
    <mesh key={i}><sphereGeometry args={[0.38, 8, 6]} /><meshBasicMaterial color="#f8fafc" transparent opacity={0.48} depthWrite={false} /></mesh>
   ))}
  </group>
  {/* Spinning spoked brass driving wheels */}
  {[-0.86, 0.86].flatMap((x, xi) =>
   [-1.24, -0.05, 1.14].map((z, zi) => (
    <mesh key={x + ':' + z} ref={n => { if (n) wheels.current[xi * 3 + zi] = n; }} position={[x, 0.34, z]} rotation={[0, 0, Math.PI / 2]}>
     <cylinderGeometry args={[0.33, 0.33, 0.14, 14]} /><meshStandardMaterial color="#f4c95d" metalness={0.78} roughness={0.26} />
    </mesh>
   )),
  )}
  {/* Animated connecting side rods */}
  {[-0.95, 0.95].map((rx, ri) => (
   <mesh key={'rod' + rx} ref={n => { if (n) rods.current[ri] = n; }} position={[rx, 0.34, -0.05]}>
    <boxGeometry args={[0.06, 0.08, 2.5]} /><meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
   </mesh>
  ))}
 </group>;
}

function routeStrip(offset:number,width:number,elevation:number){
 return ()=>{
  const vertices:number[]=[],indices:number[]=[];
  const p=new T.Vector3(),t=new T.Vector3();
  const steps=Math.ceil(christmasRailway.length/.65);
  for(let i=0;i<=steps;i++){
   christmasRailway.pose(i/steps*christmasRailway.length,.32,p,t);
   for(const edge of [offset-width/2,offset+width/2])vertices.push(p.x+t.z*edge,p.y+elevation,p.z-t.x*edge);
   if(i>0){const j=i*2;indices.push(j-2,j,j-1,j-1,j,j+1);}
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
 };
}
const spurBed=routeStrip(0,1.85,.06);
const spurLeft=routeStrip(-.6,.09,.14);
const spurRight=routeStrip(.6,.09,.14);
const sleeperCount=Math.floor(christmasRailway.length/1.3);

/**
 * Wonderland V5 — Expanded Railway Infrastructure:
 * Mountain Spur track across North & South river stone viaducts,
 * 5 railway signal gantries, 5 additional station platforms with canopies & clocks,
 * and a cozy Maintenance & Parking Siding Yard!
 */
export function RailwayNetworkV5({ onInteract }: { onInteract: (id: string) => void }) {
 const bed = useGeometry(spurBed);
 const left = useGeometry(spurLeft);
 const right = useGeometry(spurRight);
 const sleepers=useRef<T.InstancedMesh>(null);
 useLayoutEffect(()=>{
  const mesh=sleepers.current;
  if(!mesh)return;
  const pose=new T.Object3D(),direction=new T.Vector3();
  for(let i=0;i<sleeperCount;i++){
   christmasRailway.pose(i/sleeperCount*christmasRailway.length,.5,pose.position,direction);
   pose.position.y+=.1;
   pose.rotation.set(Math.asin(direction.y),Math.atan2(-direction.x,-direction.z),0,'YXZ');
   pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
 },[]);

 return <group name="v5:rail:network">
  {/* Scenic Mountain Spur track linking Cathedral District -> Silverglass Mountain Station -> Lake */}
  <mesh geometry={bed}><meshStandardMaterial color="#575366" roughness={0.8} side={T.DoubleSide} /></mesh>
  {[left, right].map(geo => (
   <mesh key={geo.uuid} geometry={geo}><meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.25} side={T.DoubleSide} /></mesh>
  ))}

  <instancedMesh ref={sleepers} args={[undefined,undefined,sleeperCount]}>
   <boxGeometry args={[1.95,.09,.18]}/><meshStandardMaterial color="#534852" roughness={.83}/>
  </instancedMesh>

  {/* Stone Viaduct Railway Bridges crossing the River */}
  {v5RailwayBridges.filter(b => !('underground' in b)).map(br => (
   <group key={br.id} name={br.id} position={[br.x, 0.05, br.z]}>
    <Timber position={[0, 0.18, 0]} size={[br.span, 0.34, br.width]} color="#64748b" />
    {[-br.span * 0.35, 0, br.span * 0.35].map(px => (
     <Timber key={px} position={[px, -0.75, 0]} size={[1.1, 1.7, br.width * 0.9]} color="#475569" />
    ))}
    {[-br.width * 0.48, br.width * 0.48].map(sz => (
     <Timber key={sz} position={[0, 0.95, sz]} size={[br.span, 0.18, 0.22]} color="#f5d07a" snow />
    ))}
   </group>
  ))}

  {/* Decorated Railway Station Platforms for expanded V5 stops */}
  {v5RailwayStations.map(st => {
   const [x, z] = st.position;
   const y = villageGround(x, z);
   return <group key={st.id} name={st.id} position={[x, y, z]} rotation={[0, st.yaw, 0]} onClick={e => { e.stopPropagation(); onInteract(st.stopId); }}>
    <Timber position={[-2.1, 0.22, 0]} size={[1.6, 0.44, 4.6]} color="#6b5c58" snow />
    {[-1.8, 1.8].map(pz => (
     <Timber key={pz} position={[-2.5, 1.7, pz]} size={[0.18, 3.0, 0.18]} color="#4a3728" />
    ))}
    <Timber position={[-2.2, 3.25, 0]} size={[2.2, 0.26, 5.2]} color={st.canopyColor} snow />
    <Lantern x={-1.6} z={2.0} y={0.44} short color="#ffe59e" />
   </group>;
  })}

  {/* Festive Railway Signals along circuit & tunnel portal */}
  {v5RailwaySignals.map(sig => (
   <group key={sig.id} name={sig.id} position={[sig.x, villageGround(sig.x, sig.z), sig.z]}>
    <mesh position={[0, 1.65, 0]}><cylinderGeometry args={[0.08, 0.11, 3.3, 8]} /><meshStandardMaterial color="#334155" metalness={0.5} /></mesh>
    <Timber position={[0, 3.1, 0]} size={[0.52, 1.05, 0.42]} color="#1e293b" />
    <mesh position={[0, 3.28, 0.23]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color={sig.color} /></mesh>
    <mesh position={[0, 2.86, 0.23]}><sphereGeometry args={[0.12, 8, 6]} /><meshBasicMaterial color="#ef4444" /></mesh>
   </group>
  ))}

  {/* Train Maintenance & Spare Carriage Siding near Workshop */}
  <group name="v5:rail:maintenance-yard" position={[-12, villageGround(-12, -39), -39]} rotation={[0, 0.22, 0]}>
   <Timber position={[0, 0.08, 0]} size={[8.6, 0.16, 2.6]} color="#52525b" />
   <Timber position={[0, 1.1, 0]} size={[4.2, 1.6, 1.85]} color="#1e4b5b" />
   <Timber position={[0, 1.98, 0]} size={[4.4, 0.2, 2.0]} color="#eef5fb" snow />
  </group>
 </group>;
}

/**
 * Drop-in Hero Consist (Locomotive + Tender + Passenger + Cocoa Lounge + Gift Cargo + Observation)
 * Moving smoothly along the existing `trainRoute` so all boarding & tests stay 100% compatible!
 */
export function PolarExpressConsistV5({epoch,onInteract,cargoColors}:{
 epoch:number;onInteract:(id:string)=>void;cargoColors:readonly string[];
}) {
 const locoRef=useRef<T.Group>(null);
 const carRefs=useRef<(T.Group|null)[]>([]);
 const distance=useRef(0);
 const direction=useMemo(()=>new T.Vector3(),[]);
 const lastStop=useRef<string|null>(null);
 useFrame(()=>{
  const rail=christmasRailway.sample(trainSeconds(epoch));
  distance.current=rail.distance;
  const place=(group:T.Group|null|undefined,index:number)=>{
   if(!group)return;
   christmasRailway.pose(rail.distance-railCarOffsets[index],v5CarriageSpecs[index].length*.32,group.position,direction);
   group.position.y+=.12;
   group.rotation.set(Math.asin(direction.y),Math.atan2(-direction.x,-direction.z),0,'YXZ');
  };
  place(locoRef.current,0);
  carRefs.current.forEach((car,i)=>place(car,i+1));
  if(rail.stoppedAt!==lastStop.current){
   lastStop.current=rail.stoppedAt;
   const station=railStation(rail.stoppedAt);
   if(station)christmasAudio.playNearbyChime(...station.position);
  }
 });
 const board=(e:{stopPropagation:()=>void})=>{
  e.stopPropagation();
  const station=christmasRailway.sample(trainSeconds(epoch)).stoppedAt;
  if(station)onInteract(station);
 };
 return <group name="v5:train:consist">
  <group ref={locoRef} onClick={board}>
   <HeroLocomotiveV5 distance={distance}/>
  </group>
  {/* 1. Coal & Pinewood Tender */}
  <group ref={n => { carRefs.current[0] = n; }} onClick={board}>
   <Timber position={[0, 0.65, 0]} size={[1.65, 0.88, 2.35]} color="#183254" />
   <Timber position={[0, 1.15, 0]} size={[1.45, 0.28, 2.05]} color="#1e293b" />
   <Timber position={[0, 0.42, 0]} size={[1.7, 0.1, 2.4]} color="#f5d07a" />
  </group>
  {/* 2. Starlight Passenger Coach */}
  <group ref={n => { carRefs.current[1] = n; }} onClick={board}>
   <Timber position={[0, 0.88, 0]} size={[1.78, 1.24, 3.35]} color="#991b22" />
   <Timber position={[0, 1.56, 0]} size={[1.88, 0.18, 3.45]} color="#eef5fb" snow />
   <Timber position={[0, 0.5, 0]} size={[1.82, 0.1, 3.4]} color="#f5d07a" />
   {[-0.95, 0, 0.95].map(wz => [-0.9, 0.9].map(wx => (
    <mesh key={wz + ':' + wx} position={[wx, 1.0, wz]}><boxGeometry args={[0.04, 0.52, 0.65]} /><meshBasicMaterial color="#fde68a" /></mesh>
   )))}
  </group>
  {/* 3. Hot Chocolate Lounge Car */}
  <group ref={n => { carRefs.current[2] = n; }} onClick={board}>
   <Timber position={[0, 0.88, 0]} size={[1.78, 1.24, 3.35]} color="#1e4b5b" />
   <Timber position={[0, 1.56, 0]} size={[1.88, 0.18, 3.45]} color="#eef5fb" snow />
   <Timber position={[0, 1.68, 0]} size={[1.2, 0.22, 2.6]} color="#f5d07a" />
   {[-0.85, 0.85].map(wz => [-0.9, 0.9].map(wx => (
    <mesh key={wz + ':' + wx} position={[wx, 1.0, wz]}><boxGeometry args={[0.04, 0.54, 0.85]} /><meshBasicMaterial color="#ffcf70" /></mesh>
   )))}
  </group>
  {/* 4. Gift Cargo Flatcar */}
  <group ref={n => { carRefs.current[3] = n; }} onClick={board}>
   <Timber position={[0, 0.42, 0]} size={[1.76, 0.28, 3.15]} color="#5c3d2e" />
   <group position={[-0.32, 0.56, -0.7]} scale={0.78}><Parcel color="#dc2626" ribbon="#fde047" /></group>
   <group position={[0.32, 0.56, 0.25]} scale={0.72}><Parcel color="#1e6f5c" ribbon="#f8fafc" /></group>
   {cargoColors.slice(0,3).map((color,i)=><group key={i} position={[-.42+i*.4,.65,-.1]} scale={.5}><Parcel color={color}/></group>)}
   <mesh position={[0, 1.1, 1.0]}><coneGeometry args={[0.48, 1.15, 8]} /><meshStandardMaterial color="#1a5c49" /></mesh>
  </group>
  {/* 5. Panoramic Observation Tail Car */}
  <group ref={n => { carRefs.current[4] = n; }} onClick={board}>
   <Timber position={[0, 0.88, -0.25]} size={[1.78, 1.24, 2.8]} color="#7f1d28" />
   <Timber position={[0, 1.56, 0]} size={[1.88, 0.18, 3.55]} color="#eef5fb" snow />
   {/* Curved glass panoramic rear bay */}
   <mesh position={[0, 1.0, 1.22]}><cylinderGeometry args={[0.82, 0.82, 0.88, 14, 1, false, -Math.PI * 0.5, Math.PI]} /><meshBasicMaterial color="#fef08a" transparent opacity={0.78} /></mesh>
   {/* Warm glowing tail lantern */}
   <mesh position={[0, 1.15, 1.72]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color="#ef4444" /></mesh>
  </group>
 </group>;
}
