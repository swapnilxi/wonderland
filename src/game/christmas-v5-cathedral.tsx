'use client';

import type { CandleStation } from './christmas-v6-progress';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as T from 'three';
import { Lantern, Timber, WindowPane } from './christmas-landscape';
import { snowHeight, villageGround } from './christmas-village-v2';

/**
 * Reusable Gothic Rose Window with carved stone tracery, mullions & leaded stained glass.
 */
function GothicRoseWindow({
 position,
 radius = 2.0,
 rotation = [0, 0, 0],
 emissiveIntensity = 1.25,
}: {
 position: [number, number, number];
 radius?: number;
 rotation?: [number, number, number];
 emissiveIntensity?: number;
}) {
 const segments = useMemo(
  () => ['#dc2626', '#2563eb', '#f59e0b', '#0d9488', '#e11d48', '#4f46e5', '#d97706', '#0ea5e9', '#b91c1c', '#1d4ed8', '#eab308', '#14b8a6'],
  [],
 );
 return <group position={position} rotation={rotation}>
  {/* Deep stone circular frame */}
  <mesh><torusGeometry args={[radius * 1.07, radius * 0.12, 10, 32]} /><meshStandardMaterial color="#d6cfc4" roughness={0.78} /></mesh>
  <mesh position={[0, 0, 0.04]}><torusGeometry args={[radius * 0.96, radius * 0.055, 8, 28]} /><meshStandardMaterial color="#f5d07a" metalness={0.72} roughness={0.28} /></mesh>
  {/* Inner leaded stained glass ring (12 jewel-toned wedges) */}
  {segments.map((col, i) => (
   <mesh key={i} position={[0, 0, -0.02]} rotation={[0, 0, (i * Math.PI * 2) / 12]}>
    <circleGeometry args={[radius * 0.94, 4, 0, (Math.PI * 2) / 12 - 0.03]} />
    <meshStandardMaterial color={col} emissive={col} emissiveIntensity={emissiveIntensity} roughness={0.25} side={T.DoubleSide} />
   </mesh>
  ))}
  {/* Inner golden quatrefoil tracery ring */}
  <mesh position={[0, 0, 0.06]}><torusGeometry args={[radius * 0.56, radius * 0.045, 8, 24]} /><meshStandardMaterial color="#dfd7ca" roughness={0.72} /></mesh>
  {/* Central amber star medallion */}
  <mesh position={[0, 0, 0.05]}><circleGeometry args={[radius * 0.24, 16]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={emissiveIntensity * 1.15} side={T.DoubleSide} /></mesh>
  <mesh position={[0, 0, 0.075]}><torusGeometry args={[radius * 0.24, radius * 0.035, 8, 16]} /><meshStandardMaterial color="#f5d07a" metalness={0.8} /></mesh>
  {/* 12 radiating stone spokes */}
  {Array.from({ length: 6 }, (_, i) => (
   <mesh key={'sp' + i} position={[0, 0, 0.055]} rotation={[0, 0, (i * Math.PI) / 6]}>
    <boxGeometry args={[radius * 1.92, radius * 0.045, 0.08]} />
    <meshStandardMaterial color="#d9d1c5" roughness={0.75} />
   </mesh>
  ))}
 </group>;
}

/**
 * Reusable Gothic Lancet Stained Glass Window with pointed hood mould & lead grid.
 */
function LancetWindow({
 position,
 rotation = [0, 0, 0],
 width = 1.45,
 height = 4.2,
 color = '#3b82f6',
 accent = '#f59e0b',
 emissive = 1.2,
}: {
 position: [number, number, number];
 rotation?: [number, number, number];
 width?: number;
 height?: number;
 color?: string;
 accent?: string;
 emissive?: number;
}) {
 return <group position={position} rotation={rotation}>
  {/* Stone surround jambs */}
  {[-width * 0.56, width * 0.56].map(x => (
   <mesh key={x} position={[x, 0, 0.03]}><boxGeometry args={[0.2, height + 0.1, 0.22]} /><meshStandardMaterial color="#d9d1c5" roughness={0.82} /></mesh>
  ))}
  {/* Sill */}
  <mesh position={[0, -height * 0.53, 0.08]}><boxGeometry args={[width + 0.52, 0.22, 0.34]} /><meshStandardMaterial color="#eef4f9" roughness={0.9} /></mesh>
  {/* Glowing glass body */}
  <mesh position={[0, 0, 0.01]}>
   <planeGeometry args={[width, height]} />
   <meshStandardMaterial color={color} emissive={color} emissiveIntensity={emissive} roughness={0.22} side={T.DoubleSide} />
  </mesh>
  {/* Pointed arch top pane */}
  <mesh position={[0, height * 0.5, 0.01]}>
   <circleGeometry args={[width * 0.5, 16, 0, Math.PI]} />
   <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={emissive * 1.1} side={T.DoubleSide} />
  </mesh>
  {/* Arch stone trim */}
  <mesh position={[0, height * 0.5, 0.04]}>
   <torusGeometry args={[width * 0.52, 0.1, 8, 16, Math.PI]} />
   <meshStandardMaterial color="#d9d1c5" roughness={0.8} />
  </mesh>
  {/* Vertical & horizontal stone mullions */}
  <mesh position={[0, 0.12, 0.045]}><boxGeometry args={[0.08, height + width * 0.44, 0.08]} /><meshStandardMaterial color="#bfb5a6" /></mesh>
  {[-height * 0.2, height * 0.16].map(y => (
   <mesh key={y} position={[0, y, 0.045]}><boxGeometry args={[width, 0.08, 0.08]} /><meshStandardMaterial color="#bfb5a6" /></mesh>
  ))}
 </group>;
}

/**
 * Reusable pitched gable roof pair aligned cleanly to a wall footprint (zero floating/clipping!).
 */
function StoneRoof({
 width,
 length,
 rise,
 yBase,
 zCenter = 0,
 color = '#2c3d57',
 snow = true,
}: {
 width: number;
 length: number;
 rise: number;
 yBase: number;
 zCenter?: number;
 color?: string;
 snow?: boolean;
}) {
 const halfW = width * 0.5;
 const slopeLen = Math.hypot(halfW, rise) + 0.35;
 const angle = Math.atan2(rise, halfW);
 const gableGeo = useMemo(() => {
  const s = new T.Shape();
  s.moveTo(-halfW + 0.12, 0);
  s.lineTo(halfW - 0.12, 0);
  s.lineTo(0, rise);
  s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false });
 }, [halfW, rise]);

 return <group position={[0, yBase, zCenter]}>
  {/* Crisp exact-fit triangular stone gable walls (zero floating/overhang!) */}
  {[-length * 0.5, length * 0.5 - 0.55].map(gz => (
   <mesh key={gz} geometry={gableGeo} position={[0, 0, gz]}>
    <meshStandardMaterial color="#f0e8dc" roughness={0.82} />
   </mesh>
  ))}
  {/* Left & right slate roof slopes */}
  {[-1, 1].map(side => (
   <group key={side}>
    <mesh position={[side * halfW * 0.5, rise * 0.5, 0]} rotation={[0, 0, -side * angle]}>
     <boxGeometry args={[slopeLen, 0.38, length + 0.7]} />
     <meshStandardMaterial color={color} roughness={0.68} metalness={0.12} />
    </mesh>
    {snow && (
     <mesh position={[side * halfW * 0.5, rise * 0.5 + 0.24, 0]} rotation={[0, 0, -side * angle]}>
      <boxGeometry args={[slopeLen - 0.15, 0.2, length + 0.5]} />
      <meshStandardMaterial color="#eef5fb" roughness={0.93} />
     </mesh>
    )}
   </group>
  ))}
  {/* Ridge cresting bar */}
  <mesh position={[0, rise + 0.14, 0]}>
   <boxGeometry args={[0.38, 0.32, length + 0.72]} />
   <meshStandardMaterial color="#c99b43" metalness={0.72} roughness={0.32} />
  </mesh>
 </group>;
}

