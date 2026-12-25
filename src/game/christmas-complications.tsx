'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import * as T from 'three';
import { villageGround } from './christmas-village-v2';

export type MysteryEventId = 'none' | 'blizzard-wind' | 'star-rush' | 'flash-freeze' | 'sugar-rush' | 'sprite-parade';

export const mysteryEventMeta: Record<MysteryEventId, { label: string; icon: string; color: string }> = {
 none: { label: '', icon: '', color: '#fde047' },
 'blizzard-wind': { label: 'Gusty Tailwinds!', icon: '🌬️', color: '#7dd3fc' },
 'star-rush': { label: 'Starlight Rush!', icon: '⭐', color: '#fde047' },
 'flash-freeze': { label: 'Flash Freeze Slip!', icon: '🧊', color: '#67e8f9' },
 'sugar-rush': { label: 'Candy Sugar Rush!', icon: '🍬', color: '#f472b6' },
 'sprite-parade': { label: 'Frost Sprite Invasion!', icon: '😈', color: '#c084fc' },
};

const EVENT_CYCLE: MysteryEventId[] = ['sugar-rush', 'star-rush', 'blizzard-wind', 'flash-freeze', 'sprite-parade'];

/** 1) Glowing Peppermint Speed Boost Pads along major routes */
export const BOOST_PADS: readonly { id: string; x: number; z: number; yaw: number }[] = [
 { id: 'boost-north', x: 0, z: -22, yaw: 0 },
 { id: 'boost-market', x: -19, z: -6, yaw: Math.PI / 2 },
 { id: 'boost-lake', x: 18, z: -10, yaw: -Math.PI / 2 },
 { id: 'boost-gardens', x: 18, z: -26, yaw: -0.6 },
 { id: 'boost-forest', x: -17, z: 32, yaw: Math.PI * 0.8 },
 { id: 'boost-park', x: 17, z: 32, yaw: -Math.PI * 0.78 },
 { id: 'boost-street', x: -34, z: -30, yaw: Math.PI / 2 },
 { id: 'boost-ridge', x: 64, z: -31, yaw: -Math.PI / 2 },
];

/** 2) Slippery Black-Ice Comedy Drift Patches */
export const ICE_PATCHES: readonly { id: string; x: number; z: number; r: number }[] = [
 { id: 'ice-plaza-w', x: -8.5, z: 14.5, r: 3.1 },
 { id: 'ice-plaza-e', x: 9.2, z: 12.2, r: 2.9 },
 { id: 'ice-workshop', x: -6.5, z: -36.5, r: 3.2 },
 { id: 'ice-market', x: -45.2, z: -1.5, r: 3.0 },
 { id: 'ice-church', x: 38.5, z: -34, r: 3.2 },
 { id: 'ice-street', x: -44, z: -23, r: 2.8 },
 { id: 'ice-forest', x: -21, z: 42, r: 3.1 },
];

/** 3) Springy Snowbank Trampolines (launch players sky-high!) */
export const BOUNCE_PADS: readonly { id: string; x: number; z: number; power: number }[] = [
 { id: 'bounce-plaza', x: -12.8, z: 18.2, power: 14.2 },
 { id: 'bounce-workshop', x: 7.4, z: -37.5, power: 14.6 },
 { id: 'bounce-market', x: -31, z: -11, power: 13.8 },
 { id: 'bounce-lake', x: 26, z: 6, power: 15.0 },
 { id: 'bounce-cathedral', x: 33, z: -36, power: 15.2 },
 { id: 'bounce-park', x: 31, z: 40, power: 15.4 },
];

/** 4) Giant Rolling Snowballs patrolling sloped lanes */
export const ROLLING_BALLS: readonly { id: string; ax: number; az: number; bx: number; bz: number; speed: number; radius: number }[] = [
 { id: 'ball-sled', ax: 10, az: 64, bx: 16, bz: 42, speed: 0.42, radius: 1.05 },
 { id: 'ball-street', ax: -58, az: -26, bx: -28, bz: -26, speed: 0.36, radius: 0.95 },
 { id: 'ball-church', ax: 56, az: -32, bx: 28, bz: -32, speed: 0.38, radius: 1.0 },
];

