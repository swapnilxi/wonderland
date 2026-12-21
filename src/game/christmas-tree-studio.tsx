'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef, useState } from 'react';
import * as T from 'three';

export type TreeTheme = 'classic' | 'frost' | 'peppermint' | 'rainbow';
export type TreeGarland = 'gold' | 'silver' | 'crimson' | 'none';
export type TreeLights = 'warm' | 'aurora' | 'chase' | 'sparkle';
export type TreeTopper = 'star' | 'crown' | 'snowflake' | 'santa';

export type TreeDesign = {
 theme: TreeTheme;
 garland: TreeGarland;
 lights: TreeLights;
 topper: TreeTopper;
 slots: boolean[]; // 12 ornament slots
 completed: boolean;
};

export const defaultTreeDesign: TreeDesign = {
 theme: 'classic',
 garland: 'gold',
 lights: 'warm',
 topper: 'star',
 slots: [true, true, false, false, true, false, false, false, true, false, false, false],
 completed: false,
};

const TREE_KEY = 'wonderlaand-tree-design-v1';

export function loadTreeDesign(): TreeDesign {
 if (typeof window === 'undefined') return defaultTreeDesign;
 try {
  const raw = JSON.parse(localStorage.getItem(TREE_KEY) || '{}');
  return {
   theme: (['classic', 'frost', 'peppermint', 'rainbow'] as const).includes(raw.theme) ? raw.theme : 'classic',
   garland: (['gold', 'silver', 'crimson', 'none'] as const).includes(raw.garland) ? raw.garland : 'gold',
   lights: (['warm', 'aurora', 'chase', 'sparkle'] as const).includes(raw.lights) ? raw.lights : 'warm',
   topper: (['star', 'crown', 'snowflake', 'santa'] as const).includes(raw.topper) ? raw.topper : 'star',
   slots: Array.isArray(raw.slots) && raw.slots.length === 12 ? raw.slots.map(Boolean) : [...defaultTreeDesign.slots],
   completed: !!raw.completed,
  };
 } catch {
  return defaultTreeDesign;
 }
}

export function saveTreeDesign(d: TreeDesign) {
 if (typeof window === 'undefined') return;
 try { localStorage.setItem(TREE_KEY, JSON.stringify(d)); } catch {}
}

export const treeThemeColors: Record<TreeTheme, string[]> = {
 classic: ['#ef4444', '#facc15', '#dc2626', '#fde047'],
 frost: ['#38bdf8', '#e0f2fe', '#818cf8', '#7dd3fc'],
 peppermint: ['#ef4444', '#fffaf7', '#f43f5e', '#ffffff'],
 rainbow: ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8'],
};

const garlandColorMap: Record<TreeGarland, string> = {
 gold: '#f4c95d',
 silver: '#e2e8f0',
 crimson: '#dc2626',
 none: 'transparent',
};

const ORNAMENT_POS: [number, number, number][] = Array.from({ length: 12 }, (_, i) => {
 const tier = i < 5 ? 0 : i < 9 ? 1 : 2;
 const idxInTier = tier === 0 ? i : tier === 1 ? i - 5 : i - 9;
 const count = tier === 0 ? 5 : tier === 1 ? 4 : 3;
 const angle = (idxInTier / count) * Math.PI * 2 + tier * 0.65;
 const radius = tier === 0 ? 1.48 : tier === 1 ? 1.08 : 0.66;
 const y = tier === 0 ? 1.45 : tier === 1 ? 2.55 : 3.55;
 return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
});

