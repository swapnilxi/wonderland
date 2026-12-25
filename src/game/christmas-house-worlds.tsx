'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as T from 'three';

function makePosterTexture(title: string, subtitle: string, bg: string, accent: string): T.CanvasTexture {
 const c = document.createElement('canvas');
 c.width = 512;
 c.height = 384;
 const ctx = c.getContext('2d')!;
 const grad = ctx.createLinearGradient(0, 0, 0, 384);
 grad.addColorStop(0, bg);
 grad.addColorStop(1, '#121826');
 ctx.fillStyle = grad;
 ctx.fillRect(0, 0, 512, 384);
 ctx.strokeStyle = accent;
 ctx.lineWidth = 10;
 ctx.strokeRect(18, 18, 476, 348);
 ctx.fillStyle = '#fff9df';
 ctx.font = 'bold 38px Georgia, serif';
 ctx.textAlign = 'center';
 ctx.fillText(title, 256, 175);
 ctx.fillStyle = accent;
 ctx.font = '24px Georgia, serif';
 ctx.fillText(subtitle, 256, 230);
 const t = new T.CanvasTexture(c);
 t.colorSpace = T.SRGBColorSpace;
 return t;
}

/**
 * 1) Hollyhock Cottage ('mint') — Grandmother's Cookie & Memory Cottage
 * Sage-green wainscot room, glowing brick hearth, rocking chair, framed family wall & secret recipe tin!
 */