/**
 * Wonderland V5 — Grand Gothic-Inspired St. Nicholas Cathedral & Peaceful Cloister Courtyard
 * Anchored at [44, baseY, -54]. Soaring twin west spires (~37m) + crossing flèche (~40m)
 * make it unmistakably visible from the central Grand Christmas Plaza!
 */
export function GrandCathedralV5({
 onEnter,
 onRingBell,
}: {
 onEnter: () => void;
 onRingBell: () => void;
}) {
 const bellRef = useRef<T.Group>(null);
 useFrame(({ clock }) => {
  if (bellRef.current) bellRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.45) * 0.16;
 });
 const baseY = villageGround(44, -54);

 return <group name="v5:cathedral:district" position={[44, baseY, -54]}>
  {/* Wide stepped granite plinth grounded deep into hillside */}
  <mesh position={[0, -0.45, 0]}><boxGeometry args={[23.5, 2.2, 28.5]} /><meshStandardMaterial color="#4f5b6e" roughness={0.88} /></mesh>
  <mesh position={[0, 0.72, 0]}><boxGeometry args={[23.2, 0.24, 28.2]} /><meshStandardMaterial color="#dce6f0" roughness={0.92} /></mesh>

  {/* Grand sweeping front ceremonial staircase leading down to Cloister Courtyard */}
  {[0, 1, 2, 3].map(i => (
   <mesh key={i} position={[0, 0.08 + i * 0.22, 15.2 - i * 0.95]}>
    <boxGeometry args={[10.4 - i * 0.4, 0.26, 1.05]} />
    <meshStandardMaterial color={i % 2 === 0 ? '#cbd5e1' : '#b2becd'} roughness={0.78} />
   </mesh>
  ))}
  {/* Stair cheek walls & golden globe bollards */}
  {[-5.2, 5.2].map(sx => (
   <group key={sx} position={[sx, 0, 14.0]}>
    <Timber position={[0, 0.72, 0]} size={[0.75, 1.45, 3.6]} color="#d6cfc4" snow />
    <Lantern x={0} z={1.5} y={1.4} short color="#ffe8a3" />
   </group>
  ))}

  {/* Main Cruciform Limestone Nave */}
  <Timber position={[0, 6.2, -1.6]} size={[14.0, 10.8, 20.6]} color="#f4efe6" />
  {/* Stone cornice string course */}
  <Timber position={[0, 11.65, -1.6]} size={[14.6, 0.45, 21.1]} color="#d6cfc4" />
  <StoneRoof width={14.8} length={20.8} rise={4.8} yBase={11.75} zCenter={-1.6} color="#283850" />

  {/* Side Aisles (lower flanking chapels creating majestic Gothic step silhouette) */}
  {[-8.4, 8.4].map(ax => (
   <group key={ax} position={[ax, 0, -1.8]}>
    <Timber position={[0, 3.9, 0]} size={[3.6, 6.4, 16.4]} color="#ede6da" />
    <mesh position={[0, 7.65, 0]} rotation={[0, 0, ax > 0 ? -0.34 : 0.34]}>
     <boxGeometry args={[4.4, 0.32, 16.9]} />
     <meshStandardMaterial color="#2f425e" roughness={0.72} />
    </mesh>
    <mesh position={[0, 7.88, 0]} rotation={[0, 0, ax > 0 ? -0.34 : 0.34]}>
     <boxGeometry args={[4.2, 0.18, 16.7]} />
     <meshStandardMaterial color="#eef5fb" roughness={0.92} />
    </mesh>
   </group>
  ))}

  {/* Crossing Transepts (east-west arms) */}
  <group position={[0, 0, -4.2]}>
   <Timber position={[0, 6.0, 0]} size={[21.4, 10.4, 7.6]} color="#f2ece2" />
   <group rotation={[0, Math.PI / 2, 0]}>
    <StoneRoof width={8.2} length={21.6} rise={3.9} yBase={11.1} color="#283850" />
   </group>
   {/* Transept Rose Windows */}
   <GothicRoseWindow position={[-10.78, 7.4, 0]} rotation={[0, -Math.PI / 2, 0]} radius={1.65} emissiveIntensity={1.2} />
   <GothicRoseWindow position={[10.78, 7.4, 0]} rotation={[0, Math.PI / 2, 0]} radius={1.65} emissiveIntensity={1.2} />
  </group>

  {/* Central Crossing Lantern Spire (Flèche) with Golden Star Cross */}
  <group position={[0, 15.6, -4.2]}>
   <mesh position={[0, 1.8, 0]}><cylinderGeometry args={[1.65, 2.05, 3.6, 8]} /><meshStandardMaterial color="#efe8dd" roughness={0.75} /></mesh>
   <mesh position={[0, 3.7, 0]}><cylinderGeometry args={[1.85, 1.85, 0.35, 8]} /><meshStandardMaterial color="#d4a34a" metalness={0.78} /></mesh>
   <mesh position={[0, 8.2, 0]}><coneGeometry args={[1.75, 8.8, 8]} /><meshStandardMaterial color="#253954" metalness={0.28} roughness={0.44} /></mesh>
   <mesh position={[0, 13.4, 0]}>
    <boxGeometry args={[0.24, 2.1, 0.24]} /><meshStandardMaterial color="#ffe066" emissive="#f59e0b" emissiveIntensity={1.55} />
   </mesh>
   <mesh position={[0, 13.85, 0]}>
    <boxGeometry args={[1.25, 0.22, 0.24]} /><meshStandardMaterial color="#ffe066" emissive="#f59e0b" emissiveIntensity={1.55} />
   </mesh>
  </group>

  {/* Flying Buttresses & Stone Pinnacles along both nave flanks */}
  {[-7.2, 7.2].map(sx =>
   [-8.4, -0.2, 3.6, 6.2].map(bz => (
    <group key={sx + ':' + bz} position={[sx, 0, bz]}>
     <Timber position={[sx > 0 ? 2.6 : -2.6, 4.9, 0]} size={[1.1, 8.4, 1.1]} color="#dfd8cb" snow />
     <mesh position={[sx > 0 ? 2.6 : -2.6, 10.2, 0]}><coneGeometry args={[0.72, 2.4, 4]} /><meshStandardMaterial color="#ede6da" roughness={0.82} /></mesh>
     {/* Diagonal stone flying arch rib */}
     <mesh position={[sx > 0 ? 1.3 : -1.3, 8.2, 0]} rotation={[0, 0, sx > 0 ? 0.56 : -0.56]}>
      <boxGeometry args={[3.1, 0.52, 0.65]} /><meshStandardMaterial color="#e5ddd0" roughness={0.8} />
     </mesh>
    </group>
   )),
  )}

  {/* Side Lancet Stained Glass Windows */}
  {[-10.25, 10.25].map(sx =>
   [-8.2, 0.8, 4.4].map((wz, idx) => (
    <LancetWindow
     key={'lw' + sx + wz}
     position={[sx, 4.2, wz]}
     rotation={[0, sx > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
     color={['#ef4444', '#3b82f6', '#f59e0b'][idx]}
     accent={['#fde047', '#ec4899', '#38bdf8'][idx]}
     height={3.6}
     width={1.32}
    />
   )),
  )}

  {/* Semicircular Rear Sanctuary Apse */}
  <group position={[0, 0, -11.9]}>
   <mesh position={[0, 5.4, 0]}><cylinderGeometry args={[5.4, 5.6, 9.2, 16, 1, false, Math.PI * 0.5, Math.PI]} /><meshStandardMaterial color="#efe8dc" roughness={0.8} /></mesh>
   <mesh position={[0, 10.9, 0]}><coneGeometry args={[5.7, 3.6, 16]} /><meshStandardMaterial color="#283850" roughness={0.68} /></mesh>
   <mesh position={[0, 11.2, 0]}><coneGeometry args={[5.2, 2.7, 16]} /><meshStandardMaterial color="#eef5fb" roughness={0.92} /></mesh>
  </group>

  {/* Grand West Facade: Twin Illuminated Gothic Spires! */}
  {[-5.4, 5.4].map((tx, idx) => (
   <group key={tx} position={[tx, 0, 8.6]}>
    {/* Lower tower shaft */}
    <Timber position={[0, 10.6, 0]} size={[4.8, 19.6, 4.8]} color="#f6f1e8" />
    {/* Decorative crimson-gold Gothic band */}
    <Timber position={[0, 14.8, 0]} size={[5.15, 0.42, 5.15]} color="#991b22" />
    <Timber position={[0, 20.4, 0]} size={[5.3, 0.52, 5.3]} color="#d4a34a" />
    {/* Open illuminated belfry chamber with lancet louver windows */}
    <Timber position={[0, 22.8, 0]} size={[4.2, 4.4, 4.2]} color="#efe8dc" />
    {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map(ry => (
     <mesh key={ry} position={[Math.sin(ry) * 2.13, 22.8, Math.cos(ry) * 2.13]} rotation={[0, ry, 0]}>
      <planeGeometry args={[1.65, 2.7]} />
      <meshStandardMaterial color="#ffd580" emissive="#f59e0b" emissiveIntensity={1.15} side={T.DoubleSide} />
     </mesh>
    ))}
    {/* Corner tower pinnacles */}
    {[-1.95, 1.95].flatMap(px => [-1.95, 1.95].map(pz => (
     <mesh key={px + ':' + pz} position={[px, 26.2, pz]}>
      <coneGeometry args={[0.48, 2.6, 4]} /><meshStandardMaterial color="#f5efe6" roughness={0.78} />
     </mesh>
    )))}
    {/* Soaring illuminated spire */}
    <mesh position={[0, 30.2, 0]}><coneGeometry args={[2.55, 10.8, 8]} /><meshStandardMaterial color="#253954" roughness={0.46} metalness={0.22} /></mesh>
    <mesh position={[0, 30.7, 0]}><coneGeometry args={[2.22, 8.2, 8]} /><meshStandardMaterial color="#f0f6fb" roughness={0.9} /></mesh>
    {/* Warm glowing spire lantern ring */}
    <mesh position={[0, 27.6, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.95, 0.12, 8, 20]} /><meshBasicMaterial color="#fde68a" /></mesh>
    <mesh position={[0, 36.2, 0]}><octahedronGeometry args={[0.58]} /><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.7} /></mesh>
    {/* Swinging Golden Carillon Bell visible in front archway on right tower */}
    {idx === 1 && (
     <group position={[0, 22.8, 2.2]} onClick={e => { e.stopPropagation(); onRingBell(); }}>
      <group ref={bellRef}>
       <mesh position={[0, -0.5, 0]}><coneGeometry args={[0.78, 1.2, 14]} /><meshStandardMaterial color="#f5d07a" metalness={0.88} roughness={0.18} /></mesh>
       <mesh position={[0, -1.12, 0]}><sphereGeometry args={[0.18, 8, 6]} /><meshStandardMaterial color="#b45309" metalness={0.8} /></mesh>
      </group>
     </group>
    )}
    {/* Tower front tall lancet */}
    <LancetWindow position={[0, 8.6, 2.42]} width={1.4} height={4.4} color={idx === 0 ? '#3b82f6' : '#ef4444'} accent="#fde047" />
   </group>
  ))}

  {/* Central West Front Wall, Grand Tracery Rose Window & Carved Portal */}
  <Timber position={[0, 9.2, 8.8]} size={[6.4, 16.8, 3.8]} color="#f8f4ed" />
  <mesh position={[0, 18.8, 8.8]} rotation={[0, Math.PI / 4, 0]}>
   <coneGeometry args={[4.5, 4.6, 4]} /><meshStandardMaterial color="#f0e9dd" roughness={0.8} />
  </mesh>
  {/* Iconic Grand Rose Window (elevated cleanly above the portal arch!) */}
  <GothicRoseWindow position={[0, 12.6, 10.78]} radius={2.25} emissiveIntensity={1.4} />

  {/* Recessed Pointed-Arch Grand Oak Entrance Doors (Interactive!) */}
  <group name="v5:cathedral:doors" position={[0, 0.85, 10.9]} onClick={e => { e.stopPropagation(); onEnter(); }}>
   {/* Outer stone Gothic arch surround */}
   <mesh position={[0, 3.2, 0.12]}><boxGeometry args={[6.2, 6.4, 0.65]} /><meshStandardMaterial color="#e0d8cc" roughness={0.8} /></mesh>
   <mesh position={[0, 6.45, 0.25]}><torusGeometry args={[2.55, 0.34, 10, 20, Math.PI]} /><meshStandardMaterial color="#d4ccc0" roughness={0.78} /></mesh>
   {/* Warm lit recessed vestibule + double carved oak doors */}
   <mesh position={[0, 2.8, 0.34]}><boxGeometry args={[4.1, 5.2, 0.28]} /><meshStandardMaterial color="#581d22" roughness={0.58} /></mesh>
   <mesh position={[-1.02, 2.8, 0.49]}><boxGeometry args={[1.92, 4.95, 0.08]} /><meshStandardMaterial color="#682428" roughness={0.56} /></mesh>
   <mesh position={[1.02, 2.8, 0.49]}><boxGeometry args={[1.92, 4.95, 0.08]} /><meshStandardMaterial color="#682428" roughness={0.56} /></mesh>
   {/* Center brass mullion & handles */}
   <mesh position={[0, 2.8, 0.54]}><boxGeometry args={[0.14, 5.1, 0.12]} /><meshStandardMaterial color="#d4a34a" metalness={0.8} /></mesh>
   {[-0.36, 0.36].map(hx => (
    <mesh key={hx} position={[hx, 2.1, 0.58]}><torusGeometry args={[0.16, 0.04, 8, 12]} /><meshStandardMaterial color="#f5d07a" metalness={0.88} /></mesh>
   ))}
   {/* Festive Christmas Wreath over portal */}
   <mesh position={[0, 5.45, 0.58]}><torusGeometry args={[0.78, 0.18, 10, 20]} /><meshStandardMaterial color="#1b5e43" roughness={0.85} /></mesh>
   <mesh position={[0, 4.72, 0.68]}><boxGeometry args={[0.42, 0.48, 0.12]} /><meshStandardMaterial color="#dc2626" /></mesh>
   {/* Glowing golden tympanum star above doors */}
   <mesh position={[0, 7.2, 0.52]}><octahedronGeometry args={[0.46]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.6} /></mesh>
  </group>

  {/* Peaceful Snow-Covered Cathedral Courtyard & Decorated Forecourt Plaza */}
  <group name="v5:cathedral:courtyard" position={[0, 0.04, 21.5]}>
   {/* Elliptical stone parterre courtyard paving */}
   <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[14.5, 9.5, 1]}>
    <circleGeometry args={[1, 40]} /><meshStandardMaterial color="#a6b6c9" roughness={0.86} />
   </mesh>
   <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[13.6, 8.6, 1]}>
    <ringGeometry args={[0.92, 1.0, 40]} /><meshStandardMaterial color="#cfdbe8" roughness={0.84} />
   </mesh>
   {/* Low snow-capped stone cloister edging walls */}
   {[-11.5, 11.5].map(wx => (
    <group key={wx} position={[wx, 0, -2]}>
     <Timber position={[0, 0.55, 0]} size={[1.0, 1.1, 10.5]} color="#cbd5e1" snow />
     <Lantern x={0} z={4.8} y={1.1} short color="#ffe59e" />
    </group>
   ))}
   {/* Graceful 3-tier snow-dusted courtyard spruce topiaries */}
   {[-8.5, -5.2, 5.2, 8.5].map((hx, i) => (
    <group key={hx} position={[hx, 0, 4.2 + (i % 2) * 0.4]}>
     <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.62, 0.68, 0.55, 10]} /><meshStandardMaterial color="#cbd5e1" roughness={0.82} /></mesh>
     <mesh position={[0, 1.15, 0]}><coneGeometry args={[0.92, 1.25, 10]} /><meshStandardMaterial color="#1a4e43" roughness={0.86} /></mesh>
     <mesh position={[0, 1.85, 0]}><coneGeometry args={[0.7, 1.1, 10]} /><meshStandardMaterial color="#216150" roughness={0.84} /></mesh>
     <mesh position={[0, 2.45, 0]}><coneGeometry args={[0.44, 0.85, 10]} /><meshStandardMaterial color="#eef6fb" roughness={0.92} /></mesh>
    </group>
   ))}
   {/* Peaceful stone courtyard benches */}
   {[-7.2, 7.2].map(bx => (
    <group key={bx} position={[bx, 0, -0.5]} rotation={[0, bx < 0 ? 0.65 : -0.65, 0]}>
     <Timber position={[0, 0.48, 0]} size={[2.6, 0.16, 0.72]} color="#78523d" />
     <Timber position={[0, 0.92, -0.3]} size={[2.6, 0.34, 0.12]} color="#78523d" snow />
    </group>
   ))}
  </group>

  {/* Grand Entrance Lanterns & Warm Architectural Flood Glow */}
  <Lantern x={-6.4} z={13.5} y={0.8} color="#ffe8a3" />
  <Lantern x={6.4} z={13.5} y={0.8} color="#ffe8a3" />
  <pointLight position={[0, 10, 14]} color="#ffe5a3" intensity={28} distance={42} decay={2} />
  <pointLight position={[0, 28, 12]} color="#ffd580" intensity={18} distance={44} decay={2} />
 </group>;
}

