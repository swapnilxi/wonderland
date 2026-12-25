'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as T from 'three';
import { christmasAudio } from './christmas-audio';

const ART_W = 1536;
const ART_H = 580;

const fireworkColors = [
 '#ffe299', '#fff6d6', '#ff8fb8', '#7ef2e0', '#8cd4ff', '#d6b2ff',
].map(c => new T.Color(c));

const goldColor = new T.Color('#ffd980');

// Staggered firework shells blooming in wide open sky flanking & crowning "MERRY CHRISTMAS" (clear of spires!)
const skyBursts = [
 { at: 0.15, x: -24, y: 8.5, z: -2.0, col: 0 },
 { at: 0.65, x: 24, y: 9.0, z: -1.6, col: 2 },
 { at: 1.35, x: -25, y: -1.0, z: -1.2, col: 3 },
 { at: 2.05, x: 25, y: -0.5, z: -1.4, col: 5 },
 { at: 2.95, x: -5, y: 12.6, z: -2.2, col: 0 },
 { at: 3.75, x: 18, y: 11.4, z: -1.8, col: 4 },
 { at: 4.55, x: -21, y: 11.2, z: -1.6, col: 2 },
 { at: 5.45, x: 14, y: 11.8, z: -2.0, col: 3 },
 { at: 6.25, x: -16, y: 11.5, z: -1.8, col: 5 },
 { at: 7.05, x: 6, y: 12.8, z: -1.3, col: 0 },
];

/** Build festive champagne-gold "MERRY CHRISTMAS" CanvasTexture inspired by Birthday Wonderland sky.tsx */
function buildMerryTexture(): T.CanvasTexture {
 const canvas = document.createElement('canvas');
 canvas.width = ART_W;
 canvas.height = ART_H;
 const ctx = canvas.getContext('2d')!;

 // Soft feathered midnight-aurora backing halo so letters stay crisp in morning/evening/night skies!
 const halo = ctx.createRadialGradient(ART_W / 2, ART_H / 2, 40, ART_W / 2, ART_H / 2, ART_W * 0.46);
 halo.addColorStop(0, 'rgba(18, 22, 56, 0.52)');
 halo.addColorStop(0.55, 'rgba(22, 26, 68, 0.24)');
 halo.addColorStop(1, 'rgba(18, 22, 56, 0)');
 ctx.fillStyle = halo;
 ctx.fillRect(0, 0, ART_W, ART_H);

 const fill = ctx.createLinearGradient(0, 95, 0, 480);
 fill.addColorStop(0, '#fff4d6');
 fill.addColorStop(0.5, '#fffdf2');
 fill.addColorStop(1, '#ffca68');

 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';
 ctx.lineJoin = 'round';

 const drawLine = (text: string, y: number, font: string, maxW: number, strokeW: number) => {
  ctx.font = font;
  ctx.lineWidth = strokeW + 14;
  ctx.strokeStyle = 'rgba(34, 18, 48, 0.92)';
  ctx.strokeText(text, ART_W / 2, y, maxW);
  ctx.shadowColor = 'rgba(255, 192, 92, 0.96)';
  ctx.shadowBlur = 34;
  ctx.strokeStyle = '#f2af54';
  ctx.lineWidth = strokeW;
  ctx.strokeText(text, ART_W / 2, y, maxW);
  ctx.shadowBlur = 0;
  ctx.fillStyle = fill;
  ctx.fillText(text, ART_W / 2, y, maxW);
 };

 drawLine('MERRY', 196, 'bold 156px Georgia, serif', 1320, 6);
 drawLine('CHRISTMAS', 382, 'bold 198px Georgia, serif', 1380, 7);

 // Four-point North Star flourishes framing the lettering
 ctx.fillStyle = '#ffe59c';
 ctx.shadowColor = '#ffbe6a';
 ctx.shadowBlur = 22;
 for (const [x, y, r] of [
  [112, 290, 22], [1424, 290, 22], [320, 118, 13], [1216, 118, 13],
  [768, 72, 18], [690, 522, 10], [768, 522, 18], [846, 522, 10],
 ]) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.22, y - r * 0.2, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.22, y + r * 0.2, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.22, y + r * 0.2, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.22, y - r * 0.2, x, y - r);
  ctx.fill();
 }

 const map = new T.CanvasTexture(canvas);
 map.colorSpace = T.SRGBColorSpace;
 return map;
}

/**
 * Interactive starting-plaza wishing star lantern pedestal!
 * Placed at (-4.8, 0, 16.5) — directly visible in the opening spawn frame
 * without obstructing the Grand Tree, Musical Fountain, or plaza star.
 */