function MintGrandmotherWorld({
 puzzleSolved,
 secretFound,
 onFindSecret,
 onExit,
}: {
 puzzleSolved: boolean;
 secretFound: boolean;
 onFindSecret: () => void;
 onExit: () => void;
}) {
 const fireRef = useRef<T.Mesh>(null);
 const secretRef = useRef<T.Group>(null);
 const posterTex = useMemo(() => makePosterTexture(puzzleSolved ? 'Memory Restored!' : 'Family Hearth', 'Hollyhock Cottage', '#264d42', '#fde68a'), [puzzleSolved]);
 useEffect(() => () => posterTex.dispose(), [posterTex]);

 useFrame(({ clock }) => {
  const t = clock.elapsedTime;
  if (fireRef.current) {
   fireRef.current.scale.set(1 + Math.sin(t * 9) * 0.08, 1 + Math.cos(t * 11) * 0.14, 1);
  }
  if (secretRef.current) {
   secretRef.current.position.y = 0.24 + (secretFound ? 0 : Math.sin(t * 2.8) * 0.04);
   secretRef.current.rotation.y = t * (secretFound ? 0.2 : 1.1);
  }
 });

 return <group name="interior:house:mint">
  <color attach="background" args={['#1d312c']} />
  <ambientLight intensity={1.05} color="#fff2d6" />
  <pointLight position={[0, 4.4, 2]} intensity={14} color="#ffd99a" distance={16} />
  <pointLight position={[0, 1.5, -2.5]} intensity={10} color="#ff8e47" distance={10} />

  {/* Warm honey oak floor & braided cream/sage rug */}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[12, 10]} /><meshStandardMaterial color="#6e4b32" roughness={0.82} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.5]}><circleGeometry args={[2.7, 32]} /><meshStandardMaterial color="#4f7d6e" roughness={0.94} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.5]}><ringGeometry args={[2.1, 2.45, 32]} /><meshBasicMaterial color="#f5e6c8" /></mesh>

  {/* Sage-green walls & timber trim */}
  <mesh position={[0, 2.6, -4.4]}><boxGeometry args={[12, 5.2, 0.25]} /><meshStandardMaterial color="#7da698" roughness={0.88} /></mesh>
  <mesh position={[-5.9, 2.6, 0]}><boxGeometry args={[0.25, 5.2, 9]} /><meshStandardMaterial color="#6e988a" roughness={0.88} /></mesh>
  <mesh position={[5.9, 2.6, 0]}><boxGeometry args={[0.25, 5.2, 9]} /><meshStandardMaterial color="#6e988a" roughness={0.88} /></mesh>

  {/* Cozy brick fireplace & glowing hearth */}
  <group position={[0, 0, -3.7]}>
   <mesh position={[0, 1.35, 0]}><boxGeometry args={[2.6, 2.7, 1.1]} /><meshStandardMaterial color="#8c4a3e" roughness={0.9} /></mesh>
   <mesh position={[0, 2.72, 0.08]}><boxGeometry args={[3.0, 0.22, 1.35]} /><meshStandardMaterial color="#4a3222" roughness={0.78} /></mesh>
   <mesh position={[0, 0.8, 0.45]}><boxGeometry args={[1.55, 1.25, 0.4]} /><meshStandardMaterial color="#1f1512" /></mesh>
   <mesh ref={fireRef} position={[0, 0.65, 0.5]}><coneGeometry args={[0.42, 0.82, 8]} /><meshBasicMaterial color="#ff9d2e" toneMapped={false} /></mesh>
   {/* Framed Christmas memory portrait above mantel */}
   <mesh position={[0, 3.65, 0.45]}>
    <boxGeometry args={[2.5, 1.85, 0.1]} />
    <meshStandardMaterial color="#f4c95d" metalness={0.55} roughness={0.35} />
   </mesh>
   <mesh position={[0, 3.65, 0.51]}>
    <planeGeometry args={[2.28, 1.65]} />
    <meshBasicMaterial map={posterTex} />
   </mesh>
   {/* Stockings hung along the mantel */}
   {[-0.95, 0, 0.95].map((sx, i) => (
    <mesh key={sx} position={[sx, 2.32, 0.66]}>
     <boxGeometry args={[0.28, 0.55, 0.14]} />
     <meshStandardMaterial color={i === 1 ? '#1e6f5c' : '#c82333'} roughness={0.8} />
    </mesh>
   ))}
  </group>

  {/* Cookie baking table on left */}
  <group position={[-3.2, 0, -1.6]}>
   <mesh position={[0, 0.85, 0]}><boxGeometry args={[1.9, 0.12, 1.1]} /><meshStandardMaterial color="#a67c52" roughness={0.7} /></mesh>
   {[[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]].map(([lx, lz]) => (
    <mesh key={`${lx}-${lz}`} position={[lx, 0.42, lz]}><cylinderGeometry args={[0.07, 0.08, 0.84, 8]} /><meshStandardMaterial color="#5c3e27" /></mesh>
   ))}
   <mesh position={[-0.3, 0.94, 0]}><boxGeometry args={[0.7, 0.05, 0.5]} /><meshStandardMaterial color="#d9d9d9" metalness={0.6} roughness={0.3} /></mesh>
   {[-0.45, -0.25, -0.05].map(cx => (
    <mesh key={cx} position={[cx, 0.99, 0]}><cylinderGeometry args={[0.09, 0.09, 0.04, 10]} /><meshStandardMaterial color="#c67d3b" roughness={0.85} /></mesh>
   ))}
  </group>

  {/* Clickable Secret: Grandmother's glowing recipe tin */}
  <group ref={secretRef} position={[-2.15, 0.24, -2.95]} onClick={e => { e.stopPropagation(); onFindSecret(); }}>
   <mesh><boxGeometry args={[0.52, 0.34, 0.42]} /><meshStandardMaterial color={secretFound ? '#94a3b8' : '#e63946'} emissive={secretFound ? '#000000' : '#f59e0b'} emissiveIntensity={secretFound ? 0 : 0.45} /></mesh>
   <mesh position={[0, 0.19, 0]}><boxGeometry args={[0.55, 0.06, 0.45]} /><meshStandardMaterial color="#f4c95d" metalness={0.7} /></mesh>
  </group>

  {/* Glowing Exit Door on back-right */}
  <mesh position={[4.1, 1.4, -4.18]} onClick={e => { e.stopPropagation(); onExit(); }}>
   <boxGeometry args={[1.45, 2.8, 0.18]} />
   <meshStandardMaterial color="#4a2c1d" />
  </mesh>
 </group>;
}

/**
 * 2) Berrybough Lodge ('cranberry') — The Inventor's Clockwork Studio
 * Deep burgundy timber studio with 4 HUGE interlocking 3D rotating brass gears driven by live gameplay!
 */