/** Reusable live 3D decorated pine tree rendered both in the Studio preview AND in Christmas Village! */
export function DecoratedTree3D({ design, scale = 1 }: { design: TreeDesign; scale?: number }) {
 const lightsRef = useRef<T.Group>(null);
 const palette = treeThemeColors[design.theme];
 const gColor = garlandColorMap[design.garland];

 useFrame(({ clock }) => {
  if (!lightsRef.current) return;
  const t = clock.elapsedTime;
  lightsRef.current.children.forEach((child, i) => {
   const m = child as T.Mesh;
   const mat = m.material as T.MeshBasicMaterial;
   if (design.lights === 'warm') {
    mat.color.set(i % 2 ? '#ffe6a3' : '#ffd166');
    m.scale.setScalar(0.9 + Math.sin(t * 2.5 + i) * 0.16);
   } else if (design.lights === 'aurora') {
    mat.color.set(i % 3 === 0 ? '#5eead4' : i % 3 === 1 ? '#7dd3fc' : '#c084fc');
    m.scale.setScalar(0.92 + Math.sin(t * 3 + i * 0.8) * 0.2);
   } else if (design.lights === 'chase') {
    const lit = Math.floor(t * 5) % 12 === i || (Math.floor(t * 5) + 4) % 12 === i;
    mat.color.set(lit ? '#ffffff' : palette[i % palette.length]);
    m.scale.setScalar(lit ? 1.45 : 0.78);
   } else {
    mat.color.set(palette[i % palette.length]);
    m.scale.setScalar(0.75 + Math.abs(Math.sin(t * 6 + i * 1.3)) * 0.55);
   }
  });
 });

 return <group scale={scale}>
  <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.3, 0.42, 1.0, 10]} /><meshStandardMaterial color="#5c3a21" roughness={0.9} /></mesh>
  <mesh position={[0, 1.65, 0]}><coneGeometry args={[1.82, 2.35, 14]} /><meshStandardMaterial color="#1a5c49" roughness={0.85} /></mesh>
  <mesh position={[0, 2.75, 0]}><coneGeometry args={[1.38, 2.1, 14]} /><meshStandardMaterial color="#1e6f5c" roughness={0.82} /></mesh>
  <mesh position={[0, 3.75, 0]}><coneGeometry args={[0.92, 1.65, 14]} /><meshStandardMaterial color="#2a9d8f" roughness={0.8} /></mesh>
  {/* Garland rings */}
  {design.garland !== 'none' && [1.45, 2.55, 3.45].map((y, i) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, i * 0.4]}>
   <torusGeometry args={[1.48 - i * 0.4, 0.065, 8, 28]} /><meshStandardMaterial color={gColor} metalness={design.garland === 'gold' || design.garland === 'silver' ? 0.75 : 0.15} roughness={0.3} />
  </mesh>)}
  {/* 12 Ornament Slots */}
  {ORNAMENT_POS.map((pos, i) => design.slots[i] && <mesh key={'orn' + i} position={pos}>
   <sphereGeometry args={[0.16, 12, 10]} />
   <meshStandardMaterial color={palette[i % palette.length]} emissive={palette[i % palette.length]} emissiveIntensity={0.25} metalness={0.62} roughness={0.22} />
  </mesh>)}
  {/* Animated Fairy Lights */}
  <group ref={lightsRef}>
   {ORNAMENT_POS.map(([x, y, z], i) => <mesh key={'lt' + i} position={[x * 0.96, y + 0.16, z * 0.96]}>
    <sphereGeometry args={[0.075, 8, 6]} /><meshBasicMaterial color="#ffe6a3" />
   </mesh>)}
  </group>
  {/* Tree Topper */}
  <group position={[0, 4.72, 0]}>
   {design.topper === 'star' && <mesh><octahedronGeometry args={[0.38]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.6} metalness={0.8} /></mesh>}
   {design.topper === 'crown' && <mesh><cylinderGeometry args={[0.3, 0.22, 0.34, 8]} /><meshStandardMaterial color="#f4c95d" emissive="#f59e0b" emissiveIntensity={0.7} metalness={0.85} /></mesh>}
   {design.topper === 'snowflake' && <group>
    {[0, Math.PI / 3, (2 * Math.PI) / 3].map(a => <mesh key={a} rotation={[0, 0, a]}><boxGeometry args={[0.72, 0.1, 0.08]} /><meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={1.4} /></mesh>)}
   </group>}
   {design.topper === 'santa' && <group rotation={[0, 0, 0.18]}>
    <mesh><cylinderGeometry args={[0.3, 0.33, 0.12, 12]} /><meshStandardMaterial color="#fffaf7" /></mesh>
    <mesh position={[0, 0.26, 0]}><coneGeometry args={[0.26, 0.52, 12]} /><meshStandardMaterial color="#dc2626" /></mesh>
    <mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#fffaf7" /></mesh>
   </group>}
  </group>
 </group>;
}

