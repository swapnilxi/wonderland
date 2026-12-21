'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as T from 'three';
import type { Avatar } from './avatar';
import { WardrobeCharacter } from './wardrobe-avatar';
import type { ArcadeHudState } from './christmas-arcade';
import { VehicleModel } from './vehicle-models';

export type ArcadeActionInput = {
 fire: boolean;
 left: boolean;
 right: boolean;
 up?: boolean;
 down?: boolean;
 jump: boolean;
};

type CommonGameProps = {
 avatar: Avatar;
 controlsPaused: boolean;
 inputRef: RefObject<ArcadeActionInput>;
 runKey: number;
 onHud: (state: ArcadeHudState) => void;
 onWin: (coins: number, badge: string, score: number) => void;
 onSound: (kind: 'shoot' | 'hit' | 'hurt' | 'pickup' | 'win') => void;
};

type Bolt = { active: boolean; x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number };

const gameKeys = new Set<string>();

function useGameKeys(paused: boolean) {
 useEffect(() => {
  const down = (e: KeyboardEvent) => {
   if (paused || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
   const k = e.key.toLowerCase();
   if (k.startsWith('arrow') || k === ' ') e.preventDefault();
   gameKeys.add(k);
  };
  const up = (e: KeyboardEvent) => gameKeys.delete(e.key.toLowerCase());
  const blur = () => gameKeys.clear();
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', blur);
  return () => {
   gameKeys.clear();
   window.removeEventListener('keydown', down);
   window.removeEventListener('keyup', up);
   window.removeEventListener('blur', blur);
  };
 }, [paused]);
}

function makeBolts(count = 18): Bolt[] {
 return Array.from({ length: count }, () => ({ active: false, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, life: 0 }));
}

function ShadowMonsterMesh({ boss = false, color = '#7c3aed' }: { boss?: boolean; color?: string }) {
 const s = boss ? 1.85 : 1;
 return <group scale={s}>
  <mesh position={[0, 1.0, 0]}><capsuleGeometry args={[0.42, 0.72, 6, 12]} /><meshStandardMaterial color="#1f1630" emissive={color} emissiveIntensity={0.35} roughness={0.5} /></mesh>
  <mesh position={[0, 1.48, 0.28]}><sphereGeometry args={[0.26, 10, 8]} /><meshStandardMaterial color="#130d20" /></mesh>
  {[-0.1, 0.1].map(ex => <mesh key={ex} position={[ex, 1.52, 0.5]}><sphereGeometry args={[0.065, 8, 6]} /><meshBasicMaterial color={boss ? '#fb7185' : '#fde047'} /></mesh>)}
  {[-0.52, 0.52].map(ax => <mesh key={ax} position={[ax, 1.05, 0.18]} rotation={[0.45, 0, ax > 0 ? -0.35 : 0.35]}><capsuleGeometry args={[0.11, 0.45, 4, 8]} /><meshStandardMaterial color="#2e1d47" emissive={color} emissiveIntensity={0.28} /></mesh>)}
  {boss && <group position={[0, 1.98, 0]}>
   <mesh><cylinderGeometry args={[0.42, 0.42, 0.08, 14]} /><meshStandardMaterial color="#0f172a" /></mesh>
   <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.28, 0.26, 0.52, 14]} /><meshStandardMaterial color="#0f172a" /></mesh>
   <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.29, 0.29, 0.09, 14]} /><meshStandardMaterial color="#f59e0b" metalness={0.8} /></mesh>
  </group>}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
   <ringGeometry args={[0.58, 0.78, 22]} /><meshBasicMaterial color={boss ? '#f43f5e' : '#f59e0b'} transparent opacity={0.55} />
  </mesh>
 </group>;
}

function FrostSlimeMesh({ color = '#38bdf8' }: { color?: string }) {
 return <group>
  <mesh position={[0, 0.56, 0]} scale={[1.15, 0.85, 1.15]}><sphereGeometry args={[0.62, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65]} /><meshStandardMaterial color={color} emissive="#0284c7" emissiveIntensity={0.45} transparent opacity={0.86} roughness={0.18} /></mesh>
  <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.3, 10, 8]} /><meshBasicMaterial color="#e0f2fe" /></mesh>
  {[-0.2, 0.2].map(ex => <mesh key={ex} position={[ex, 0.58, 0.54]}><sphereGeometry args={[0.075, 8, 6]} /><meshBasicMaterial color="#0f172a" /></mesh>)}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
   <ringGeometry args={[0.58, 0.78, 22]} /><meshBasicMaterial color="#7dd3fc" transparent opacity={0.58} />
  </mesh>
 </group>;
}

/**
 * 1) BACKROOMS EXPRESS — Eerie glowing liminal amber train corridors + Shadow Phantoms + Conductor Boss!
 */