/** 5) Spinning Candy-Cane Sweeper Gates guarding playful shortcuts */
export const SWEEPER_GATES: readonly { id: string; x: number; z: number; len: number; speed: number }[] = [
 { id: 'sweep-workshop', x: 0, z: -28.5, len: 6.4, speed: 1.55 },
 { id: 'sweep-market', x: -33, z: -6, len: 5.6, speed: 1.85 },
];

/** 6) Mischievous Bouncing Frost Sprites */
export const FROST_SPRITES: readonly { id: string; cx: number; cz: number; rx: number; rz: number; speed: number }[] = [
 { id: 'sprite-1', cx: 22, cz: -14, rx: 4.5, rz: 4.0, speed: 0.9 },
 { id: 'sprite-2', cx: -24, cz: 36, rx: 5.0, rz: 3.5, speed: 1.1 },
 { id: 'sprite-3', cx: 36, cz: -40, rx: 4.5, rz: 3.8, speed: 1.0 },
 { id: 'sprite-4', cx: -45, cz: -20, rx: 4.0, rz: 4.0, speed: 0.95 },
 { id: 'sprite-5', cx: 52, cz: 26, rx: 4.5, rz: 4.2, speed: 1.15 },
];

/** 7) Starlight Rush bonus collectible positions */
export const RUSH_STARS: readonly [number, number][] = [
 [0, 15.2], [-14, 10], [14, -6], [-28, -4], [24, -26],
 [8, -36], [-18, 28], [26, 20], [-42, -28], [46, -24],
];

export type ComplicationRuntime = {
 score: number;
 combo: number;
 comboTimer: number;
 boostTimer: number;
 invulnTimer: number;
 lastBounce: number;
 event: MysteryEventId;
 eventIndex: number;
 eventTimer: number;
 rushCollected: Set<number>;
 stunnedSprites: Map<string, number>;
 lastBallNear: Set<string>;
 activeBalls: { x: number; z: number; r: number }[];
 activeSprites: { id: string; x: number; z: number; stunned: boolean }[];
};

export function createComplicationRuntime(): ComplicationRuntime {
 return {
  score: 0,
  combo: 0,
  comboTimer: 0,
  boostTimer: 0,
  invulnTimer: 0,
  lastBounce: 0,
  event: 'none',
  eventIndex: 0,
  eventTimer: 16,
  rushCollected: new Set(),
  stunnedSprites: new Map(),
  lastBallNear: new Set(),
  activeBalls: ROLLING_BALLS.map(b => ({ x: b.ax, z: b.az, r: b.radius })),
  activeSprites: FROST_SPRITES.map(s => ({ id: s.id, x: s.cx, z: s.cz, stunned: false })),
 };
}

export type ComplicationStepResult = {
 pushX: number;
 pushZ: number;
 speedMult: number;
 extraSlippery: boolean;
 bounceVel: number | null;
 knockX: number;
 knockZ: number;
 toast: string | null;
 burst: { x: number; y: number; z: number; color: string } | null;
 scoreDelta: number;
 coinDelta: number;
 sound: 'boost' | 'bounce' | 'bonk' | 'star' | 'event' | null;
};

/**
 * Pure per-frame simulation for all village complications.
 * Runs outside React render cycle with zero allocations unless an event fires!
 */