export function TreeDecorationModal({
 design,
 onChange,
 onComplete,
 onClose,
 onChime,
}: {
 design: TreeDesign;
 onChange: (next: TreeDesign) => void;
 onComplete: (next: TreeDesign) => void;
 onClose: () => void;
 onChime: (note: number) => void;
}) {
 const [local, setLocal] = useState<TreeDesign>(design);
 const placed = local.slots.filter(Boolean).length;
 const update = (patch: Partial<TreeDesign>) => {
  const next = { ...local, ...patch };
  setLocal(next);
  onChange(next);
 };
 const toggleSlot = (idx: number) => {
  const nextSlots = [...local.slots];
  nextSlots[idx] = !nextSlots[idx];
  onChime(idx % 6);
  update({ slots: nextSlots });
 };
 const autoTrim = () => {
  onChime(4);
  update({ slots: Array(12).fill(true) });
 };

 return <div className="cv-modal-backdrop" onClick={onClose}>
  <div className="cv-modal cv-modal-wide" onClick={e => e.stopPropagation()}>
   <div className="cv-modal-head">
    <h2>🎄 Christmas Tree Decoration Studio</h2>
    <button type="button" className="cv-close" onClick={onClose}>✕</button>
   </div>
   <div className="cv-wardrobe-layout">
    <div className="cv-wardrobe-preview">
     <div className="cv-preview-canvas" style={{ height: 320 }}>
      <Canvas camera={{ position: [0, 2.8, 8.6], fov: 40 }} dpr={[1, 1.75]}>
       <color attach="background" args={['#1d243b']} />
       <ambientLight intensity={1.1} />
       <directionalLight position={[4, 7, 5]} intensity={1.8} color="#fff4d6" />
       <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><circleGeometry args={[2.5, 28]} /><meshStandardMaterial color="#e2eef8" roughness={0.85} /></mesh>
       <DecoratedTree3D design={local} />
       <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1.2} target={[0, 2.35, 0]} />
      </Canvas>
     </div>
     <div style={{ textAlign: 'center', fontSize: 12, color: '#fde68a', fontWeight: 750 }}>
      {placed}/12 Ornaments Placed
     </div>
     <button type="button" className="cv-btn-primary" onClick={() => onComplete({ ...local, completed: true })}>
      ✨ Light Up Village Tree! {local.completed ? '' : '(+120 🪙)'}
     </button>
    </div>

    <div className="cv-wardrobe-controls">
     <div className="cv-option-row">
      <span className="cv-option-label">Ornament Palette</span>
      <div className="cv-chip-row">
       {([['classic', 'Classic Red/Gold'], ['frost', 'Ice Crystal'], ['peppermint', 'Peppermint'], ['rainbow', 'Starlight']] as const).map(([id, label]) => (
        <button key={id} type="button" className="cv-chip" aria-pressed={local.theme === id} onClick={() => { onChime(1); update({ theme: id }); }}>{label}</button>
       ))}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Garland &amp; Tinsel</span>
      <div className="cv-chip-row">
       {([['gold', 'Gold'], ['silver', 'Silver'], ['crimson', 'Ribbon'], ['none', 'None']] as const).map(([id, label]) => (
        <button key={id} type="button" className="cv-chip" aria-pressed={local.garland === id} onClick={() => { onChime(2); update({ garland: id }); }}>{label}</button>
       ))}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Fairy Light Mode</span>
      <div className="cv-chip-row">
       {([['warm', 'Warm Glow'], ['aurora', 'Aurora Wave'], ['chase', 'Candy Chase'], ['sparkle', 'Sparkle']] as const).map(([id, label]) => (
        <button key={id} type="button" className="cv-chip" aria-pressed={local.lights === id} onClick={() => { onChime(3); update({ lights: id }); }}>{label}</button>
       ))}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Tree Topper</span>
      <div className="cv-chip-row">
       {([['star', '⭐ Star'], ['crown', '👑 Crown'], ['snowflake', '❄️ Snowflake'], ['santa', '🎅 Santa Hat']] as const).map(([id, label]) => (
        <button key={id} type="button" className="cv-chip" aria-pressed={local.topper === id} onClick={() => { onChime(5); update({ topper: id }); }}>{label}</button>
       ))}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">Place Ornaments ({placed}/12)</span>
      <div className="cv-chip-row">
       {local.slots.map((on, i) => (
        <button key={i} type="button" className="cv-chip" aria-pressed={on} onClick={() => toggleSlot(i)}>
         {on ? '●' : '○'} #{i + 1}
        </button>
       ))}
      </div>
      <button type="button" className="cv-btn-ghost" style={{ justifySelf: 'start', marginTop: 4 }} onClick={autoTrim}>
       🪄 Auto-Trim All 12
      </button>
     </div>
     <p className="cv-hint-note">Your design updates the live Community Tree right inside Christmas Village and saves automatically!</p>
    </div>
   </div>
  </div>
 </div>;
}
