'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef, useState } from 'react';
import * as T from 'three';

export type ToyBlueprint = 'car' | 'train' | 'bear' | 'robot' | 'nutcracker' | 'sleigh';
export type WrapStyle = 'plaid' | 'frost' | 'gold' | 'candy';

export type WorkshopProgress = {
 toysMade: number;
 lastToy: ToyBlueprint;
 badgeEarned: boolean;
};

export const defaultWorkshopProgress: WorkshopProgress = {
 toysMade: 0,
 lastToy: 'train',
 badgeEarned: false,
};

const WORKSHOP_KEY = 'wonderlaand-toy-shop-v1';

export function loadWorkshopProgress(): WorkshopProgress {
 if (typeof window === 'undefined') return defaultWorkshopProgress;
 try {
  const raw = JSON.parse(localStorage.getItem(WORKSHOP_KEY) || '{}');
  return {
   toysMade: typeof raw.toysMade === 'number' ? Math.max(0, raw.toysMade) : 0,
   lastToy: (['car', 'train', 'bear', 'robot', 'nutcracker', 'sleigh'] as const).includes(raw.lastToy) ? raw.lastToy : 'train',
   badgeEarned: !!raw.badgeEarned,
  };
 } catch {
  return defaultWorkshopProgress;
 }
}

export function saveWorkshopProgress(p: WorkshopProgress) {
 if (typeof window === 'undefined') return;
 try { localStorage.setItem(WORKSHOP_KEY, JSON.stringify(p)); } catch {}
}

const wrapColors: Record<WrapStyle, [string, string]> = {
 plaid: ['#b91c1c', '#fde047'],
 frost: ['#0284c7', '#e0f2fe'],
 gold: ['#ca8a04', '#fef08a'],
 candy: ['#ec4899', '#fffaf7'],
};

const toyMeta: { id: ToyBlueprint; label: string; icon: string }[] = [
 { id: 'train', label: 'Toy Train', icon: '🚂' },
 { id: 'bear', label: 'Teddy Bear', icon: '🧸' },
 { id: 'robot', label: 'Toy Robot', icon: '🤖' },
 { id: 'nutcracker', label: 'Nutcracker', icon: '💂' },
 { id: 'sleigh', label: 'Mini Sleigh', icon: '🛷' },
];

const ASSEMBLY_STEPS = ['Shape Body', 'Attach Parts', 'Hand-Paint Details', 'Sprinkle Magic'];