export function LiminalTrainGame({ avatar, controlsPaused, inputRef, runKey, onHud, onWin, onSound }: CommonGameProps) {
 useGameKeys(controlsPaused);
 const { camera } = useThree();
 const playerGroup = useRef<T.Group>(null);
 const walkSpeed = useRef(0);
 const boltRefs = useRef<(T.Mesh | null)[]>([]);
 const ticketRefs = useRef<(T.Mesh | null)[]>([]);
 const enemyRefs = useRef<(T.Group | null)[]>([]);
 const bossRef = useRef<T.Group>(null);
 const doorRef = useRef<T.Mesh>(null);
 const dustRef = useRef<T.Points>(null);

 const state = useRef({
  px: 0, pz: 16, yaw: 0,
  hp: 3, maxHp: 3, invuln: 0,
  score: 0, combo: 0,
  tickets: [
   { x: -1.8, z: 4, got: false },
   { x: 1.9, z: -10, got: false },
   { x: -1.6, z: -24, got: false },
  ],
  enemies: [
   { x: 0, z: 0, baseZ: 0, dir: 1, alive: true, hp: 2, phase: 0 },
   { x: 1.2, z: -14, baseZ: -14, dir: -1, alive: true, hp: 2, phase: 1.4 },
   { x: -1.2, z: -22, baseZ: -22, dir: 1, alive: true, hp: 2, phase: 2.3 },
   { x: 0, z: -30, baseZ: -30, dir: -1, alive: true, hp: 2, phase: 3.1 },
  ],
  boss: { x: 0, z: -41, hp: 5, maxHp: 5, alive: true, phase: 0 },
  bolts: makeBolts(16),
  cooldown: 0,
  phase: 'playing' as 'playing' | 'won' | 'lost',
  lastHud: 0,
  wonFired: false,
 });

 useEffect(() => {
  state.current = {
   px: 0, pz: 16, yaw: 0, hp: 3, maxHp: 3, invuln: 0, score: 0, combo: 0,
   tickets: [{ x: -1.8, z: 4, got: false }, { x: 1.9, z: -10, got: false }, { x: -1.6, z: -24, got: false }],
   enemies: [
    { x: 0, z: 0, baseZ: 0, dir: 1, alive: true, hp: 2, phase: 0 },
    { x: 1.2, z: -14, baseZ: -14, dir: -1, alive: true, hp: 2, phase: 1.4 },
    { x: -1.2, z: -22, baseZ: -22, dir: 1, alive: true, hp: 2, phase: 2.3 },
    { x: 0, z: -30, baseZ: -30, dir: -1, alive: true, hp: 2, phase: 3.1 },
   ],
   boss: { x: 0, z: -41, hp: 5, maxHp: 5, alive: true, phase: 0 },
   bolts: makeBolts(16), cooldown: 0, phase: 'playing', lastHud: 0, wonFired: false,
  };
 }, [runKey]);

 const dustGeo = useMemo(() => {
  const arr = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i++) {
   arr[i * 3] = (Math.random() - 0.5) * 9;
   arr[i * 3 + 1] = 0.5 + Math.random() * 4.5;
   arr[i * 3 + 2] = 20 - Math.random() * 72;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(arr, 3));
  return g;
 }, []);
 useEffect(() => () => dustGeo.dispose(), [dustGeo]);

 useFrame(({ clock }, rawDt) => {
  const dt = Math.min(rawDt, 0.05);
  const t = clock.elapsedTime;
  const s = state.current;
  if (dustRef.current) dustRef.current.position.y = Math.sin(t * 0.8) * 0.16;

  if (s.phase === 'playing') {
   s.invuln = Math.max(0, s.invuln - dt);
   s.cooldown = Math.max(0, s.cooldown - dt);
   const fwd = (gameKeys.has('w') || gameKeys.has('arrowup') ? 1 : 0) - (gameKeys.has('s') || gameKeys.has('arrowdown') ? 1 : 0);
   const lat = (gameKeys.has('d') || gameKeys.has('arrowright') || inputRef.current.right ? 1 : 0) - (gameKeys.has('a') || gameKeys.has('arrowleft') || inputRef.current.left ? 1 : 0);
   const speed = 8.4;
   const len = Math.max(1, Math.hypot(fwd, lat));
   const vx = (lat / len) * speed;
   const vz = (-fwd / len) * speed;
   s.px = T.MathUtils.clamp(s.px + vx * dt, -3.55, 3.55);
   const gotTickets = s.tickets.filter(tk => tk.got).length;
   const minZ = gotTickets >= 3 ? -45 : -35.5;
   s.pz = T.MathUtils.clamp(s.pz + vz * dt, minZ, 18.2);
   walkSpeed.current = Math.hypot(vx, vz);
   if (Math.hypot(vx, vz) > 0.1) s.yaw = Math.atan2(-vx, -vz);

   // Shoot Starlight Pulse forward
   const fireWant = gameKeys.has(' ') || gameKeys.has('e') || gameKeys.has('f') || inputRef.current.fire;
   if (fireWant && s.cooldown <= 0) {
    const slot = s.bolts.find(b => !b.active);
    if (slot) {
     slot.active = true; slot.x = s.px; slot.y = 1.15; slot.z = s.pz - 0.8;
     slot.vx = 0; slot.vy = 0; slot.vz = -24; slot.life = 1.4;
     s.cooldown = 0.24;
     onSound('shoot');
    }
   }

   // Collect Golden Tickets
   s.tickets.forEach((tk, i) => {
    if (!tk.got && Math.hypot(s.px - tk.x, s.pz - tk.z) < 1.5) {
     tk.got = true; s.score += 100; onSound('pickup');
    }
    const m = ticketRefs.current[i];
    if (m) { m.visible = !tk.got; m.rotation.y = t * 2.5 + i; m.position.y = 1.3 + Math.sin(t * 3 + i) * 0.2; }
   });

   // Patrol enemies
   s.enemies.forEach((en, i) => {
    if (!en.alive) { if (enemyRefs.current[i]) enemyRefs.current[i]!.visible = false; return; }
    en.x = Math.sin(t * 1.45 + en.phase) * 2.6;
    const distToPlayer = Math.hypot(s.px - en.x, s.pz - en.z);
    if (distToPlayer < 7.5 && distToPlayer > 0.2) en.z += Math.sign(s.pz - en.z) * dt * 1.4;
    en.z = T.MathUtils.clamp(en.z, -35, 14);
    const g = enemyRefs.current[i];
    if (g) { g.visible = true; g.position.set(en.x, Math.sin(t * 3.5 + i) * 0.14, en.z); g.lookAt(s.px, 0, s.pz); }
    if (Math.hypot(s.px - en.x, s.pz - en.z) < 1.15 && s.invuln <= 0) {
     s.hp--; s.invuln = 1.35; s.combo = 0; onSound('hurt');
     if (s.hp <= 0) s.phase = 'lost';
    }
   });

   // Boss behavior (unlocked after 3 tickets)
   if (doorRef.current) doorRef.current.visible = gotTickets < 3;
   if (s.boss.alive) {
    s.boss.x = Math.sin(t * 1.7) * 2.4;
    if (bossRef.current) {
     bossRef.current.visible = true;
     bossRef.current.position.set(s.boss.x, Math.sin(t * 2.5) * 0.2, s.boss.z);
     bossRef.current.lookAt(s.px, 0, s.pz);
    }
    if (gotTickets >= 3 && Math.hypot(s.px - s.boss.x, s.pz - s.boss.z) < 1.8 && s.invuln <= 0) {
     s.hp--; s.invuln = 1.4; onSound('hurt');
     if (s.hp <= 0) s.phase = 'lost';
    }
   } else if (bossRef.current) bossRef.current.visible = false;

   // Advance bolts
   s.bolts.forEach((b, i) => {
    const mesh = boltRefs.current[i];
    if (!b.active) { if (mesh) mesh.visible = false; return; }
    b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (mesh) { mesh.visible = true; mesh.position.set(b.x, b.y, b.z); }
    for (const en of s.enemies) {
     if (en.alive && Math.hypot(b.x - en.x, b.z - en.z) < 1.25) {
      b.active = false; en.hp--; s.score += 50; s.combo++; onSound('hit');
      if (en.hp <= 0) { en.alive = false; s.score += 100; }
      break;
     }
    }
    if (b.active && s.boss.alive && gotTickets >= 3 && Math.hypot(b.x - s.boss.x, b.z - s.boss.z) < 1.85) {
     b.active = false; s.boss.hp--; s.score += 80; s.combo++; onSound('hit');
     if (s.boss.hp <= 0) {
      s.boss.alive = false; s.score += 400; s.phase = 'won';
      if (!s.wonFired) { s.wonFired = true; onSound('win'); onWin(250, 'Liminal Conductor', s.score); }
     }
    }
    if (b.life <= 0) b.active = false;
   });
  }

  if (playerGroup.current) {
   playerGroup.current.position.set(s.px, 0, s.pz);
   playerGroup.current.rotation.y = s.yaw + Math.PI;
   playerGroup.current.visible = s.invuln <= 0 || Math.floor(t * 14) % 2 === 0;
  }
  const targetCam = new T.Vector3(s.px * 0.55, 3.85, s.pz + 7.2);
  camera.position.lerp(targetCam, 1 - Math.exp(-dt * 8));
  camera.lookAt(s.px * 0.4, 1.65, s.pz - 6);

  if (t - s.lastHud > 0.1) {
   s.lastHud = t;
   const got = s.tickets.filter(tk => tk.got).length;
   const carIdx = s.pz > 2 ? 'Car 1 · Amber Hall' : s.pz > -16 ? 'Car 2 · Checkered Void' : s.pz > -34 ? 'Car 3 · Velvet Sleeper' : 'Locomotive Boss Car';
   onHud({
    mode: 'liminal', phase: s.phase, title: 'Backrooms Express',
    objective: got < 3 ? `Grab ${3 - got} Golden Ticket${3 - got > 1 ? 's' : ''} & blast shadows!` : 'Door unlocked! Conquer the Conductor Boss!',
    hp: s.hp, maxHp: s.maxHp, score: s.score, combo: s.combo,
    progress: got, goal: 3, progressLabel: `${got}/3 Tickets`,
    bossHp: got >= 3 ? Math.max(0, s.boss.hp) : undefined,
    bossMaxHp: got >= 3 ? s.boss.maxHp : undefined,
    stageLabel: carIdx, rewardCoins: 250, badge: 'Liminal Conductor',
   });
  }
 });

 return <group>
  <color attach="background" args={['#2b2010']} />
  <fog attach="fog" args={['#2b2010', 10, 56]} />
  <ambientLight intensity={0.85} color="#ffe8b8" />
  <hemisphereLight args={['#ffd98a', '#3b2410', 0.65]} />
  {/* Repeating liminal fluorescent corridors & arched train ribs */}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -14]}><planeGeometry args={[9.2, 74]} /><meshStandardMaterial color="#c9b489" roughness={0.75} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -14]}><planeGeometry args={[3.2, 74]} /><meshStandardMaterial color="#7f1d28" roughness={0.92} /></mesh>
  <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5.2, -14]}><planeGeometry args={[9.2, 74]} /><meshStandardMaterial color="#e6d2a4" roughness={0.85} /></mesh>
  <mesh position={[-4.5, 2.6, -14]}><boxGeometry args={[0.3, 5.2, 74]} /><meshStandardMaterial color="#d8c08a" roughness={0.82} /></mesh>
  <mesh position={[4.5, 2.6, -14]}><boxGeometry args={[0.3, 5.2, 74]} /><meshStandardMaterial color="#d8c08a" roughness={0.82} /></mesh>
  {Array.from({ length: 12 }, (_, i) => {
   const rz = 16 - i * 5.8;
   return <group key={i} position={[0, 0, rz]}>
    <mesh position={[-4.1, 2.6, 0]}><boxGeometry args={[0.35, 5.2, 0.35]} /><meshStandardMaterial color="#6b4423" /></mesh>
    <mesh position={[4.1, 2.6, 0]}><boxGeometry args={[0.35, 5.2, 0.35]} /><meshStandardMaterial color="#6b4423" /></mesh>
    <mesh position={[0, 5.02, 0]}><boxGeometry args={[8.5, 0.3, 0.35]} /><meshStandardMaterial color="#6b4423" /></mesh>
    {/* Buzzing warm fluorescent strip */}
    <mesh position={[0, 4.95, 2.6]}><boxGeometry args={[3.4, 0.1, 0.42]} /><meshBasicMaterial color="#fff8d6" /></mesh>
    {i % 2 === 0 && <pointLight position={[0, 4.2, 2.6]} color="#ffe6a3" intensity={9} distance={14} decay={2} />}
    {/* Liminal side doors with brass frames & knobs */}
    {[-4.32, 4.32].map(dx => <group key={dx} position={[dx, 1.5, 2.9]}>
     <mesh><boxGeometry args={[0.08, 3.0, 1.4]} /><meshStandardMaterial color="#4a2c18" /></mesh>
     <mesh position={[dx > 0 ? -0.06 : 0.06, -0.05, 0.45]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#f4c95d" metalness={0.85} /></mesh>
    </group>)}
   </group>;
  })}
  {/* Backrooms-style glowing barrier door before Locomotive Boss */}
  <mesh ref={doorRef} position={[0, 2.4, -36.5]}>
   <boxGeometry args={[8.2, 4.8, 0.4]} /><meshStandardMaterial color="#b45309" emissive="#f59e0b" emissiveIntensity={0.45} transparent opacity={0.82} />
  </mesh>
  {/* Golden Tickets with ornate brass border & star seal */}
  {state.current.tickets.map((tk, i) => <group key={i} ref={n => { ticketRefs.current[i] = n as unknown as T.Mesh; }} position={[tk.x, 1.3, tk.z]}>
   <mesh><boxGeometry args={[1.08, 0.62, 0.07]} /><meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.22} /></mesh>
   <mesh position={[0, 0, 0.02]}><boxGeometry args={[0.92, 0.46, 0.06]} /><meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={1.15} /></mesh>
   <mesh position={[0, 0, 0.06]}><octahedronGeometry args={[0.14]} /><meshStandardMaterial color="#991b1b" /></mesh>
  </group>)}
  {/* Patrol Shadow Phantoms */}
  {state.current.enemies.map((_, i) => <group key={i} ref={n => { enemyRefs.current[i] = n; }}><ShadowMonsterMesh color="#a855f7" /></group>)}
  {/* Conductor Boss */}
  <group ref={bossRef} position={[0, 0, -41]}><ShadowMonsterMesh boss color="#f43f5e" /></group>
  {/* Starlight Pulse Bolts */}
  {state.current.bolts.map((_, i) => <mesh key={i} ref={n => { boltRefs.current[i] = n; }} visible={false}>
   <sphereGeometry args={[0.28, 10, 8]} /><meshBasicMaterial color="#fef08a" />
  </mesh>)}
  <points ref={dustRef} geometry={dustGeo}><pointsMaterial color="#ffe599" size={0.09} transparent opacity={0.48} depthWrite={false} /></points>
  <group ref={playerGroup} position={[0, 0, 16]}><WardrobeCharacter avatar={avatar} walkSpeed={walkSpeed} /></group>
 </group>;
}

