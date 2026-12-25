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

/**
 * Exact smooth sculpted head surface for sinChinu (shared by skin, hair shell,
 * AND surface-normal-projected facial features so ZERO Z-occlusion ever happens!).
 */
function deformHeadPoint(v: T.Vector3, inflate = 0) {
 const nx = v.x, ny = v.y, nz = v.z;
 let x = nx * (0.345 + inflate);
 let y = ny * (0.305 + inflate);
 let z = nz * (0.315 + inflate);

 // Iconic plump lower-left sweeping cheek (smooth Gaussian — never a potato snout!)
 const dCheekL = Math.hypot((nx + 0.62) * 1.05, (ny + 0.24) * 1.25, (nz - 0.42) * 1.0);
 const wCheekL = Math.exp(-dCheekL * dCheekL * 2.2);
 x -= wCheekL * 0.125;
 z += wCheekL * 0.092;
 y -= wCheekL * 0.018;

 // Gentle balancing fullness on lower-right cheek
 const dCheekR = Math.hypot((nx - 0.46) * 1.25, (ny + 0.28) * 1.4, (nz - 0.55) * 1.15);
 const wCheekR = Math.exp(-dCheekR * dCheekR * 3.6);
 x += wCheekR * 0.022;
 z += wCheekR * 0.024;

 // Soft chin tuck into neck
 if (ny < -0.55) {
  y += (ny + 0.55) * -0.022;
 }
 v.set(x, y, z);
}

/**
 * Compute exact point + outward unit normal + orientation Euler/Quaternion on the
 * deformed head surface from a spherical direction `(dx, dy, dz)`.
 */
function sampleHeadSurface(dx: number, dy: number, dz: number, lift = 0) {
 const dir = new T.Vector3(dx, dy, dz).normalize();
 const p = dir.clone();
 deformHeadPoint(p, 0);

 const eps = 0.008;
 const upRef = Math.abs(dir.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
 const t1 = new T.Vector3().crossVectors(upRef, dir).normalize();
 const t2 = new T.Vector3().crossVectors(dir, t1).normalize();

 const p1 = dir.clone().addScaledVector(t1, eps).normalize();
 deformHeadPoint(p1, 0);
 const p2 = dir.clone().addScaledVector(t2, eps).normalize();
 deformHeadPoint(p2, 0);

 const normal = new T.Vector3().crossVectors(p1.sub(p), p2.sub(p)).normalize();
 if (normal.dot(dir) < 0) normal.negate();

 const pos = p.addScaledVector(normal, lift);
 const quat = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), normal);
 return { pos: [pos.x, pos.y, pos.z] as [number, number, number], quat };
}

function buildSculptedHeadGeo(): T.BufferGeometry {
 const g = new T.SphereGeometry(1, 48, 36);
 const pos = g.attributes.position as T.BufferAttribute;
 const v = new T.Vector3();
 for (let i = 0; i < pos.count; i++) {
  v.fromBufferAttribute(pos, i);
  deformHeadPoint(v, 0);
  pos.setXYZ(i, v.x, v.y, v.z);
 }
 g.computeVertexNormals();
 return g;
}

/** Smooth analytic hairline boundary threshold across forehead, temples, sideburns & nape */
function hairlineY(x: number, z: number): number {
 // Forehead: sits cleanly above thick eyebrows, curving down smoothly at temples
 if (z >= 0.14) {
  const brow = 0.44 - Math.pow(Math.min(1, Math.abs(x)), 1.6) * 0.24;
  return brow;
 }
 // Sides behind temples & ears: sweeps smoothly down without ear-notch gaps!
 if (z >= -0.22) {
  const t = (z + 0.22) / 0.36; // 0 rear -> 1 front
  return -0.78 + Math.pow(t, 1.35) * 1.1;
 }
 // Full rounded rear nape coverage
 return -0.78;
}

/**
 * Smooth high-res velvety matte-black hair cap shell hugging 0.011m proud of head.
 * Snaps boundary vertices directly onto `hairlineY(x, z)` so there is ZERO sawtooth stepping!
 */