function CranberryInventorWorld({
 gearSteps,
 gearsSolved,
 secretFound,
 onRotateGear,
 onFindSecret,
 onExit,
}: {
 gearSteps: number[];
 gearsSolved: boolean;
 secretFound: boolean;
 onRotateGear: (index: number) => void;
 onFindSecret: () => void;
 onExit: () => void;
}) {
 const gearRefs = useRef<(T.Group | null)[]>([null, null, null, null]);
 const secretRef = useRef<T.Mesh>(null);
 const gearPositions: [number, number, number][] = [
  [-2.4, 2.85, -3.9],
  [-0.75, 2.15, -3.9],
  [0.95, 2.85, -3.9],
  [2.55, 2.15, -3.9],
 ];

 useFrame(({ clock }, rawDt) => {
  const dt = Math.min(rawDt, 0.05);
  const t = clock.elapsedTime;
  gearRefs.current.forEach((g, i) => {
   if (!g) return;
   const targetAngle = gearsSolved
    ? t * (i % 2 === 0 ? 1.4 : -1.4)
    : -(gearSteps[i] ?? 0) * (Math.PI / 2);
   g.rotation.z = gearsSolved ? targetAngle : T.MathUtils.lerp(g.rotation.z, targetAngle, 1 - Math.exp(-dt * 12));
  });
  if (secretRef.current) {
   secretRef.current.rotation.y = t * 1.1;
  }
 });

 return <group name="interior:house:cranberry">
  <color attach="background" args={['#2b121b']} />
  <ambientLight intensity={0.95} color="#ffe3bf" />
  <pointLight position={[0, 4.4, 1.5]} intensity={16} color="#ffcf80" distance={16} />
  <pointLight position={[0, 2.5, -2]} intensity={9} color="#38bdf8" distance={10} />

  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[12, 10]} /><meshStandardMaterial color="#3d2724" roughness={0.85} /></mesh>
  <mesh position={[0, 2.6, -4.4]}><boxGeometry args={[12, 5.2, 0.25]} /><meshStandardMaterial color="#59222d" roughness={0.86} /></mesh>
  <mesh position={[-5.9, 2.6, 0]}><boxGeometry args={[0.25, 5.2, 9]} /><meshStandardMaterial color="#4b1b26" roughness={0.86} /></mesh>
  <mesh position={[5.9, 2.6, 0]}><boxGeometry args={[0.25, 5.2, 9]} /><meshStandardMaterial color="#4b1b26" roughness={0.86} /></mesh>

  {/* 4 Interactive Interlocking 3D Brass Gears! */}
  {gearPositions.map((pos, i) => {
   const aligned = (gearSteps[i] ?? 0) % 4 === 0 || gearsSolved;
   return (
    <group key={i} position={pos}>
     {/* Fixed golden alignment marker at 12 o'clock */}
     <mesh position={[0, 1.05, 0.08]}>
      <coneGeometry args={[0.14, 0.26, 4]} />
      <meshBasicMaterial color={aligned ? '#4ade80' : '#fde047'} toneMapped={false} />
     </mesh>
     <group ref={n => { gearRefs.current[i] = n; }} onClick={e => { e.stopPropagation(); onRotateGear(i); }}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
       <cylinderGeometry args={[0.78, 0.78, 0.2, 16]} />
       <meshStandardMaterial color={gearsSolved ? '#fde047' : '#d49a38'} metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.06]}>
       <torusGeometry args={[0.5, 0.08, 8, 16]} />
       <meshStandardMaterial color="#8f5d1f" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* 8 Gear Teeth */}
      {Array.from({ length: 8 }, (_, ti) => {
       const a = (ti / 8) * Math.PI * 2;
       return <mesh key={ti} position={[Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0]} rotation={[0, 0, a]}>
        <boxGeometry args={[0.24, 0.18, 0.18]} />
        <meshStandardMaterial color="#e0aa3e" metalness={0.78} roughness={0.26} />
       </mesh>;
      })}
      {/* Bright notch pin at local +Y (aim this UP at the golden arrow!) */}
      <mesh position={[0, 0.62, 0.16]}>
       <sphereGeometry args={[0.15, 10, 8]} />
       <meshBasicMaterial color={aligned ? '#4ade80' : '#ef4444'} toneMapped={false} />
      </mesh>
     </group>
    </group>
   );
  })}

  {/* Workbench below gears */}
  <mesh position={[0, 0.82, -3.2]}><boxGeometry args={[6.4, 0.16, 1.35]} /><meshStandardMaterial color="#6e4b32" roughness={0.75} /></mesh>
  <mesh ref={secretRef} position={[2.65, 0.42, -2.9]} onClick={e => { e.stopPropagation(); onFindSecret(); }}>
   <octahedronGeometry args={[0.28, 0]} />
   <meshStandardMaterial color={secretFound ? '#94a3b8' : '#38bdf8'} emissive={secretFound ? '#000000' : '#0284c7'} emissiveIntensity={secretFound ? 0 : 0.8} metalness={0.6} />
  </mesh>
  <mesh position={[-4.5, 1.4, -4.18]} onClick={e => { e.stopPropagation(); onExit(); }}>
   <boxGeometry args={[1.4, 2.8, 0.18]} /><meshStandardMaterial color="#301a16" />
  </mesh>
 </group>;
}