/**
 * Wonderland V5 — Full Sacred Cathedral Interior
 * Features ribbed vaulted nave, stained-glass light projections, wooden pews,
 * high altar, votive candle stations, side chapels, Nativity crèche, choir seating,
 * grand pipe organ, private reflection booth, and bell tower spiral stair!
 */
function VotiveStand({colors,onOpen,position}:{colors:readonly (string|null)[];onOpen:()=>void;position:[number,number,number]}){
 const flames=useRef<T.Group>(null);
 useFrame(({clock})=>{
  flames.current?.children.forEach((flame,i)=>{
   const t=clock.elapsedTime;
   flame.scale.set(1+Math.sin(t*13+i)*.12,.9+Math.sin(t*11+i*1.9)*.2,1);
   flame.rotation.z=Math.sin(t*8+i)*.18;
  });
 });
 return <group position={position} onClick={e=>{e.stopPropagation();onOpen();}}>
  <Timber position={[0,.65,0]} size={[2.2,1.3,1]} color="#473335"/>
  <Timber position={[0,1.32,0]} size={[2.3,.1,1.1]} color="#d4a34a"/>
  {Array.from({length:6},(_,i)=><group key={i} position={[(i-2.5)*.34,1.38,i%2?-.18:.18]}>
   <mesh><cylinderGeometry args={[.112,.085,.07,10]}/><meshStandardMaterial color="#9d7736" metalness={.75}/></mesh>
   {colors[i]&&<mesh position={[0,.2,0]}><cylinderGeometry args={[.065,.07,.38,8]}/><meshStandardMaterial color={colors[i]}/></mesh>}
  </group>)}
  <group ref={flames}>{colors.map((color,i)=>color&&<group key={i} position={[(i-2.5)*.34,1.86,i%2?-.18:.18]}>
   <mesh><sphereGeometry args={[.087,9,7]}/><meshBasicMaterial color="#ffb74d"/></mesh>
   <mesh position={[0,-.02,0]} scale={[.58,1.11,.58]}><sphereGeometry args={[.083,8,6]}/><meshBasicMaterial color="#ffefaa"/></mesh>
  </group>)}</group>
 </group>;
}

