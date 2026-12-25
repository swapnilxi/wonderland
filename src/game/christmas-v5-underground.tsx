'use client';

import { TrainBridgePass } from './christmas-v6-scenes';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as T from 'three';
import { Lantern, Timber } from './christmas-landscape';
import { Parcel } from './christmas-life';
import { villageGround } from './christmas-village-v2';

/**
 * Reusable glowing crystal cluster for subterranean caverns & tunnel portals.
 */
function GlowingCrystal({
 position,
 scale = 1,
 color = '#38bdf8',
}: {
 position: [number, number, number];
 scale?: number;
 color?: string;
}) {
 return <group position={position} scale={scale}>
  {[-0.45, 0, 0.45].map((ox, i) => (
   <mesh key={i} position={[ox, 0.65 + (i === 1 ? 0.35 : 0), i * 0.1]} rotation={[0.08, i * 0.5, -ox * 0.65]} scale={[0.42, i === 1 ? 1.7 : 1.15, 0.42]}>
    <octahedronGeometry args={[0.72, 0]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.68} roughness={0.2} metalness={0.25} />
   </mesh>
  ))}
 </group>;
}

/**
 * Hollow extruded stone-and-snow tunnel barrel arch so the rail portal is 100% open & unobstructed!
 */
function HollowTunnelMound({ length = 21.6 }: { length?: number }) {
 const snowGeo = useMemo(() => {
  const s = new T.Shape();
  s.absarc(0, 1.8, 7.2, 0, Math.PI, false);
  s.lineTo(-7.2, 0);
  s.lineTo(-4.3, 0);
  s.lineTo(-4.3, 1.8);
  s.absarc(0, 1.8, 4.3, Math.PI, 0, true);
  s.lineTo(4.3, 0);
  s.lineTo(7.2, 0);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: length, bevelEnabled: false, curveSegments: 24 });
  g.translate(0, 0, -length * 0.5);
  return g;
 }, [length]);

 const stoneGeo = useMemo(() => {
  const s = new T.Shape();
  s.absarc(0, 1.8, 4.55, 0, Math.PI, false);
  s.lineTo(-4.55, 0);
  s.lineTo(-3.65, 0);
  s.lineTo(-3.65, 1.8);
  s.absarc(0, 1.8, 3.65, Math.PI, 0, true);
  s.lineTo(3.65, 0);
  s.lineTo(4.55, 0);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: length + 0.6, bevelEnabled: false, curveSegments: 24 });
  g.translate(0, 0, -(length + 0.6) * 0.5);
  return g;
 }, [length]);

 return <group>
  <mesh geometry={snowGeo}><meshStandardMaterial color="#e2edf6" roughness={0.93} /></mesh>
  <mesh geometry={stoneGeo}><meshStandardMaterial color="#3b495e" roughness={0.85} /></mesh>
 </group>;
}

/**
 * Wonderland V5 — Grand Alpine Triple-Arch Underground Entrance Portal
 * Positioned along the west city boulevard at [-20, baseY, -2] (portals at z: -13.5 & +10.5).
 * Hollow snow-draped arch mound guarantees 100% clear visibility straight through the tunnel!
 */
