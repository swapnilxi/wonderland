'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as T from 'three';
import { Garland, Lantern, Timber, WindowPane } from './christmas-landscape';

export type ShopId = 'cocoa' | 'ginger' | 'scarf' | 'bells';

export type CocoaState = {
 base: 'dark' | 'peppermint' | 'chai' | 'matcha';
 frothed: boolean;
 frothBonus: boolean;
 toppings: string[]; // 'cream' | 'marshmallows' | 'cane' | 'cinnamon' | 'stars'
 served: number;
};

export type GingerState = {
 shape: 'man' | 'tree' | 'star' | 'bell';
 baked: 'raw' | 'golden' | 'crisp' | 'burnt';
 toppings: string[]; // 'icing' | 'buttons' | 'gumdrops' | 'holly' | 'snow'
 boxed: number;
};

export type ScarfState = {
 color: 'red' | 'gold' | 'teal' | 'peppermint' | 'pink' | 'aurora';
 pattern: 'solid' | 'striped' | 'sparkle' | 'pom';
 rows: number; // 0..3
 crafted: number;
};

export type BellState = {
 songIdx: number;
 step: number;
 streak: number;
 completed: number;
 activeBell: number | null;
 lastHitAt: number;
};

export const cocoaBaseMeta: Record<CocoaState['base'], { label: string; color: string; rim: string; icon: string }> = {
 dark: { label: 'Dark Cocoa', color: '#4b281c', rim: '#7c4732', icon: '🍫' },
 peppermint: { label: 'Peppermint Mocha', color: '#6b2730', rim: '#f87171', icon: '🍬' },
 chai: { label: 'Golden Chai', color: '#b4743c', rim: '#fde68a', icon: '✨' },
 matcha: { label: 'Frosted Matcha', color: '#3b7f5d', rim: '#a7f3d0', icon: '🍵' },
};

export const scarfPalette: Record<ScarfState['color'], { label: string; main: string; trim: string }> = {
 red: { label: 'Cranberry', main: '#d62839', trim: '#fde68a' },
 gold: { label: 'Starlight Gold', main: '#f4c95d', trim: '#fffaf7' },
 teal: { label: 'Pine Teal', main: '#1e7a6e', trim: '#a7f3d0' },
 peppermint: { label: 'Peppermint', main: '#e63946', trim: '#ffffff' },
 pink: { label: 'Rose Velvet', main: '#ec4899', trim: '#fce7f3' },
 aurora: { label: 'Aurora Weave', main: '#2dd4bf', trim: '#c084fc' },
};

export const bellSongs = [
 { name: 'Jingle Bells', notes: [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2], noteLabels: ['C', 'D', 'E', 'F', 'G', 'A'] },
 { name: 'We Wish You', notes: [0, 3, 3, 4, 3, 2, 1, 1], noteLabels: ['C', 'D', 'E', 'F', 'G', 'A'] },
 { name: 'Silent Night', notes: [4, 5, 4, 2, 4, 5, 4, 2], noteLabels: ['C', 'D', 'E', 'F', 'G', 'A'] },
] as const;

const BELL_COLORS = ['#f5d07a', '#facc15', '#fbbf24', '#fcd34d', '#f59e0b', '#fde047'];