export function StarlightSkyBeacon({
 position = [4.2, 0, 5.8],
 onActivate,
}: {
 position?: [number, number, number];
 onActivate: () => void;
}) {
 const starRef = useRef<T.Group>(null);
 const haloRef = useRef<T.Mesh>(null);
 const sparksRef = useRef<T.Group>(null);
 const pulseRing = useRef<T.Mesh>(null);
 const plaqueTex = useMemo(() => {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 84;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(48, 12, 24, 0.92)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 364, 64, 32);
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#fff9df';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Merry Christmas Sky', 192, 43);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
 }, []);
 useEffect(() => () => plaqueTex.dispose(), [plaqueTex]);

 useFrame(({ clock }) => {
  const t = clock.elapsedTime;
  if (starRef.current) {
   starRef.current.position.y = 2.68 + Math.sin(t * 2.1) * 0.1;
   starRef.current.rotation.y = t * 0.85;
  }
  if (haloRef.current) {
   haloRef.current.rotation.z = t * 0.6;
   haloRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 1.1) * 0.25;
  }
  if (sparksRef.current) {
   sparksRef.current.rotation.y = -t * 0.9;
  }
  if (pulseRing.current) {
   const s = 1 + (Math.sin(t * 2.4) * 0.5 + 0.5) * 0.28;
   pulseRing.current.scale.set(s, s, 1);
   (pulseRing.current.material as T.MeshBasicMaterial).opacity = 0.72 - (s - 1) * 1.6;
  }
 });

 return (
  <group
   name="v5:plaza:merry-sky-beacon"
   position={position}
   onClick={e => {
    e.stopPropagation();
    onActivate();
   }}
  >
   {/* Larger glowing ground ring beside the Grand Christmas Tree */}
   <mesh ref={pulseRing} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <ringGeometry args={[1.18, 1.44, 36]} />
    <meshBasicMaterial color="#fde047" transparent opacity={0.7} depthWrite={false} />
   </mesh>

   {/* Festive crimson-and-gold stepped snow podium */}
   <mesh position={[0, 0.14, 0]}>
    <cylinderGeometry args={[0.92, 1.05, 0.28, 16]} />
    <meshStandardMaterial color="#e6eef5" roughness={0.78} />
   </mesh>
   <mesh position={[0, 0.38, 0]}>
    <cylinderGeometry args={[0.68, 0.78, 0.24, 16]} />
    <meshStandardMaterial color="#b91c28" roughness={0.55} />
   </mesh>
   <mesh position={[0, 0.51, 0]} rotation={[Math.PI / 2, 0, 0]}>
    <torusGeometry args={[0.68, 0.045, 8, 24]} />
    <meshStandardMaterial color="#f4c95d" metalness={0.82} roughness={0.22} />
   </mesh>

   {/* Twin festive mini candy-striped wishing posts flanking the center lantern */}
   {[-0.64, 0.64].map(px => (
    <group key={px} position={[px, 0.5, 0]}>
     <mesh position={[0, 0.48, 0]}>
      <cylinderGeometry args={[0.055, 0.068, 0.96, 10]} />
      <meshStandardMaterial color="#d62839" roughness={0.45} />
     </mesh>
     <mesh position={[0, 0.98, 0]}>
      <sphereGeometry args={[0.1, 10, 8]} />
      <meshBasicMaterial color="#fde047" toneMapped={false} />
     </mesh>
    </group>
   ))}

   {/* Bright brushed-gold wishing lantern column */}
   <mesh position={[0, 1.24, 0]}>
    <cylinderGeometry args={[0.11, 0.165, 1.56, 14]} />
    <meshStandardMaterial color="#e0aa3e" metalness={0.72} roughness={0.24} />
   </mesh>
   <mesh position={[0, 0.92, 0]}>
    <torusGeometry args={[0.135, 0.025, 8, 16]} />
    <meshStandardMaterial color="#f4c95d" metalness={0.82} roughness={0.22} />
   </mesh>
   <mesh position={[0, 1.98, 0]}>
    <cylinderGeometry args={[0.28, 0.14, 0.16, 8]} />
    <meshStandardMaterial color="#d9a441" metalness={0.78} roughness={0.26} />
   </mesh>

   {/* Festive crimson ribbon bow */}
   <group position={[0, 1.66, 0.14]}>
    <mesh position={[-0.1, 0, 0]} rotation={[0, 0, 0.35]} scale={[1.3, 0.7, 0.45]}>
     <sphereGeometry args={[0.08, 10, 8]} />
     <meshStandardMaterial color="#d62839" roughness={0.55} />
    </mesh>
    <mesh position={[0.1, 0, 0]} rotation={[0, 0, -0.35]} scale={[1.3, 0.7, 0.45]}>
     <sphereGeometry args={[0.08, 10, 8]} />
     <meshStandardMaterial color="#d62839" roughness={0.55} />
    </mesh>
    <mesh><sphereGeometry args={[0.048, 8, 6]} /><meshStandardMaterial color="#f4c95d" metalness={0.7} /></mesh>
   </group>

   {/* Warm glowing star-lantern cage & rotating brass halo */}
   <group ref={starRef} position={[0, 2.68, 0]}>
    <mesh>
     <octahedronGeometry args={[0.34, 0]} />
     <meshBasicMaterial color="#fff3b0" toneMapped={false} />
    </mesh>
    <mesh rotation={[0, Math.PI / 4, 0]}>
     <octahedronGeometry args={[0.28, 0]} />
     <meshBasicMaterial color="#fbbf24" toneMapped={false} />
    </mesh>
    <mesh ref={haloRef}>
     <torusGeometry args={[0.52, 0.028, 8, 28]} />
     <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.9} metalness={0.85} roughness={0.18} />
    </mesh>
   </group>

   {/* Floating upward-sparkling wish motes */}
   <group ref={sparksRef} position={[0, 2.8, 0]}>
    {Array.from({ length: 6 }, (_, i) => {
     const a = (i / 6) * Math.PI * 2;
     return (
      <mesh key={i} position={[Math.cos(a) * 0.68, Math.sin(i * 1.7) * 0.4, Math.sin(a) * 0.68]}>
       <octahedronGeometry args={[0.048, 0]} />
       <meshBasicMaterial color={i % 2 === 0 ? '#fde047' : '#bae6fd'} toneMapped={false} />
      </mesh>
     );
    })}
   </group>

   <sprite position={[0, 3.85, 0]} scale={[3.05, 0.67, 1]}>
    <spriteMaterial map={plaqueTex} transparent depthWrite={false} toneMapped={false} />
   </sprite>

   <pointLight position={[0, 2.8, 0]} color="#ffe08a" intensity={6.5} distance={12} decay={2} />
  </group>
 );
}