function buildHairCapGeo(): T.BufferGeometry {
 const base = new T.SphereGeometry(1, 64, 48);
 const srcPos = base.attributes.position as T.BufferAttribute;
 const srcIdx = base.index!;
 const keep: number[] = [];

 const inHair = (i: number) => {
  const x = srcPos.getX(i), y = srcPos.getY(i), z = srcPos.getZ(i);
  return y >= hairlineY(x, z);
 };

 // Snap vertices slightly outside boundary UP onto hairlineY for a razor-smooth curve!
 const v = new T.Vector3();
 const isBoundary = new Uint8Array(srcPos.count);
 for (let i = 0; i < srcIdx.count; i += 3) {
  const a = srcIdx.getX(i), b = srcIdx.getX(i + 1), c = srcIdx.getX(i + 2);
  const ha = inHair(a), hb = inHair(b), hc = inHair(c);
  if (ha || hb || hc) {
   keep.push(a, b, c);
   if (!ha) isBoundary[a] = 1;
   if (!hb) isBoundary[b] = 1;
   if (!hc) isBoundary[c] = 1;
  }
 }

 for (let i = 0; i < srcPos.count; i++) {
  v.fromBufferAttribute(srcPos, i);
  if (isBoundary[i]) {
   const targetY = T.MathUtils.clamp(hairlineY(v.x, v.z), -0.98, 0.98);
   const remR = Math.sqrt(Math.max(0.001, 1 - targetY * targetY));
   const curXZ = Math.hypot(v.x, v.z) || 1;
   v.set((v.x / curXZ) * remR, targetY, (v.z / curXZ) * remR);
  }
  deformHeadPoint(v, 0.011);
  srcPos.setXYZ(i, v.x, v.y, v.z);
 }
 base.setIndex(keep);
 base.computeVertexNormals();
 return base;
}

/**
 * Rounded-shoulder torso Lathe geometry (broad deep 5-scallop wavy hem on Classic,
 * smooth contoured jacket/hoodie hem on Orange & Xmas!).
 */
function buildTorsoGeo(wavyHem: boolean): T.BufferGeometry {
 const segs = 40;
 const rows = 14;
 const positions: number[] = [];
 const indices: number[] = [];

 for (let r = 0; r <= rows; r++) {
  const v = r / rows;
  const profileR = v < 0.18
   ? 0.095 + Math.sin((v / 0.18) * (Math.PI / 2)) * 0.132
   : 0.227 + (v - 0.18) * 0.068;
  const baseY = 0.20 - v * 0.37;

  for (let s = 0; s <= segs; s++) {
   const theta = (s / segs) * Math.PI * 2;
   const waveAmt = wavyHem ? Math.max(0, (v - 0.68) / 0.32) : 0;
   const wave = Math.sin(theta * 5) * waveAmt;
   const rad = profileR + wave * 0.016;
   const y = baseY - wave * 0.03;
   positions.push(Math.cos(theta) * rad, y, Math.sin(theta) * rad * 0.92);
  }
 }

 const stride = segs + 1;
 for (let r = 0; r < rows; r++) {
  for (let s = 0; s < segs; s++) {
   const a = r * stride + s;
   indices.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
  }
 }

 const geo = new T.BufferGeometry();
 geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
 geo.setIndex(indices);
 geo.computeVertexNormals();
 return geo;
}

/**
 * Original 3D stylized cartoon character rig: **sinChinu** (V3 turnaround-polished!)
 * - Exact surface-normal-projected facial features (zero Z-occlusion / eye mismatch!)
 * - Pronounced signature plump lower-left cheek contour
 * - Razor-smooth matte-black hairline edge wrapping full back nape
 * - Squat toddler proportions (short neck, low head, chunky ears, plump shoes)
 * - Slouchy floppy Christmas Santa hat hugging crown + fringed scarf tail
 * - Proper Orange Hoodie (visible draped hood, slim drawstrings, flat kangaroo pocket, ribbed hem)
 */