/**
 * 2) MONSTER TRAIN DEFENSE — High-speed 3-lane speeding train rooftop action!
 */
export function MonsterTrainDefense({ avatar, controlsPaused, inputRef, runKey, onHud, onWin, onSound }: CommonGameProps) {
 useGameKeys(controlsPaused);
 const { camera } = useThree();
 const lanes = [-2.4, 0, 2.4];
 const playerGroup = useRef<T.Group>(null);
 const scrollRef = useRef<T.Group>(null);
 const boltRefs = useRef<(T.Mesh | null)[]>([]);
 const mobRefs = useRef<(T.Group | null)[]>([]);
 const barRefs = useRef<(T.Mesh | null)[]>([]);
 const shieldMeshRef = useRef<T.Mesh>(null);

 const sRef = useRef({
  lane: 1, x: 0, y: 0, vy: 0,
  hp: 3, maxHp: 3, shield: 0, invuln: 0,
  score: 0, kills: 0, goal: 20, combo: 0,
  laneLock: 0, cooldown: 0, spawnTimer: 0.9, barTimer: 2.1,
  bolts: makeBolts(18),
  mobs: Array.from({ length: 10 }, (_, idx) => ({
   active: idx < 2,
   lane: idx === 0 ? 0 : 2,
   z: idx === 0 ? -16 : -26,
   speed: 13,
  })),
  bars: Array.from({ length: 5 }, (_, idx) => ({ active: idx === 0, lane: 1, z: -20 })),
  phase: 'playing' as 'playing' | 'won' | 'lost',
  lastHud: 0, wonFired: false,
 });

 useEffect(() => {
  sRef.current = {
   lane: 1, x: 0, y: 0, vy: 0, hp: 3, maxHp: 3, shield: 0, invuln: 0,
   score: 0, kills: 0, goal: 20, combo: 0, laneLock: 0, cooldown: 0, spawnTimer: 0.9, barTimer: 2.1,
   bolts: makeBolts(18),
   mobs: Array.from({ length: 10 }, (_, idx) => ({ active: idx < 2, lane: idx === 0 ? 0 : 2, z: idx === 0 ? -16 : -26, speed: 13 })),
   bars: Array.from({ length: 5 }, (_, idx) => ({ active: idx === 0, lane: 1, z: -20 })),
   phase: 'playing', lastHud: 0, wonFired: false,
  };
 }, [runKey]);

 useFrame(({ clock }, rawDt) => {
  const dt = Math.min(rawDt, 0.05);
  const t = clock.elapsedTime;
  const s = sRef.current;

  if (scrollRef.current) scrollRef.current.position.z = (t * 28) % 8;

  if (s.phase === 'playing') {
   s.invuln = Math.max(0, s.invuln - dt);
   s.shield = Math.max(0, s.shield - dt);
   s.laneLock = Math.max(0, s.laneLock - dt);
   s.cooldown = Math.max(0, s.cooldown - dt);

   const goLeft = gameKeys.has('a') || gameKeys.has('arrowleft') || inputRef.current.left;
   const goRight = gameKeys.has('d') || gameKeys.has('arrowright') || inputRef.current.right;
   if (s.laneLock <= 0) {
    if (goLeft && s.lane > 0) { s.lane--; s.laneLock = 0.16; }
    else if (goRight && s.lane < 2) { s.lane++; s.laneLock = 0.16; }
   }
   s.x = T.MathUtils.damp(s.x, lanes[s.lane], 16, dt);

   if ((gameKeys.has(' ') || gameKeys.has('w') || gameKeys.has('arrowup') || inputRef.current.jump) && s.y <= 0.01) {
    s.vy = 11.2;
   }
   if (s.y > 0 || s.vy > 0) {
    s.y += s.vy * dt; s.vy -= 26 * dt;
    if (s.y <= 0) { s.y = 0; s.vy = 0; }
   }

   const fireWant = gameKeys.has('e') || gameKeys.has('f') || inputRef.current.fire;
   if ((fireWant || s.cooldown <= 0) && s.cooldown <= 0) {
    // Auto-pulse gentle cadence + faster when holding Fire!
    const slot = s.bolts.find(b => !b.active);
    if (slot) {
     slot.active = true; slot.x = s.x; slot.y = 1.1 + s.y; slot.z = 5.0;
     slot.vx = 0; slot.vy = 0; slot.vz = -34; slot.life = 1.5;
     s.cooldown = fireWant ? 0.18 : 0.42;
     if (fireWant) onSound('shoot');
    }
   }

   s.spawnTimer -= dt;
   if (s.spawnTimer <= 0) {
    const slot = s.mobs.find(m => !m.active);
    if (slot) {
     slot.active = true; slot.lane = Math.floor(Math.random() * 3); slot.z = -46;
     slot.speed = 13 + Math.min(8, s.kills * 0.35);
    }
    s.spawnTimer = Math.max(0.48, 1.05 - s.kills * 0.02);
   }

   s.barTimer -= dt;
   if (s.barTimer <= 0) {
    const slot = s.bars.find(b => !b.active);
    if (slot) { slot.active = true; slot.lane = Math.floor(Math.random() * 3); slot.z = -48; }
    s.barTimer = 2.6 + Math.random() * 1.4;
   }

   s.mobs.forEach((m, i) => {
    const g = mobRefs.current[i];
    if (!m.active) { if (g) g.visible = false; return; }
    m.z += m.speed * dt;
    if (g) { g.visible = true; g.position.set(lanes[m.lane], Math.sin(t * 9 + i) * 0.12, m.z); }
    if (m.z > 5.0 && m.z < 7.2 && Math.abs(s.x - lanes[m.lane]) < 1.15 && s.y < 1.2 && s.invuln <= 0) {
     m.active = false;
     if (s.shield > 0) { s.shield = 0; onSound('pickup'); }
     else { s.hp--; s.invuln = 1.2; s.combo = 0; onSound('hurt'); if (s.hp <= 0) s.phase = 'lost'; }
    }
    if (m.z > 12) m.active = false;
   });

   s.bars.forEach((bar, i) => {
    const g = barRefs.current[i];
    if (!bar.active) { if (g) g.visible = false; return; }
    bar.z += 16 * dt;
    if (g) { g.visible = true; g.position.set(lanes[bar.lane], 0.45, bar.z); }
    if (bar.z > 5.2 && bar.z < 6.8 && Math.abs(s.x - lanes[bar.lane]) < 1.1 && s.y < 0.75 && s.invuln <= 0) {
     bar.active = false; s.hp--; s.invuln = 1.2; s.combo = 0; onSound('hurt');
     if (s.hp <= 0) s.phase = 'lost';
    }
    if (bar.z > 12) bar.active = false;
   });

   s.bolts.forEach((b, i) => {
    const mesh = boltRefs.current[i];
    if (!b.active) { if (mesh) mesh.visible = false; return; }
    b.life -= dt; b.z += b.vz * dt;
    if (mesh) { mesh.visible = true; mesh.position.set(b.x, b.y, b.z); }
    for (const m of s.mobs) {
     if (m.active && Math.abs(b.x - lanes[m.lane]) < 1.25 && Math.abs(b.z - m.z) < 1.6) {
      b.active = false; m.active = false; s.kills++; s.combo++; s.score += 60 + s.combo * 5;
      onSound('hit');
      if (s.kills >= s.goal) {
       s.phase = 'won';
       if (!s.wonFired) { s.wonFired = true; onSound('win'); onWin(200, 'Train Hero', s.score); }
      }
      break;
     }
    }
    if (b.life <= 0) b.active = false;
   });
  }

  if (playerGroup.current) {
   playerGroup.current.position.set(s.x, s.y, 6);
   playerGroup.current.rotation.y = Math.PI;
  }
  if (shieldMeshRef.current) shieldMeshRef.current.visible = s.shield > 0;
  camera.position.lerp(new T.Vector3(s.x * 0.45, 5.2, 13.5), 1 - Math.exp(-dt * 8));
  camera.lookAt(s.x * 0.25, 1.5, -14);

  if (t - s.lastHud > 0.1) {
   s.lastHud = t;
   onHud({
    mode: 'train', phase: s.phase, title: 'Monster Train Defense',
    objective: 'Switch lanes, jump barriers & blast 20 monsters!',
    hp: s.hp, maxHp: s.maxHp, score: s.score, combo: s.combo,
    progress: s.kills, goal: s.goal, progressLabel: `${s.kills}/${s.goal} Defeated`,
    stageLabel: 'Speeding Midnight Express', rewardCoins: 200, badge: 'Train Hero',
   });
  }
 });

 return <group>
  <color attach="background" args={['#09142b']} />
  <fog attach="fog" args={['#09142b', 18, 66]} />
  <ambientLight intensity={0.9} color="#cce8ff" />
  <directionalLight position={[6, 12, 8]} intensity={1.8} color="#fff4d6" />
  {/* 3-lane speeding train rooftop */}
  <mesh position={[0, -0.5, -16]}><boxGeometry args={[8.2, 1.0, 74]} /><meshStandardMaterial color="#7f1d28" roughness={0.5} /></mesh>
  {lanes.map((lx, i) => <mesh key={i} position={[lx, 0.02, -16]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.9, 74]} /><meshStandardMaterial color={i === 1 ? '#1e3a5f' : '#2c486e'} roughness={0.6} /></mesh>)}
  {[-3.9, 3.9].map(rx => <mesh key={rx} position={[rx, 0.14, -16]}><boxGeometry args={[0.25, 0.28, 74]} /><meshStandardMaterial color="#fde68a" metalness={0.8} /></mesh>)}
  {/* Scrolling aurora tunnel arches & grounded snow-bank pines */}
  <group ref={scrollRef}>
   {Array.from({ length: 10 }, (_, i) => {
    const az = 8 - i * 8;
    return <group key={i} position={[0, 0, az]}>
     <mesh position={[0, 2.2, 0]}><torusGeometry args={[7.4, 0.28, 12, 36, Math.PI]} /><meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.65} /></mesh>
     {[-7.2, 7.2].map(tx => <group key={tx} position={[tx, -0.5, -4]}>
      <mesh position={[0, -0.35, 0]} scale={[1.8, 0.65, 2.4]}><sphereGeometry args={[1.6, 10, 8]} /><meshStandardMaterial color="#dbeafe" roughness={0.92} /></mesh>
      <mesh position={[0, 1.8, 0]}><coneGeometry args={[1.55, 3.2, 10]} /><meshStandardMaterial color="#1a5c49" /></mesh>
      <mesh position={[0, 3.1, 0]}><coneGeometry args={[1.15, 2.6, 10]} /><meshStandardMaterial color="#2a9d8f" /></mesh>
      <mesh position={[0, 4.15, 0]}><coneGeometry args={[0.62, 1.2, 10]} /><meshStandardMaterial color="#f8fafc" /></mesh>
     </group>)}
    </group>;
   })}
  </group>
  {sRef.current.mobs.map((_, i) => <group key={i} ref={n => { mobRefs.current[i] = n; }} visible={false}><ShadowMonsterMesh color="#38bdf8" /></group>)}
  {sRef.current.bars.map((_, i) => <mesh key={i} ref={n => { barRefs.current[i] = n; }} visible={false}>
   <boxGeometry args={[2.0, 0.85, 0.55]} /><meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.55} />
  </mesh>)}
  {sRef.current.bolts.map((_, i) => <mesh key={i} ref={n => { boltRefs.current[i] = n; }} visible={false}>
   <sphereGeometry args={[0.28, 10, 8]} /><meshBasicMaterial color="#7dd3fc" />
  </mesh>)}
  <group ref={playerGroup} position={[0, 0, 6]}>
   <WardrobeCharacter avatar={avatar} />
   <mesh ref={shieldMeshRef} visible={false} position={[0, 1.0, 0]}><sphereGeometry args={[1.15, 16, 12]} /><meshBasicMaterial color="#22d3ee" transparent opacity={0.28} /></mesh>
  </group>
 </group>;
}