export function CathedralInteriorV5({
 onExit,
 onRingHymn,onRingBell,onOrgan,
 candleColors,onLightCandle, bellStrikes,
}: {
 onExit: () => void;
 onRingHymn: () => void;
 onRingBell:(index:number)=>void;
 onOrgan:(midi:number)=>void;
 candleColors:Record<CandleStation,readonly (string|null)[]>;
 onLightCandle:(station:CandleStation)=>void;
 bellStrikes:readonly number[];
}) {
 const bellRopes=useRef<(T.Group|null)[]>([]);
 useFrame(()=>{
  const now=performance.now();
  bellRopes.current.forEach((rope,i)=>{
   const t=(now-(bellStrikes[i]??-Infinity))/1000;
   if(rope)rope.rotation.z=t<2?Math.sin(t*12)*.36*Math.exp(-t*2):0;
  });
 });

 return <group name="v5:cathedral:interior">
  <color attach="background" args={['#2b1620']} />
  <ambientLight intensity={0.92} color="#ffedd4" />
  <hemisphereLight args={['#ffe8c8', '#4a212a', 0.85]} />
  <pointLight position={[0, 9.2, -5.5]} color="#ffd580" intensity={38} distance={36} decay={2} />
  <pointLight position={[0, 7.6, 3.0]} color="#ffe6b5" intensity={24} distance={28} decay={2} />
  {/* Subtle stained glass warm/cool side wash */}
  <pointLight position={[-8.8, 4.8, -1.8]} color="#ff9e80" intensity={14} distance={18} decay={2} />
  <pointLight position={[8.8, 4.8, -1.8]} color="#80c8ff" intensity={14} distance={18} decay={2} />

  {/* Polished marble checkered floor + long crimson processional runner */}
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[24, 28]} /><meshStandardMaterial color="#f2ece2" roughness={0.32} metalness={0.08} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><planeGeometry args={[3.6, 25]} /><meshStandardMaterial color="#9e1b24" roughness={0.88} /></mesh>
  {[-1.88, 1.88].map(gx => (
   <mesh key={gx} rotation={[-Math.PI / 2, 0, 0]} position={[gx, 0.025, 0]}><planeGeometry args={[0.16, 25]} /><meshStandardMaterial color="#f5d07a" metalness={0.5} roughness={0.4} /></mesh>
  ))}

  {/* Subtle stained glass color projections pooling softly across floor */}
  {[-5.4, 5.4].map((px, side) =>
   [-5.5, -1.2, 3.0].map((pz, idx) => (
    <mesh key={'proj' + px + pz} position={[px, 0.032, pz]} rotation={[-Math.PI / 2, 0, 0]}>
     <planeGeometry args={[2.6, 2.2]} />
     <meshBasicMaterial color={['#f87171', '#60a5fa', '#fde047'][idx]} transparent opacity={side === 0 ? 0.14 : 0.12} depthWrite={false} blending={T.AdditiveBlending} />
    </mesh>
   )),
  )}

  {/* Soaring limestone walls & groin-vaulted ceiling ribs */}
  <Timber position={[0, 6.2, -12.2]} size={[24, 12.4, 0.5]} color="#f0e7da" />
  <Timber position={[-11.8, 6.2, 0]} size={[0.5, 12.4, 28]} color="#e8decb" />
  <Timber position={[11.8, 6.2, 0]} size={[0.5, 12.4, 28]} color="#e8decb" />
  {/* High barrel vault ceiling spanning cleanly OVER the nave (not sideways!) */}
  <mesh position={[0, 8.6, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
   <cylinderGeometry args={[11.8, 11.8, 26, 24, 1, true, 0, Math.PI]} />
   <meshStandardMaterial color="#592e36" side={T.BackSide} roughness={0.78} />
  </mesh>
  {/* Stone columns & golden-trimmed Gothic rib arches */}
  {[-9.2, -5.0, -0.8, 3.4, 7.6].map(az => (
   <group key={az} position={[0, 0, az]}>
    {[-11.2, 11.2, -7.2, 7.2].map(cx => (
     <group key={cx} position={[cx, 0, 0]}>
      <mesh position={[0, 4.4, 0]}><cylinderGeometry args={[0.38, 0.44, 8.8, 12]} /><meshStandardMaterial color="#e5dac9" roughness={0.72} /></mesh>
      <Timber position={[0, 8.9, 0]} size={[1.1, 0.35, 1.1]} color="#d4a34a" />
     </group>
    ))}
    <mesh position={[0, 8.2, 0]}><torusGeometry args={[7.2, 0.24, 8, 28, Math.PI]} /><meshStandardMaterial color="#dfceb4" roughness={0.68} /></mesh>
   </group>
  ))}

  {/* Subtle Volumetric Light Shafts slanting down from Rose & Lancet Windows */}
  <mesh position={[0, 5.2, -8.5]} rotation={[0.45, 0, 0]}>
   <coneGeometry args={[3.4, 11.5, 16, 1, true]} />
   <meshBasicMaterial color="#ffe5a3" transparent opacity={0.032} side={T.DoubleSide} depthWrite={false} blending={T.AdditiveBlending} />
  </mesh>
  {[-5.8, 5.8].map((sx, side) => (
   <mesh key={'beam' + sx} position={[sx, 4.2, -1.2]} rotation={[0, 0, side === 0 ? -0.58 : 0.58]}>
    <coneGeometry args={[2.0, 9.2, 12, 1, true]} />
    <meshBasicMaterial color={side === 0 ? '#ffb3a0' : '#9ed8ff'} transparent opacity={0.025} side={T.DoubleSide} depthWrite={false} blending={T.AdditiveBlending} />
   </mesh>
  ))}

  {/* Grand Altar Rose Window & Side Stained Glass Lancets */}
  <GothicRoseWindow position={[0, 7.6, -11.8]} radius={2.85} emissiveIntensity={1.55} />
  {[-11.4, 11.4].map(sx =>
   [-6.4, -2.0, 2.4].map((wz, idx) => (
    <LancetWindow
     key={'inw' + sx + wz}
     position={[sx, 5.4, wz]}
     rotation={[0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
     color={['#ef4444', '#3b82f6', '#fde047'][idx]}
     accent={['#fde047', '#f472b6', '#38bdf8'][idx]}
     width={1.75}
     height={4.4}
     emissive={1.35}
    />
   )),
  )}

  {/* Grand Cathedral Pipe Organ behind Sanctuary */}
  <group name="v5:cathedral:organ" position={[0, 1.9, -11.2]}>
   <Timber position={[0, -0.4, 0]} size={[7.6, 1.6, 1.1]} color="#592920" />
   {Array.from({ length: 15 }, (_, i) => (
    <mesh key={i} position={[(i - 7) * 0.46, 1.6 + (7 - Math.abs(i - 7)) * 0.25, 0.2]}>
     <cylinderGeometry args={[0.13, 0.13, 3.0 + (7 - Math.abs(i - 7)) * 0.48, 10]} />
     <meshStandardMaterial color="#f5d07a" metalness={0.86} roughness={0.2} />
    </mesh>
   ))}
  </group>

  {/* Elevated Marble Sanctuary, High Altar & Golden Cross */}
  <group name="v5:cathedral:nave-altar" position={[0, 0, -8.4]}>
   <Timber position={[0, 0.2, 0]} size={[13.2, 0.4, 5.2]} color="#e5ddd0" />
   <Timber position={[0, 1.05, -0.2]} size={[5.8, 1.35, 1.9]} color="#fffaf7" />
   <Timber position={[0, 1.76, -0.2]} size={[6.0, 0.12, 2.05]} color="#9e1b24" />
   <Timber position={[0, 1.05, 0.8]} size={[2.2, 1.1, 0.08]} color="#9e1b24" />
   {/* Altar candles */}
   {[-2.2, -1.2, 1.2, 2.2].map(cx => (
    <group key={cx} position={[cx, 2.05, -0.2]}>
     <mesh><cylinderGeometry args={[0.08, 0.08, 0.56, 8]} /><meshStandardMaterial color="#fff8e8" /></mesh>
     <mesh position={[0, 0.36, 0]}><sphereGeometry args={[0.11, 8, 6]} /><meshBasicMaterial color="#ffd166" /></mesh>
    </group>
   ))}
   <group position={[0, 2.65, -0.2]}>
    <mesh><boxGeometry args={[0.18, 1.55, 0.18]} /><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.3} metalness={0.82} /></mesh>
    <mesh position={[0, 0.28, 0]}><boxGeometry args={[0.92, 0.18, 0.18]} /><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.3} metalness={0.82} /></mesh>
   </group>
  </group>

  {/* Choir Seating Stalls flanking Sanctuary */}
  {[-4.6, 4.6].map(cx => (
   <group key={'choir' + cx} name={cx < 0 ? 'v5:cathedral:choir' : undefined} position={[cx, 0.2, -6.2]}>
    {[0, 0.9].map((row, r) => (
     <Timber key={r} position={[cx < 0 ? -row * 0.45 : row * 0.45, 0.45 + r * 0.25, 0]} size={[1.1, 0.55, 3.2]} color="#592920" />
    ))}
   </group>
  ))}

  {/* LEFT SIDE CHAPEL — Christmas Nativity Crèche Display */}
  <group name="v5:cathedral:nativity" position={[-8.6, 0, -6.6]} rotation={[0, 0.35, 0]}>
   <Timber position={[0, 0.25, 0]} size={[4.2, 0.5, 3.0]} color="#6f4e37" />
   {/* Wooden stable shelter */}
   {[-1.7, 1.7].map(px => <Timber key={px} position={[px, 1.55, -0.8]} size={[0.18, 2.2, 0.18]} color="#5c3d2e" />)}
   <Timber position={[0, 2.75, -0.3]} size={[4.0, 0.22, 2.4]} rotation={[0.22, 0, 0]} color="#784f32" />
   {/* Radiant Star of Bethlehem */}
   <mesh position={[0, 3.1, 0.7]}><octahedronGeometry args={[0.32]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.6} /></mesh>
   {/* Stylized Nativity figures (Mary, Joseph, Manger with glowing child) */}
   <mesh position={[-0.75, 1.15, 0]}><capsuleGeometry args={[0.22, 0.75, 6, 10]} /><meshStandardMaterial color="#2563eb" /></mesh>
   <mesh position={[0.75, 1.25, 0]}><capsuleGeometry args={[0.24, 0.9, 6, 10]} /><meshStandardMaterial color="#78523d" /></mesh>
   <Timber position={[0, 0.68, 0.25]} size={[0.85, 0.36, 0.55]} color="#9c6f4b" />
   <mesh position={[0, 0.92, 0.25]}><sphereGeometry args={[0.19, 10, 8]} /><meshBasicMaterial color="#fff3c4" /></mesh>
  </group>

  {/* RIGHT SIDE CHAPEL — Peaceful Prayer Alcove */}
  <group name="v5:cathedral:side-chapel-east" position={[8.6, 0, -6.6]} rotation={[0, -0.35, 0]}>
   <Timber position={[0, 0.6, -0.6]} size={[3.4, 1.2, 1.2]} color="#e6dfd2" />
   <Timber position={[0, 1.25, -0.6]} size={[3.5, 0.1, 1.3]} color="#f5d07a" />
   <mesh position={[0, 2.1, -0.6]}><octahedronGeometry args={[0.38]} /><meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={1.2} /></mesh>
   <Timber position={[0, 0.42, 1.0]} size={[2.2, 0.45, 0.55]} color="#6c3428" />
  </group>

  {/* Interactive Votive Candle-Lighting Stations (West & East!) */}
  <VotiveStand position={[-7.4,0,-1.6]} colors={candleColors.west} onOpen={()=>onLightCandle('west')}/>
  <VotiveStand position={[7.4,0,-1.6]} colors={candleColors.east} onOpen={()=>onLightCandle('east')}/>

  {/* Two Grand Rows of Carved Wooden Pews */}
  {[-4.2, 4.2].map(px =>
   [-2.2, -0.2, 1.8, 3.8, 5.8].map(pz => (
    <group key={px + ':' + pz} position={[px, 0, pz]}>
     <Timber position={[0, 0.48, 0]} size={[4.3, 0.5, 0.85]} color="#6c3428" />
     <Timber position={[0, 0.94, 0.32]} size={[4.3, 0.72, 0.18]} color="#592920" />
     <Timber position={[0, 0.77, -0.02]} size={[4.1, 0.08, 0.62]} color="#9e1b24" />
    </group>
   )),
  )}

  {/* Hanging Golden Chandeliers */}
  {[-3.2, 1.6, 5.8].map(cz => (
   <group key={cz} position={[0, 7.0, cz]}>
    <mesh position={[0, 2.2, 0]}><cylinderGeometry args={[0.04, 0.04, 4.4, 6]} /><meshStandardMaterial color="#f5d07a" metalness={0.85} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.15, 0.075, 8, 22]} /><meshStandardMaterial color="#f5d07a" metalness={0.85} /></mesh>
    {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
     const a = (i * Math.PI) / 4;
     return <mesh key={i} position={[Math.cos(a) * 1.25, 0.16, Math.sin(a) * 1.25]}><sphereGeometry args={[0.12, 8, 6]} /><meshBasicMaterial color="#ffe599" /></mesh>;
    })}
   </group>
  ))}

  {/* Private Carved Oak Reflection / Confessional Alcove (west wall) */}
  <group name="v5:cathedral:confessional" position={[-9.8, 0, 4.2]}>
   <Timber position={[0, 1.7, 0]} size={[2.2, 3.4, 3.0]} color="#5c3428" />
   <Timber position={[1.12, 1.4, 0]} size={[0.08, 2.4, 1.1]} color="#3c221b" />
   <mesh position={[1.16, 1.7, 0]}><boxGeometry args={[0.04, 0.65, 0.48]} /><meshStandardMaterial color="#d4a34a" metalness={0.7} /></mesh>
  </group>

  {/* Bell Tower Spiral Staircase Base (east wall) */}
  <group name="v5:cathedral:tower-stair" position={[9.4, 0, 5.2]}>
   <mesh position={[0, 3.5, 0]}><cylinderGeometry args={[0.25, 0.25, 7.0, 10]} /><meshStandardMaterial color="#c99b43" metalness={0.78} /></mesh>
   {Array.from({ length: 12 }, (_, i) => {
    const a = i * 0.55;
    return <Timber key={i} position={[Math.cos(a) * 0.9, 0.35 + i * 0.46, Math.sin(a) * 0.9]} size={[1.4, 0.16, 0.55]} rotation={[0, -a, 0]} color="#dfd8cb" />;
   })}
  </group>

  {/* Sanctuary Christmas Trees */}
  {[-6.6, 6.6].map(tx => (
   <group key={tx} position={[tx, 0.4, -8.4]}>
    <mesh position={[0, 1.65, 0]}><coneGeometry args={[1.48, 2.4, 12]} /><meshStandardMaterial color="#1a5c49" /></mesh>
    <mesh position={[0, 2.9, 0]}><coneGeometry args={[1.1, 2.0, 12]} /><meshStandardMaterial color="#1e6f5c" /></mesh>
    <mesh position={[0, 4.05, 0]}><coneGeometry args={[0.74, 1.6, 12]} /><meshStandardMaterial color="#2a9d8f" /></mesh>
    <mesh position={[0, 5.05, 0]}><octahedronGeometry args={[0.35]} /><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.6} /></mesh>
   </group>
  ))}

  {/* Clickable Silent Night Hymn Bell */}
  <group name="v5:cathedral:hymn-bell" position={[5.9, 0.4, -4.4]} onClick={e => { e.stopPropagation(); onRingHymn(); }}>
   {[-0.6, 0.6].map(bx => <mesh key={bx} position={[bx, 1.1, 0]}><cylinderGeometry args={[0.08, 0.11, 2.2, 8]} /><meshStandardMaterial color="#6c3428" /></mesh>)}
   <mesh position={[0, 2.15, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 1.4, 8]} /><meshStandardMaterial color="#6c3428" /></mesh>
   <mesh position={[0, 1.55, 0]}><coneGeometry args={[0.42, 0.72, 14]} /><meshStandardMaterial color="#f5d07a" emissive="#f59e0b" emissiveIntensity={0.35} metalness={0.85} roughness={0.2} /></mesh>
  </group>

  {[0,1,2,3].map(index=><group key={index} ref={node=>{bellRopes.current[index]=node;}} position={[6.8+index*.52,3,-4.4]}
   onClick={event=>{event.stopPropagation();onRingBell(index);}}>
   <mesh position={[0,-1.1,0]}><cylinderGeometry args={[.035,.035,2.2,8]}/><meshStandardMaterial color="#e8c98c"/></mesh>
   <mesh position={[0,-2.2,0]}><torusGeometry args={[.14,.043,8,14]}/><meshStandardMaterial color="#f9bd52"/></mesh>
   <mesh position={[0,-1.55,0]}><boxGeometry args={[.4,1.5,.22]}/><meshBasicMaterial visible={false}/></mesh>
  </group>)}
  <group name="v5:cathedral:organ-console" position={[-7,0,-5]}>
   <Timber position={[0,.69,0]} size={[2.25,1.35,.92]} color="#593528"/>
   {[60,62,64,65,67,69,71,72].map((midi,index)=><mesh key={midi} position={[(index-3.5)*.23,1.4,0]}
    onClick={event=>{event.stopPropagation();onOrgan(midi);}}>
    <boxGeometry args={[.21,.11,.65]}/><meshStandardMaterial color="#fff4dc" roughness={.38}/>
   </mesh>)}
  </group>
  {/* Exit Cathedral Doors */}
  <mesh position={[0, 2.0, 11.4]} onClick={e => { e.stopPropagation(); onExit(); }}>
   <boxGeometry args={[3.4, 4.0, 0.28]} /><meshStandardMaterial color="#581d22" />
  </mesh>
 </group>;
}

