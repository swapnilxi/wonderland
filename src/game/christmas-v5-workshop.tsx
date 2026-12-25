'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as T from 'three';
import { Lantern, Timber, WindowPane } from './christmas-landscape';
import { CraftedToyMesh, type WrapStyle } from './christmas-workshop-studio';
import type { FactoryDraft } from './christmas-v6-progress';
import { Parcel } from './christmas-life';

/**
 * Wonderland V5 — Expanded Multi-Room Santa's Workshop Interior
 * Contains all 8 dedicated rooms in a warm, walkable open-hall layout:
 * 1. Toy Design Studio  2. Mechanical Assembly Floor (live conveyor!)
 * 3. Painting & Customization Bay  4. Toy Testing Track (live mini train!)
 * 5. Gift Wrapping Gallery  6. Finished Present Vault
 * 7. Gift Loading & Dispatch Dock  8. Elf Recreation & Cocoa Hearth Lounge
 */
export function WorkshopInteriorV5({
 onExit,
 onOpenBench,
 onToggleConveyor,
 conveyorRunning = true,draft,testing,dispatch,
}: {
 onExit: () => void;
 onOpenBench: () => void;
 onToggleConveyor?: () => void;
 conveyorRunning?: boolean;
 draft:FactoryDraft|null;
 testing:boolean;
 dispatch:{started:number;color:string;ribbon:string}|null;
}) {
 const gearRef = useRef<T.Group>(null);
 const beltItems = useRef<T.Group[]>([]);
 const dispatchRef=useRef<T.Group>(null);
 const miniTrain = useRef<T.Group>(null);
 const hearthFlame = useRef<T.Mesh>(null);
 const clockRef = useRef(0);
 const testClock=useRef(0);

 useFrame((_, rawDt) => {
  const dt = Math.min(rawDt, 0.05);
  if (conveyorRunning) clockRef.current += dt;
  const t = clockRef.current;

  if (gearRef.current) gearRef.current.rotation.z = t * 0.72;
  beltItems.current.forEach((g, i) => {
   if (!g) return;
   g.position.x = -5.4 + ((t * 1.35 + i * 2.15) % 10.8);
  });
  if(dispatchRef.current&&dispatch){
   const elapsed=(performance.now()-dispatch.started)/1000;
   dispatchRef.current.visible=elapsed<2.2;
   dispatchRef.current.position.set(1.5+elapsed*1.3,.77,8.2+elapsed*.45);
  }
  testClock.current=testing?testClock.current+dt:0;
  if(miniTrain.current){
   const model=miniTrain.current;
   const trial=testClock.current;
   model.rotation.set(0,0,0);
   if(testing&&draft&&draft.recipe!=='train'){
    const rolling=draft.recipe==='car'||draft.recipe==='sleigh'||draft.recipe==='robot';
    const forward=rolling?Math.min(3.3,trial*2.5):1.65;
    model.position.set(-11.15+forward,1.12+(draft.recipe==='robot'?Math.abs(Math.sin(trial*20))*.09:0),3.25);
    model.rotation.y=rolling?Math.PI/2:trial*1.8;
   }else{
    const a=testing?trial*2.7:t*1.15;
    model.position.set(-9.5+Math.cos(a)*2.2,1.15,3.2+Math.sin(a)*1.35);
    model.rotation.y=-a+Math.PI*.5;
   }
  }
  if (hearthFlame.current) {
   hearthFlame.current.scale.set(1 + Math.sin(t * 11) * 0.1, 1 + Math.sin(t * 15) * 0.2, 1);
  }
 });

 return <group name="v5:workshop:interior">
  <color attach="background" args={['#3b221e']} />
  <ambientLight intensity={1.38} color="#fff3e0" />
  <hemisphereLight args={['#ffe8c8', '#754434', 0.98]} />
  <pointLight position={[0, 7.6, 2]} color="#ffe0a3" intensity={42} distance={40} decay={2} />
  <pointLight position={[-9.5, 5.2, 4.5]} color="#ffad6b" intensity={24} distance={24} decay={2} />
  <pointLight position={[9.5, 5.2, -2]} color="#90d8ff" intensity={18} distance={22} decay={2} />

  {/* Warm hardwood factory floor & festive runners */}
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[28, 22]} /><meshStandardMaterial color="#966647" roughness={0.76} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><planeGeometry args={[26, 1.8]} /><meshStandardMaterial color="#b33032" roughness={0.88} /></mesh>

  {/* Grand timber walls & frosted clerestory windows */}
  <Timber position={[0, 4.5, -10.4]} size={[28, 9, 0.45]} color="#8c373b" />
  <Timber position={[-13.8, 4.5, 0]} size={[0.45, 9, 22]} color="#7a2f34" />
  <Timber position={[13.8, 4.5, 0]} size={[0.45, 9, 22]} color="#7a2f34" />
  {[-9, -3, 3, 9].map(wx => (
   <WindowPane key={wx} position={[wx, 5.2, -10.12]} width={2.2} height={2.5} />
  ))}
  {/* Overhead wooden roof trusses */}
  {[-8, -2.5, 3, 8].map(tz => (
   <Timber key={tz} position={[0, 8.4, tz]} size={[27.2, 0.42, 0.42]} color="#4a2e23" />
  ))}

  {/* 1. TOY DESIGN STUDIO (north-west) */}
  <group name="v5:workshop:station:design" position={[-9.8, 0, -5.8]} onClick={e=>{e.stopPropagation();onOpenBench();}}>
   <Timber position={[0, 0.65, 0]} size={[4.2, 0.18, 2.2]} color="#b08968" />
   <Timber position={[0, 0.85, -0.15]} size={[2.8, 0.06, 1.6]} rotation={[0.16, 0, 0]} color="#e0f2fe" />
   <Timber position={[0, 2.8, -3.6]} size={[4.6, 2.4, 0.18]} color="#1e3a5f" />
   {/* Hanging blueprint rolls */}
   {[-1.5, 0, 1.5].map((bx, i) => (
    <mesh key={bx} position={[bx, 2.8, -3.45]}><planeGeometry args={[1.0, 1.5]} /><meshStandardMaterial color={i === 1 ? '#bae6fd' : '#e0f2fe'} emissive="#0284c7" emissiveIntensity={0.22} /></mesh>
   ))}
  </group>

  {/* 2. MECHANICAL ASSEMBLY FLOOR & ANIMATED CONVEYOR BELT */}
  <group name="v5:workshop:station:assembly" position={[0, 0, -2.0]} onClick={e=>{e.stopPropagation();onOpenBench();}}>
   <Timber position={[0, 0.62, 0]} size={[11.6, 1.15, 2.1]} color="#523c34" />
   <Timber position={[0, 1.24, 0]} size={[11.2, 0.14, 1.65]} color="#1e293b" />
   {/* Moving toy gifts & boxes on conveyor */}
   {[0, 1, 2, 3, 4].map(i => (
    <group key={i} ref={n => { if (n) beltItems.current[i] = n; }} position={[-4 + i * 2, 1.32, 0]} scale={0.72}>
     <Parcel color={['#e63946', '#1e6f5c', '#2563eb', '#d97706', '#9333ea'][i]} ribbon="#fde047" />
    </group>
   ))}
   {/* Giant animated wall clockwork gear */}
   <group ref={gearRef} position={[0, 4.1, -8.1]} onClick={e => { e.stopPropagation(); onToggleConveyor?.(); }}>
    <mesh><torusGeometry args={[1.55, 0.24, 8, 20]} /><meshStandardMaterial color="#e0b35e" metalness={0.82} roughness={0.24} /></mesh>
    {Array.from({ length: 10 }, (_, i) => (
     <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 10]}>
      <Timber position={[0, 1.65, 0]} size={[0.28, 0.56, 0.28]} color="#d4a34a" />
     </group>
    ))}
   </group>
  </group>

  {/* 3. PAINTING & CUSTOMIZATION BAY (north-east) */}
  <group name="v5:workshop:station:paint" position={[7.8, 0, -5.8]} onClick={e=>{e.stopPropagation();onOpenBench();}}>
   <Timber position={[0, 0.65, 0]} size={[4.4, 0.18, 2.2]} color="#9c6f4b" />
   {['#dc2626', '#16a34a', '#2563eb', '#f59e0b', '#ec4899'].map((col, i) => (
    <mesh key={col} position={[(i - 2) * 0.72, 0.96, 0]}>
     <cylinderGeometry args={[0.22, 0.2, 0.44, 12]} />
     <meshStandardMaterial color={col} roughness={0.35} />
    </mesh>
   ))}
  </group>

  {/* 4. MECHANICAL TOY TESTING TRACK (live miniature train oval!) */}
  <group name="v5:workshop:station:testing" onClick={e=>{e.stopPropagation();onOpenBench();}}>
   <Timber position={[-9.5, 0.55, 3.2]} size={[5.8, 0.95, 3.8]} color="#5c3d2e" />
   <mesh position={[-9.5, 1.05, 3.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.2, 1.35, 1]}>
    <ringGeometry args={[0.9, 1.0, 32]} /><meshStandardMaterial color="#cbd5e1" metalness={0.75} />
   </mesh>
   <group ref={miniTrain} position={[-9.5, 1.15, 4.55]}>
    {testing&&draft?<CraftedToyMesh blueprint={draft.recipe} primary={draft.paint} accent={draft.accent} step={3} wrapped={false} wrapStyle="plaid"/>:<mesh><boxGeometry args={[.42,.36,.85]}/><meshStandardMaterial color="#dc2626"/></mesh>}
    <mesh position={[0, 0.28, -0.25]}><cylinderGeometry args={[0.1, 0.1, 0.24, 8]} /><meshStandardMaterial color="#f5d07a" /></mesh>
   </group>
  </group>

  {/* 5. GIFT WRAPPING GALLERY (interactive clickable bench!) */}
  <group name="v5:workshop:station:wrapping" position={[1.8, 0, 3.4]} onClick={e => { e.stopPropagation(); onOpenBench(); }}>
   <Timber position={[0, 0.72, 0]} size={[4.6, 0.2, 2.2]} color="#b08968" />
   <Timber position={[0, 0.36, 0]} size={[4.2, 0.65, 1.8]} color="#7f1d28" />
   {[-1.4, -0.4, 0.8, 1.6].map((gx, i) => (
    <group key={gx} position={[gx, 0.84, i % 2 ? 0.3 : -0.25]} scale={0.62}>
     <Parcel color={['#b91c1c', '#0284c7', '#1e6f5c', '#d97706'][i]} ribbon="#fde047" />
    </group>
   ))}
   <mesh position={[0, 1.55, 0]}><octahedronGeometry args={[0.28]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.4} /></mesh>
  </group>

  {/* 6. FINISHED PRESENT STORAGE VAULT (tall shelves packed with gifts) */}
  <group name="v5:workshop:station:storage" position={[10.8, 0, 2.2]} onClick={e=>{e.stopPropagation();onOpenBench();}}>
   <Timber position={[0, 2.4, 0]} size={[1.8, 4.8, 7.2]} color="#4a3728" />
   {[0.8, 2.0, 3.2].map(sy =>
    [-2.4, -0.8, 0.8, 2.4].map((sz, i) => (
     <group key={sy + ':' + sz} position={[-0.95, sy, sz]} scale={0.55}>
      <Parcel color={['#e63946', '#1e6f5c', '#2563eb', '#eab308'][(i + Math.round(sy)) % 4]} ribbon="#fde68a" />
     </group>
    )),
   )}
  </group>

  {/* 7. GIFT LOADING & DISPATCH CHUTE */}
  <group name="v5:workshop:station:dispatch" position={[1.5, 0, 8.2]} onClick={e=>{e.stopPropagation();onOpenBench();}}>
   <Timber position={[0, 0.55, 0]} size={[5.8, 0.35, 2.4]} color="#334155" />
   {[-1.8, 0, 1.8].map((dx, i) => (
    <group key={dx} position={[dx, 0.78, 0]} scale={0.68}>
     <Parcel color={i === 1 ? '#dc2626' : '#1e6f5c'} ribbon="#fde047" />
    </group>
   ))}
  </group>

  {dispatch&&<group ref={dispatchRef} scale={.8}><Parcel color={dispatch.color} ribbon={dispatch.ribbon}/></group>}
  {draft&&<group position={[2,1.35,-2]} scale={.6}>
   <CraftedToyMesh blueprint={draft.recipe} primary={draft.paint} accent={draft.accent} step={draft.joined}
    wrapped={draft.folds===3} wrapStyle={(draft.paper.toLowerCase()||'plaid') as WrapStyle}/>
  </group>}
  {/* 8. ELF RECREATION & COCOA HEARTH LOUNGE */}
  <group name="v5:workshop:station:lounge" position={[-10.2, 0, 8.0]}>
   <Timber position={[-2.4, 1.6, 0]} size={[1.8, 3.2, 2.4]} color="#575369" />
   <mesh ref={hearthFlame} position={[-1.4, 0.7, 0]}><coneGeometry args={[0.45, 0.95, 7]} /><meshBasicMaterial color="#ff9f1c" /></mesh>
   <Timber position={[0.4, 0.45, 0.8]} size={[2.8, 0.52, 0.85]} color="#9e2a2b" />
   <mesh position={[0.4, 0.85, -0.7]}><cylinderGeometry args={[0.32, 0.28, 0.55, 10]} /><meshStandardMaterial color="#d4a373" metalness={0.65} /></mesh>
  </group>

  {/* Exit Doors back to Village */}
  <mesh position={[0, 1.8, 10.6]} onClick={e => { e.stopPropagation(); onExit(); }}>
   <boxGeometry args={[3.2, 3.6, 0.28]} /><meshStandardMaterial color="#3c261c" />
  </mesh>
 </group>;
}