export function stepComplications(
 rt: ComplicationRuntime,
 enabled: boolean,
 x: number,
 yOffset: number,
 z: number,
 dt: number,
 elapsed: number,
): ComplicationStepResult {
 const out: ComplicationStepResult = {
  pushX: 0, pushZ: 0, speedMult: 1, extraSlippery: false,
  bounceVel: null, knockX: 0, knockZ: 0,
  toast: null, burst: null, scoreDelta: 0, coinDelta: 0, sound: null,
 };

 rt.boostTimer = Math.max(0, rt.boostTimer - dt);
 rt.invulnTimer = Math.max(0, rt.invulnTimer - dt);
 if (rt.comboTimer > 0) {
  rt.comboTimer -= dt;
  if (rt.comboTimer <= 0) rt.combo = 0;
 }

 const addCombo = (basePts: number, coins = 0) => {
  rt.combo = Math.min(20, rt.combo + 1);
  rt.comboTimer = 8.5;
  const mult = rt.event === 'sugar-rush' ? 2 : 1;
  const pts = basePts * mult + (rt.combo > 1 ? rt.combo * 5 : 0);
  rt.score += pts;
  out.scoreDelta += pts;
  out.coinDelta += coins;
 };

 // 1) Always keep friendly Boost Pads & Trampolines fun even in Chill mode!
 for (const pad of BOOST_PADS) {
  if (Math.hypot(x - pad.x, z - pad.z) < 2.2 && rt.boostTimer < 1.8) {
   rt.boostTimer = 2.6;
   addCombo(15, 2);
   out.toast = rt.event === 'sugar-rush' ? '🍬 SUPER SUGAR BOOST! ×2!' : '⚡ Peppermint Turbo Boost!';
   out.burst = { x: pad.x, y: villageGround(pad.x, pad.z) + 0.5, z: pad.z, color: '#f472b6' };
   out.sound = 'boost';
   break;
  }
 }
 if (rt.boostTimer > 0) out.speedMult = rt.event === 'sugar-rush' ? 2.1 : 1.78;

 for (const bp of BOUNCE_PADS) {
  if (Math.hypot(x - bp.x, z - bp.z) < 2.0 && yOffset < 0.35 && elapsed - rt.lastBounce > 0.75) {
   rt.lastBounce = elapsed;
   out.bounceVel = bp.power;
   addCombo(20, 3);
   out.toast = '☃️ BOING! Snowbank Launch!';
   out.burst = { x: bp.x, y: villageGround(bp.x, bp.z) + 0.6, z: bp.z, color: '#fde047' };
   out.sound = 'bounce';
   break;
  }
 }

 if (!enabled) {
  rt.event = 'none';
  return out;
 }

 // 2) Dynamic Rotating Mystery Events
 rt.eventTimer -= dt;
 if (rt.eventTimer <= 0) {
  if (rt.event === 'none') {
   rt.event = EVENT_CYCLE[rt.eventIndex % EVENT_CYCLE.length];
   rt.eventIndex++;
   rt.eventTimer = 24;
   rt.rushCollected.clear();
   const meta = mysteryEventMeta[rt.event];
   out.toast = `${meta.icon} ${meta.label}`;
   out.sound = 'event';
  } else {
   rt.event = 'none';
   rt.eventTimer = 22;
  }
 }

 // 3) Wind Gusts (stronger during Blizzard Wind event!)
 const windStrength = rt.event === 'blizzard-wind' ? 4.4 : 1.45 * Math.max(0, Math.sin(elapsed * 0.28));
 if (windStrength > 0.35 && Math.hypot(x, z) > 12) {
  out.pushX = Math.cos(elapsed * 0.35) * windStrength;
  out.pushZ = Math.sin(elapsed * 0.23) * windStrength * 0.65;
 }

 // 4) Black-Ice Comedy Drift Patches (+ Flash Freeze!)
 if (rt.event === 'flash-freeze') {
  out.extraSlippery = true;
 } else {
  for (const ice of ICE_PATCHES) {
   if (Math.hypot(x - ice.x, z - ice.z) < ice.r) {
    out.extraSlippery = true;
    break;
   }
  }
 }

 // 5) Starlight Rush bonus floating stars
 if (rt.event === 'star-rush') {
  for (let i = 0; i < RUSH_STARS.length; i++) {
   if (rt.rushCollected.has(i)) continue;
   const [sx, sz] = RUSH_STARS[i];
   if (Math.hypot(x - sx, z - sz) < 2.2) {
    rt.rushCollected.add(i);
    addCombo(40, 10);
    out.toast = `⭐ Rush Star! (${rt.rushCollected.size}/5 for +50!)`;
    out.burst = { x: sx, y: villageGround(sx, sz) + 1.4, z: sz, color: '#fde047' };
    out.sound = 'star';
    if (rt.rushCollected.size === 5) {
     out.coinDelta += 50;
     rt.score += 200;
     out.scoreDelta += 200;
     out.toast = '🏆 Starlight Rush Cleared! +50 Bonus Coins!';
    }
    break;
   }
  }
 }

 // 6) Rolling Giant Snowballs
 ROLLING_BALLS.forEach((b, i) => {
  const f = (Math.sin(elapsed * b.speed + i * 2.1) + 1) * 0.5;
  const bx = b.ax + (b.bx - b.ax) * f;
  const bz = b.az + (b.bz - b.az) * f;
  rt.activeBalls[i].x = bx;
  rt.activeBalls[i].z = bz;
  const d = Math.hypot(x - bx, z - bz);
  if (d < b.radius + 0.72 && yOffset < 1.35 && rt.invulnTimer <= 0) {
   rt.invulnTimer = 1.4;
   rt.combo = 0;
   const inv = d > 0.01 ? 1 / d : 1;
   out.knockX = (x - bx) * inv * 9.5;
   out.knockZ = (z - bz) * inv * 9.5;
   out.bounceVel = 7.4;
   out.toast = '❄️ WHOA! Snowball Bonk!';
   out.burst = { x: bx, y: villageGround(bx, bz) + 1.0, z: bz, color: '#e0f2fe' };
   out.sound = 'bonk';
  } else if (d < b.radius + 2.1 && yOffset >= 1.25 && !rt.lastBallNear.has(b.id)) {
   rt.lastBallNear.add(b.id);
   addCombo(35, 5);
   out.toast = '🤸 Slick Jump! Close Call +35!';
   out.sound = 'star';
  } else if (d > b.radius + 3.5) {
   rt.lastBallNear.delete(b.id);
  }
 });

 // 7) Spinning Candy-Cane Sweeper Gates
 for (let i = 0; i < SWEEPER_GATES.length; i++) {
  const g = SWEEPER_GATES[i];
  const ang = elapsed * g.speed + i * 1.4;
  const lx = x - g.x, lz = z - g.z;
  const u = lx * Math.cos(ang) - lz * Math.sin(ang);
  const v = lx * Math.sin(ang) + lz * Math.cos(ang);
  if (Math.abs(u) < g.len * 0.5 && Math.abs(v) < 0.62 && yOffset < 0.85 && rt.invulnTimer <= 0) {
   rt.invulnTimer = 1.35;
   rt.combo = 0;
   out.bounceVel = 8.2;
   out.knockX = Math.sin(ang) * 7.5;
   out.knockZ = Math.cos(ang) * 7.5;
   out.toast = '🍬 BONK! Jump the Candy Gate!';
   out.burst = { x, y: villageGround(x, z) + 0.8, z, color: '#f43f5e' };
   out.sound = 'bonk';
  }
 }

 // 8) Mischievous Frost Sprites (jump near to outsmart for coins, or get boinged!)
 FROST_SPRITES.forEach((s, i) => {
  const until = rt.stunnedSprites.get(s.id) ?? 0;
  const stunned = elapsed < until;
  const sp = rt.event === 'sprite-parade' ? s.speed * 1.55 : s.speed;
  const a = elapsed * sp + i * 1.7;
  const sx = s.cx + Math.cos(a) * s.rx;
  const sz = s.cz + Math.sin(a * 0.85) * s.rz;
  rt.activeSprites[i].x = sx;
  rt.activeSprites[i].z = sz;
  rt.activeSprites[i].stunned = stunned;
  if (stunned) return;
  const d = Math.hypot(x - sx, z - sz);
  if (d < 1.55) {
   if (yOffset > 0.75) {
    // Playful jump stomp on Frost Sprite!
    rt.stunnedSprites.set(s.id, elapsed + 8);
    out.bounceVel = 12.2;
    addCombo(45, 10);
    out.toast = '⭐ Booped a Frost Sprite! +10 Coins!';
    out.burst = { x: sx, y: villageGround(sx, sz) + 1.2, z: sz, color: '#c084fc' };
    out.sound = 'bounce';
   } else if (rt.invulnTimer <= 0) {
    rt.invulnTimer = 1.45;
    rt.combo = 0;
    const inv = d > 0.01 ? 1 / d : 1;
    out.knockX = (x - sx) * inv * 8.5;
    out.knockZ = (z - sz) * inv * 8.5;
    out.toast = '😈 Frost Sprite Tag! Jump on top to boop!';
    out.burst = { x: sx, y: villageGround(sx, sz) + 0.9, z: sz, color: '#38bdf8' };
    out.sound = 'bonk';
   }
  }
 });

 return out;
}