/**
 * Wonderland V5 — Separate Small Alpine Mountain Chapel overlooking the entire village!
 * Positioned on Silverglass Ridge at [98, baseY, -18], reachable from the Mountain Railway Station
 * or the glowing lantern trail north of the river.
 */
export function MountainChapelV5({ onEnter }: { onEnter: () => void }) {
 const x = 98, z = -18;
 const baseY = Math.max(snowHeight(x, z), 2.8);
 return <group name="v5:chapel:exterior" position={[x, baseY, z]} rotation={[0, -Math.PI / 2, 0]}>
  {/* Deep stone retaining foundation firmly anchored inside ridge hillside */}
  <mesh position={[0, -5.7, 0]}><boxGeometry args={[12.8, 12.0, 15.8]} /><meshStandardMaterial color="#586475" roughness={0.88} /></mesh>
  <mesh position={[0, 0.35, 0]}><boxGeometry args={[13.2, 0.35, 16.2]} /><meshStandardMaterial color="#e2edf6" roughness={0.92} /></mesh>
  {/* Front approach stone steps descending toward trail */}
  {[0, 1, 2].map(i => (
   <mesh key={i} position={[0, 0.12 - i * 0.25, 8.2 + i * 0.85]}>
    <boxGeometry args={[4.4, 0.28, 0.9]} /><meshStandardMaterial color="#cbd5e1" roughness={0.82} />
   </mesh>
  ))}
  {/* Warm alpine timber walls */}
  <Timber position={[0, 3.1, -0.8]} size={[7.6, 5.2, 9.8]} color="#7f5539" />
  <Timber position={[0, 5.75, -0.8]} size={[8.2, 0.28, 10.4]} color="#f5d07a" />
  {/* Steep snow-laden A-frame roof with exact-fit gable */}
  <StoneRoof width={8.6} length={10.2} rise={4.1} yBase={5.75} zCenter={-0.8} color="#3b4d63" />
  {/* Delicate wooden bell lantern steeple */}
  <Timber position={[0, 9.8, 2.6]} size={[2.2, 2.6, 2.2]} color="#f4efe6" />
  <mesh position={[0, 12.4, 2.6]}><coneGeometry args={[1.65, 3.0, 4]} /><meshStandardMaterial color="#991b22" roughness={0.5} /></mesh>
  <mesh position={[0, 14.2, 2.6]}><boxGeometry args={[0.14, 1.1, 0.14]} /><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.6} /></mesh>
  <mesh position={[0, 14.38, 2.6]}><boxGeometry args={[0.68, 0.14, 0.14]} /><meshStandardMaterial color="#ffe066" emissive="#ffb703" emissiveIntensity={1.6} /></mesh>
  {/* Warm glowing lancet windows */}
  {[-3.85, 3.85].map(sx => (
   <LancetWindow key={sx} position={[sx, 3.0, -0.8]} rotation={[0, sx > 0 ? Math.PI / 2 : -Math.PI / 2, 0]} width={1.05} height={2.4} color="#fde047" accent="#f59e0b" />
  ))}
  {/* Interactive oak door */}
  <group name="v5:chapel:exterior-door" position={[0, 1.9, 4.18]} onClick={e => { e.stopPropagation(); onEnter(); }}>
   <mesh><boxGeometry args={[1.9, 3.1, 0.24]} /><meshStandardMaterial color="#4a2c20" /></mesh>
   <mesh position={[0, 0.35, 0.16]}><torusGeometry args={[0.42, 0.08, 8, 12]} /><meshStandardMaterial color="#1e6f5c" /></mesh>
  </group>
  {/* Grounded porch railings & flush lanterns (zero hovering!) */}
  {[-4.2, 4.2].map(rx => (
   <group key={rx} position={[rx, 0.52, 7.6]}>
    <Timber position={[0, 0.45, 0]} size={[3.6, 0.14, 0.18]} color="#5c3d2e" snow />
    <Timber position={[-1.6, 0.25, 0]} size={[0.24, 0.5, 0.24]} color="#5c3d2e" />
    <Timber position={[1.6, 0.25, 0]} size={[0.24, 0.5, 0.24]} color="#5c3d2e" />
   </group>
  ))}
  <Lantern x={-2.5} z={6.4} y={0.5} short color="#ffe59e" />
  <Lantern x={2.5} z={6.4} y={0.5} short color="#ffe59e" />
  <pointLight position={[0, 4.2, 6.5]} color="#ffe59e" intensity={16} distance={24} decay={2} />
 </group>;
}