/**
 * In-world "MERRY CHRISTMAS" sky firework & stardust show!
 * Positioned directly in the same Christmas Village sky above the Grand Tree & Cathedral spires.
 * Inspired by Birthday Wonderland's src/game/sky.tsx — zero scene switch!
 */
export function MerryChristmasSkyShow({
 active,
 started,
}: {
 active: boolean;
 started: number;
}) {
 const lettersRef = useRef<T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>>(null);
 const glyphsRef = useRef<T.Points<T.BufferGeometry, T.PointsMaterial>>(null);
 const sparksRef = useRef<T.InstancedMesh>(null);
 const lastShow = useRef<{ started: number; idx: number }>({ started: -1, idx: -1 });

 const texture = useMemo(buildMerryTexture, []);
 const lettering = useMemo(() => {
  const canvas = texture.image as HTMLCanvasElement;
  const data = canvas.getContext('2d')!.getImageData(0, 0, ART_W, ART_H).data;
  const pts: number[] = [];
  for (let y = 6; y < ART_H; y += 9) {
   for (let x = 6; x < ART_W; x += 9) {
    const i = (y * ART_W + x) * 4;
    if (data[i + 3] > 210 && data[i] > 232 && data[i + 1] > 175) {
     pts.push(x / ART_W - 0.5, 0.5 - y / ART_H, 0);
    }
   }
  }
  return {
   target: new Float32Array(pts),
   animated: new Float32Array(pts.length),
  };
 }, [texture]);

 const helper = useMemo(() => new T.Object3D(), []);
 useEffect(() => () => texture.dispose(), [texture]);
 useEffect(() => {
  if (!active && sparksRef.current) {
   sparksRef.current.count = 0;
   sparksRef.current.visible = false;
  }
 }, [active]);

 useFrame(() => {
  const letters = lettersRef.current;
  const glyphs = glyphsRef.current;
  const sparks = sparksRef.current;
  if (!letters || !glyphs || !sparks) return;

  if (!active || !started) {
   letters.visible = false;
   glyphs.visible = false;
   sparks.visible = false;
   sparks.count = 0;
   return;
  }

  const elapsed = (Date.now() - started) / 1000;
  const holdEnd = 7.3;
  const fadeDur = 1.6;
  const fading = Math.max(0, (elapsed - holdEnd) / fadeDur);
  const forming = T.MathUtils.smoothstep(elapsed, 0, 1.35);
  const opacity = T.MathUtils.smoothstep(forming, 0.55, 0.96) * (1 - fading);

  if (fading >= 1) {
   letters.visible = false;
   glyphs.visible = false;
   sparks.visible = false;
   sparks.count = 0;
   return;
  }

  letters.visible = true;
  letters.material.opacity = opacity;
  sparks.visible = true;

  // Stardust swirls inward to form "MERRY CHRISTMAS" and drifts away at the end
  glyphs.visible = forming < 1 || fading > 0;
  if (glyphs.visible) {
   const scatter = 1 - forming + fading * 0.95;
   glyphs.material.opacity = fading > 0
    ? Math.max(0, 1 - fading)
    : Math.min(1, (elapsed + 0.08) * 2.8) * (1 - 0.55 * opacity);
   for (let i = 0; i < lettering.target.length; i += 3) {
    const a = i * 2.399963;
    const spread = 0.28 + ((i * 7) % 29) / 48;
    lettering.animated[i] = lettering.target[i] + Math.cos(a) * scatter * spread;
    lettering.animated[i + 1] = lettering.target[i + 1] + Math.sin(a) * scatter * (spread + 0.09);
    lettering.animated[i + 2] = Math.sin(i * 0.54) * scatter * 0.65;
   }
   glyphs.geometry.attributes.position.needsUpdate = true;
  }

  // Festive firework shell bursts framing the sky message
  if (lastShow.current.started !== started) lastShow.current = { started, idx: -1 };
  let count = 0;
  for (let bIdx = 0; bIdx < skyBursts.length; bIdx++) {
   const b = skyBursts[bIdx];
   const age = elapsed - b.at;
   if (age < 0 || age > 2.2) continue;
   if (bIdx > lastShow.current.idx) {
    lastShow.current.idx = bIdx;
    try { christmasAudio.playBell(bIdx % 6, 0, -24); } catch {}
   }
   const perBurst = 36;
   for (let j = 0; j < perBurst; j++) {
    if (count >= 420) break;
    const ang = (j / perBurst) * Math.PI * 2 + (j % 2) * 0.08 + bIdx * 0.27;
    const ringScale = j % 2 === 0 ? 1.0 : 0.62;
    const rad = (1 - Math.exp(-age * 3.1)) * (5.2 * ringScale + (j % 3) * 0.45);
    const px = b.x + Math.cos(ang) * rad;
    const py = b.y + Math.sin(ang) * rad - age * age * 0.9;
    const pz = b.z + Math.sin(ang * 2) * 0.35;
    const fadeSz = Math.max(0.03, 1 - age / 2.2);
    helper.position.set(px, py, pz);
    helper.rotation.set(0, 0, ang - Math.PI / 2);
    helper.scale.set(0.14 * fadeSz, (0.58 + ringScale * 0.42) * fadeSz, 0.14 * fadeSz);
    helper.updateMatrix();
    sparks.setMatrixAt(count, helper.matrix);
    sparks.setColorAt(count, fireworkColors[(b.col + (j % 5 === 0 ? 1 : 0)) % fireworkColors.length]);
    count++;
   }
  }

  // Dissolving golden embers rising away as text fades
  if (fading > 0) {
   for (let j = 0; j < 44 && count < 420; j++) {
    const px = 38 * (((j * 13) % 71) / 71 - 0.5) + (j % 2 ? 1 : -1) * fading * 3.2;
    const py = 14 * (((j * 19) % 67) / 67 - 0.45) + fading * 7.5;
    const sz = 0.18 * Math.max(0.04, 1 - fading);
    helper.position.set(px, py, 0.4);
    helper.rotation.set(0, 0, 0);
    helper.scale.set(sz, sz, sz);
    helper.updateMatrix();
    sparks.setMatrixAt(count, helper.matrix);
    sparks.setColorAt(count++, goldColor);
   }
  }

  sparks.count = count;
  sparks.instanceMatrix.needsUpdate = true;
  if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;
 });

 // Anchored right in the same village sky above the Grand Christmas Tree & Cathedral spire!
 return (
  <group name="v5:sky:merry-christmas-show" position={[0, 32.5, -30]}>
   <instancedMesh ref={sparksRef} args={[undefined, undefined, 420]} count={0} frustumCulled={false} renderOrder={19}>
    <capsuleGeometry args={[0.45, 1.1, 4, 6]} />
    <meshBasicMaterial fog={false} toneMapped={false} transparent opacity={0.92} blending={T.AdditiveBlending} depthWrite={false} />
   </instancedMesh>
   <points ref={glyphsRef} visible={false} scale={[44, 44 * (ART_H / ART_W), 1]} frustumCulled={false} renderOrder={21}>
    <bufferGeometry>
     <bufferAttribute attach="attributes-position" args={[lettering.animated, 3]} />
    </bufferGeometry>
    <pointsMaterial color="#ffe7a8" size={0.55} sizeAttenuation transparent depthWrite={false} fog={false} toneMapped={false} />
   </points>
   <mesh ref={lettersRef} visible={false} scale={[44, 44 * (ART_H / ART_W), 1]} frustumCulled={false} renderOrder={20}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={texture} depthWrite={false} fog={false} toneMapped={false} transparent opacity={0} />
   </mesh>
  </group>
 );
}