/**
 * 3) Snowbell Chalet ('cream') — The Artist's Ornament & Card Atelier
 * Bright skylight timber room with live 3D easel showing player's painted canvas artwork!
 */
function CreamArtistWorld({
 artDataUrl,
 secretFound,
 onFindSecret,
 onExit,
}: {
 artDataUrl: string | null;
 secretFound: boolean;
 onFindSecret: () => void;
 onExit: () => void;
}) {
 const fallbackTex = useMemo(() => makePosterTexture('Paint Me!', 'Snowbell Studio', '#e879a8', '#fde68a'), []);
 const artTexRef = useRef<T.Texture | null>(null);
 const easelMatRef = useRef<T.MeshBasicMaterial>(null);
 const rackRef = useRef<T.Group>(null);
 const secretRef = useRef<T.Mesh>(null);

 useEffect(() => {
  if (!artDataUrl) {
   if (easelMatRef.current) { easelMatRef.current.map = fallbackTex; easelMatRef.current.needsUpdate = true; }
   return;
  }
  const img = new Image();
  img.onload = () => {
   artTexRef.current?.dispose();
   const tex = new T.Texture(img);
   tex.colorSpace = T.SRGBColorSpace;
   tex.needsUpdate = true;
   artTexRef.current = tex;
   if (easelMatRef.current) { easelMatRef.current.map = tex; easelMatRef.current.needsUpdate = true; }
  };
  img.src = artDataUrl;
 }, [artDataUrl, fallbackTex]);

 useEffect(() => () => {
  fallbackTex.dispose();
  artTexRef.current?.dispose();
 }, [fallbackTex]);

 useFrame(({ clock }) => {
  const t = clock.elapsedTime;
  if (rackRef.current) rackRef.current.rotation.y = Math.sin(t * 0.7) * 0.12;
  if (secretRef.current) secretRef.current.rotation.y = t * 1.0;
 });

 return <group name="interior:house:cream">
  <color attach="background" args={['#3b2b38']} />
  <ambientLight intensity={1.25} color="#fff7ee" />
  <pointLight position={[0, 4.6, 1.5]} intensity={14} color="#fff0d8" distance={16} />

  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 10]} /><meshStandardMaterial color="#b08b69" roughness={0.8} /></mesh>
  <mesh position={[0, 2.6, -4.4]}><boxGeometry args={[12, 5.2, 0.25]} /><meshStandardMaterial color="#f5ebe0" roughness={0.9} /></mesh>
  <mesh position={[-5.9, 2.6, 0]}><boxGeometry args={[0.25, 5.2, 9]} /><meshStandardMaterial color="#ecdfd2" roughness={0.9} /></mesh>
  <mesh position={[5.9, 2.6, 0]}><boxGeometry args={[0.25, 5.2, 9]} /><meshStandardMaterial color="#ecdfd2" roughness={0.9} /></mesh>

  {/* Live 3D Wooden Easel displaying the player's actual painting! */}
  <group position={[0, 0, -2.5]} rotation={[0, 0, 0]}>
   <mesh position={[-0.75, 1.35, -0.15]} rotation={[0.08, 0, -0.1]}><cylinderGeometry args={[0.06, 0.08, 2.9, 8]} /><meshStandardMaterial color="#734b2f" /></mesh>
   <mesh position={[0.75, 1.35, -0.15]} rotation={[0.08, 0, 0.1]}><cylinderGeometry args={[0.06, 0.08, 2.9, 8]} /><meshStandardMaterial color="#734b2f" /></mesh>
   <mesh position={[0, 1.15, -0.75]} rotation={[-0.36, 0, 0]}><cylinderGeometry args={[0.06, 0.08, 2.7, 8]} /><meshStandardMaterial color="#734b2f" /></mesh>
   <mesh position={[0, 2.35, 0.08]}><boxGeometry args={[2.55, 1.95, 0.1]} /><meshStandardMaterial color="#f4c95d" metalness={0.45} roughness={0.35} /></mesh>
   <mesh position={[0, 2.35, 0.14]}>
    <planeGeometry args={[2.32, 1.72]} />
    <meshBasicMaterial ref={easelMatRef} map={fallbackTex} />
   </mesh>
  </group>

  {/* Hanging glossy Christmas bauble display rack */}
  <group ref={rackRef} position={[-3.2, 2.4, -2.8]}>
   <mesh><boxGeometry args={[2.2, 0.1, 0.1]} /><meshStandardMaterial color="#5c3e27" /></mesh>
   {[-0.8, -0.25, 0.3, 0.85].map((bx, i) => (
    <mesh key={bx} position={[bx, -0.42 - (i % 2) * 0.2, 0]}>
     <sphereGeometry args={[0.24, 14, 12]} />
     <meshStandardMaterial color={['#e63946', '#38bdf8', '#fde047', '#f472b6'][i]} metalness={0.55} roughness={0.22} />
    </mesh>
   ))}
  </group>

  {/* Secret glowing sketchbook */}
  <mesh ref={secretRef} position={[2.8, 0.48, -2.4]} rotation={[0, -0.4, 0]} onClick={e => { e.stopPropagation(); onFindSecret(); }}>
   <boxGeometry args={[0.58, 0.08, 0.46]} />
   <meshStandardMaterial color={secretFound ? '#94a3b8' : '#f472b6'} emissive={secretFound ? '#000000' : '#ec4899'} emissiveIntensity={secretFound ? 0 : 0.65} />
  </mesh>

  <mesh position={[4.2, 1.4, -4.18]} onClick={e => { e.stopPropagation(); onExit(); }}>
   <boxGeometry args={[1.4, 2.8, 0.18]} /><meshStandardMaterial color="#1e6f5c" />
  </mesh>
 </group>;
}