/** 1) HOT COCOA CAFÉ — Interactive 3D Barista World */
function CocoaCafeWorld({ state, onTapMug }: { state: CocoaState; onTapMug: () => void }) {
 const steamRef = useRef<T.Group>(null);
 const mugRef = useRef<T.Group>(null);
 const meta = cocoaBaseMeta[state.base];
 useFrame(({ clock }) => {
  const t = clock.elapsedTime;
  if (mugRef.current) mugRef.current.rotation.y = t * 0.55;
  if (steamRef.current) {
   steamRef.current.children.forEach((p, i) => {
    const f = (t * 0.75 + i * 0.33) % 1;
    p.position.set(Math.sin(t * 2 + i) * 0.14, 2.35 + f * 1.45, Math.cos(t * 1.5 + i) * 0.1);
    p.scale.setScalar(0.28 + f * 0.45);
    ((p as T.Mesh).material as T.MeshBasicMaterial).opacity = (1 - f) * 0.45;
   });
  }
 });

 return <group name="shop:world:cocoa">
  <color attach="background" args={['#2b1614']} />
  <ambientLight intensity={0.9} color="#ffe8cc" />
  <pointLight position={[0, 4.4, -0.5]} color="#ffbe76" intensity={24} distance={22} decay={2} />
  <pointLight position={[-4, 3.2, 1.5]} color="#ff9f43" intensity={12} distance={14} decay={2} />
  {/* Café hardwood floor + woven rug */}
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 12]} /><meshStandardMaterial color="#684130" roughness={0.78} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.2]}><circleGeometry args={[3.2, 32]} /><meshStandardMaterial color="#9e2a2b" roughness={0.92} /></mesh>
  {/* Brick walls, glowing cafe window & fairy lights */}
  <Timber position={[0, 2.8, -4.6]} size={[14, 5.6, 0.35]} color="#6f362c" />
  <Timber position={[-6.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#5c2d25" />
  <Timber position={[6.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#5c2d25" />
  <WindowPane position={[-3.8, 2.9, -4.38]} width={2.1} height={2.1} />
  <WindowPane position={[3.8, 2.9, -4.38]} width={2.1} height={2.1} />
  <Garland points={[[-5.6, 4.3, -3.8], [0, 3.65, -3.6], [5.6, 4.3, -3.8]]} color="#ffe5a3" />
  {/* Chalkboard Menu */}
  <Timber position={[0, 3.25, -4.36]} size={[3.6, 1.85, 0.14]} color="#1e293b" />
  <Timber position={[0, 3.25, -4.4]} size={[3.85, 2.08, 0.1]} color="#b08968" />
  {/* Copper Espresso Boiler on side bar */}
  <group position={[3.2, 1.35, -1.7]}>
   <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.55, 0.5, 1.1, 16]} /><meshStandardMaterial color="#c87d52" metalness={0.78} roughness={0.22} /></mesh>
   <mesh position={[0, 1.18, 0]}><sphereGeometry args={[0.38, 12, 10]} /><meshStandardMaterial color="#f5d07a" metalness={0.85} /></mesh>
   <mesh position={[-0.6, 0.65, 0.25]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.5, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.85} /></mesh>
  </group>
  {/* Main Marble Bar Counter */}
  <Timber position={[0, 0.68, -1.6]} size={[8.6, 1.36, 1.8]} color="#7c282e" />
  <Timber position={[0, 1.4, -1.6]} size={[8.9, 0.14, 2.05]} color="#fff7ed" />
  {/* Hero Oversized Interactive 3D Hot Cocoa Mug! */}
  <group ref={mugRef} position={[0, 1.48, -1.45]} onClick={e => { e.stopPropagation(); onTapMug(); }}>
   <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[1.05, 1.1, 0.08, 24]} /><meshStandardMaterial color="#b08968" /></mesh>
   <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.76, 0.66, 0.96, 24]} /><meshStandardMaterial color="#dc2626" roughness={0.35} /></mesh>
   {/* Handle oriented cleanly outward */}
   <mesh position={[0.72, 0.56, 0]} rotation={[0, 0, -Math.PI / 2]}><torusGeometry args={[0.28, 0.085, 8, 16, Math.PI]} /><meshStandardMaterial color="#dc2626" roughness={0.35} /></mesh>
   {/* Gold festive rim */}
   <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.76, 0.045, 8, 24]} /><meshStandardMaterial color="#f5d07a" metalness={0.8} /></mesh>
   {/* Liquid Surface */}
   <mesh position={[0, 0.96, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[0.72, 24]} /><meshStandardMaterial color={meta.color} roughness={state.frothed ? 0.25 : 0.45} />
   </mesh>
   {/* Froth ring */}
   {state.frothed && <mesh position={[0, 0.99, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <ringGeometry args={[0.42, 0.68, 24]} /><meshStandardMaterial color="#fff8e8" roughness={0.9} />
   </mesh>}
   {/* Live Toppings */}
   {state.toppings.includes('cream') && <mesh position={[0, 1.16, 0]}>
    <coneGeometry args={[0.56, 0.52, 16]} /><meshStandardMaterial color="#fffaf5" roughness={0.9} />
   </mesh>}
   {state.toppings.includes('marshmallows') && [[-0.28, 0.14], [0.22, -0.18], [-0.08, -0.28], [0.24, 0.22], [0.02, 0.02]].map(([mx, mz], i) => (
    <mesh key={i} position={[mx, state.toppings.includes('cream') ? 1.24 : 1.06, mz]} rotation={[0.1 * i, i, 0.1]}>
     <cylinderGeometry args={[0.12, 0.12, 0.15, 10]} /><meshStandardMaterial color="#fffaf7" roughness={0.95} />
    </mesh>
   ))}
   {state.toppings.includes('cane') && <group position={[-0.32, 1.32, 0]} rotation={[0, 0, 0.42]}>
    <mesh><cylinderGeometry args={[0.055, 0.055, 0.85, 8]} /><meshStandardMaterial color="#ef4444" /></mesh>
    <mesh position={[0.1, 0.42, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.1, 0.052, 8, 12, Math.PI]} /><meshStandardMaterial color="#fffaf7" /></mesh>
   </group>}
   {state.toppings.includes('cinnamon') && <mesh position={[0.25, 1.25, 0.12]} rotation={[0.2, 0.4, -0.5]}>
    <cylinderGeometry args={[0.055, 0.055, 0.72, 8]} /><meshStandardMaterial color="#8b4513" roughness={0.85} />
   </mesh>}
   {state.toppings.includes('stars') && [[-0.2, 1.35, 0.1], [0.18, 1.32, -0.12], [0, 1.44, 0.05]].map(([sx, sy, sz], i) => (
    <mesh key={i} position={[sx, sy, sz]}><octahedronGeometry args={[0.075]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.1} /></mesh>
   ))}
  </group>
  {/* Animated Rising Steam */}
  <group ref={steamRef}>
   {[0, 1, 2].map(i => <mesh key={i}><sphereGeometry args={[0.3, 8, 6]} /><meshBasicMaterial color="#fff8e8" transparent opacity={0.38} depthWrite={false} /></mesh>)}
  </group>
  {/* Hanging Pendant Lamps */}
  {[-2.8, 0, 2.8].map(lx => (
   <group key={lx} position={[lx, 3.9, -1.5]}>
    <mesh position={[0, 0.65, 0]}><cylinderGeometry args={[0.025, 0.025, 1.3, 6]} /><meshStandardMaterial color="#334155" /></mesh>
    <mesh><coneGeometry args={[0.42, 0.28, 14]} /><meshStandardMaterial color="#b45309" metalness={0.65} /></mesh>
    <mesh position={[0, -0.12, 0]}><sphereGeometry args={[0.14, 8, 6]} /><meshBasicMaterial color="#ffe8a3" /></mesh>
   </group>
  ))}
  <Lantern x={-4.6} z={-1.8} y={0} short color="#ffbe76" />
 </group>;
}

/** 2) GINGERBREAD BAKERY — Interactive 3D Cookie Decorating World */
function GingerBakeryWorld({ state, onTapCookie }: { state: GingerState; onTapCookie: () => void }) {
 const spinRef = useRef<T.Group>(null);
 const flameRef = useRef<T.Mesh>(null);
 const crustColor = state.baked === 'raw' ? '#b88458' : state.baked === 'golden' ? '#9c5228' : state.baked === 'crisp' ? '#7a3f1e' : '#3a2219';

 useFrame(({ clock }) => {
  const t = clock.elapsedTime;
  if (spinRef.current) spinRef.current.rotation.y = t * 0.45;
  if (flameRef.current) flameRef.current.scale.y = 0.88 + Math.sin(t * 14) * 0.22;
 });

 return <group name="shop:world:ginger">
  <color attach="background" args={['#361c1a']} />
  <ambientLight intensity={0.92} color="#fff1dc" />
  <pointLight position={[0, 4.2, -0.5]} color="#ffd580" intensity={24} distance={22} decay={2} />
  <pointLight position={[-4.2, 2.2, -2.8]} color="#ff9248" intensity={18} distance={14} decay={2} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 12]} /><meshStandardMaterial color="#8c5a3c" roughness={0.78} /></mesh>
  <Timber position={[0, 2.8, -4.6]} size={[14, 5.6, 0.35]} color="#f8e8d4" />
  <Timber position={[-6.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#e8d2bc" />
  <Timber position={[6.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#e8d2bc" />
  <Garland points={[[-5.8, 4.2, -3.9], [0, 3.6, -3.7], [5.8, 4.2, -3.9]]} color="#ffccd5" />
  {/* Glowing Brick Baker's Oven (Left) */}
  <group position={[-4.1, 0, -3.2]}>
   <Timber position={[0, 1.8, 0]} size={[2.8, 3.6, 1.8]} color="#9e3b33" />
   <mesh position={[0, 1.35, 0.96]}><cylinderGeometry args={[0.85, 0.85, 0.14, 16, 1, false, 0, Math.PI]} /><meshBasicMaterial color="#1a1210" /></mesh>
   <mesh ref={flameRef} position={[0, 1.25, 1.08]}><coneGeometry args={[0.46, 0.82, 8]} /><meshBasicMaterial color="#ff9f1c" /></mesh>
  </group>
  {/* Pastel Candy Jars (Right) */}
  {[[3.2, '#f472b6'], [4.0, '#38bdf8'], [4.8, '#fde047']].map(([x, col], i) => (
   <group key={i} position={[x as number, 1.48, -3.8]}>
    <mesh><cylinderGeometry args={[0.28, 0.28, 0.65, 12]} /><meshStandardMaterial color={col as string} emissive={col as string} emissiveIntensity={0.25} /></mesh>
    <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.24, 0.24, 0.1, 12]} /><meshStandardMaterial color="#f5d07a" metalness={0.8} /></mesh>
   </group>
  ))}
  {/* Bakery Decorating Table */}
  <Timber position={[0, 0.68, -1.4]} size={[7.6, 1.36, 2.2]} color="#c9835b" />
  <Timber position={[0, 1.4, -1.4]} size={[7.9, 0.14, 2.4]} color="#fffaf5" />
  {/* Oversized Rotating Interactive Cookie Turntable! */}
  <group ref={spinRef} position={[0, 1.62, -1.3]} onClick={e => { e.stopPropagation(); onTapCookie(); }}>
   <mesh><cylinderGeometry args={[1.38, 1.46, 0.14, 28]} /><meshStandardMaterial color="#d4a373" /></mesh>
   <group position={[0, 0.22, 0]}>
    {state.shape === 'man' && <>
     <mesh position={[0, 0.08, 0]} scale={[0.92, 0.3, 1.0]}><sphereGeometry args={[0.68, 16, 12]} /><meshStandardMaterial color={crustColor} roughness={0.82} /></mesh>
     <mesh position={[0, 0.12, -0.78]} scale={[0.7, 0.3, 0.7]}><sphereGeometry args={[0.56, 14, 12]} /><meshStandardMaterial color={crustColor} roughness={0.82} /></mesh>
     {[-0.68, 0.68].map(ax => <mesh key={ax} position={[ax, 0.08, -0.18]} rotation={[0, 0, Math.PI / 2]} scale={[0.3, 1, 0.3]}><cylinderGeometry args={[0.28, 0.28, 0.72, 10]} /><meshStandardMaterial color={crustColor} /></mesh>)}
     {[-0.3, 0.3].map(lx => <mesh key={lx} position={[lx, 0.08, 0.78]} rotation={[Math.PI / 2, 0, 0]} scale={[0.36, 1, 0.3]}><cylinderGeometry args={[0.3, 0.3, 0.7, 10]} /><meshStandardMaterial color={crustColor} /></mesh>)}
    </>}
    {state.shape === 'tree' && <>
     <mesh position={[0, 0.1, 0.35]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[1.05, 1.5, 4]} /><meshStandardMaterial color={crustColor} roughness={0.82} /></mesh>
     <mesh position={[0, 0.1, -0.35]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.78, 1.15, 4]} /><meshStandardMaterial color={crustColor} roughness={0.82} /></mesh>
    </>}
    {state.shape === 'star' && [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map(a => (
     <mesh key={a} position={[0, 0.1, 0]} rotation={[0, a, 0]}><boxGeometry args={[0.52, 0.24, 1.95]} /><meshStandardMaterial color={crustColor} roughness={0.82} /></mesh>
    ))}
    {state.shape === 'bell' && <>
     <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.92, 1.45, 14]} /><meshStandardMaterial color={crustColor} roughness={0.82} /></mesh>
     <mesh position={[0, 0.12, 0.85]}><sphereGeometry args={[0.24, 10, 8]} /><meshStandardMaterial color="#f5d07a" /></mesh>
    </>}
    {/* Live Cookie Decorations */}
    {state.toppings.includes('icing') && <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
     <torusGeometry args={[0.55, 0.055, 8, 24]} /><meshStandardMaterial color="#fffaf7" roughness={0.65} />
    </mesh>}
    {state.toppings.includes('buttons') && [[-0.22, -0.04], [0.22, -0.04], [0, -0.3], [0, 0.24]].map(([bx, bz], i) => (
     <mesh key={i} position={[bx, 0.3, bz]}><sphereGeometry args={[0.1, 10, 8]} /><meshStandardMaterial color={i % 2 ? '#ef4444' : '#22c55e'} /></mesh>
    ))}
    {state.toppings.includes('gumdrops') && [[-0.62, -0.45], [0.62, -0.45], [-0.52, 0.45], [0.52, 0.45]].map(([gx, gz], i) => (
     <mesh key={i} position={[gx, 0.28, gz]}><coneGeometry args={[0.11, 0.19, 10]} /><meshStandardMaterial color={['#f472b6', '#38bdf8', '#fde047', '#4ade80'][i]} emissive={['#f472b6', '#38bdf8', '#fde047', '#4ade80'][i]} emissiveIntensity={0.28} /></mesh>
    ))}
    {state.toppings.includes('holly') && <mesh position={[0, 0.36, -0.58]}>
     <sphereGeometry args={[0.13, 10, 8]} /><meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.35} />
    </mesh>}
    {state.toppings.includes('snow') && [[-0.6, 0.1], [0.55, 0.1], [0.1, -0.65], [-0.1, 0.65], [0.3, 0.3]].map(([sx, sz], i) => (
     <mesh key={i} position={[sx, 0.34, sz]}><sphereGeometry args={[0.06, 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>
    ))}
   </group>
  </group>
 </group>;
}

/** 3) WINTER BOUTIQUE — Interactive 3D Loom & Scarf Studio */
function ScarfAtelierWorld({ state, onWeave }: { state: ScarfState; onWeave: () => void }) {
 const standRef = useRef<T.Group>(null);
 const pal = scarfPalette[state.color];
 useFrame(({ clock }) => {
  if (standRef.current) standRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.7) * 0.55;
 });

 return <group name="shop:world:scarf">
  <color attach="background" args={['#1d2e35']} />
  <ambientLight intensity={0.95} color="#fff2e2" />
  <pointLight position={[0, 4.4, 0]} color="#fde68a" intensity={24} distance={22} decay={2} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 12]} /><meshStandardMaterial color="#6e544a" roughness={0.78} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.6]}><circleGeometry args={[3.4, 32]} /><meshStandardMaterial color="#1e6f5c" roughness={0.92} /></mesh>
  <Timber position={[0, 2.8, -4.6]} size={[14, 5.6, 0.35]} color="#2b3d3a" />
  <Timber position={[-6.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#233330" />
  <Timber position={[6.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#233330" />
  <Garland points={[[-5.6, 4.2, -3.9], [0, 3.7, -3.7], [5.6, 4.2, -3.9]]} color="#fde68a" />
  {/* Walnut Yarn Wall Shelf grounding all 7 yarn spools */}
  <Timber position={[0.2, 2.38, -4.18]} size={[8.6, 0.22, 0.85]} color="#5c3d2e" />
  {[-3.4, -2.2, -1.0, 0.2, 1.4, 2.6, 3.8].map((x, i) => (
   <mesh key={x} position={[x, 2.85, -4.2]} rotation={[Math.PI / 2, 0, 0]}>
    <cylinderGeometry args={[0.36, 0.36, 0.55, 14]} />
    <meshStandardMaterial color={['#d62839', '#f4c95d', '#1e7a6e', '#ec4899', '#38bdf8', '#c084fc', '#f8fafc'][i]} roughness={0.85} />
   </mesh>
  ))}
  {/* Centerpiece Rotating Live 3D Scarf & Matching Hat Showcase (lifted cleanly above HUD!) */}
  <group ref={standRef} position={[0, 0.45, -1.5]} onClick={e => { e.stopPropagation(); onWeave(); }}>
   <Timber position={[0, 0.15, 0]} size={[2.2, 0.3, 2.2]} color="#5c3d2e" />
   <mesh position={[0, 1.35, 0]}><cylinderGeometry args={[0.1, 0.14, 2.4, 10]} /><meshStandardMaterial color="#d4a34a" metalness={0.8} /></mesh>
   <mesh position={[0, 1.65, 0]}><sphereGeometry args={[0.52, 16, 14]} /><meshStandardMaterial color="#f5e6d8" roughness={0.7} /></mesh>
   {/* Live Woven Scarf */}
   <mesh position={[0, 1.15, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.54, 0.16, 10, 26]} /><meshStandardMaterial color={pal.main} roughness={0.88} /></mesh>
   {state.rows >= 1 && <mesh position={[0.38, 0.68, 0.32]} rotation={[0.12, 0, -0.16]}><boxGeometry args={[0.3, 0.92, 0.12]} /><meshStandardMaterial color={pal.main} roughness={0.88} /></mesh>}
   {state.rows >= 2 && state.pattern !== 'solid' && <mesh position={[0, 1.15, 0]} rotation={[Math.PI / 2, 0, 0.35]}><torusGeometry args={[0.56, 0.05, 8, 26]} /><meshStandardMaterial color={pal.trim} emissive={state.pattern === 'sparkle' ? pal.trim : '#000000'} emissiveIntensity={state.pattern === 'sparkle' ? 0.65 : 0} /></mesh>}
   {/* Matching Beanie */}
   <mesh position={[0, 2.15, 0]}><sphereGeometry args={[0.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshStandardMaterial color={pal.main} roughness={0.88} /></mesh>
   {(state.pattern === 'pom' || state.rows >= 3) && <mesh position={[0, 2.66, 0]}><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial color={pal.trim} roughness={0.92} /></mesh>}
  </group>
 </group>;
}

/** 4) TOY & BELL EMPORIUM — Interactive 3D Carillon Music Studio */
function BellMusicWorld({ state, onStrikeBell }: { state: BellState; onStrikeBell: (idx: number) => void }) {
 const bellRefs = useRef<(T.Group | null)[]>([]);
 const boxStar = useRef<T.Mesh>(null);
 const song = bellSongs[state.songIdx];
 const targetIdx = song.notes[state.step] ?? -1;

 useFrame(({ clock }) => {
  const t = clock.elapsedTime;
  if (boxStar.current) boxStar.current.rotation.y = t * 0.9;
  bellRefs.current.forEach((g, i) => {
   if (!g) return;
   const ringing = state.activeBell === i && Date.now() - state.lastHitAt < 450;
   g.rotation.z = ringing ? Math.sin(t * 28) * 0.32 : Math.sin(t * 1.4 + i) * 0.03;
  });
 });

 return <group name="shop:world:bells">
  <color attach="background" args={['#241c38']} />
  <ambientLight intensity={0.95} color="#fde6cf" />
  <pointLight position={[0, 4.4, -0.5]} color="#ffe599" intensity={26} distance={24} decay={2} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 12]} /><meshStandardMaterial color="#4a3758" roughness={0.78} /></mesh>
  <Timber position={[0, 2.8, -4.6]} size={[14, 5.6, 0.35]} color="#3b2f59" />
  <Timber position={[-6.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#31264b" />
  <Timber position={[6.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#31264b" />
  {/* Carved Wooden Carillon Rack holding 6 Live Clickable Golden Tuning Bells! */}
  <Timber position={[0, 3.6, -1.8]} size={[8.6, 0.28, 0.35]} color="#7f5539" />
  {[-3.8, 3.8].map(px => <Timber key={px} position={[px, 1.8, -1.8]} size={[0.28, 3.6, 0.35]} color="#5c3d2e" />)}
  {Array.from({ length: 6 }, (_, i) => {
   const isTarget = i === targetIdx;
   const x = (i - 2.5) * 1.25;
   const scale = 1.16 - i * 0.08;
   return <group key={i} position={[x, 3.45, -1.8]} onClick={e => { e.stopPropagation(); onStrikeBell(i); }}>
    <group ref={n => { bellRefs.current[i] = n; }}>
     <mesh position={[0, -0.35, 0]}><cylinderGeometry args={[0.04, 0.04, 0.7, 6]} /><meshStandardMaterial color="#d4a34a" /></mesh>
     <mesh position={[0, -0.95, 0]} scale={scale}><coneGeometry args={[0.45, 0.85, 16]} />
      <meshStandardMaterial color={BELL_COLORS[i]} emissive={isTarget ? '#38bdf8' : '#f59e0b'} emissiveIntensity={isTarget ? 1.4 : 0.25} metalness={0.86} roughness={0.18} />
     </mesh>
     <mesh position={[0, -1.32 * scale + 0.35 * (scale - 1), 0]} rotation={[Math.PI / 2, 0, 0]} scale={scale}>
      <torusGeometry args={[0.45, 0.055, 8, 20]} /><meshStandardMaterial color="#f5d07a" metalness={0.88} roughness={0.18} />
     </mesh>
     <mesh position={[0, -1.36, 0]}><sphereGeometry args={[0.11, 8, 6]} /><meshStandardMaterial color="#b45309" /></mesh>
    </group>
   </group>;
  })}
  {/* Grounded Spinning Music Box Star Display on Brass Pedestal */}
  <group position={[0, 0, -3.5]}>
   <Timber position={[0, 0.42, 0]} size={[1.1, 0.84, 1.1]} color="#5c3d2e" />
   <mesh position={[0, 0.88, 0]}><cylinderGeometry args={[0.58, 0.62, 0.1, 18]} /><meshStandardMaterial color="#f5d07a" metalness={0.82} /></mesh>
   <mesh ref={boxStar} position={[0, 1.42, 0]}>
    <octahedronGeometry args={[0.44]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.2} metalness={0.8} />
   </mesh>
  </group>
 </group>;
}

export function InteractiveShopWorld({
 shopId,
 cocoa,
 ginger,
 scarf,
 bell,
 onTapCocoa,
 onTapCookie,
 onWeaveScarf,
 onStrikeBell,
}: {
 shopId: ShopId;
 cocoa: CocoaState;
 ginger: GingerState;
 scarf: ScarfState;
 bell: BellState;
 onTapCocoa: () => void;
 onTapCookie: () => void;
 onWeaveScarf: () => void;
 onStrikeBell: (idx: number) => void;
}) {
 if (shopId === 'cocoa') return <CocoaCafeWorld state={cocoa} onTapMug={onTapMugAlias(onTapCocoa)} />;
 if (shopId === 'ginger') return <GingerBakeryWorld state={ginger} onTapCookie={onTapCookie} />;
 if (shopId === 'scarf') return <ScarfAtelierWorld state={scarf} onWeave={onWeaveScarf} />;
 return <BellMusicWorld state={bell} onStrikeBell={onStrikeBell} />;
}

const onTapMugAlias = (fn: () => void) => fn;
export const _shopWorldMeta = { useMemo };