/**
 * 3) TOYBOX MONSTER ARENA — 3-wave festive survival & Giant Yeti Boss!
 */
export function ToyboxArenaGame({ avatar, controlsPaused, inputRef, runKey, onHud, onWin, onSound }: CommonGameProps) {
 useGameKeys(controlsPaused);
 const { camera } = useThree();
 const playerGroup = useRef<T.Group>(null);
 const walkSpeed = useRef(0);
 const boltRefs = useRef<(T.Mesh | null)[]>([]);
 const mobRefs = useRef<(T.Group | null)[]>([]);

 const sRef = useRef({
  px: 0, pz: 5.5, yaw: 0, y: 0, vy: 0,
  hp: 4, maxHp: 4, invuln: 0,
  wave: 1, kills: 0, waveGoal: 12, score: 0, combo: 0, cooldown: 0,
  mobs: Array.from({ length: 8 }, (_, idx) => ({
   active: idx < 2,
   x: idx === 0 ? -4.8 : 4.8,
   z: -4.2,
   hp: 2,
   maxHp: 2,
   boss: false,
   speed: 2.3,
  })),
  spawned: 2, spawnTimer: 1.1,
  bolts: makeBolts(18),
  phase: 'playing' as 'playing' | 'won' | 'lost',
  lastHud: 0, wonFired: false,
 });

 useEffect(() => {
  sRef.current = {
   px: 0, pz: 5.5, yaw: 0, y: 0, vy: 0, hp: 4, maxHp: 4, invuln: 0,
   wave: 1, kills: 0, waveGoal: 12, score: 0, combo: 0, cooldown: 0,
   mobs: Array.from({ length: 8 }, (_, idx) => ({ active: idx < 2, x: idx === 0 ? -4.8 : 4.8, z: -4.2, hp: 2, maxHp: 2, boss: false, speed: 2.3 })),
   spawned: 2, spawnTimer: 1.1, bolts: makeBolts(18),
   phase: 'playing', lastHud: 0, wonFired: false,
  };
 }, [runKey]);

 useFrame(({ clock }, rawDt) => {
  const dt = Math.min(rawDt, 0.05);
  const t = clock.elapsedTime;
  const s = sRef.current;

  if (s.phase === 'playing') {
   s.invuln = Math.max(0, s.invuln - dt);
   s.cooldown = Math.max(0, s.cooldown - dt);
   const fwd = (gameKeys.has('w') || gameKeys.has('arrowup') ? 1 : 0) - (gameKeys.has('s') || gameKeys.has('arrowdown') ? 1 : 0);
   const lat = (gameKeys.has('d') || gameKeys.has('arrowright') || inputRef.current.right ? 1 : 0) - (gameKeys.has('a') || gameKeys.has('arrowleft') || inputRef.current.left ? 1 : 0);
   const len = Math.max(1, Math.hypot(fwd, lat));
   const vx = (lat / len) * 8.6;
   const vz = (-fwd / len) * 8.6;
   s.px += vx * dt; s.pz += vz * dt;
   const dist = Math.hypot(s.px, s.pz);
   if (dist > 10.6) { s.px *= 10.6 / dist; s.pz *= 10.6 / dist; }
   walkSpeed.current = Math.hypot(vx, vz);
   if (Math.hypot(vx, vz) > 0.1) s.yaw = Math.atan2(-vx, -vz);

   if ((gameKeys.has(' ') || inputRef.current.jump) && s.y <= 0.01) s.vy = 10.5;
   if (s.y > 0 || s.vy > 0) { s.y += s.vy * dt; s.vy -= 24 * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; } }

   // Spawn wave monsters + Wave 3 Boss (dedicated slot 7)!
   s.spawnTimer -= dt;
   if (s.spawnTimer <= 0 && s.spawned < s.waveGoal) {
    const isBoss = s.spawned === s.waveGoal - 1;
    const slot = isBoss ? s.mobs[7] : s.mobs.slice(0, 7).find(m => !m.active);
    if (slot) {
     const ang = Math.random() * Math.PI * 2;
     slot.active = true; slot.x = Math.cos(ang) * 11.2; slot.z = Math.sin(ang) * 11.2;
     slot.boss = isBoss; slot.hp = isBoss ? 6 : 2; slot.maxHp = slot.hp;
     slot.speed = isBoss ? 2.1 : 2.2 + s.spawned * 0.12;
     s.spawned++;
    }
    s.spawnTimer = 1.45;
   }

   // Aim & shoot nearest monster automatically when pressing Fire / E / F!
   const fireWant = gameKeys.has('e') || gameKeys.has('f') || inputRef.current.fire;
   if (fireWant && s.cooldown <= 0) {
    let dirX = -Math.sin(s.yaw), dirZ = -Math.cos(s.yaw);
    let bestD = Infinity;
    for (const m of s.mobs) {
     if (!m.active) continue;
     const d = Math.hypot(m.x - s.px, m.z - s.pz);
     if (d < bestD) { bestD = d; dirX = (m.x - s.px) / Math.max(0.1, d); dirZ = (m.z - s.pz) / Math.max(0.1, d); }
    }
    const slot = s.bolts.find(b => !b.active);
    if (slot) {
     slot.active = true; slot.x = s.px; slot.y = 1.15 + s.y; slot.z = s.pz;
     slot.vx = dirX * 26; slot.vy = 0; slot.vz = dirZ * 26; slot.life = 1.25;
     s.cooldown = 0.22; onSound('shoot');
    }
   }

   s.mobs.forEach((m, i) => {
    const g = mobRefs.current[i];
    if (!m.active) { if (g) g.visible = false; return; }
    const dx = s.px - m.x, dz = s.pz - m.z;
    const d = Math.max(0.1, Math.hypot(dx, dz));
    m.x += (dx / d) * m.speed * dt;
    m.z += (dz / d) * m.speed * dt;
    if (g) { g.visible = true; g.position.set(m.x, Math.sin(t * 4 + i) * 0.12, m.z); g.lookAt(s.px, 0, s.pz); }
    if (d < (m.boss ? 1.55 : 1.05) && s.invuln <= 0 && s.y < 1.1) {
     s.hp--; s.invuln = 1.25; s.combo = 0; onSound('hurt');
     if (s.hp <= 0) s.phase = 'lost';
    }
   });

   s.bolts.forEach((b, i) => {
    const mesh = boltRefs.current[i];
    if (!b.active) { if (mesh) mesh.visible = false; return; }
    b.life -= dt; b.x += b.vx * dt; b.z += b.vz * dt;
    if (mesh) { mesh.visible = true; mesh.position.set(b.x, b.y, b.z); }
    for (const m of s.mobs) {
     if (m.active && Math.hypot(b.x - m.x, b.z - m.z) < (m.boss ? 1.65 : 1.1)) {
      b.active = false; m.hp--; s.combo++; s.score += 50; onSound('hit');
      if (m.hp <= 0) {
       m.active = false; s.kills++; s.score += m.boss ? 400 : 100;
       if (s.kills >= s.waveGoal) {
        s.phase = 'won';
        if (!s.wonFired) { s.wonFired = true; onSound('win'); onWin(220, 'Village Guardian', s.score); }
       }
      }
      break;
     }
    }
    if (b.life <= 0) b.active = false;
   });
  }

  if (playerGroup.current) {
   playerGroup.current.position.set(s.px, s.y, s.pz);
   playerGroup.current.rotation.y = s.yaw + Math.PI;
  }
  camera.position.lerp(new T.Vector3(s.px * 0.45, 9.5, s.pz * 0.45 + 14.5), 1 - Math.exp(-dt * 6));
  camera.lookAt(s.px * 0.2, 0.8, s.pz * 0.2);

  if (t - s.lastHud > 0.1) {
   s.lastHud = t;
   const boss = s.mobs.find(m => m.active && m.boss);
   onHud({
    mode: 'arena', phase: s.phase, title: 'Toybox Monster Arena',
    objective: boss ? 'Defeat the Giant Shadow Boss!' : 'Blast monsters with auto-aim Starlight!',
    hp: s.hp, maxHp: s.maxHp, score: s.score, combo: s.combo,
    progress: s.kills, goal: s.waveGoal, progressLabel: `${s.kills}/${s.waveGoal} Monsters`,
    bossHp: boss ? boss.hp : undefined, bossMaxHp: boss ? boss.maxHp : undefined,
    stageLabel: s.kills < 4 ? 'Wave 1 · Frost Slimes' : s.kills < 8 ? 'Wave 2 · Golem Rush' : 'Wave 3 · Boss Finale',
    rewardCoins: 220, badge: 'Village Guardian',
   });
  }
 });

 return <group>
  <color attach="background" args={['#241135']} />
  <fog attach="fog" args={['#241135', 18, 52]} />
  <ambientLight intensity={0.95} color="#f5e6ff" />
  <directionalLight position={[8, 16, 10]} intensity={1.8} color="#ffe8d6" />
  <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[13, 40]} /><meshStandardMaterial color="#e8eef7" roughness={0.62} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}><ringGeometry args={[5.2, 5.55, 40]} /><meshBasicMaterial color="#93c5fd" transparent opacity={0.45} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}><ringGeometry args={[8.4, 8.75, 40]} /><meshBasicMaterial color="#fca5a5" transparent opacity={0.38} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[11.2, 12.6, 40]} /><meshStandardMaterial color="#991b22" emissive="#dc2626" emissiveIntensity={0.35} /></mesh>
  {/* Central Gift Core with bow & golden halo */}
  <group position={[0, 0.65, 0]}>
   <mesh><boxGeometry args={[1.38, 1.3, 1.38]} /><meshStandardMaterial color="#dc2626" roughness={0.42} /></mesh>
   <mesh><boxGeometry args={[1.42, 0.24, 0.28]} /><meshStandardMaterial color="#fde047" metalness={0.8} /></mesh>
   <mesh><boxGeometry args={[0.28, 1.34, 1.42]} /><meshStandardMaterial color="#fde047" metalness={0.8} /></mesh>
   {[-0.26, 0.26].map(bx => <mesh key={bx} position={[bx, 0.78, 0]} rotation={[0, 0, bx > 0 ? -0.4 : 0.4]}><torusGeometry args={[0.22, 0.07, 8, 14]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.5} /></mesh>)}
   <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.62, 0]}><ringGeometry args={[1.3, 1.55, 28]} /><meshBasicMaterial color="#fde047" transparent opacity={0.72} /></mesh>
  </group>
  {/* Perimeter candy pillars with golden finials */}
  {Array.from({ length: 12 }, (_, i) => {
   const a = (i / 12) * Math.PI * 2;
   return <group key={i} position={[Math.cos(a) * 12.4, 0, Math.sin(a) * 12.4]}>
    <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.35, 0.4, 3.0, 10]} /><meshStandardMaterial color={i % 2 ? '#fffaf7' : '#dc2626'} /></mesh>
    <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.38, 0.38, 0.45, 10]} /><meshStandardMaterial color={i % 2 ? '#dc2626' : '#fffaf7'} /></mesh>
    <mesh position={[0, 3.22, 0]}><sphereGeometry args={[0.26, 10, 8]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.7} metalness={0.8} /></mesh>
   </group>;
  })}
  {sRef.current.mobs.map((_, i) => <group key={i} ref={n => { mobRefs.current[i] = n; }} visible={false}>
   {i === 7 ? <ShadowMonsterMesh boss color="#f43f5e" /> : <FrostSlimeMesh color={i % 2 ? '#22d3ee' : '#38bdf8'} />}
  </group>)}
  {sRef.current.bolts.map((_, i) => <mesh key={i} ref={n => { boltRefs.current[i] = n; }} visible={false}>
   <sphereGeometry args={[0.26, 10, 8]} /><meshBasicMaterial color="#fde047" />
  </mesh>)}
  <group ref={playerGroup} position={[0, 0, 5.5]}><WardrobeCharacter avatar={avatar} walkSpeed={walkSpeed} /></group>
 </group>;
}