/**
 * 4) Starlight Villa ('blue') — The Musician's Holiday Piano Hall
 * Midnight-blue vaulted hall with glowing 6-key piano & enchanted snow globe!
 */
function BlueMusicianWorld({
 activeKey,
 targetKey,
 secretFound,
 onPressKey,
 onFindSecret,
 onExit,
}: {
 activeKey: number | null;
 targetKey: number;
 secretFound: boolean;
 onPressKey: (idx: number) => void;
 onFindSecret: () => void;
 onExit: () => void;
}) {
 const globeRef = useRef<T.Group>(null);
 const keyColors = ['#f87171', '#fb923c', '#fde047', '#4ade80', '#38bdf8', '#c084fc'];
 useFrame(({ clock }) => {
  if (globeRef.current) globeRef.current.rotation.y = clock.elapsedTime * 0.8;
 });

 return <group name="interior:house:blue">
  <color attach="background" args={['#0e1b35']} />
  <ambientLight intensity={0.95} color="#dbeafe" />
  <pointLight position={[0, 4.8, 0.5]} intensity={16} color="#fde68a" distance={16} />
  <pointLight position={[0, 2.5, -3]} intensity={10} color="#60a5fa" distance={12} />

  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 10]} /><meshStandardMaterial color="#1e2f4f" roughness={0.62} /></mesh>
  <mesh position={[0, 2.6, -4.4]}><boxGeometry args={[12, 5.2, 0.25]} /><meshStandardMaterial color="#243a63" roughness={0.8} /></mesh>
  <mesh position={[-5.9, 2.6, 0]}><boxGeometry args={[0.25, 5.2, 9]} /><meshStandardMaterial color="#1e3256" roughness={0.8} /></mesh>
  <mesh position={[5.9, 2.6, 0]}><boxGeometry args={[0.25, 5.2, 9]} /><meshStandardMaterial color="#1e3256" roughness={0.8} /></mesh>

  {/* Starry arch window */}
  <mesh position={[0, 3.25, -4.22]}><circleGeometry args={[1.45, 28]} /><meshBasicMaterial color="#0b152a" /></mesh>
  <mesh position={[0, 3.25, -4.2]}><ringGeometry args={[1.38, 1.56, 28]} /><meshStandardMaterial color="#f4c95d" metalness={0.78} roughness={0.22} /></mesh>

  {/* Grand 6-Key Glowing Interactive Piano Console! */}
  <group position={[0, 0.85, -2.2]}>
   <mesh position={[0, -0.35, -0.25]}><boxGeometry args={[4.4, 0.95, 1.25]} /><meshStandardMaterial color="#1b1824" roughness={0.35} metalness={0.35} /></mesh>
   {keyColors.map((col, i) => {
    const isHit = activeKey === i;
    const isTarget = targetKey === i;
    return (
     <mesh
      key={i}
      position={[(i - 2.5) * 0.65, isHit ? 0.14 : 0.22, 0.22]}
      onClick={e => { e.stopPropagation(); onPressKey(i); }}
     >
      <boxGeometry args={[0.56, 0.18, 0.95]} />
      <meshStandardMaterial
       color={isHit || isTarget ? col : '#f8fafc'}
       emissive={isHit || isTarget ? col : '#1e293b'}
       emissiveIntensity={isHit ? 1.4 : isTarget ? 0.75 : 0.08}
       roughness={0.28}
      />
     </mesh>
    );
   })}
  </group>

  {/* Secret Enchanted Snow Globe */}
  <group ref={globeRef} position={[-3.3, 0.95, -2.4]} onClick={e => { e.stopPropagation(); onFindSecret(); }}>
   <mesh position={[0, -0.22, 0]}><cylinderGeometry args={[0.3, 0.36, 0.22, 16]} /><meshStandardMaterial color="#5c3e27" /></mesh>
   <mesh><sphereGeometry args={[0.34, 16, 14]} /><meshStandardMaterial color={secretFound ? '#94a3b8' : '#e0f2fe'} emissive="#60a5fa" emissiveIntensity={secretFound ? 0.05 : 0.45} transparent opacity={0.85} /></mesh>
  </group>

  <mesh position={[4.3, 1.4, -4.18]} onClick={e => { e.stopPropagation(); onExit(); }}>
   <boxGeometry args={[1.4, 2.8, 0.18]} /><meshStandardMaterial color="#3b2640" />
  </mesh>
 </group>;
}

