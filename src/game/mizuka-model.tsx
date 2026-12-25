'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as T from 'three';
import {
 bootColorMap,
 gloveColorMap,
 scarfColorMap,
 type CharacterEmote,
 type ResolvedAvatar,
} from './avatar';
import { SharedCloak, SharedHandheldProp, SharedHeadwear, tintHex } from './wardrobe-accessories';

/** Exact head surface evaluation shared by skin & velvety rear hair shell */
function evalMizukaHeadPoint(v: T.Vector3, inflate = 0) {
 const nx = v.x, ny = v.y, nz = v.z;
 let x = nx * (0.305 + inflate);
 let y = ny * (0.306 + inflate);
 let z = nz * (0.292 + inflate);
 const dCheek = Math.hypot((Math.abs(nx) - 0.56) * 1.35, (ny + 0.24) * 1.45, (nz - 0.62) * 1.25);
 const wCheek = Math.exp(-dCheek * dCheek * 3.8);
 x += Math.sign(nx) * wCheek * 0.02;
 z += wCheek * 0.018;
 v.set(x, y, z);
}

/** Smooth continuous rounded head geometry */
function buildMizukaHeadGeo(): T.BufferGeometry {
 const g = new T.SphereGeometry(1, 44, 34);
 const pos = g.attributes.position as T.BufferAttribute;
 const v = new T.Vector3();
 for (let i = 0; i < pos.count; i++) {
  v.fromBufferAttribute(pos, i);
  evalMizukaHeadPoint(v, 0);
  pos.setXYZ(i, v.x, v.y, v.z);
 }
 g.computeVertexNormals();
 return g;
}

/**
 * High-res velvety matte hair shell hugging full back nape & temples seamlessly.
 * Uses smooth per-triangle centroid threshold (no jagged bald side notches!).
 */
function buildMizukaHairShell(): T.BufferGeometry {
 const g = new T.SphereGeometry(1, 52, 40);
 const pos = g.attributes.position as T.BufferAttribute;
 const idx = g.index!;
 const keep: number[] = [];

 const hairThreshold = (x: number, y: number, z: number) => {
  // Front forehead: curve cleanly below the scalloped bangs crown
  if (z > 0.2) return y > 0.34 - Math.abs(x) * 0.22;
  // Side temples: wrap smoothly DOWN behind the ears down to y = -0.34!
  if (z > -0.18) {
   const t = (z + 0.18) / 0.38; // 0 rear -> 1 front
   return y > -0.34 + t * 0.6;
  }
  // Full rounded rear nape coverage
  return y > -0.82;
 };

 for (let i = 0; i < idx.count; i += 3) {
  const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2);
  const mx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
  const my = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
  const mz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
  if (hairThreshold(mx, my, mz)) keep.push(a, b, c);
 }
 const v = new T.Vector3();
 for (let i = 0; i < pos.count; i++) {
  v.fromBufferAttribute(pos, i);
  evalMizukaHeadPoint(v, 0.015);
  pos.setXYZ(i, v.x, v.y, v.z);
 }
 g.setIndex(keep);
 g.computeVertexNormals();
 return g;
}

/**
 * Rounded-shoulder sweater (gently tapered waist) OR flared winter coat geometry.
 * Classic sweater ends cleanly at local y = -0.11 (world 0.48) above the crisp pleated skirt!
 */
function buildMizukaTorsoGeo(isCoat: boolean): T.BufferGeometry {
 const segs = 36, rows = 16;
 const positions: number[] = [], indices: number[] = [];
 for (let r = 0; r <= rows; r++) {
  const v = r / rows;
  const shoulder = v < 0.24 ? 0.088 + Math.sin((v / 0.24) * (Math.PI / 2)) * 0.105 : 0.193;
  const rad = v < 0.24
   ? shoulder
   : isCoat
   ? 0.193 + (v - 0.24) * 0.175
   : 0.193 - (v - 0.24) * 0.018;
  const y = 0.205 - v * (isCoat ? 0.47 : 0.315);
  for (let s = 0; s <= segs; s++) {
   const a = (s / segs) * Math.PI * 2;
   positions.push(Math.cos(a) * rad, y, Math.sin(a) * rad * 0.92);
  }
 }
 const stride = segs + 1;
 for (let r = 0; r < rows; r++) for (let s = 0; s < segs; s++) {
  const a = r * stride + s;
  indices.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
 }
 const geo = new T.BufferGeometry();
 geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
 geo.setIndex(indices);
 geo.computeVertexNormals();
 return geo;
}