export function SinChinuModel({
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
 const headGeo = useMemo(() => buildSculptedHeadGeo(), []);
 const hairGeo = useMemo(() => buildHairCapGeo(), []);
 const wavyTorsoGeo = useMemo(() => buildTorsoGeo(true), []);
 const smoothTorsoGeo = useMemo(() => buildTorsoGeo(false), []);

 // Mathematically flush surface-projected anchors for EVERY facial feature!
 const faceAnchors = useMemo(() => ({
  eyeL: sampleHeadSurface(-0.27, 0.04, 0.96, 0.004),
  eyeR: sampleHeadSurface(0.28, 0.04, 0.96, 0.004),
  lidL: sampleHeadSurface(-0.27, 0.24, 0.93, 0.006),
  lidR: sampleHeadSurface(0.28, 0.24, 0.93, 0.006),
  browL: sampleHeadSurface(-0.28, 0.34, 0.9, 0.008),
  browR: sampleHeadSurface(0.28, 0.34, 0.9, 0.008),
  mouth: sampleHeadSurface(-0.14, -0.44, 0.88, 0.004),
  grin: sampleHeadSurface(-0.04, -0.44, 0.89, 0.006),
 }), []);

 useEffect(() => () => {
  headGeo.dispose();
  hairGeo.dispose();
  wavyTorsoGeo.dispose();
  smoothTorsoGeo.dispose();
 }, [headGeo, hairGeo, wavyTorsoGeo, smoothTorsoGeo]);

 const bodyRef = useRef<T.Group>(null);
 const headRef = useRef<T.Group>(null);
 const leftArm = useRef<T.Group>(null);
 const rightArm = useRef<T.Group>(null);
 const leftLeg = useRef<T.Group>(null);
 const rightLeg = useRef<T.Group>(null);
 const browL = useRef<T.Group>(null);
 const browR = useRef<T.Group>(null);
 const eyeL = useRef<T.Group>(null);
 const eyeR = useRef<T.Group>(null);
 const mouthRef = useRef<T.Group>(null);
 const pomRef = useRef<T.Mesh>(null);
 const auraRef = useRef<T.Group>(null);
 const wingL = useRef<T.Mesh>(null);
 const wingR = useRef<T.Mesh>(null);
 const phase = useRef(0);
 const smoothSpeed = useRef(0);

 const isXmas = a.outfitStyle === 'santa-suit';
 const isOrange = !isXmas && a.outfit === '#ff943d';
 const isSeated = seated || driving || emote === 'sit';
 const shift = isSeated ? -0.18 : 0;

 const skin = a.skin || '#f9c79b';
 const hair = a.hair || '#1e1a1f';
 const shirtColor = isXmas ? '#d3232a' : isOrange ? '#ff8b2e' : a.outfit === '#c82333' ? '#d42c2a' : a.outfit;
 const shortsColor = isXmas ? '#d3232a' : isOrange ? '#149a9b' : '#f7dc4f';
 const shoeColor = isXmas
  ? (a.boots === 'default' ? '#24663c' : bootColorMap[a.boots])
  : isOrange
  ? '#38bdf8'
  : a.boots === 'default' || a.boots === 'gold'
  ? '#f5d22e'
  : bootColorMap[a.boots];
 const midsoleColor = isXmas ? '#183f26' : isOrange ? '#f8fafc' : '#eedc7a';
 const scarfColor = isXmas && a.scarf === 'none' ? '#236e3e' : a.scarf === 'none' ? null : scarfColorMap[a.scarf];
 const gloveColor = a.gloves === 'none' ? skin : gloveColorMap[a.gloves];

 useFrame(({ clock }, rawDt) => {
  const dt = Math.min(rawDt, 0.05);
  const t = clock.elapsedTime;
  const rawSpeed = driving || isSeated ? 0 : (walkSpeed?.current ?? 0);
  smoothSpeed.current = T.MathUtils.damp(smoothSpeed.current, rawSpeed, 12, dt);
  const walkAmt = Math.min(1, smoothSpeed.current / 5.0);
  const runAmt = Math.max(0, Math.min(1, (smoothSpeed.current - 5.0) / 3.5));

  if (walkAmt > 0.04) phase.current += dt * (10.5 + runAmt * 6.5);
  else phase.current = T.MathUtils.damp(phase.current, Math.round(phase.current / Math.PI) * Math.PI, 10, dt);

  const s = Math.sin(phase.current);
  const jumpY = jumpOffset?.current ?? (emote === 'jump' ? Math.abs(Math.sin(t * 6.0)) * 0.48 : 0);

  const idleQuirk = Math.sin(t * 0.72) > 0.92;
  const bob = emote === 'dance'
   ? Math.abs(Math.sin(t * 8.4)) * 0.14
   : emote === 'laugh' || emote === 'cheer'
   ? Math.abs(Math.sin(t * 10.5)) * 0.11
   : walkAmt > 0.04
   ? Math.abs(s) * 0.088 * (1 + runAmt * 0.5)
   : 0.014 * Math.sin(t * 2.5);

  if (bodyRef.current) {
   bodyRef.current.position.y = bob + jumpY;
   bodyRef.current.rotation.x = T.MathUtils.damp(bodyRef.current.rotation.x, emote === 'kneel' ? 0.24 : driving ? 0.1 : walkAmt * (0.14 + runAmt * 0.12), 11, dt);
   bodyRef.current.rotation.y = emote === 'dance' ? Math.sin(t * 5.2) * 0.5 : walkAmt > 0.04 ? -s * 0.1 * walkAmt : 0;
   bodyRef.current.rotation.z = emote === 'dance' ? Math.sin(t * 4.4) * 0.12 : walkAmt > 0.04 ? s * 0.07 * walkAmt : 0;
  }

  if (headRef.current) {
   const sleepyNod = isSeated && Math.sin(t * 0.65) > 0.3 ? Math.sin(t * 1.4) * 0.1 + 0.07 : 0;
   headRef.current.rotation.x = emote === 'sip' ? -0.22 : emote === 'laugh' ? -0.12 + Math.sin(t * 11) * 0.06 : sleepyNod + (idleQuirk ? 0.06 : 0);
   headRef.current.rotation.z = emote === 'dance' ? Math.sin(t * 4.5) * 0.1 : emote === 'wave' ? Math.sin(t * 5) * 0.08 : idleQuirk ? Math.sin(t * 3.5) * 0.06 : Math.sin(t * 1.3) * 0.02;
  }

  // Animated mischievous eyebrow wiggle relative to normal-projected anchor!
  const wiggle = idleQuirk || emote === 'laugh' || emote === 'dance' ? Math.abs(Math.sin(t * 12)) * 0.024 : Math.max(0, Math.sin(t * 2.1)) * 0.008;
  if (browL.current && browR.current) {
   browL.current.position.y = faceAnchors.browL.pos[1] + wiggle + (emote === 'cheer' ? 0.016 : 0);
   browR.current.position.y = faceAnchors.browR.pos[1] + wiggle * 0.8 + (emote === 'cheer' ? 0.016 : 0);
  }

  // Blink / Wink
  const blinking = (t % 4.3) > 4.18;
  const winking = a.expression === 'wink' || emote === 'wave';
  if (eyeL.current && eyeR.current) {
   eyeL.current.scale.y = blinking ? 0.1 : 1;
   eyeR.current.scale.y = blinking || winking ? 0.1 : 1;
  }

  // Expressive mouth scaling
  if (mouthRef.current) {
   const talkScale = emote === 'laugh' || emote === 'cheer' ? 1.16 + Math.abs(Math.sin(t * 11)) * 0.2 : emote === 'sip' ? 0.65 : 1 + Math.sin(t * 2.4) * 0.04;
   mouthRef.current.scale.set(talkScale, talkScale, 1);
  }

  if (pomRef.current) {
   pomRef.current.position.y = 0.21 + Math.abs(bob) * 0.35 + Math.sin(t * 4.5) * 0.018;
   pomRef.current.position.x = 0.31 + (walkAmt > 0.04 ? s * 0.03 : 0);
  }

  if (leftLeg.current && rightLeg.current) {
   if (emote === 'kneel') {
    leftLeg.current.rotation.x = -0.8;
    rightLeg.current.rotation.x = -0.14;
   } else if (isSeated) {
    leftLeg.current.rotation.x = -1.1;
    rightLeg.current.rotation.x = -1.1;
   } else {
    leftLeg.current.rotation.x = -s * (0.85 + runAmt * 0.35) * walkAmt;
    rightLeg.current.rotation.x = s * (0.85 + runAmt * 0.35) * walkAmt;
    leftLeg.current.position.y = 0.37 + Math.max(0, -s) * 0.1 * walkAmt;
    rightLeg.current.position.y = 0.37 + Math.max(0, s) * 0.1 * walkAmt;
   }
  }

  if (leftArm.current && rightArm.current) {
   if (driving) {
    leftArm.current.rotation.set(-1.1, 0, -0.22);
    rightArm.current.rotation.set(-1.1, 0, 0.22);
   } else if (emote === 'wave') {
    leftArm.current.rotation.set(-0.06, 0, -0.22);
    rightArm.current.rotation.set(-2.45, 0, 0.32 + Math.sin(t * 12) * 0.38);
   } else if (emote === 'sip') {
    leftArm.current.rotation.set(-0.08, 0, -0.2);
    rightArm.current.rotation.set(-1.36, -0.2, 0.42);
   } else if (emote === 'dance') {
    leftArm.current.rotation.set(-0.65 + Math.sin(t * 9) * 0.65, 0, -0.72 + Math.cos(t * 9) * 0.32);
    rightArm.current.rotation.set(-0.65 - Math.sin(t * 9) * 0.65, 0, 0.72 - Math.cos(t * 9) * 0.32);
   } else if (emote === 'cheer' || emote === 'jump' || emote === 'laugh') {
    leftArm.current.rotation.set(-2.5, 0, -0.38 + Math.sin(t * 10) * 0.16);
    rightArm.current.rotation.set(-2.5, 0, 0.38 - Math.sin(t * 10) * 0.16);
   } else {
    leftArm.current.rotation.set(-0.06 + s * 0.78 * walkAmt, 0, -0.28 - walkAmt * 0.2);
    rightArm.current.rotation.set(a.handheld !== 'none' ? -0.5 : -0.06 - s * 0.78 * walkAmt, 0, 0.28 + walkAmt * 0.2);
   }
  }

  if (wingL.current && wingR.current) {
   const flap = 0.18 + Math.sin(t * 4.2) * 0.14;
   wingL.current.rotation.y = -0.4 - flap;
   wingR.current.rotation.y = 0.4 + flap;
  }
  if (auraRef.current) auraRef.current.rotation.y = t * 1.1;
 });

 return <group name="character:sinchinu" scale={scale}>
  <group ref={bodyRef}>
   {/* Legs, Crisp Shorts, Calves, Ankle Socks & Plump Grounded Shoes at y = 0! */}
   {[-0.115, 0.115].map((x, i) => (
    <group
     key={x}
     ref={n => { if (i === 0) leftLeg.current = n; else rightLeg.current = n; }}
     position={[x, isSeated ? 0.32 : 0.37, isSeated ? 0.1 : 0]}
    >
     <mesh position={[0, -0.055, 0]}><cylinderGeometry args={[0.108, 0.122, 0.19, 14]} /><meshStandardMaterial color={shortsColor} roughness={0.65} /></mesh>
     {isXmas && <mesh position={[0, -0.148, 0]}><cylinderGeometry args={[0.126, 0.126, 0.045, 14]} /><meshStandardMaterial color="#fffaf5" roughness={0.94} /></mesh>}
     <mesh position={[0, -0.19, 0]}><capsuleGeometry args={[0.058, 0.12, 6, 10]} /><meshStandardMaterial color={isXmas ? '#d3232a' : skin} roughness={0.62} /></mesh>
     <mesh position={[0, -0.285, 0]}><cylinderGeometry args={[0.068, 0.066, 0.085, 12]} /><meshStandardMaterial color={isXmas ? '#fffaf5' : '#f8f7f3'} roughness={0.84} /></mesh>
     <group position={[0, -0.34, 0.042]}>
      <mesh position={[0, -0.02, 0]} scale={[1.0, 1.0, 1.36]}>
       <cylinderGeometry args={[0.086, 0.09, 0.024, 14]} />
       <meshStandardMaterial color={midsoleColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.018, -0.005]} scale={[0.98, 0.78, 1.3]}>
       <sphereGeometry args={[0.09, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
       <meshStandardMaterial color={shoeColor} roughness={0.44} />
      </mesh>
     </group>
    </group>
   ))}

   {/* Squat Toddler Neck tucked cleanly under lowered oversized head */}
   <mesh position={[0, 0.77 + shift, -0.005]}>
    <cylinderGeometry args={[0.108, 0.122, 0.13, 14]} />
    <meshStandardMaterial color={skin} roughness={0.56} />
   </mesh>

   {/* Rounded-Shoulder Torso */}
   <group position={[0, 0.59 + shift, 0]}>
    <mesh geometry={(!isXmas && !isOrange) ? wavyTorsoGeo : smoothTorsoGeo}>
     <meshStandardMaterial color={shirtColor} roughness={0.62} side={T.DoubleSide} />
    </mesh>
    <mesh position={[0, -0.185, 0]}>
     <cylinderGeometry args={[0.23, 0.242, 0.11, 18]} />
     <meshStandardMaterial color={shortsColor} roughness={0.66} />
    </mesh>
    <mesh position={[0, 0.195, -0.005]} rotation={[Math.PI / 2, 0, 0]}>
     <torusGeometry args={[0.105, 0.018, 6, 16]} />
     <meshStandardMaterial color={isXmas ? '#fffaf5' : isOrange ? '#ea7820' : '#a81e1c'} roughness={0.78} />
    </mesh>

    {/* Refined Orange Hoodie: visibly draped hood, slim drawstrings, ribbed waist & flat kangaroo pocket */}
    {isOrange && <>
     <mesh position={[0, 0.215, -0.138]} rotation={[0.42, 0, 0]} scale={[1.18, 0.76, 0.92]}>
      <torusGeometry args={[0.155, 0.068, 12, 22]} />
      <meshStandardMaterial color="#f07e24" roughness={0.78} />
     </mesh>
     {[-0.036, 0.036].map(dx => (
      <mesh key={dx} position={[dx, 0.105, 0.222]} rotation={[0.12, 0, dx * 0.4]}>
       <capsuleGeometry args={[0.008, 0.12, 4, 6]} />
       <meshStandardMaterial color="#fffaf5" roughness={0.85} />
      </mesh>
     ))}
     <mesh position={[0, -0.155, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.258, 0.032, 8, 24]} />
      <meshStandardMaterial color="#d66816" roughness={0.82} />
     </mesh>
     <mesh position={[0, -0.065, 0.244]} scale={[1.12, 0.56, 0.22]}>
      <sphereGeometry args={[0.115, 14, 10]} />
      <meshStandardMaterial color="#e06f18" roughness={0.74} />
     </mesh>
    </>}

    {/* Christmas Santa Jacket fur trim & twin fluffy pom-pom buttons */}
    {isXmas && <>
     <mesh position={[0, -0.165, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.268, 0.05, 8, 24]} /><meshStandardMaterial color="#fffaf5" roughness={0.95} /></mesh>
     <mesh position={[0, 0.185, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.145, 0.046, 8, 22]} /><meshStandardMaterial color="#fffaf5" roughness={0.95} /></mesh>
     <mesh position={[0, 0.04, 0.245]}><sphereGeometry args={[0.048, 10, 8]} /><meshStandardMaterial color="#fffaf5" roughness={0.95} /></mesh>
     <mesh position={[0, -0.075, 0.262]}><sphereGeometry args={[0.048, 10, 8]} /><meshStandardMaterial color="#fffaf5" roughness={0.95} /></mesh>
    </>}
   </group>

   {/* Forest-Green or Matched-Color Winter Knit Scarf with soft fringe tassels */}
   {scarfColor && <group position={[0, 0.755 + shift, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.185, 0.052, 10, 22]} /><meshStandardMaterial color={scarfColor} roughness={0.86} /></mesh>
    <mesh position={[0.15, -0.12, 0.235]} rotation={[0.12, 0.08, -0.14]}><boxGeometry args={[0.094, 0.23, 0.048]} /><meshStandardMaterial color={scarfColor} roughness={0.86} /></mesh>
    {[-0.034, 0, 0.034].map(fx => (
     <mesh key={fx} position={[0.165 + fx, -0.268, 0.252]} rotation={[0.12, 0, fx * 2.5]}>
      <cylinderGeometry args={[0.014, 0.01, 0.082, 6]} /><meshStandardMaterial color={tintHex(scarfColor, 0.6)} roughness={0.92} />
     </mesh>
    ))}
   </group>}
   <SharedCloak cape={a.cape} y={0.7 + shift} />

   {/* Optional Backpack / Wings / Magic Aura */}
   {a.backpack !== 'none' && !isSeated && <group position={[0, 0.6 + shift, -0.28]}>
    {a.backpack === 'gift-sack' && <><mesh><sphereGeometry args={[0.21, 12, 10]} /><meshStandardMaterial color="#9e2a2b" roughness={0.85} /></mesh><mesh position={[0, 0.19, 0]}><cylinderGeometry args={[0.075, 0.105, 0.09, 8]} /><meshStandardMaterial color="#f4c95d" /></mesh></>}
    {a.backpack === 'candy-pack' && <mesh><boxGeometry args={[0.25, 0.28, 0.13]} /><meshStandardMaterial color="#ef4983" roughness={0.55} /></mesh>}
    {a.backpack === 'star-pack' && <mesh><boxGeometry args={[0.25, 0.28, 0.13]} /><meshStandardMaterial color="#3d5a80" roughness={0.5} /></mesh>}
    {a.backpack === 'lantern-pack' && <><mesh><boxGeometry args={[0.23, 0.25, 0.12]} /><meshStandardMaterial color="#5c3d2e" /></mesh><mesh position={[0, 0, -0.09]}><sphereGeometry args={[0.075, 8, 6]} /><meshStandardMaterial color="#ffe599" emissive="#ffb703" emissiveIntensity={0.9} /></mesh></>}
   </group>}
   {(a.cape === 'angel-wings' || a.cape === 'frost-wings') && <group position={[0, 0.68 + shift, -0.22]}>
    <mesh ref={wingL} position={[-0.27, 0.04, -0.02]}><boxGeometry args={[0.42, 0.26, 0.05]} /><meshStandardMaterial color={a.cape === 'frost-wings' ? '#bae6fd' : '#fffaf5'} emissive={a.cape === 'frost-wings' ? '#38bdf8' : '#fde68a'} emissiveIntensity={0.35} /></mesh>
    <mesh ref={wingR} position={[0.27, 0.04, -0.02]}><boxGeometry args={[0.42, 0.26, 0.05]} /><meshStandardMaterial color={a.cape === 'frost-wings' ? '#bae6fd' : '#fffaf5'} emissive={a.cape === 'frost-wings' ? '#38bdf8' : '#fde68a'} emissiveIntensity={0.35} /></mesh>
   </group>}
   {a.aura !== 'none' && <group ref={auraRef} position={[0, 0.85 + shift, 0]}>
    {Array.from({ length: 6 }, (_, i) => {
     const ang = (i / 6) * Math.PI * 2;
     const col = a.aura === 'snowflakes' ? '#e0f2fe' : a.aura === 'stars' ? '#fde047' : a.aura === 'hearts' ? '#f472b6' : i % 2 ? '#5eead4' : '#c084fc';
     return <mesh key={i} position={[Math.cos(ang) * 0.88, Math.sin(i * 1.9) * 0.24, Math.sin(ang) * 0.88]}>
      {a.aura === 'stars' ? <octahedronGeometry args={[0.052]} /> : <sphereGeometry args={[0.042, 8, 6]} />}
      <meshBasicMaterial color={col} />
     </mesh>;
    })}
   </group>}

   {/* LOWERED OVERSIZED HEAD with Surface-Projected Eyes, Brows & Mouth! */}
   <group ref={headRef} position={[0, 1.02 + shift, 0]}>
    <mesh geometry={headGeo}>
     <meshStandardMaterial color={skin} roughness={0.58} />
    </mesh>
    <mesh geometry={hairGeo}>
     <meshStandardMaterial color={hair} roughness={0.94} metalness={0} envMapIntensity={0.18} side={T.DoubleSide} />
    </mesh>

    {/* Slightly Larger Lower Rounded Ears */}
    {[-1, 1].map(side => (
     <mesh key={'ear' + side} position={[side * 0.34, -0.045, -0.015]} scale={[0.58, 1.02, 0.72]}>
      <sphereGeometry args={[0.115, 14, 10]} /><meshStandardMaterial color={skin} roughness={0.58} />
     </mesh>
    ))}

    {/* Thick Lower Signature Eyebrows (surface-projected + flat Z profile!) */}
    <group ref={browL} position={faceAnchors.browL.pos} quaternion={faceAnchors.browL.quat}>
     <mesh rotation={[0, 0, -0.18]} scale={[1.08, 0.92, 0.36]}>
      <torusGeometry args={[0.072, 0.031, 10, 18, Math.PI]} /><meshStandardMaterial color="#161316" roughness={0.88} />
     </mesh>
    </group>
    <group ref={browR} position={faceAnchors.browR.pos} quaternion={faceAnchors.browR.quat}>
     <mesh rotation={[0, 0, 0.18]} scale={[1.08, 0.92, 0.36]}>
      <torusGeometry args={[0.072, 0.031, 10, 18, Math.PI]} /><meshStandardMaterial color="#161316" roughness={0.88} />
     </mesh>
    </group>

    {/* Thin Upper Eyelid Arcs */}
    <group position={faceAnchors.lidL.pos} quaternion={faceAnchors.lidL.quat}>
     <mesh><torusGeometry args={[0.064, 0.008, 6, 14, Math.PI]} /><meshStandardMaterial color="#1c181d" /></mesh>
    </group>
    <group position={faceAnchors.lidR.pos} quaternion={faceAnchors.lidR.quat}>
     <mesh><torusGeometry args={[0.064, 0.008, 6, 14, Math.PI]} /><meshStandardMaterial color="#1c181d" /></mesh>
    </group>

    {/* Matched Large Round Black Eyes with Generous Iconic White Glints! */}
    <group position={faceAnchors.eyeL.pos} quaternion={faceAnchors.eyeL.quat}>
     <group ref={eyeL}>
      <mesh scale={[1, 1.04, 0.2]}><sphereGeometry args={[0.082, 16, 12]} /><meshStandardMaterial color="#141116" roughness={0.2} /></mesh>
      <mesh position={[-0.004, 0.004, 0.017]} scale={[1, 1, 0.25]}><sphereGeometry args={[0.032, 12, 10]} /><meshBasicMaterial color="#ffffff" /></mesh>
     </group>
    </group>
    <group position={faceAnchors.eyeR.pos} quaternion={faceAnchors.eyeR.quat}>
     <group ref={eyeR}>
      <mesh scale={[1, 1.04, 0.2]}><sphereGeometry args={[0.082, 16, 12]} /><meshStandardMaterial color="#141116" roughness={0.2} /></mesh>
      <mesh position={[-0.004, 0.004, 0.017]} scale={[1, 1, 0.25]}><sphereGeometry args={[0.032, 12, 10]} /><meshBasicMaterial color="#ffffff" /></mesh>
     </group>
    </group>

    {/* Flush Expressive Open O-Mouth (projected onto cheek normal!) OR Toothy Grin */}
    {a.expression === 'grin' ? (
     <group position={faceAnchors.grin.pos} quaternion={faceAnchors.grin.quat}>
      <mesh rotation={[0, 0, Math.PI + 0.14]} scale={[1.12, 0.68, 0.18]}>
       <torusGeometry args={[0.086, 0.025, 8, 16, Math.PI]} /><meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
     </group>
    ) : (
     <group position={faceAnchors.mouth.pos} quaternion={faceAnchors.mouth.quat}>
      <group ref={mouthRef} rotation={[0, 0, -0.18]}>
       <mesh scale={[0.84, 1.08, 0.12]}><sphereGeometry args={[0.068, 16, 12]} /><meshStandardMaterial color="#5e1f27" roughness={0.68} /></mesh>
       <mesh position={[0, -0.024, 0.006]} scale={[0.62, 0.52, 0.1]}><sphereGeometry args={[0.058, 12, 8]} /><meshStandardMaterial color="#c9646e" roughness={0.72} /></mesh>
      </group>
     </group>
    )}

    {/* Glasses Support */}
    {a.glasses !== 'none' && <group position={[0.005, 0.015, 0.345]}>
     {a.glasses === 'ski' ? <mesh><boxGeometry args={[0.37, 0.12, 0.05]} /><meshStandardMaterial color="#ff9f43" metalness={0.4} roughness={0.2} /></mesh> :
     [-0.092, 0.092].map((gx, gi) => <mesh key={gi} position={[gx, 0, 0]}><torusGeometry args={[0.084, 0.01, 8, 16]} /><meshStandardMaterial color={a.glasses === 'gold' ? '#f4c95d' : '#1a1a2e'} metalness={0.75} /></mesh>)}
    </group>}

    {/* Slouchy Flopped Santa Hat hugging the crown cleanly above thick eyebrows! */}
    {(isXmas || a.hat === 'santa') && <group position={[0, 0.205, -0.02]} rotation={[0.04, 0, -0.08]}>
     {/* Plush torus fur brim */}
     <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 1.02, 0.92]}>
      <torusGeometry args={[0.305, 0.058, 12, 26]} /><meshStandardMaterial color="#fffaf5" roughness={0.95} />
     </mesh>
     {/* Rounded lower dome + flopped drooping tip */}
     <mesh position={[0.02, 0.08, -0.02]} scale={[1.02, 0.78, 0.96]}>
      <sphereGeometry args={[0.29, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshStandardMaterial color="#d3232a" roughness={0.78} />
     </mesh>
     <mesh position={[0.19, 0.23, -0.07]} rotation={[-0.22, 0, -1.05]}>
      <coneGeometry args={[0.175, 0.38, 16]} /><meshStandardMaterial color="#d3232a" roughness={0.78} />
     </mesh>
     <mesh ref={pomRef} position={[0.35, 0.19, -0.11]}>
      <sphereGeometry args={[0.105, 14, 12]} /><meshStandardMaterial color="#fffaf5" roughness={0.96} />
     </mesh>
    </group>}

    {/* Soft Blush Cheeks when expression === 'blush' */}
    {a.expression === 'blush' && [-0.185, 0.185].map(cx => (
     <mesh key={'bl' + cx} position={[cx, -0.065, 0.285]} scale={[1.15, 0.66, 0.25]}>
      <sphereGeometry args={[0.048, 8, 6]} /><meshStandardMaterial color="#fb7185" transparent opacity={0.5} />
     </mesh>
    ))}

    {/* Shared Headwear (beanie, earmuffs, elf, top-hat, cap, crown!) */}
    {!isXmas && <SharedHeadwear hat={a.hat} crownY={0.225} radiusScale={1.06} />}

    {/* Optional Reindeer Antlers */}
    {a.hat === 'antlers' && <group position={[0, 0.26, 0]}>
     {[-1, 1].map(side => <group key={side} position={[side * 0.18, 0, 0]} rotation={[0, 0, side * -0.45]}>
      <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.025, 0.035, 0.36, 8]} /><meshStandardMaterial color="#6c4a32" /></mesh>
      <mesh position={[side * 0.09, 0.25, 0]} rotation={[0, 0, side * -0.7]}><cylinderGeometry args={[0.017, 0.023, 0.18, 6]} /><meshStandardMaterial color="#6c4a32" /></mesh>
     </group>)}
    </group>}
   </group>

   {/* Rounded Shoulders, Short Arms & Full 5-Finger Cartoon Hands */}
   {[[-0.225, leftArm, -1], [0.225, rightArm, 1]].map(([ax, ref, side]) => (
    <group key={side as number} ref={ref as RefObject<T.Group>} position={[ax as number, 0.72 + shift, 0]}>
     <mesh><sphereGeometry args={[0.082, 10, 8]} /><meshStandardMaterial color={shirtColor} roughness={0.62} /></mesh>
     <mesh position={[0, -0.105, 0]}><capsuleGeometry args={[0.068, 0.15, 6, 10]} /><meshStandardMaterial color={shirtColor} roughness={0.62} /></mesh>
     {isXmas && <mesh position={[0, -0.195, 0]}><cylinderGeometry args={[0.084, 0.084, 0.052, 12]} /><meshStandardMaterial color="#fffaf5" roughness={0.95} /></mesh>}
     {isOrange && <mesh position={[0, -0.195, 0]}><cylinderGeometry args={[0.075, 0.075, 0.04, 12]} /><meshStandardMaterial color="#d66816" roughness={0.82} /></mesh>}
     <group position={[0, -0.245, 0.01]}>
      <mesh><sphereGeometry args={[0.072, 10, 8]} /><meshStandardMaterial color={gloveColor} roughness={0.62} /></mesh>
      {[-0.042, -0.015, 0.015, 0.042].map((fx, fi) => (
       <mesh key={fi} position={[fx, -0.064, 0]} rotation={[0, 0, fx * 4.8]}>
        <capsuleGeometry args={[0.014, 0.04, 4, 6]} /><meshStandardMaterial color={gloveColor} roughness={0.62} />
       </mesh>
      ))}
      <mesh position={[-(side as number) * 0.058, -0.02, 0.032]} rotation={[0.35, 0, (side as number) * 0.85]}>
       <capsuleGeometry args={[0.015, 0.038, 4, 6]} /><meshStandardMaterial color={gloveColor} roughness={0.62} />
      </mesh>
     </group>
     {(side as number) === 1 && !driving && <SharedHandheldProp handheld={a.handheld} pos={[0.05, -0.26, 0.15]} />}
    </group>
   ))}
  </group>
 </group>;
}