/** Dispatch each Residential House to its OWN unique 3D mini-world! */
export function UniqueHouseWorld({
 houseId,
 puzzleSolved,
 gearSteps,
 gearsSolved,
 artDataUrl,
 activeKey,
 targetKey,
 secretFound,
 onRotateGear,
 onPressKey,
 onFindSecret,
 onExit,
}: {
 houseId: string;
 puzzleSolved: boolean;
 gearSteps: number[];
 gearsSolved: boolean;
 artDataUrl: string | null;
 activeKey: number | null;
 targetKey: number;
 secretFound: boolean;
 onRotateGear: (idx: number) => void;
 onPressKey: (idx: number) => void;
 onFindSecret: () => void;
 onExit: () => void;
}) {
 if (houseId === 'cranberry') {
  return <CranberryInventorWorld gearSteps={gearSteps} gearsSolved={gearsSolved} secretFound={secretFound} onRotateGear={onRotateGear} onFindSecret={onFindSecret} onExit={onExit} />;
 }
 if (houseId === 'cream') {
  return <CreamArtistWorld artDataUrl={artDataUrl} secretFound={secretFound} onFindSecret={onFindSecret} onExit={onExit} />;
 }
 if (houseId === 'blue') {
  return <BlueMusicianWorld activeKey={activeKey} targetKey={targetKey} secretFound={secretFound} onPressKey={onPressKey} onFindSecret={onFindSecret} onExit={onExit} />;
 }
 return <MintGrandmotherWorld puzzleSolved={puzzleSolved} secretFound={secretFound} onFindSecret={onFindSecret} onExit={onExit} />;
}