export function MountainChapelInteriorV5({onExit,colors,onCandle}:{onExit:()=>void;colors:readonly (string|null)[];onCandle:()=>void}) {
 return <group name="v5:chapel:interior">
  <color attach="background" args={['#1d243b']} />
  <ambientLight intensity={0.85} color="#ffebd0" />
  <pointLight position={[0, 4.2, -2.5]} color="#ffd580" intensity={22} distance={18} decay={2} />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#6f4e37" roughness={0.78} /></mesh>
  <Timber position={[0, 2.8, -5.2]} size={[12, 5.6, 0.35]} color="#7f5539" />
  <Timber position={[-5.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#6c472f" />
  <Timber position={[5.8, 2.8, 0]} size={[0.35, 5.6, 12]} color="#6c472f" />
  {/* Panoramic alpine view window framing the moonlit aurora sky */}
  <mesh position={[0, 2.9, -4.98]}><planeGeometry args={[4.4, 3.2]} /><meshStandardMaterial color="#0f2540" emissive="#38bdf8" emissiveIntensity={0.45} /></mesh>
  <mesh position={[0, 2.9, -4.9]}><boxGeometry args={[0.12, 3.2, 0.1]} /><meshStandardMaterial color="#5c3d2e" /></mesh>
  {/* Intimate candlelit altar */}
  <Timber position={[0, 0.72, -3.5]} size={[3.2, 1.1, 1.2]} color="#efe8dc" />
  {[-1.0, 0, 1.0].map(cx => (
   <group key={cx} position={[cx, 1.48, -3.5]}>
    <mesh><cylinderGeometry args={[0.06, 0.06, 0.42, 8]} /><meshStandardMaterial color="#fff7e6" /></mesh>
    <mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.09, 8, 6]} /><meshBasicMaterial color="#ffd166" /></mesh>
   </group>
  ))}
  <VotiveStand position={[-3.6,0,-3.4]} colors={colors} onOpen={onCandle}/>
  {/* Small alpine wooden pews */}
  {[-2.2, 2.2].map(px => [-0.6, 1.2].map(pz => (
   <Timber key={px + ':' + pz} position={[px, 0.42, pz]} size={[2.6, 0.52, 0.65]} color="#593221" />
  )))}
  {/* Exit Door */}
  <mesh position={[0, 1.4, 5.2]} onClick={e => { e.stopPropagation(); onExit(); }}>
   <boxGeometry args={[2.0, 2.8, 0.22]} /><meshStandardMaterial color="#4a2c20" />
  </mesh>
 </group>;
}