export function GrandTunnelPortalV5({
 onEnterCavern,
 onEnterSleigh,onNorthCavern,onNorthSleigh,
}: {
 onEnterCavern: () => void;
 onEnterSleigh: () => void;
 onNorthCavern:()=>void;
 onNorthSleigh:()=>void;
}) {
 const baseY = villageGround(-20, -2);
 return <group name="v5:tunnel:portal-complex" position={[-20, baseY, -2]}>
  <HollowTunnelMound length={21.6} />

  {/* North & South Grand Masonry Portal Facades */}
  {[-11.2, 11.2].map(pz => (
   <group key={pz} position={[0, 0, pz]}>
    {/* Dressed granite piers flanking the central hollow rail arch */}
    {[-5.6, 5.6].map(px => (
     <Timber key={px} position={[px, 2.9, 0]} size={[3.6, 5.8, 1.7]} color="#5c6c80" snow />
    ))}
    {/* Stone entablature lintel & golden crest */}
    <Timber position={[0, 6.25, 0]} size={[14.8, 1.05, 1.9]} color="#475569" snow />
    <mesh position={[0, 6.25, pz > 0 ? 1.0 : -1.0]}>
     <octahedronGeometry args={[0.48]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.45} />
    </mesh>
    {/* Arch keystone wreath facing city */}
    <mesh position={[0, 5.2, pz > 0 ? 0.98 : -0.98]}>
     <torusGeometry args={[0.88, 0.19, 8, 20]} /><meshStandardMaterial color="#1e6f5c" roughness={0.86} />
    </mesh>
    {/* Warm glowing fairy ring inside arch */}
    <mesh position={[0, 1.85, pz > 0 ? 0.85 : -0.85]}>
     <torusGeometry args={[3.55, 0.1, 8, 24, Math.PI]} />
     <meshBasicMaterial color={pz > 0 ? '#fde047' : '#38bdf8'} />
    </mesh>
    {/* Side Pedestrian Gallery Arch (East — clickable to explore caverns!) */}
    <group position={[5.6, 0, pz > 0 ? 0.92 : -0.92]} onClick={e => { e.stopPropagation(); (pz>0?onEnterCavern:onNorthCavern)(); }}>
     <mesh position={[0, 1.85, 0]}><boxGeometry args={[2.0, 3.7, 0.22]} /><meshStandardMaterial color="#0f2942" emissive="#0284c7" emissiveIntensity={0.5} /></mesh>
     <mesh position={[0, 3.75, 0]}><torusGeometry args={[1.0, 0.13, 8, 16, Math.PI]} /><meshStandardMaterial color="#d4a34a" metalness={0.75} /></mesh>
     <GlowingCrystal position={[1.25, 0, pz > 0 ? 0.5 : -0.5]} scale={0.5} color="#38bdf8" />
    </group>
    {/* Side Magical Sleigh Gate (West — clickable to launch Sleigh Tunnel Dodge!) */}
    <group position={[-5.6, 0, pz > 0 ? 0.92 : -0.92]} onClick={e => { e.stopPropagation(); (pz>0?onEnterSleigh:onNorthSleigh)(); }}>
     <mesh position={[0, 1.85, 0]}><boxGeometry args={[2.0, 3.7, 0.22]} /><meshStandardMaterial color="#3b1d36" emissive="#c084fc" emissiveIntensity={0.48} /></mesh>
     <mesh position={[0, 3.75, 0]}><torusGeometry args={[1.0, 0.13, 8, 16, Math.PI]} /><meshStandardMaterial color="#fde047" metalness={0.78} /></mesh>
     <GlowingCrystal position={[-1.25, 0, pz > 0 ? 0.5 : -0.5]} scale={0.5} color="#c084fc" />
    </group>
    {/* Warm Flanking Portal Lanterns */}
    <Lantern x={-3.95} z={pz > 0 ? 1.3 : -1.3} y={0} short color="#fde68a" />
    <Lantern x={3.95} z={pz > 0 ? 1.3 : -1.3} y={0} short color="#7dd3fc" />
   </group>
  ))}

  {/* Subtle snow-dusted pines anchored cleanly atop the ridge shoulders */}
  {[[-5.8, 6.2, -3.5], [5.8, 6.0, 2.5], [-4.4, 7.2, 6.5], [4.4, 7.2, -6.5]].map(([tx, ty, tz], i) => (
   <group key={i} position={[tx, ty * 0.72, tz]} scale={0.65}>
    <mesh position={[0, 1.3, 0]}><coneGeometry args={[1.25, 2.6, 8]} /><meshStandardMaterial color="#1a4e43" roughness={0.86} /></mesh>
    <mesh position={[0, 2.4, 0]}><coneGeometry args={[0.85, 1.8, 8]} /><meshStandardMaterial color="#e8f3fa" roughness={0.92} /></mesh>
   </group>
  ))}
 </group>;
}

/**
 * Wonderland V5 — Explorable Underground Tunnel & Crystal Cavern Network
 */