/**
 * 4) SLEIGH TUNNEL DODGE — Full vertical height & horizontal width flying sleigh vs rushing tunnel trains!
 */
type TunnelTrainSlot = {
 active: boolean;
 x: number; // lane X (-4.4, 0, 4.4)
 y: number; // 0 = lower track, 5.4 = elevated sky viaduct track
 z: number; // approaches from -66 -> +16
 len: number;
 speed: number;
 passed: boolean;
 color: string;
};

type TunnelRing = { active: boolean; x: number; y: number; z: number; speed: number };

const TUNNEL_LANES = [-4.4, 0, 4.4];

export function SleighTunnelGame({ avatar, controlsPaused, inputRef, runKey, onHud, onWin, onSound }: CommonGameProps) {
 useGameKeys(controlsPaused);
 const { camera } = useThree();
 const sleighRef = useRef<T.Group>(null);
 const scrollRef = useRef<T.Group>(null);
 const trainRefs = useRef<(T.Group | null)[]>([]);
 const ringRefs = useRef<(T.Mesh | null)[]>([]);

 const makeInitialTrains = (): TunnelTrainSlot[] => {
  const arr: TunnelTrainSlot[] = Array.from({ length: 8 }, (_, i) => ({
   active: i < 2,
   x: i === 0 ? -4.4 : 4.4,
   y: i === 1 ? 5.6 : 0,
   z: i === 0 ? -24 : -42,
   len: 14,
   speed: 22,
   passed: false,
   color: i % 2 === 0 ? '#991b22' : '#1e4b5b',
  }));
  return arr;
 };

 const sRef = useRef({
  x: 0, y: 3.4, pitch: 0, roll: 0,
  hp: 3, maxHp: 3, invuln: 0,
  score: 0, combo: 0, dodged: 0, goal: 15,
  spawnTimer: 1.5, waveIdx: 0,
  trains: makeInitialTrains(),
  rings: Array.from({ length: 4 }, (_, i) => ({ active: i === 0, x: 0, y: i === 0 ? 6.8 : 3.2, z: -26 - i * 18, speed: 22 })) as TunnelRing[],
  phase: 'playing' as 'playing' | 'won' | 'lost',
  lastHud: 0, wonFired: false,
 });

 useEffect(() => {
  sRef.current = {
   x: 0, y: 3.4, pitch: 0, roll: 0,
   hp: 3, maxHp: 3, invuln: 0,
   score: 0, combo: 0, dodged: 0, goal: 15,
   spawnTimer: 1.5, waveIdx: 0,
   trains: makeInitialTrains(),
   rings: Array.from({ length: 4 }, (_, i) => ({ active: i === 0, x: 0, y: i === 0 ? 6.8 : 3.2, z: -26 - i * 18, speed: 22 })),
   phase: 'playing', lastHud: 0, wonFired: false,
  };
 }, [runKey]);

 useFrame(({ clock }, rawDt) => {
  const dt = Math.min(rawDt, 0.05);
  const t = clock.elapsedTime;
  const s = sRef.current;

  if (scrollRef.current) scrollRef.current.position.z = (t * 28) % 10;

  if (s.phase === 'playing') {
   s.invuln = Math.max(0, s.invuln - dt);

   // Full smooth 2D flight: Left/Right width (-6.0 .. +6.0) & Up/Down height (1.1 .. 9.6)
   const goLeft = gameKeys.has('a') || gameKeys.has('arrowleft') || inputRef.current.left;
   const goRight = gameKeys.has('d') || gameKeys.has('arrowright') || inputRef.current.right;
   const goUp = gameKeys.has('w') || gameKeys.has('arrowup') || gameKeys.has(' ') || gameKeys.has('r') || !!inputRef.current.up || inputRef.current.jump;
   const goDown = gameKeys.has('s') || gameKeys.has('arrowdown') || gameKeys.has('shift') || gameKeys.has('q') || !!inputRef.current.down;

   const moveX = (goRight ? 1 : 0) - (goLeft ? 1 : 0);
   const moveY = (goUp ? 1 : 0) - (goDown ? 1 : 0);
   s.x = T.MathUtils.clamp(s.x + moveX * 13.5 * dt, -5.8, 5.8);
   const archMaxY = 2.0 + Math.sqrt(Math.max(1, 7.1 * 7.1 - s.x * s.x));
   s.y = T.MathUtils.clamp(s.y + moveY * 10.5 * dt, 1.15, Math.min(8.6, archMaxY));
   s.roll = T.MathUtils.damp(s.roll, -moveX * 0.34, 10, dt);
   s.pitch = T.MathUtils.damp(s.pitch, moveY * 0.28, 10, dt);

   // Spawn structured train waves guaranteeing a clear vertical OR horizontal escape gap!
   s.spawnTimer -= dt;
   if (s.spawnTimer <= 0) {
    const pattern = s.waveIdx % 4;
    s.waveIdx++;
    const speed = 22 + Math.min(10, s.dodged * 0.55);
    const spawnTrain = (laneX: number, y: number, color: string) => {
     const slot = s.trains.find(tr => !tr.active);
     if (!slot) return;
     slot.active = true; slot.x = laneX; slot.y = y; slot.z = -68; slot.len = 14; slot.speed = speed; slot.passed = false; slot.color = color;
    };
    const spawnRing = (rx: number, ry: number) => {
     const r = s.rings.find(rg => !rg.active);
     if (!r) return;
     r.active = true; r.x = rx; r.y = ry; r.z = -68; r.speed = speed;
    };
    if (pattern === 0) {
     // Triple ground express -> fly OVER vertically (climb high)!
     spawnTrain(TUNNEL_LANES[0], 0, '#991b22');
     spawnTrain(TUNNEL_LANES[1], 0, '#1e4b5b');
     spawnTrain(TUNNEL_LANES[2], 0, '#991b22');
     spawnRing(0, 7.2);
    } else if (pattern === 1) {
     // Elevated sky viaduct train blocking center & left -> dive LOW or fly RIGHT!
     spawnTrain(TUNNEL_LANES[0], 5.6, '#1e3a8a');
     spawnTrain(TUNNEL_LANES[1], 5.6, '#7f1d1d');
     spawnRing(4.2, 3.0);
    } else if (pattern === 2) {
     // Split twin express blocking left ground + right sky -> weave diagonal gap!
     spawnTrain(TUNNEL_LANES[0], 0, '#991b22');
     spawnTrain(TUNNEL_LANES[2], 5.6, '#1e4b5b');
     spawnRing(0, 4.4);
    } else {
     // Center high + side low -> weave cleanly through right ground or upper center!
     spawnTrain(TUNNEL_LANES[1], 5.6, '#7e22ce');
     spawnTrain(TUNNEL_LANES[0], 0, '#1e4b5b');
     spawnRing(4.4, 2.8);
    }
    s.spawnTimer = Math.max(1.8, 2.55 - s.dodged * 0.04);
   }

   // Advance trains & check 3D sleigh collision (fair generous hitbox!)
   s.trains.forEach((tr, i) => {
    const g = trainRefs.current[i];
    if (!tr.active) { if (g) g.visible = false; return; }
    tr.z += tr.speed * dt;
    if (g) { g.visible = true; g.position.set(tr.x, tr.y, tr.z); }
    const hitZ = Math.abs(tr.z - 6) < tr.len * 0.5 + 1.1;
    const hitX = Math.abs(s.x - tr.x) < 2.15;
    const hitY = s.y + 0.65 > tr.y && s.y - 0.5 < tr.y + 3.85;
    if (hitZ && hitX && hitY && s.invuln <= 0) {
     s.hp--; s.invuln = 1.45; s.combo = 0; onSound('hurt');
     if (s.hp <= 0) s.phase = 'lost';
    }
    if (!tr.passed && tr.z > 12) {
     tr.passed = true; s.dodged++; s.combo++; s.score += 75;
     if (s.dodged >= s.goal) {
      s.phase = 'won';
      if (!s.wonFired) { s.wonFired = true; onSound('win'); onWin(240, 'Sky Sleigh Ace', s.score); }
     }
    }
    if (tr.z > 22) tr.active = false;
   });

   // Advance golden bonus rings
   s.rings.forEach((rg, i) => {
    const m = ringRefs.current[i];
    if (!rg.active) { if (m) m.visible = false; return; }
    rg.z += rg.speed * dt;
    if (m) { m.visible = true; m.position.set(rg.x, rg.y, rg.z); m.rotation.z = t * 2.2 + i; }
    if (Math.abs(rg.z - 6) < 1.8 && Math.hypot(s.x - rg.x, s.y - rg.y) < 2.1) {
     rg.active = false; s.score += 150; s.combo++; onSound('pickup');
    }
    if (rg.z > 8.5) rg.active = false;
   });
  }

  if (sleighRef.current) {
   sleighRef.current.position.set(s.x, s.y + Math.sin(t * 3.5) * 0.14, 6);
   sleighRef.current.rotation.set(s.pitch, 0, s.roll);
   sleighRef.current.visible = s.invuln <= 0 || Math.floor(t * 14) % 2 === 0;
  }
  const camTarget = new T.Vector3(s.x * 0.55, s.y * 0.6 + 2.6, 15.8);
  camera.position.lerp(camTarget, 1 - Math.exp(-dt * 8));
  camera.lookAt(s.x * 0.35, s.y * 0.55 + 1.5, -18);

  if (t - s.lastHud > 0.1) {
   s.lastHud = t;
   const side = s.x < -1.8 ? 'Left' : s.x > 1.8 ? 'Right' : 'Center';
   onHud({
    mode: 'tunnel', phase: s.phase, title: 'Sleigh Tunnel Dodge',
    objective: 'Fly UP/DOWN/LEFT/RIGHT to dodge rushing trains & hit gold rings!',
    hp: s.hp, maxHp: s.maxHp, score: s.score, combo: s.combo,
    progress: s.dodged, goal: s.goal, progressLabel: `${s.dodged}/${s.goal} Trains Dodged`,
    stageLabel: `Alt ${Math.round(s.y * 4)}m · ${side}`, rewardCoins: 240, badge: 'Sky Sleigh Ace',
   });
  }
 });

 return <group>
  <color attach="background" args={['#0c1830']} />
  <fog attach="fog" args={['#0c1830', 18, 74]} />
  <ambientLight intensity={0.95} color="#dbeafe" />
  <directionalLight position={[4, 14, 12]} intensity={1.8} color="#fff1d6" />
  {/* Tunnel floor + 3 lower glowing rails */}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -24]}><planeGeometry args={[24, 96]} /><meshStandardMaterial color="#1e293b" roughness={0.82} /></mesh>
  {TUNNEL_LANES.map(lx => <group key={'rail' + lx}>
   {[-0.85, 0.85].map(rx => <mesh key={rx} position={[lx + rx, 0.06, -24]}><boxGeometry args={[0.14, 0.12, 96]} /><meshStandardMaterial color="#94a3b8" metalness={0.85} /></mesh>)}
   {/* Subtle upper sky-track guide rail */}
   <mesh position={[lx, 5.55, -24]}><boxGeometry args={[2.2, 0.12, 96]} /><meshStandardMaterial color="#38bdf8" transparent opacity={0.22} /></mesh>
  </group>)}
  {/* Scrolling grand stone & fairy-light railway tunnel arches */}
  <group ref={scrollRef}>
   {Array.from({ length: 10 }, (_, i) => {
    const az = 12 - i * 10;
    return <group key={i} position={[0, 0, az]}>
     <mesh position={[0, 2.0, 0]}><torusGeometry args={[10.8, 0.56, 12, 32, Math.PI]} /><meshStandardMaterial color="#475569" roughness={0.8} /></mesh>
     <mesh position={[0, 2.0, 0]}><torusGeometry args={[10.1, 0.12, 8, 32, Math.PI]} /><meshBasicMaterial color={i % 2 ? '#fde047' : '#38bdf8'} /></mesh>
     {[-10.4, 10.4].map(wx => <group key={wx} position={[wx, 1.0, 0]}>
      <mesh><boxGeometry args={[0.9, 2.4, 1.0]} /><meshStandardMaterial color="#334155" /></mesh>
      {/* Glowing cavern ice crystals & recovery lights */}
      <mesh position={[wx > 0 ? -0.95 : 0.95, 0.5, 0]} rotation={[0.1, 0, wx > 0 ? 0.35 : -0.35]} scale={[0.45, 1.65, 0.45]}>
       <octahedronGeometry args={[0.65, 0]} /><meshStandardMaterial color={i % 2 ? '#c084fc' : '#38bdf8'} emissive={i % 2 ? '#c084fc' : '#38bdf8'} emissiveIntensity={0.95} />
      </mesh>
      {i % 3 === 0 && <mesh position={[wx > 0 ? -1.1 : 1.1, 1.9, 0]}><sphereGeometry args={[0.24, 8, 6]} /><meshBasicMaterial color="#4ade80" /></mesh>}
     </group>)}
    </group>;
   })}
  </group>
  {/* Passing Polar Express Trains */}
  {sRef.current.trains.map((tr, i) => <group key={i} ref={n => { trainRefs.current[i] = n; }} visible={false}>
   <mesh position={[0, 0.25, 0]}><boxGeometry args={[2.6, 0.5, 13.4]} /><meshStandardMaterial color="#0f172a" roughness={0.9} /></mesh>
   <mesh position={[0, 1.9, 0]}><boxGeometry args={[3.1, 3.3, 14]} /><meshStandardMaterial color={tr.color} roughness={0.42} /></mesh>
   <mesh position={[0, 3.82, 0]}><boxGeometry args={[3.28, 0.28, 14.1]} /><meshStandardMaterial color="#e2e8f0" roughness={0.85} /></mesh>
   <mesh position={[0, 2.0, 0]}><boxGeometry args={[3.16, 0.26, 14.05]} /><meshStandardMaterial color="#fde68a" metalness={0.8} /></mesh>
   {/* Bright glowing front headlamps warning the player */}
   {[-0.95, 0.95].map(hx => <mesh key={hx} position={[hx, 2.1, 7.06]}><sphereGeometry args={[0.38, 10, 8]} /><meshBasicMaterial color="#fef08a" /></mesh>)}
   {/* Passenger warm lit windows */}
   {[-4.5, -2.0, 0.5, 3.0, 5.2].map(wz => [-1.57, 1.57].map(wx => <mesh key={wz + ':' + wx} position={[wx, 2.65, wz]}>
    <boxGeometry args={[0.04, 0.95, 1.4]} /><meshBasicMaterial color="#fde68a" />
   </mesh>))}
  </group>)}
  {/* Golden Bonus Rings in safe escape gaps */}
  {sRef.current.rings.map((_, i) => <mesh key={i} ref={n => { ringRefs.current[i] = n; }} visible={false}>
   <torusGeometry args={[1.55, 0.16, 10, 28]} /><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.5} metalness={0.8} />
  </mesh>)}
  {/* Player's Flying Sleigh + Avatar */}
  <group ref={sleighRef} position={[0, 3.4, 6]}>
   <VehicleModel type="sleigh" speed={16} headlights />
   <group position={[0, 0.72, 0.15]} rotation={[0, Math.PI, 0]} scale={0.92}>
    <WardrobeCharacter avatar={avatar} driving />
   </group>
  </group>
 </group>;
}