export function CraftedToyMesh({
 blueprint,
 primary,
 accent,
 step,
 wrapped,
 wrapStyle,
}: {
 blueprint: ToyBlueprint;
 primary: string;
 accent: string;
 step: number;
 wrapped: boolean;
 wrapStyle: WrapStyle;
}) {
 const ref = useRef<T.Group>(null);
 useFrame(({ clock }) => {
  if (ref.current) ref.current.position.y = Math.sin(clock.elapsedTime * 2.4) * 0.06;
 });
 const [wMain, wRibbon] = wrapColors[wrapStyle];

 if (wrapped) {
  return <group ref={ref}>
   <mesh position={[0, 0.72, 0]}><boxGeometry args={[1.35, 1.35, 1.35]} /><meshStandardMaterial color={wMain} roughness={0.45} /></mesh>
   <mesh position={[0, 0.72, 0]}><boxGeometry args={[1.39, 0.24, 0.26]} /><meshStandardMaterial color={wRibbon} metalness={0.65} /></mesh>
   <mesh position={[0, 0.72, 0]}><boxGeometry args={[0.26, 1.39, 1.39]} /><meshStandardMaterial color={wRibbon} metalness={0.65} /></mesh>
   {[-0.26, 0.26].map(bx => <mesh key={bx} position={[bx, 1.5, 0]} rotation={[0, 0, bx > 0 ? -0.4 : 0.4]}>
    <torusGeometry args={[0.22, 0.07, 8, 14]} /><meshStandardMaterial color={wRibbon} emissive={wRibbon} emissiveIntensity={0.35} />
   </mesh>)}
  </group>;
 }

 return <group ref={ref}>
  {blueprint==='car'&&<>
   <mesh position={[0,.4,0]}><boxGeometry args={[1.05,.52,1.8]}/><meshStandardMaterial color={primary}/></mesh>
   {step>=1&&[-.52,.52].flatMap(x=>[-.57,.57].map(z=><mesh key={x+':'+z} position={[x,.24,z]} rotation={[0,0,Math.PI/2]}>
    <cylinderGeometry args={[.24,.24,.15,12]}/><meshStandardMaterial color="#392d36"/>
   </mesh>))}
   {step>=2&&<mesh position={[0,.77,.3]}><boxGeometry args={[.83,.36,.7]}/><meshStandardMaterial color={accent}/></mesh>}
  </>}
  {blueprint === 'train' && <>
   <mesh position={[0, 0.45, 0]}><boxGeometry args={[0.9, 0.45, 1.85]} /><meshStandardMaterial color={primary} roughness={0.45} /></mesh>
   {step >= 1 && <><mesh position={[0, 0.85, -0.35]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.35, 0.35, 1.0, 14]} /><meshStandardMaterial color={accent} /></mesh>
    {[-0.48, 0.48].flatMap(x => [-0.6, 0.5].map(z => <mesh key={x + ':' + z} position={[x, 0.26, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.24, 0.24, 0.12, 12]} /><meshStandardMaterial color="#1f2937" /></mesh>))}</>}
   {step >= 2 && <><mesh position={[0, 1.02, 0.48]}><boxGeometry args={[0.88, 0.76, 0.72]} /><meshStandardMaterial color={primary} /></mesh>
    <mesh position={[0, 1.28, -0.68]}><cylinderGeometry args={[0.16, 0.12, 0.46, 10]} /><meshStandardMaterial color="#f5d07a" metalness={0.8} /></mesh></>}
   {step >= 3 && <mesh position={[0, 0.85, -0.88]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color="#fde047" /></mesh>}
  </>}
  {blueprint === 'bear' && <>
   <mesh position={[0, 0.65, 0]}><sphereGeometry args={[0.55, 16, 14]} /><meshStandardMaterial color={primary} roughness={0.85} /></mesh>
   {step >= 1 && <><mesh position={[0, 1.32, 0]}><sphereGeometry args={[0.42, 16, 14]} /><meshStandardMaterial color={primary} roughness={0.85} /></mesh>
    {[-0.32, 0.32].map(ex => <mesh key={ex} position={[ex, 1.68, 0]}><sphereGeometry args={[0.14, 10, 8]} /><meshStandardMaterial color={accent} /></mesh>)}</>}
   {step >= 2 && <><mesh position={[0, 0.66, 0.44]}><sphereGeometry args={[0.26, 12, 10]} /><meshStandardMaterial color={accent} /></mesh>
    {[-0.14, 0.14].map(ex => <mesh key={ex} position={[ex, 1.38, 0.36]}><sphereGeometry args={[0.055, 8, 6]} /><meshBasicMaterial color="#1f2937" /></mesh>)}</>}
   {step >= 3 && <mesh position={[0, 0.98, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.38, 0.09, 8, 18]} /><meshStandardMaterial color="#dc2626" /></mesh>}
  </>}
  {blueprint === 'robot' && <>
   {/* Legs & dark metal boots */}
   {[-0.24, 0.24].map(lx => <group key={lx}>
    <mesh position={[lx, 0.16, 0]}><boxGeometry args={[0.24, 0.28, 0.26]} /><meshStandardMaterial color={accent} metalness={0.5} /></mesh>
    <mesh position={[lx, 0.06, 0.06]}><boxGeometry args={[0.28, 0.12, 0.36]} /><meshStandardMaterial color="#1f2937" /></mesh>
   </group>)}
   <mesh position={[0, 0.78, 0]}><boxGeometry args={[0.95, 0.92, 0.68]} /><meshStandardMaterial color={primary} metalness={0.5} roughness={0.35} /></mesh>
   {step >= 1 && <><mesh position={[0, 1.54, 0]}><boxGeometry args={[0.68, 0.56, 0.56]} /><meshStandardMaterial color={primary} metalness={0.5} /></mesh>
    {[-0.64, 0.64].map(ax => <mesh key={ax} position={[ax, 0.82, 0]}><boxGeometry args={[0.24, 0.68, 0.24]} /><meshStandardMaterial color={accent} /></mesh>)}</>}
   {step >= 2 && <><mesh position={[0, 1.56, 0.29]}><boxGeometry args={[0.48, 0.22, 0.04]} /><meshBasicMaterial color="#0f172a" /></mesh>
    {[-0.12, 0.12].map(ex => <mesh key={ex} position={[ex, 1.56, 0.32]}><sphereGeometry args={[0.06, 8, 6]} /><meshBasicMaterial color="#4ade80" /></mesh>)}
    <mesh position={[0, 0.8, 0.36]}><boxGeometry args={[0.52, 0.36, 0.05]} /><meshStandardMaterial color="#1e293b" /></mesh>
    {[-0.12, 0, 0.12].map((dx, k) => <mesh key={dx} position={[dx, 0.8, 0.4]}><sphereGeometry args={[0.055, 8, 6]} /><meshBasicMaterial color={['#ef4444', '#fde047', '#38bdf8'][k]} /></mesh>)}</>}
   {step >= 3 && <><mesh position={[0, 1.94, 0]}><cylinderGeometry args={[0.03, 0.03, 0.28, 8]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
    <mesh position={[0, 2.12, 0]}><sphereGeometry args={[0.12, 10, 8]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.4} /></mesh></>}
  </>}
  {blueprint === 'nutcracker' && <>
   <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.36, 0.42, 0.95, 12]} /><meshStandardMaterial color={primary} /></mesh>
   {step >= 1 && <><mesh position={[0, 1.44, 0]}><cylinderGeometry args={[0.3, 0.3, 0.5, 12]} /><meshStandardMaterial color="#f5c9a9" /></mesh>
    <mesh position={[0, 1.88, 0]}><cylinderGeometry args={[0.34, 0.32, 0.46, 12]} /><meshStandardMaterial color="#1f2937" /></mesh></>}
   {step >= 2 && <mesh position={[0, 0.74, 0.35]}><boxGeometry args={[0.52, 0.14, 0.12]} /><meshStandardMaterial color={accent} metalness={0.8} /></mesh>}
   {step >= 3 && <mesh position={[0, 2.22, 0]}><octahedronGeometry args={[0.16]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.2} /></mesh>}
  </>}
  {blueprint === 'sleigh' && <>
   <mesh position={[0, 0.55, 0]}><boxGeometry args={[1.1, 0.48, 1.65]} /><meshStandardMaterial color={primary} /></mesh>
   {step >= 1 && [-0.55, 0.55].map(rx => <mesh key={rx} position={[rx, 0.2, 0]}><boxGeometry args={[0.1, 0.14, 1.95]} /><meshStandardMaterial color={accent} metalness={0.8} /></mesh>)}
   {step >= 2 && <mesh position={[0, 0.9, 0.65]}><boxGeometry args={[1.12, 0.45, 0.22]} /><meshStandardMaterial color={accent} /></mesh>}
   {step >= 3 && <mesh position={[0, 1.0, -0.15]}><octahedronGeometry args={[0.26]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.3} /></mesh>}
  </>}
 </group>;
}