export function UndergroundCavernV5({
 onExit,
 onStartSleighRun,
 onCollectSecret,
 secretCollected = false, railEpoch, onMountainExit,
}: {
 onExit: () => void;
 onStartSleighRun: () => void;
 onCollectSecret: () => void;
 secretCollected?: boolean;
 railEpoch:number;
 onMountainExit:()=>void;
}) {
 const waterfallMat = useRef<T.MeshBasicMaterial>(null);

 useFrame(({ clock }) => {
  const t = clock.elapsedTime;
  if (waterfallMat.current) {
   waterfallMat.current.opacity = 0.42 + Math.sin(t * 2.2) * 0.1;
  }
 });

 return <group name="v5:tunnel:underground-network">
  <color attach="background" args={['#142842']} />
  <fog attach="fog" args={['#1b3656', 28, 92]} />
  <ambientLight intensity={1.42} color="#cbe9ff" />
  <hemisphereLight args={['#a5e6ff', '#2c4a6b', 1.15]} />
  <pointLight position={[0, 7.5, 6]} color="#ffe0a3" intensity={34} distance={38} decay={2} />
  <pointLight position={[0, 9.5, -14]} color="#7dd3fc" intensity={46} distance={48} decay={2} />
  <pointLight position={[12, 5.5, -22]} color="#f5d07a" intensity={28} distance={28} decay={2} />
  <pointLight position={[-12, 5.5, -22]} color="#d8b4fe" intensity={26} distance={28} decay={2} />

  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}><planeGeometry args={[46, 64]} /><meshStandardMaterial color="#2b415c" roughness={0.82} /></mesh>
  {[-5.2, 0, 5.2].map(lx => (
   <mesh key={lx} rotation={[-Math.PI / 2, 0, 0]} position={[lx, 0.03, -8]}>
    <planeGeometry args={[0.18, 42]} /><meshBasicMaterial color={lx === 0 ? '#fde047' : '#38bdf8'} transparent opacity={0.48} />
   </mesh>
  ))}

  {[-0.65, 0.65].map(rx => (
   <mesh key={rx} position={[-6.8 + rx, 0.08, -8]}>
    <boxGeometry args={[0.14, 0.14, 48]} /><meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.25} />
   </mesh>
  ))}

  {Array.from({ length: 8 }, (_, i) => {
   const az = 12 - i * 5.6;
   return <group key={i} position={[0, 0, az]}>
    <mesh position={[0, 1.5, 0]}><torusGeometry args={[12.8, 0.85, 10, 32, Math.PI]} /><meshStandardMaterial color="#425875" roughness={0.84} /></mesh>
    <mesh position={[0, 1.5, 0]}><torusGeometry args={[11.9, 0.12, 8, 32, Math.PI]} /><meshBasicMaterial color={i % 2 === 0 ? '#fde047' : '#38bdf8'} /></mesh>
    {i === 2 || i === 5 ? <>
     <Lantern x={-9.5} z={0} y={0} short color="#4ade80" />
     <Lantern x={9.5} z={0} y={0} short color="#4ade80" />
    </> : null}
   </group>;
  })}

  <group name="v5:rail:bridge:cavern-chasm" position={[0, 5.2, -16]}>
   <Timber position={[0, 0, 0]} size={[34, 0.65, 4.6]} color="#475569" />
   {[-10, 0, 10].map(ax => (
    <Timber key={ax} position={[ax, -2.6, 0]} size={[2.2, 5.2, 3.8]} color="#334155" />
   ))}
   <TrainBridgePass epoch={railEpoch}/>
  </group>

  <group name="v5:tunnel:frozen-falls" position={[0, 0, -24]}>
   {Array.from({ length: 12 }, (_, i) => (
    <mesh key={i} position={[(i - 5.5) * 0.72, 4.8, 0]} rotation={[0.08, 0, Math.sin(i) * 0.06]}>
     <cylinderGeometry args={[0.28, 0.48, 9.6, 6]} />
     <meshStandardMaterial color={i % 2 ? '#7dd3fc' : '#bae6fd'} emissive="#0284c7" emissiveIntensity={0.45} roughness={0.22} />
    </mesh>
   ))}
   <mesh position={[0, 4.8, 0.55]}>
    <planeGeometry args={[8.4, 9.6]} />
    <meshBasicMaterial ref={waterfallMat} color="#e0f2fe" transparent opacity={0.45} side={T.DoubleSide} depthWrite={false} />
   </mesh>
  </group>

  {[
   [-11.5, 0, 5, 1.5, '#38bdf8'],
   [11.5, 0, 3, 1.6, '#c084fc'],
   [-12.2, 0, -6, 1.9, '#2dd4bf'],
   [12.2, 0, -8, 1.7, '#38bdf8'],
   [-13.5, 0, -19, 2.2, '#c084fc'],
   [13.5, 0, -19, 1.8, '#38bdf8'],
  ].map(([cx, cy, cz, sc, col], i) => (
   <GlowingCrystal key={i} position={[cx as number, cy as number, cz as number]} scale={sc as number} color={col as string} />
  ))}

  <group name="v5:tunnel:secret-vault" position={[11.2, 0, -21]} onClick={e => { e.stopPropagation(); onCollectSecret(); }}>
   <Timber position={[0, 0.25, 0]} size={[4.8, 0.5, 4.8]} color="#334155" />
   <group position={[0, 0.52, 0]} scale={1.15}>
    <Parcel color={secretCollected ? '#64748b' : '#dc2626'} ribbon="#fde047" opened={secretCollected} />
   </group>
   {!secretCollected && (
    <mesh position={[0, 2.1, 0]}><octahedronGeometry args={[0.38]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.6} /></mesh>
   )}
  </group>

  <group position={[-10.2, 0, -14]} onClick={e => { e.stopPropagation(); onStartSleighRun(); }}>
   <mesh position={[0, 2.4, 0]}><torusGeometry args={[2.1, 0.18, 10, 24]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.3} /></mesh>
   <Lantern x={-2.5} z={0.8} y={0} short color="#c084fc" />
  </group>

  <mesh name="v6:tunnel:mountain-exit" position={[9,2,-33.8]} onClick={e=>{e.stopPropagation();onMountainExit();}}>
   <boxGeometry args={[3.2,4,.3]}/><meshStandardMaterial color="#67d5c6" emissive="#38a89c" emissiveIntensity={.7}/>
  </mesh>
  <mesh name="v5:tunnel:exit-city" position={[0, 2.2, 14.2]} onClick={e => { e.stopPropagation(); onExit(); }}>
   <boxGeometry args={[4.4, 4.4, 0.35]} /><meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={0.42} />
  </mesh>
 </group>;
}