/** Crisp 12-pleat A-line knife/box skirt with real vertex-color radial fold shadows! */
function buildPleatedSkirtGeo(): T.BufferGeometry {
 const segs = 120, rows = 8;
 const positions: number[] = [], colors: number[] = [], indices: number[] = [];
 for (let r = 0; r <= rows; r++) {
  const v = r / rows;
  const baseR = 0.176 + v * 0.132;
  const pleatAmp = 0.005 + v * 0.011;
  const y = 0.135 - v * 0.26;
  for (let s = 0; s <= segs; s++) {
   const a = (s / segs) * Math.PI * 2;
   const wave = Math.sin(a * 12);
   const pleat = Math.sign(wave) * Math.pow(Math.abs(wave), 0.62);
   const rad = baseR + pleat * pleatAmp;
   positions.push(Math.cos(a) * rad, y, Math.sin(a) * rad * 0.95);
   // Real radial fold contrast: deep valleys (0.64) vs bright crisp outer ridges (1.06)!
   const shade = 0.85 + pleat * 0.22 * (0.65 + v * 0.35);
   colors.push(shade, shade * (0.94 + pleat * 0.06), shade * (0.96 + pleat * 0.04));
  }
 }
 const stride = segs + 1;
 for (let r = 0; r < rows; r++) for (let s = 0; s < segs; s++) {
  const a = r * stride + s;
  indices.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
 }
 const geo = new T.BufferGeometry();
 geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
 geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
 geo.setIndex(indices);
 geo.computeVertexNormals();
 return geo;
}

/**
 * Original 3D stylized cartoon character rig: **Mizuka** (V2 turnaround-polished!)
 * - Matte charcoal-espresso rear hair shell + 3 lush scalloped bangs + twin outward-flared swallowtail pigtails
 * - Tall bright oval white sclera eyes (never swallowed by head!) + curved lashes + blinking + warm brows
 * - Visible rounded Peter Pan white collar sitting clearly below the chin
 * - Tapered pink sweater + crisp 12-pleat berry-rose skirt + bare knees + calf socks + red Mary-Janes at y=0
 * - Xmas coat: ribbed cream beanie w/ off-center pom-pom + cranberry coat w/ unclipped thick fur hem +
 *   proud pom-pom buttons + fringed green knit scarf + cream winter leggings + grounded brown boots
 */
