'use client';

import type { CapeId, HandheldId, HatId } from './avatar';

/** Darken a #rrggbb hex string smoothly for matching scarf tassels/trims */
export function tintHex(hex: string, factor = 0.68): string {
 const clean = hex.replace('#', '');
 if (clean.length !== 6) return hex;
 const n = parseInt(clean, 16);
 const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * factor)));
 const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * factor)));
 const b = Math.max(0, Math.min(255, Math.round((n & 255) * factor)));
 return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/** Shared stylized headwear for custom sculpted rigs (beanie, earmuffs, elf, top-hat, cap, crown). */
export function SharedHeadwear({ hat, crownY = 0.23, radiusScale = 1 }: { hat: HatId; crownY?: number; radiusScale?: number }) {
 if (hat === 'none' || hat === 'santa' || hat === 'antlers') return null;

 if (hat === 'beanie') {
  return <group position={[0, crownY - 0.015, -0.025]} rotation={[-0.14, 0, 0]} scale={[radiusScale, radiusScale, radiusScale]}>
   <mesh><sphereGeometry args={[0.325, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshStandardMaterial color="#f5ebd8" roughness={0.95} /></mesh>
   <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.312, 0.056, 10, 24]} /><meshStandardMaterial color="#e6d6bc" roughness={0.95} /></mesh>
  {Array.from({ length: 12 }, (_, i) => {
   const a = (i / 12) * Math.PI * 2;
   return <mesh key={i} position={[Math.cos(a) * 0.326, 0.012, Math.sin(a) * 0.326]} rotation={[0, -a, 0]}>
    <boxGeometry args={[0.034, 0.108, 0.056]} /><meshStandardMaterial color="#c4ab82" roughness={0.96} />
   </mesh>;
  })}
  <mesh position={[0.08, 0.395, -0.02]}><sphereGeometry args={[0.112, 14, 12]} /><meshStandardMaterial color="#fffaf2" roughness={0.95} /></mesh>
  </group>;
 }

 if (hat === 'earmuffs') {
  return <group position={[0, 0.01, -0.01]} scale={[radiusScale, radiusScale, radiusScale]}>
   <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.345, 0.028, 10, 28, Math.PI]} /><meshStandardMaterial color="#c82333" roughness={0.72} /></mesh>
   {[-1, 1].map(side => (
    <mesh key={side} position={[side * 0.348, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
     <cylinderGeometry args={[0.095, 0.095, 0.085, 14]} /><meshStandardMaterial color="#fffaf2" roughness={0.95} />
    </mesh>
   ))}
  </group>;
 }

 if (hat === 'elf') {
  return <group position={[0, crownY, -0.02]} rotation={[-0.08, 0, -0.08]} scale={[radiusScale, radiusScale, radiusScale]}>
   <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.31, 0.048, 10, 24]} /><meshStandardMaterial color="#c82333" roughness={0.76} /></mesh>
   <mesh position={[0.05, 0.21, -0.04]} rotation={[-0.18, 0, -0.35]}><coneGeometry args={[0.27, 0.48, 16]} /><meshStandardMaterial color="#1e6f5c" roughness={0.78} /></mesh>
   <mesh position={[0.21, 0.39, -0.1]}><sphereGeometry args={[0.058, 10, 8]} /><meshStandardMaterial color="#f4c95d" metalness={0.7} roughness={0.28} /></mesh>
  </group>;
 }

 if (hat === 'top-hat') {
  return <group position={[0, crownY + 0.02, -0.01]} rotation={[-0.06, 0, 0.04]} scale={[radiusScale, radiusScale, radiusScale]}>
   <mesh><cylinderGeometry args={[0.39, 0.39, 0.04, 24]} /><meshStandardMaterial color="#20202b" roughness={0.55} /></mesh>
   <mesh position={[0, 0.19, 0]}><cylinderGeometry args={[0.24, 0.22, 0.38, 22]} /><meshStandardMaterial color="#272736" roughness={0.55} /></mesh>
   <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.232, 0.232, 0.065, 22]} /><meshStandardMaterial color="#c82333" roughness={0.6} /></mesh>
  </group>;
 }

 if (hat === 'cap') {
  return <group position={[0, crownY - 0.02, 0.02]} rotation={[-0.08, 0, 0]} scale={[radiusScale, radiusScale, radiusScale]}>
   <mesh><sphereGeometry args={[0.315, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color="#243452" roughness={0.6} /></mesh>
   <mesh position={[0, 0.01, 0.28]} rotation={[0.14, 0, 0]} scale={[1.15, 0.2, 0.85]}>
    <cylinderGeometry args={[0.22, 0.24, 0.08, 16]} /><meshStandardMaterial color="#182236" roughness={0.45} />
   </mesh>
   <mesh position={[0, 0.09, 0.28]}><sphereGeometry args={[0.042, 10, 8]} /><meshStandardMaterial color="#f4c95d" metalness={0.75} roughness={0.25} /></mesh>
  </group>;
 }

 // crown
 return <group position={[0, crownY + 0.05, 0]} scale={[radiusScale, radiusScale, radiusScale]}>
  <mesh><cylinderGeometry args={[0.23, 0.2, 0.14, 16]} /><meshStandardMaterial color="#f4c95d" metalness={0.76} roughness={0.24} /></mesh>
  {Array.from({ length: 5 }, (_, i) => {
   const a = (i / 5) * Math.PI * 2;
   return <mesh key={i} position={[Math.cos(a) * 0.2, 0.11, Math.sin(a) * 0.2]}>
    <coneGeometry args={[0.05, 0.12, 8]} /><meshStandardMaterial color="#f4c95d" metalness={0.76} roughness={0.24} />
   </mesh>;
  })}
  <mesh position={[0, 0.01, 0.215]}><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color="#e63946" roughness={0.2} /></mesh>
 </group>;
}

/** Detailed handheld holiday props (cocoa w/ handle + foam, gift w/ ribbons, glowing lantern, etc.). */
export function SharedHandheldProp({ handheld, pos = [0.05, -0.26, 0.15] }: { handheld: HandheldId; pos?: [number, number, number] }) {
 if (handheld === 'none') return null;

 if (handheld === 'cocoa') {
  return <group position={pos}>
   <mesh><cylinderGeometry args={[0.072, 0.062, 0.14, 14]} /><meshStandardMaterial color="#c82333" roughness={0.38} /></mesh>
   <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.068, 0.068, 0.028, 14]} /><meshStandardMaterial color="#fffdf5" roughness={0.65} /></mesh>
   <mesh position={[-0.022, 0.092, 0.012]}><sphereGeometry args={[0.022, 8, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.85} /></mesh>
   <mesh position={[0.022, 0.09, -0.01]}><sphereGeometry args={[0.02, 8, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.85} /></mesh>
   <mesh position={[0, 0.095, -0.018]}><sphereGeometry args={[0.019, 8, 6]} /><meshStandardMaterial color="#fde68a" roughness={0.85} /></mesh>
   {/* Bold curved mug handle clearly readable from front & Sip pose */}
   <mesh position={[0.074, 0.004, 0.015]} rotation={[0, 0.35, -Math.PI / 2]}>
    <torusGeometry args={[0.044, 0.015, 8, 14, Math.PI]} /><meshStandardMaterial color="#e63946" roughness={0.35} />
   </mesh>
  </group>;
 }

 if (handheld === 'candy-cane') {
  return <group position={[pos[0] + 0.01, pos[1] + 0.04, pos[2]]} rotation={[0.45, 0, 0]}>
   <mesh><cylinderGeometry args={[0.024, 0.024, 0.4, 10]} /><meshStandardMaterial color="#e63946" roughness={0.4} /></mesh>
   <mesh position={[0, 0.2, 0.048]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.048, 0.022, 8, 14, Math.PI]} /><meshStandardMaterial color="#fffaf5" roughness={0.4} /></mesh>
  </group>;
 }

 if (handheld === 'gift-box') {
  return <group position={[pos[0], pos[1], pos[2] + 0.04]}>
   <mesh><boxGeometry args={[0.2, 0.2, 0.2]} /><meshStandardMaterial color="#c82333" roughness={0.48} /></mesh>
   <mesh><boxGeometry args={[0.214, 0.046, 0.046]} /><meshStandardMaterial color="#f4c95d" metalness={0.4} roughness={0.3} /></mesh>
   <mesh><boxGeometry args={[0.046, 0.214, 0.214]} /><meshStandardMaterial color="#f4c95d" metalness={0.4} roughness={0.3} /></mesh>
  </group>;
 }

 if (handheld === 'bell') {
  return <group position={pos}>
   <mesh><coneGeometry args={[0.088, 0.145, 14]} /><meshStandardMaterial color="#f4c95d" metalness={0.8} roughness={0.22} /></mesh>
   <mesh position={[0, -0.068, 0]}><sphereGeometry args={[0.028, 8, 6]} /><meshStandardMaterial color="#c9932c" metalness={0.7} /></mesh>
  </group>;
 }

 if (handheld === 'lantern') {
  return <group position={pos}>
   <mesh><cylinderGeometry args={[0.072, 0.062, 0.15, 8]} /><meshStandardMaterial color="#ffe599" emissive="#ffb703" emissiveIntensity={1.15} /></mesh>
   <mesh position={[0, 0.086, 0]}><coneGeometry args={[0.095, 0.058, 8]} /><meshStandardMaterial color="#3d342b" /></mesh>
   <mesh position={[0, -0.082, 0]}><cylinderGeometry args={[0.078, 0.082, 0.024, 8]} /><meshStandardMaterial color="#3d342b" /></mesh>
  </group>;
 }

 // snowball
 return <mesh position={pos}><sphereGeometry args={[0.092, 12, 10]} /><meshStandardMaterial color="#eef6fc" roughness={0.9} /></mesh>;
}

/** Draped winter cloak or Santa fur mantle behind shoulders. */
export function SharedCloak({ cape, y = 0.7 }: { cape: CapeId; y?: number }) {
 if (cape !== 'winter-cloak' && cape !== 'santa-cape') return null;
 const mainCol = cape === 'santa-cape' ? '#b91c24' : '#243b55';
 const trimCol = cape === 'santa-cape' ? '#fffaf2' : '#d9c38c';
 return <group position={[0, y - 0.18, -0.18]} rotation={[0.16, 0, 0]}>
  <mesh scale={[1.15, 1, 0.34]}><cylinderGeometry args={[0.16, 0.34, 0.5, 14]} /><meshStandardMaterial color={mainCol} roughness={0.82} /></mesh>
  <mesh position={[0, 0.24, 0.01]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.185, 0.036, 8, 18]} /><meshStandardMaterial color={trimCol} roughness={0.94} /></mesh>
 </group>;
}