/**
 * Hit-test player snowballs against roaming Frost Sprites!
 */
export function tryHitSpriteWithSnowball(rt: ComplicationRuntime, x: number, y: number, z: number, elapsed: number): boolean {
 for (const s of rt.activeSprites) {
  if (s.stunned) continue;
  const sy = villageGround(s.x, s.z) + 1.1;
  if (Math.hypot(x - s.x, y - sy, z - s.z) < 1.85) {
   rt.stunnedSprites.set(s.id, elapsed + 10);
   rt.score += 60;
   rt.combo = Math.min(20, rt.combo + 1);
   rt.comboTimer = 8.5;
   return true;
  }
 }
 return false;
}

/** Live 3D props & animated hazards for Wonderland complications */
export function WorldComplications3D({
 runtimeRef,
 enabled,
 time,
}: {
 runtimeRef: RefObject<ComplicationRuntime>;
 enabled: boolean;
 time: RefObject<number>;
}) {
 const ballRefs = useRef<(T.Mesh | null)[]>([]);
 const gateRefs = useRef<(T.Group | null)[]>([]);
 const spriteRefs = useRef<(T.Group | null)[]>([]);
 const starRefs = useRef<(T.Mesh | null)[]>([]);
 const windRef = useRef<T.Group>(null);
 const padRefs = useRef<(T.Mesh | null)[]>([]);

 useFrame(() => {
  const t = time.current;
  const rt = runtimeRef.current;

  padRefs.current.forEach((m, i) => {
   if (m) (m.material as T.MeshStandardMaterial).emissiveIntensity = rt.event === 'sugar-rush' ? 1.5 + Math.sin(t * 10 + i) * 0.45 : 0.65 + Math.sin(t * 5 + i) * 0.25;
  });

  if (!enabled) return;

  BALLS_LOOP: for (let i = 0; i < ROLLING_BALLS.length; i++) {
   const m = ballRefs.current[i];
   if (!m) continue;
   const ab = rt.activeBalls[i];
   if (!ab) continue;
   m.position.set(ab.x, villageGround(ab.x, ab.z) + ab.r * 0.9, ab.z);
   m.rotation.x = t * 3.8;
   m.rotation.z = t * 2.2;
   continue BALLS_LOOP;
  }

  gateRefs.current.forEach((g, i) => {
   if (g) g.rotation.y = t * SWEEPER_GATES[i].speed + i * 1.4;
  });

  spriteRefs.current.forEach((g, i) => {
   if (!g) return;
   const sp = rt.activeSprites[i];
   g.visible = !sp.stunned;
   if (!sp.stunned) {
    g.position.set(sp.x, villageGround(sp.x, sp.z) + 0.95 + Math.abs(Math.sin(t * 6.5 + i)) * 0.42, sp.z);
    g.rotation.y = t * 2.5;
   }
  });

  const showRush = rt.event === 'star-rush';
  starRefs.current.forEach((m, i) => {
   if (!m) return;
   m.visible = showRush && !rt.rushCollected.has(i);
   if (m.visible) {
    m.position.y = villageGround(RUSH_STARS[i][0], RUSH_STARS[i][1]) + 1.5 + Math.sin(t * 4 + i) * 0.35;
    m.rotation.y = t * 3;
   }
  });

  if (windRef.current) {
   windRef.current.visible = rt.event === 'blizzard-wind' || Math.sin(t * 0.28) > 0.4;
   windRef.current.position.x = ((t * 14) % 90) - 45;
  }
 });

 return <group name="village:complications">
  {/* Peppermint Turbo Boost Pads (always visible & fun!) */}
  {BOOST_PADS.map((p, i) => (
   <group key={p.id} position={[p.x, villageGround(p.x, p.z) + 0.055, p.z]} rotation={[0, p.yaw, 0]}>
    <mesh ref={n => { padRefs.current[i] = n; }} rotation={[-Math.PI / 2, 0, 0]}>
     <planeGeometry args={[2.5, 3.6]} />
     <meshStandardMaterial color="#ec4899" emissive="#f472b6" emissiveIntensity={0.85} roughness={0.35} />
    </mesh>
    {[-0.8, 0.2, 1.2].map(cz => (
     <mesh key={cz} position={[0, 0.02, cz]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
      <planeGeometry args={[0.9, 0.9]} />
      <meshBasicMaterial color="#fef08a" transparent opacity={0.9} />
     </mesh>
    ))}
   </group>
  ))}

  {/* Golden-Rimmed Snowbank Trampolines */}
  {BOUNCE_PADS.map(bp => (
   <group key={bp.id} position={[bp.x, villageGround(bp.x, bp.z) + 0.14, bp.z]}>
    <mesh><cylinderGeometry args={[1.65, 1.85, 0.32, 20]} /><meshStandardMaterial color="#e0f2fe" roughness={0.6} /></mesh>
    <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.6, 0.14, 8, 24]} /><meshStandardMaterial color="#f59e0b" emissive="#fde047" emissiveIntensity={0.8} metalness={0.7} /></mesh>
   </group>
  ))}

  {/* Slippery Black-Ice Drift Patches */}
  {enabled && ICE_PATCHES.map(ice => (
   <mesh key={ice.id} position={[ice.x, villageGround(ice.x, ice.z) + 0.04, ice.z]} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[ice.r, 22]} />
    <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.28} metalness={0.65} roughness={0.12} transparent opacity={0.72} />
   </mesh>
  ))}

  {/* Giant Rolling Snowballs */}
  {enabled && ROLLING_BALLS.map((b, i) => (
   <mesh key={b.id} ref={n => { ballRefs.current[i] = n; }} position={[b.ax, villageGround(b.ax, b.az) + b.radius, b.az]}>
    <icosahedronGeometry args={[b.radius, 1]} />
    <meshStandardMaterial color="#f1f7fd" roughness={0.82} />
   </mesh>
  ))}

  {/* Spinning Candy-Cane Sweeper Gates */}
  {enabled && SWEEPER_GATES.map((g, i) => (
   <group key={g.id} position={[g.x, villageGround(g.x, g.z), g.z]}>
    <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.38, 0.45, 1.1, 10]} /><meshStandardMaterial color="#f5d07a" metalness={0.75} /></mesh>
    <group ref={n => { gateRefs.current[i] = n; }} position={[0, 0.58, 0]}>
     <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, g.len, 12]} /><meshStandardMaterial color="#e11d48" emissive="#f43f5e" emissiveIntensity={0.3} /></mesh>
     <mesh position={[g.len * 0.48, 0, 0]}><sphereGeometry args={[0.26, 8, 6]} /><meshBasicMaterial color="#fde047" /></mesh>
     <mesh position={[-g.len * 0.48, 0, 0]}><sphereGeometry args={[0.26, 8, 6]} /><meshBasicMaterial color="#fde047" /></mesh>
    </group>
   </group>
  ))}

  {/* Bouncing Mischievous Frost Sprites */}
  {enabled && FROST_SPRITES.map((s, i) => (
   <group key={s.id} ref={n => { spriteRefs.current[i] = n; }} position={[s.cx, villageGround(s.cx, s.cz) + 1.0, s.cz]}>
    <mesh><dodecahedronGeometry args={[0.62, 0]} /><meshStandardMaterial color="#a855f7" emissive="#7e22ce" emissiveIntensity={0.55} roughness={0.3} /></mesh>
    <mesh position={[-0.18, 0.12, 0.52]}><sphereGeometry args={[0.1, 8, 6]} /><meshBasicMaterial color="#fef08a" /></mesh>
    <mesh position={[0.18, 0.12, 0.52]}><sphereGeometry args={[0.1, 8, 6]} /><meshBasicMaterial color="#fef08a" /></mesh>
    <mesh position={[0, 0.68, 0]}><coneGeometry args={[0.3, 0.48, 6]} /><meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.5} /></mesh>
   </group>
  ))}

  {/* Starlight Rush Floating Bonus Stars */}
  {enabled && RUSH_STARS.map(([sx, sz], i) => (
   <mesh key={i} ref={n => { starRefs.current[i] = n; }} visible={false} position={[sx, 2, sz]}>
    <octahedronGeometry args={[0.62, 0]} />
    <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.6} metalness={0.75} />
   </mesh>
  ))}

  {/* Drifting Wind Gust Ribbons */}
  {enabled && (
   <group ref={windRef} visible={false}>
    {[-16, -2, 12, 26].map((wz, i) => (
     <mesh key={i} position={[i * 5, 2.2 + (i % 2) * 1.1, wz]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 9, 6]} />
      <meshBasicMaterial color="#e0f2fe" transparent opacity={0.42} />
     </mesh>
    ))}
   </group>
  )}
 </group>;
}