export function MizukaModel({
 avatar: a,
 walkSpeed,
 emote = 'none',
 driving = false,
 seated = false,
 jumpOffset,
 scale = 1,
}: {
 avatar: ResolvedAvatar;
 walkSpeed?: RefObject<number>;
 emote?: CharacterEmote;
 driving?: boolean;
 seated?: boolean;
 jumpOffset?: RefObject<number>;
 scale?: number;
}) {
 const headGeo = useMemo(() => buildMizukaHeadGeo(), []);
 const hairGeo = useMemo(() => buildMizukaHairShell(), []);
 const sweaterGeo = useMemo(() => buildMizukaTorsoGeo(false), []);
 const coatGeo = useMemo(() => buildMizukaTorsoGeo(true), []);
 const skirtGeo = useMemo(() => buildPleatedSkirtGeo(), []);

 useEffect(() => () => {
  headGeo.dispose();
  hairGeo.dispose();
  sweaterGeo.dispose();
  coatGeo.dispose();
  skirtGeo.dispose();
 }, [headGeo, hairGeo, sweaterGeo, coatGeo, skirtGeo]);

 const bodyRef = useRef<T.Group>(null);
 const headRef = useRef<T.Group>(null);
 const leftArm = useRef<T.Group>(null);
 const rightArm = useRef<T.Group>(null);
 const leftLeg = useRef<T.Group>(null);
 const rightLeg = useRef<T.Group>(null);
 const eyeL = useRef<T.Group>(null);
 const eyeR = useRef<T.Group>(null);
 const pomRef = useRef<T.Mesh>(null);
 const pigL = useRef<T.Group>(null);
 const pigR = useRef<T.Group>(null);
 const auraRef = useRef<T.Group>(null);
 const wingL = useRef<T.Mesh>(null);
 const wingR = useRef<T.Mesh>(null);
 const phase = useRef(0);
 const smoothSpeed = useRef(0);

 const isXmas = a.outfitStyle === 'santa-suit';
 const isSeated = seated || driving || emote === 'sit';
 const shift = isSeated ? -0.18 : 0;

 const skin = a.skin === '#fde2c8' || !a.skin ? '#f7cca2' : a.skin;
 const hair = a.hair === '#231d32' || !a.hair ? '#2f2827' : a.hair;
 const sweaterColor = isXmas ? '#a61c24' : a.outfit === '#ef4983' ? '#f08ca6' : a.outfit;
 const skirtColor = a.outfit === '#39bdf8' ? '#0284c7' : '#bc3755';
 const scarfColor = isXmas && a.scarf === 'none' ? '#236e3e' : a.scarf === 'none' ? null : scarfColorMap[a.scarf];
 const gloveColor = a.gloves === 'none' ? skin : gloveColorMap[a.gloves];
 const shoeColor = isXmas ? (a.boots === 'default' || a.boots === 'leather' ? '#6b4226' : bootColorMap[a.boots]) : '#b92634';

 useFrame(({ clock }, rawDt) => {
  const dt = Math.min(rawDt, 0.05);
  const t = clock.elapsedTime;
  const rawSpeed = driving || isSeated ? 0 : (walkSpeed?.current ?? 0);
  smoothSpeed.current = T.MathUtils.damp(smoothSpeed.current, rawSpeed, 12, dt);
  const walkAmt = Math.min(1, smoothSpeed.current / 5.0);
  const runAmt = Math.max(0, Math.min(1, (smoothSpeed.current - 5.0) / 3.5));

  if (walkAmt > 0.04) phase.current += dt * (9.2 + runAmt * 5.2);
  else phase.current = T.MathUtils.damp(phase.current, Math.round(phase.current / Math.PI) * Math.PI, 10, dt);
  const s = Math.sin(phase.current);
  const jumpY = jumpOffset?.current ?? (emote === 'jump' ? Math.abs(Math.sin(t * 5.5)) * 0.42 : 0);
  const bob = emote === 'dance' ? Math.abs(Math.sin(t * 7.5)) * 0.12 : emote === 'cheer' || emote === 'laugh' ? Math.abs(Math.sin(t * 8.8)) * 0.09 : walkAmt > 0.04 ? Math.abs(s) * 0.055 : 0.014 * Math.sin(t * 2.4);

  if (bodyRef.current) {
   bodyRef.current.position.y = bob + jumpY;
   bodyRef.current.rotation.x = T.MathUtils.damp(bodyRef.current.rotation.x, emote === 'kneel' ? 0.24 : driving ? 0.08 : walkAmt * 0.08, 11, dt);
   bodyRef.current.rotation.y = emote === 'dance' ? Math.sin(t * 4.5) * 0.36 : walkAmt > 0.04 ? -s * 0.055 * walkAmt : 0;
   bodyRef.current.rotation.z = emote === 'dance' ? Math.sin(t * 3.8) * 0.08 : walkAmt > 0.04 ? s * 0.04 * walkAmt : 0;
  }
  if (headRef.current) {
   headRef.current.rotation.x = emote === 'sip' ? -0.2 : emote === 'laugh' ? -0.08 + Math.sin(t * 7) * 0.04 : 0.02 * Math.sin(t * 2.1);
   headRef.current.rotation.z = emote === 'wave' ? Math.sin(t * 4.5) * 0.07 : emote === 'dance' ? Math.sin(t * 4.2) * 0.09 : 0;
  }

  // Gentle blinking
  const blinking = (t % 4.6) > 4.48;
  if (eyeL.current && eyeR.current) {
   eyeL.current.scale.y = blinking ? 0.08 : 1;
   eyeR.current.scale.y = blinking ? 0.08 : 1;
  }

  // CORRECT outward flare! Three.js +Z rotates -Y toward +X (so left=-0.82 flares OUT left, right=+0.82 flares OUT right!)
  if (pigL.current && pigR.current) {
   const bounce = 0.055 * Math.sin(t * 3.4) + bob * 0.85;
   pigL.current.rotation.z = -0.82 - bounce;
   pigR.current.rotation.z = 0.82 + bounce;
  }
  if (pomRef.current) pomRef.current.position.y = 0.285 + Math.sin(t * 4.2) * 0.016;

  if (leftLeg.current && rightLeg.current) {
   if (emote === 'kneel') { leftLeg.current.rotation.x = -0.82; rightLeg.current.rotation.x = -0.14; }
   else if (isSeated) { leftLeg.current.rotation.x = -1.1; rightLeg.current.rotation.x = -1.1; }
   else {
    leftLeg.current.rotation.x = -s * (0.68 + runAmt * 0.28) * walkAmt;
    rightLeg.current.rotation.x = s * (0.68 + runAmt * 0.28) * walkAmt;
   }
  }
  // Cheerful wider A-pose (~33°!) matching turnaround sheet!
  if (leftArm.current && rightArm.current) {
   if (driving) { leftArm.current.rotation.set(-1.1, 0, -0.2); rightArm.current.rotation.set(-1.1, 0, 0.2); }
   else if (emote === 'wave') { leftArm.current.rotation.set(-0.06, 0, -0.52); rightArm.current.rotation.set(-2.35, 0, 0.38 + Math.sin(t * 10) * 0.38); }
   else if (emote === 'sip') { leftArm.current.rotation.set(-0.08, 0, -0.46); rightArm.current.rotation.set(-1.35, -0.2, 0.42); }
   else if (emote === 'dance') { leftArm.current.rotation.set(-0.7 + Math.sin(t * 7.5) * 0.5, 0, -0.68); rightArm.current.rotation.set(-0.7 - Math.sin(t * 7.5) * 0.5, 0, 0.68); }
   else if (emote === 'cheer' || emote === 'jump' || emote === 'laugh') { leftArm.current.rotation.set(-2.4, 0, -0.42); rightArm.current.rotation.set(-2.4, 0, 0.42); }
   else { leftArm.current.rotation.set(s * 0.56 * walkAmt, 0, -0.56); rightArm.current.rotation.set(a.handheld !== 'none' ? -0.5 : -s * 0.56 * walkAmt, 0, 0.56); }
  }
  if (wingL.current && wingR.current) {
   const flap = 0.18 + Math.sin(t * 4.2) * 0.14;
   wingL.current.rotation.y = -0.4 - flap;
   wingR.current.rotation.y = 0.4 + flap;
  }
  if (auraRef.current) auraRef.current.rotation.y = t * 1.1;
 });

 const happySmileEyes = a.expression === 'grin' || emote === 'laugh' || emote === 'cheer';

 return <group name="character:mizuka" scale={scale}>
  <group ref={bodyRef}>
   {/* Legs, Visible Bare Knees, Calf Socks / Cream Winter Leggings & Flat-Soled Grounded Shoes (y = 0!) */}
   {[-0.105, 0.105].map((x, i) => (
    <group key={x} ref={n => { if (i === 0) leftLeg.current = n; else rightLeg.current = n; }} position={[x, isSeated ? 0.34 : 0.39, isSeated ? 0.08 : 0]}>
     {isXmas ? <>
      <mesh position={[0, -0.145, 0]}><capsuleGeometry args={[0.068, 0.2, 6, 12]} /><meshStandardMaterial color="#f2e6d5" roughness={0.9} /></mesh>
      <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.086, 0.088, 0.065, 14]} /><meshStandardMaterial color="#fffaf2" roughness={0.95} /></mesh>
      <group position={[0, -0.36, 0.04]}>
       <mesh position={[0, -0.02, 0]} scale={[1, 1, 1.32]}><cylinderGeometry args={[0.084, 0.088, 0.024, 14]} /><meshStandardMaterial color="#422615" roughness={0.85} /></mesh>
       <mesh position={[0, 0.036, -0.01]}><cylinderGeometry args={[0.074, 0.084, 0.115, 14]} /><meshStandardMaterial color={shoeColor} roughness={0.55} /></mesh>
       <mesh position={[0, 0.012, 0.01]} scale={[0.96, 0.68, 1.32]}><sphereGeometry args={[0.086, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshStandardMaterial color={shoeColor} roughness={0.5} /></mesh>
      </group>
     </> : <>
      {/* Bare knee/thigh clearly showing below the crisp pleated skirt */}
      <mesh position={[0, -0.09, 0]}><capsuleGeometry args={[0.058, 0.18, 6, 10]} /><meshStandardMaterial color={skin} roughness={0.58} /></mesh>
      <mesh position={[0, -0.255, 0]}><cylinderGeometry args={[0.065, 0.062, 0.17, 14]} /><meshStandardMaterial color="#f8f7f3" roughness={0.84} /></mesh>
      <group position={[0, -0.36, 0.04]}>
       <mesh position={[0, -0.02, 0]} scale={[1, 1, 1.32]}><cylinderGeometry args={[0.078, 0.082, 0.022, 14]} /><meshStandardMaterial color="#d8d4ce" roughness={0.8} /></mesh>
       <mesh position={[0, 0.014, -0.005]} scale={[0.96, 0.68, 1.3]}><sphereGeometry args={[0.084, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshStandardMaterial color={shoeColor} roughness={0.36} /></mesh>
       {/* Distinct crimson top band + white Mary-Jane instep strap */}
       <mesh position={[0, 0.048, -0.002]}><cylinderGeometry args={[0.069, 0.072, 0.018, 14]} /><meshStandardMaterial color="#8e1b26" roughness={0.5} /></mesh>
       <mesh position={[0, 0.036, 0.018]} rotation={[0.18, 0, 0]}><boxGeometry args={[0.156, 0.02, 0.026]} /><meshStandardMaterial color="#f3eee8" roughness={0.72} /></mesh>
      </group>
     </>}
    </group>
   ))}

   {/* Seamless Skin Neck (clearly lifts chin off the Peter Pan collar!) */}
   <mesh position={[0, 0.825 + shift, -0.005]}>
    <cylinderGeometry args={[0.08, 0.092, 0.17, 14]} />
    <meshStandardMaterial color={skin} roughness={0.56} />
   </mesh>

   {/* Rounded-Shoulder Tapered Sweater + Crisp 12-Pleat Skirt OR Cranberry Coat w/ Unclipped Fur Hem! */}
   <group position={[0, 0.59 + shift, 0]}>
    <mesh geometry={isXmas ? coatGeo : sweaterGeo}>
     <meshStandardMaterial color={sweaterColor} roughness={0.7} side={T.DoubleSide} />
    </mesh>
    {isXmas ? <>
     {/* Plush cream fur bottom rim sized OUTSIDE coat bottom (coat X=0.326, Z=0.300 -> torus outer X=0.386, Z=0.355!) */}
     <mesh position={[0, -0.258, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.92, 1]}>
      <torusGeometry args={[0.328, 0.056, 12, 32]} />
      <meshStandardMaterial color="#fffaf2" roughness={0.95} />
     </mesh>
     {/* White fur neckline trim + proud pom-pom buttons clearing coat front! */}
     <mesh position={[0, 0.185, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.145, 0.044, 10, 24]} />
      <meshStandardMaterial color="#fffaf2" roughness={0.95} />
     </mesh>
     <mesh position={[0, 0.035, 0.242]}><sphereGeometry args={[0.046, 10, 8]} /><meshStandardMaterial color="#fffaf2" roughness={0.95} /></mesh>
     <mesh position={[0, -0.09, 0.278]}><sphereGeometry args={[0.046, 10, 8]} /><meshStandardMaterial color="#fffaf2" roughness={0.95} /></mesh>
    </> : <>
     {/* Crisp rounded white double Peter Pan collar sitting CLEARLY below the chin! */}
     {[-1, 1].map(side => (
      <mesh key={'col' + side} position={[side * 0.082, 0.168, 0.125]} rotation={[0.42, side * -0.22, side * -0.32]} scale={[1.25, 0.26, 0.92]}>
       <sphereGeometry args={[0.082, 14, 10]} /><meshStandardMaterial color="#fffaf7" roughness={0.78} />
      </mesh>
     ))}
     <mesh position={[0, 0.182, -0.006]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.114, 0.022, 8, 22]} /><meshStandardMaterial color="#fffaf7" roughness={0.8} /></mesh>
     {/* Crisp small pink button below collar */}
     <mesh position={[0, 0.12, 0.182]}><sphereGeometry args={[0.016, 8, 6]} /><meshStandardMaterial color="#d86884" roughness={0.55} /></mesh>
     {/* Continuous Sculpted 12-Pleat A-Line Knife Skirt (bottom world y = 0.275 -> bare knees show!) */}
     <group position={[0, -0.19, 0]}>
      <mesh geometry={skirtGeo}><meshStandardMaterial color={skirtColor} vertexColors roughness={0.76} side={T.DoubleSide} /></mesh>
     </group>
    </>}
   </group>

   {/* Matched-Color Knit Scarf with soft fringe segments! */}
   {scarfColor && <group position={[0, 0.785 + shift, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.175, 0.052, 10, 24]} /><meshStandardMaterial color={scarfColor} roughness={0.88} /></mesh>
    <mesh position={[0.135, -0.14, 0.195]} rotation={[0.1, 0.12, -0.08]}><boxGeometry args={[0.088, 0.25, 0.044]} /><meshStandardMaterial color={scarfColor} roughness={0.88} /></mesh>
    {[-0.028, 0, 0.028].map(fx => (
     <mesh key={fx} position={[0.148 + fx, -0.285, 0.205]} rotation={[0.1, 0, fx * 2]}>
      <cylinderGeometry args={[0.011, 0.008, 0.068, 6]} /><meshStandardMaterial color={tintHex(scarfColor, 0.66)} roughness={0.92} />
     </mesh>
    ))}
   </group>}
   <SharedCloak cape={a.cape} y={0.71 + shift} />

   {/* Optional Backpack / Wings / Magic Aura */}
   {a.backpack !== 'none' && !isSeated && <group position={[0, 0.6 + shift, -0.26]}>
    <mesh><boxGeometry args={[0.24, 0.28, 0.12]} /><meshStandardMaterial color={a.backpack === 'gift-sack' ? '#9e2a2b' : '#3d5a80'} /></mesh>
   </group>}
   {(a.cape === 'angel-wings' || a.cape === 'frost-wings') && <group position={[0, 0.68 + shift, -0.21]}>
    <mesh ref={wingL} position={[-0.26, 0.04, -0.02]}><boxGeometry args={[0.4, 0.25, 0.05]} /><meshStandardMaterial color={a.cape === 'frost-wings' ? '#bae6fd' : '#fffaf5'} emissive={a.cape === 'frost-wings' ? '#38bdf8' : '#fde68a'} emissiveIntensity={0.35} /></mesh>
    <mesh ref={wingR} position={[0.26, 0.04, -0.02]}><boxGeometry args={[0.4, 0.25, 0.05]} /><meshStandardMaterial color={a.cape === 'frost-wings' ? '#bae6fd' : '#fffaf5'} emissive={a.cape === 'frost-wings' ? '#38bdf8' : '#fde68a'} emissiveIntensity={0.35} /></mesh>
   </group>}
   {a.aura !== 'none' && <group ref={auraRef} position={[0, 0.88 + shift, 0]}>
    {Array.from({ length: 6 }, (_, i) => {
     const ang = (i / 6) * Math.PI * 2;
     const col = a.aura === 'snowflakes' ? '#e0f2fe' : a.aura === 'stars' ? '#fde047' : a.aura === 'hearts' ? '#f472b6' : i % 2 ? '#5eead4' : '#c084fc';
     return <mesh key={i} position={[Math.cos(ang) * 0.86, Math.sin(i * 1.9) * 0.22, Math.sin(ang) * 0.86]}><sphereGeometry args={[0.042, 8, 6]} /><meshBasicMaterial color={col} /></mesh>;
    })}
   </group>}

   {/* HEAD lifted to y = 1.11 so neck + Peter Pan collar breathe cleanly! */}
   <group ref={headRef} position={[0, 1.11 + shift, 0]}>
    <mesh geometry={headGeo}><meshStandardMaterial color={skin} roughness={0.56} /></mesh>
    <mesh geometry={hairGeo}><meshStandardMaterial color={hair} roughness={0.95} metalness={0} envMapIntensity={0.18} side={T.DoubleSide} /></mesh>

    {/* 3 Lush Overlapping Scalloped Front Bangs sweeping warmly toward the brows! */}
    {[-0.142, 0, 0.142].map((bx, bi) => (
     <mesh key={'b' + bi} position={[bx, bi === 1 ? 0.124 : 0.136, 0.238 - Math.abs(bx) * 0.24]} rotation={[0.24, bx * -0.85, bi === 0 ? 0.14 : bi === 2 ? -0.14 : 0]} scale={[1.08, 1.22, 0.52]}>
      <sphereGeometry args={[0.122, 16, 12]} /><meshStandardMaterial color={hair} roughness={0.95} metalness={0} envMapIntensity={0.18} />
     </mesh>
    ))}

    {/* Iconic Low Twin Outward-Flared Swallowtail Pigtails (prominent from front, side, back & plaza!) */}
    {[-1, 1].map((side, idx) => (
     <group key={'pg' + side} ref={idx === 0 ? pigL : pigR} position={[side * 0.312, -0.075, -0.055]} rotation={[0.1, side * -0.14, side * 0.82]}>
      <mesh position={[0, 0.068, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.066, 0.021, 8, 16]} /><meshStandardMaterial color="#f08ca6" roughness={0.65} /></mesh>
      <mesh position={[0, -0.055, 0]} scale={[0.84, 1.22, 0.72]}><sphereGeometry args={[0.124, 16, 12]} /><meshStandardMaterial color={hair} roughness={0.95} metalness={0} envMapIntensity={0.18} /></mesh>
      <mesh position={[side * 0.04, -0.205, 0]} rotation={[0, 0, side * -0.3]}><coneGeometry args={[0.072, 0.2, 12]} /><meshStandardMaterial color={hair} roughness={0.95} metalness={0} envMapIntensity={0.18} /></mesh>
      <mesh position={[side * -0.04, -0.195, 0]} rotation={[0, 0, side * 0.24]}><coneGeometry args={[0.06, 0.16, 12]} /><meshStandardMaterial color={hair} roughness={0.95} metalness={0} envMapIntensity={0.18} /></mesh>
     </group>
    ))}

    {/* Cute Rounded Ears */}
    {[-1, 1].map(side => (
     <mesh key={'ear' + side} position={[side * 0.302, -0.02, -0.015]} scale={[0.55, 0.96, 0.65]}>
      <sphereGeometry args={[0.086, 12, 10]} /><meshStandardMaterial color={skin} roughness={0.56} />
     </mesh>
    ))}

    {/* Graceful Arched Eyebrows standing proudly clear of forehead */}
    {[-0.098, 0.098].map((bx, bi) => (
     <mesh key={'eb' + bi} position={[bx, 0.132, 0.27]} rotation={[0.12, bi === 0 ? -0.18 : 0.18, 0]}>
      <torusGeometry args={[0.052, 0.007, 6, 14, Math.PI]} /><meshStandardMaterial color="#1d181b" roughness={0.8} />
     </mesh>
    ))}

    {/* Tall Bright Oval Eyes (pushed cleanly proud of head mesh so white sclera shines!) */}
    {[-0.096, 0.096].map((ex, ei) => happySmileEyes ? (
     <mesh key={'he' + ei} position={[ex, 0.02, 0.288]} rotation={[0.06, ei === 0 ? -0.16 : 0.16, 0]}>
      <torusGeometry args={[0.052, 0.012, 8, 16, Math.PI]} /><meshStandardMaterial color="#1b1517" />
     </mesh>
    ) : (
     <group key={'oe' + ei} ref={ei === 0 ? eyeL : eyeR} position={[ex, 0.018, 0.284]} rotation={[0, ei === 0 ? -0.14 : 0.14, 0]}>
      {/* Tall crisp vertical-oval white sclera */}
      <mesh scale={[0.88, 1.48, 0.34]}><sphereGeometry args={[0.074, 16, 14]} /><meshStandardMaterial color="#ffffff" roughness={0.14} /></mesh>
      {/* Large warm-black oval pupil */}
      <mesh position={[0, -0.005, 0.024]} scale={[0.56, 1.06, 0.26]}><sphereGeometry args={[0.056, 14, 12]} /><meshStandardMaterial color="#1d1517" roughness={0.1} /></mesh>
      {/* Crisp white glint */}
      <mesh position={[-0.014, 0.028, 0.038]}><sphereGeometry args={[0.016, 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>
      {/* Delicate thin upper lash */}
      <mesh position={[0, 0.076, 0.018]}><torusGeometry args={[0.062, 0.006, 6, 14, Math.PI]} /><meshStandardMaterial color="#1b1517" /></mesh>
     </group>
    ))}

    {/* Soft Button Nose proud of face contour */}
    <mesh position={[0, -0.05, 0.298]} scale={[0.92, 0.85, 1.12]}><sphereGeometry args={[0.028, 10, 8]} /><meshStandardMaterial color={skin} roughness={0.54} /></mesh>

    {/* Subtle Rosy Cheeks */}
    {[-0.175, 0.175].map(cx => (
     <mesh key={'ch' + cx} position={[cx, -0.058, 0.244]} scale={[1.15, 0.68, 0.35]}><sphereGeometry args={[0.044, 8, 6]} /><meshStandardMaterial color="#f68aa0" transparent opacity={0.42} /></mesh>
    ))}

    {/* Mouth: Surprised O, Open Happy D-Laugh, OR delicate sweet smile */}
    {a.expression === 'surprised' ? (
     <mesh position={[0, -0.128, 0.278]} scale={[0.72, 1.0, 0.32]}><sphereGeometry args={[0.044, 12, 10]} /><meshStandardMaterial color="#8c323a" /></mesh>
    ) : happySmileEyes ? (
     <group position={[0, -0.122, 0.278]}>
      <mesh scale={[1.08, 0.86, 0.28]}><sphereGeometry args={[0.056, 12, 10]} /><meshStandardMaterial color="#8c323a" /></mesh>
      <mesh position={[0, -0.018, 0.012]} scale={[0.8, 0.52, 0.24]}><sphereGeometry args={[0.044, 10, 8]} /><meshStandardMaterial color="#ea7d86" /></mesh>
     </group>
    ) : (
     <mesh position={[0, -0.114, 0.278]} rotation={[0.08, 0, Math.PI]}><torusGeometry args={[0.036, 0.006, 8, 16, Math.PI]} /><meshStandardMaterial color="#8f4a44" roughness={0.65} /></mesh>
    )}

    {/* Cream Ribbed Chunky Knit Beanie tilted slightly back so bangs clear cleanly + off-center pom-pom! */}
    {isXmas && <group position={[0, 0.228, -0.038]} rotation={[-0.22, 0, 0]}>
     <mesh><sphereGeometry args={[0.328, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} /><meshStandardMaterial color="#f5ebd8" roughness={0.96} /></mesh>
     <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.312, 0.06, 12, 26]} /><meshStandardMaterial color="#eadcc3" roughness={0.96} /></mesh>
     {/* Subtle chunky vertical knit ribs around the cuff */}
     {Array.from({ length: 14 }, (_, ri) => {
      const ra = (ri / 14) * Math.PI * 2;
      return <mesh key={ri} position={[Math.cos(ra) * 0.324, 0.012, Math.sin(ra) * 0.324]} rotation={[0, -ra, 0]}>
       <boxGeometry args={[0.028, 0.105, 0.05]} /><meshStandardMaterial color="#d2c0a2" roughness={0.96} />
      </mesh>;
     })}
     <mesh ref={pomRef} position={[0.19, 0.285, -0.08]}><sphereGeometry args={[0.105, 14, 12]} /><meshStandardMaterial color="#fffaf2" roughness={0.96} /></mesh>
    </group>}

    {/* Optional Glasses / Santa Hat / Antlers */}
    {a.glasses !== 'none' && <group position={[0, 0.02, 0.305]}>
     {[-0.096, 0.096].map((gx, gi) => <mesh key={gi} position={[gx, 0, 0]}><torusGeometry args={[0.078, 0.009, 8, 16]} /><meshStandardMaterial color={a.glasses === 'gold' ? '#f4c95d' : '#1a1a2e'} metalness={0.75} /></mesh>)}
    </group>}
    {/* Shared Headwear (beanie, earmuffs, elf, top-hat, cap, crown) */}
    {!isXmas && <SharedHeadwear hat={a.hat} crownY={0.235} radiusScale={0.98} />}

    {!isXmas && a.hat === 'santa' && <group position={[0, 0.25, -0.03]} rotation={[-0.1, 0, 0]}>
     <mesh><cylinderGeometry args={[0.31, 0.33, 0.08, 18]} /><meshStandardMaterial color="#fffaf5" roughness={0.95} /></mesh>
     <mesh position={[0.02, 0.2, -0.04]} rotation={[-0.25, 0, 0.22]}><coneGeometry args={[0.26, 0.42, 16]} /><meshStandardMaterial color="#c82333" roughness={0.75} /></mesh>
     <mesh position={[0.16, 0.33, -0.14]}><sphereGeometry args={[0.078, 12, 10]} /><meshStandardMaterial color="#fffaf5" roughness={0.95} /></mesh>
    </group>}
    {a.hat === 'antlers' && <group position={[0, 0.28, 0]}>
     {[-1, 1].map(side => <group key={side} position={[side * 0.16, 0, 0]} rotation={[0, 0, side * -0.45]}>
      <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.022, 0.032, 0.34, 8]} /><meshStandardMaterial color="#6c4a32" /></mesh>
      <mesh position={[side * 0.08, 0.23, 0]} rotation={[0, 0, side * -0.7]}><cylinderGeometry args={[0.015, 0.02, 0.16, 6]} /><meshStandardMaterial color="#6c4a32" /></mesh>
     </group>)}
    </group>}
   </group>

   {/* Slimmer Cheerful A-Pose Arms with Rounded Shoulders & Crisp Readable 5-Finger Hands! */}
   {[[-0.198, leftArm, -1], [0.198, rightArm, 1]].map(([ax, ref, side]) => (
    <group key={side as number} ref={ref as RefObject<T.Group>} position={[ax as number, 0.72 + shift, 0]}>
     <mesh><sphereGeometry args={[0.064, 10, 8]} /><meshStandardMaterial color={sweaterColor} roughness={0.7} /></mesh>
     <mesh position={[0, -0.12, 0]}><capsuleGeometry args={[0.052, 0.19, 6, 10]} /><meshStandardMaterial color={sweaterColor} roughness={0.7} /></mesh>
     {isXmas && <mesh position={[0, -0.225, 0]}><cylinderGeometry args={[0.074, 0.074, 0.055, 12]} /><meshStandardMaterial color="#fffaf2" roughness={0.95} /></mesh>}
     <group position={[0, -0.282, 0.008]}>
      <mesh><sphereGeometry args={[0.068, 12, 10]} /><meshStandardMaterial color={gloveColor} roughness={0.62} /></mesh>
      {[-0.044, -0.016, 0.016, 0.044].map((fx, fi) => (
       <mesh key={fi} position={[fx, -0.066, 0]} rotation={[0, 0, fx * 5.2]}><capsuleGeometry args={[0.014, 0.045, 4, 6]} /><meshStandardMaterial color={gloveColor} roughness={0.62} /></mesh>
      ))}
      <mesh position={[-(side as number) * 0.058, -0.02, 0.032]} rotation={[0.32, 0, (side as number) * 0.9]}><capsuleGeometry args={[0.015, 0.04, 4, 6]} /><meshStandardMaterial color={gloveColor} roughness={0.62} /></mesh>
     </group>
     {(side as number) === 1 && !driving && <SharedHandheldProp handheld={a.handheld} pos={[0.04, -0.26, 0.14]} />}
    </group>
   ))}
  </group>
 </group>;
}