export function ToyWorkshopModal({
 progress,
 onShipToy,
 onClose,
 onChime,
}: {
 progress: WorkshopProgress;
 onShipToy: (blueprint: ToyBlueprint) => void;
 onClose: () => void;
 onChime: (note: number) => void;
}) {
 const [blueprint, setBlueprint] = useState<ToyBlueprint>(progress.lastToy);
 const [primary, setPrimary] = useState('#dc2626');
 const [accent, setAccent] = useState('#fde047');
 const [step, setStep] = useState(0); // 0..4 (4 = ready to wrap)
 const [wrapStyle, setWrapStyle] = useState<WrapStyle>('plaid');
 const [wrapped, setWrapped] = useState(false);

 const advanceStep = (idx: number) => {
  if (idx === step && step < 4) {
   onChime(idx + 1);
   setStep(idx + 1);
  }
 };

 const ship = () => {
  setWrapped(true);
  onChime(5);
  onShipToy(blueprint);
  window.setTimeout(() => {
   setWrapped(false);
   setStep(0);
  }, 1100);
 };

 return <div className="cv-modal-backdrop" onClick={onClose}>
  <div className="cv-modal cv-modal-wide" onClick={e => e.stopPropagation()}>
   <div className="cv-modal-head">
    <h2>🧸 Santa&apos;s Workshop — Toy-Making Bench</h2>
    <button type="button" className="cv-close" onClick={onClose}>✕</button>
   </div>
   <div className="cv-wardrobe-layout">
    <div className="cv-wardrobe-preview">
     <div className="cv-preview-canvas" style={{ height: 300 }}>
      <Canvas camera={{ position: [0, 1.9, 4.4], fov: 40 }} dpr={[1, 1.75]}>
       <color attach="background" args={['#3b1c15']} />
       <ambientLight intensity={1.2} color="#fff2d6" />
       <directionalLight position={[4, 6, 4]} intensity={2.0} color="#ffe8c2" />
       <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><circleGeometry args={[2.0, 28]} /><meshStandardMaterial color="#8c5a3c" roughness={0.8} /></mesh>
       <CraftedToyMesh blueprint={blueprint} primary={primary} accent={accent} step={step} wrapped={wrapped} wrapStyle={wrapStyle} />
       <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1.6} target={[0, 0.9, 0]} />
      </Canvas>
     </div>
     <div style={{ textAlign: 'center', fontSize: 12, color: '#fde68a', fontWeight: 750 }}>
      Toys Crafted: {progress.toysMade} · {step}/4 Assembly Done
     </div>
     <button type="button" className="cv-btn-primary" disabled={step < 4 || wrapped} onClick={ship}>
      {wrapped ? '🎉 Sent Down Santa’s Chute!' : step < 4 ? `Finish Step ${step + 1}/4 First` : '🎁 Wrap & Ship Toy (+60 🪙)'}
     </button>
    </div>

    <div className="cv-wardrobe-controls">
     <div className="cv-option-row">
      <span className="cv-option-label">1. Choose Toy Blueprint</span>
      <div className="cv-chip-row">
       {toyMeta.map(t => <button key={t.id} type="button" className="cv-chip" aria-pressed={blueprint === t.id} onClick={() => { setBlueprint(t.id); setWrapped(false); setStep(Math.max(step, 1)); onChime(0); }}>{t.icon} {t.label}</button>)}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">2. Paint Primary &amp; Accent</span>
      <div className="cv-swatch-row">
       {['#dc2626', '#1e6f5c', '#2563eb', '#9333ea', '#b45309'].map(c => <button key={c} type="button" className="cv-swatch" style={{ background: c }} aria-pressed={primary === c} aria-label={'Primary ' + c} onClick={() => setPrimary(c)} />)}
       {['#fde047', '#fffaf7', '#38bdf8', '#f472b6'].map(c => <button key={c} type="button" className="cv-swatch" style={{ background: c }} aria-pressed={accent === c} aria-label={'Accent ' + c} onClick={() => setAccent(c)} />)}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">3. Assemble Parts (Tap in Order!)</span>
      <div className="cv-chip-row">
       {ASSEMBLY_STEPS.map((label, i) => (
        <button key={label} type="button" className="cv-chip" aria-pressed={step > i} disabled={i > step} onClick={() => advanceStep(i)}>
         {step > i ? '✅' : '🔧'} {i + 1}. {label}
        </button>
       ))}
      </div>
     </div>
     <div className="cv-option-row">
      <span className="cv-option-label">4. Gift Wrap Paper</span>
      <div className="cv-chip-row">
       {([['plaid', 'Cranberry Plaid'], ['frost', 'Snowflake Blue'], ['gold', 'Golden Foil'], ['candy', 'Candy Stripe']] as const).map(([id, label]) => (
        <button key={id} type="button" className="cv-chip" aria-pressed={wrapStyle === id} onClick={() => setWrapStyle(id)}>{label}</button>
       ))}
      </div>
     </div>
     <p className="cv-hint-note">Each wrapped toy awards +60 coins, earns the Master Toymaker badge, and readies Santa&apos;s Delivery Sack!</p>
    </div>
   </div>
  </div>
 </div>;
}