/**
 * Wonderland V5 — East Cargo Dispatch Bay & Sleigh Parking Pad annex attached to Santa's Workshop
 * Visually connects the workshop interior straight to the Railway Cargo Depot & Sleigh pad!
 */
export function WorkshopCargoAnnexV5({ onEnterWorkshop }: { onEnterWorkshop: () => void }) {
 return <group name="v5:workshop:cargo-annex" position={[12.8, 0, -50.2]}>
  {/* Covered timber loading dock extending toward railway cargo spur */}
  <Timber position={[0, 0.25, 0]} size={[5.6, 0.5, 8.4]} color="#8b5e3c" />
  {[-2.4, 2.4].flatMap(px => [-3.6, 3.6].map(pz => (
   <Timber key={px + ':' + pz} position={[px, 2.2, pz]} size={[0.24, 3.6, 0.24]} color="#5c3d2e" />
  )))}
  <Timber position={[0, 4.05, 0]} size={[6.0, 0.32, 8.8]} color="#1b4332" snow />
  {/* Stacked wrapped cargo crates ready for Polar Express loading */}
  {[-1.2, 0.3, 1.5].map((cz, i) => (
   <group key={cz} position={[0.8, 0.5, cz]} scale={0.78 + (i % 2) * 0.14}>
    <Parcel color={['#dc2626', '#1e6f5c', '#d97706'][i]} ribbon="#fde047" />
   </group>
  ))}
  {/* Glowing dispatch chute sign & doorway */}
  <mesh position={[-2.6, 1.8, 0]} onClick={e => { e.stopPropagation(); onEnterWorkshop(); }}>
   <boxGeometry args={[0.22, 2.6, 2.2]} /><meshStandardMaterial color="#4a2c20" />
  </mesh>
  <Lantern x={2.6} z={4.2} y={0.5} short color="#ffd580" />
 </group>;
}
