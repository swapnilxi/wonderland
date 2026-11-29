import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as T from 'three';
import { houseAt, type HouseKind } from './houses';
import { Ball, Balloon, Box, Cake, Character, Disc, Flower, Glow, Ring, Sign, Tube } from './models';
import { useGame } from './state';

export const HOUSE_INTERIOR_ORIGIN = { x: 200, y: 0, z: 200 };

function PropVisual({ kind, slot, accent }: { kind: HouseKind; slot: number; accent: string }) {
  if (kind === 'bakery') {
    if (slot === 0) return <><Disc p={[0, .09, 0]} top={.18} base={.13} h={.18} c="#e7a675" /><Ball p={[0, .24, 0]} s={[.2, .16, .2]} c="#ff85a1" /><Ball p={[0, .38, 0]} s={[.06, .06, .06]} c="#ff414d" /></>;
    if (slot === 1) return <group scale={.24}><Cake candles /></group>;
    return <><Ball p={[0, .09, 0]} s={[.24, .11, .14]} c="#ebb062" /><Ball p={[-.14, .07, .03]} s={[.12, .08, .1]} c="#df9b49" /><Ball p={[.14, .07, .03]} s={[.12, .08, .1]} c="#df9b49" /></>;
  }
  if (kind === 'gift') {
    if (slot === 0) return <><Box p={[0, .2, 0]} s={[.44, .4, .44]} c={accent} r={.05} /><Box p={[0, .21, 0]} s={[.08, .44, .46]} c="#ffd632" /><Box p={[0, .21, 0]} s={[.46, .44, .08]} c="#ffd632" /></>;
    if (slot === 1) return <group scale={.45}><Character rabbit c="#ff9ec4" /></group>;
    return <><Ring p={[0, .22, 0]} r={.18} w={.05} c="#ff73bb" /><Ball p={[0, .22, 0]} s={[.12, .12, .12]} c="#ffd632" /></>;
  }
  if (kind === 'icecream') {
    if (slot === 0) return <><Disc p={[0, .14, 0]} top={.13} base={.02} h={.28} c="#e2a86b" /><Ball p={[0, .33, 0]} s={[.16, .15, .16]} c="#ff84a6" /><Ball p={[0, .48, 0]} s={[.13, .13, .13]} c="#fff4dc" /></>;
    if (slot === 1) return <><Disc p={[0, .1, 0]} top={.26} base={.16} h={.16} c="#fff4dc" /><Ball p={[-.09, .24, 0]} s={[.14, .14, .14]} c="#ff73bb" /><Ball p={[.09, .24, 0]} s={[.14, .14, .14]} c="#5ad2f4" /><Ball p={[0, .35, 0]} s={[.06, .06, .06]} c="#ff414d" /></>;
    return <><Disc p={[0, .18, 0]} top={.15} base={.12} h={.34} c="#ff73bb" /><Tube a={[.04, .34, 0]} b={[.11, .52, 0]} r={.02} c="#ffd632" /></>;
  }
  if (kind === 'flower') {
    if (slot === 0) return <group scale={.65}><Flower c="#ff5d8f" /></group>;
    if (slot === 1) return <><Ring p={[0, .16, 0]} r={.22} w={.05} c="#39b96a" flat /><Ball p={[.2, .19, 0]} s={[.09, .09, .09]} c="#ff84a6" /><Ball p={[-.2, .19, 0]} s={[.09, .09, .09]} c="#ffd632" /></>;
    return <><Disc p={[0, .12, 0]} top={.18} base={.13} h={.24} c="#d98757" /><group position={[0, .12, 0]} scale={.55}><Flower c="#ffd632" /></group></>;
  }
  if (kind === 'balloon') {
    if (slot === 0) return <group scale={.45}><Balloon c="#ff5d8f" /></group>;
    if (slot === 1) return <group scale={.45}><Balloon c="#39bdf8" /></group>;
    return <><Disc p={[0, .18, 0]} top={.14} base={.08} h={.36} c="#ffd632" /><Glow p={[0, .42, 0]} r={.12} c="#ff73bb" /></>;
  }
  if (kind === 'music') {
    if (slot === 0) return <><Disc p={[0, .06, 0]} top={.26} h={.04} c="#2c243b" /><Disc p={[0, .09, 0]} top={.09} h={.02} c={accent} /></>;
    if (slot === 1) return <><Disc p={[0, .2, 0]} top={.08} base={.18} h={.26} c="#ffd632" /><Ball p={[0, .06, 0]} s={[.06, .06, .06]} c="#ff9f43" /></>;
    return <><Disc p={[0, .18, 0]} top={.22} h={.26} c="#ff414d" /><Disc p={[0, .32, 0]} top={.23} h={.03} c="#fff4dc" /></>;
  }
  if (kind === 'sweet' || kind === 'candy') {
    if (slot === 0) return <><Tube a={[0, 0, 0]} b={[0, .34, 0]} r={.024} c="#fff4dc" /><Ball p={[0, .42, 0]} s={[.22, .22, .08]} c={accent} /><Ring p={[0, .42, .06]} r={.09} w={.02} c="#fff4dc" /></>;
    if (slot === 1) return <><Disc p={[0, .18, 0]} top={.18} h={.32} c="#d6f6ff" /><Ball p={[0, .16, 0]} s={[.13, .13, .13]} c="#ff73bb" /><Ball p={[.06, .24, .04]} s={[.09, .09, .09]} c="#ffd632" /></>;
    return <><Box p={[0, .12, 0]} s={[.36, .22, .26]} c="#ff73bb" r={.04} /><Box p={[0, .24, 0]} s={[.38, .06, .28]} c="#fff4dc" /></>;
  }
  if (kind === 'popcorn') {
    if (slot === 0) return <><Disc p={[0, .18, 0]} top={.2} base={.14} h={.36} c="#ff595e" /><Ball p={[0, .38, 0]} s={[.2, .12, .2]} c="#fff0a6" /></>;
    if (slot === 1) return <><Disc p={[0, .18, 0]} top={.2} base={.14} h={.36} c="#39bdf8" /><Ball p={[0, .38, 0]} s={[.2, .12, .2]} c="#ffb3d9" /></>;
    return <><Box p={[0, .15, 0]} s={[.38, .28, .28]} c="#ffd632" r={.04} /><Ball p={[0, .32, 0]} s={[.18, .1, .18]} c="#fff4dc" /></>;
  }
  // Default / toy / craft / cafe / photo
  const colors = [accent, '#ffd632', '#39bdf8'];
  if (slot === 0) return <><Box p={[0, .16, 0]} s={[.34, .28, .28]} c={colors[0]} r={.05} /><Glow p={[0, .36, 0]} r={.09} c="#ffeaa3" /></>;
  if (slot === 1) return <><Disc p={[0, .15, 0]} top={.19} h={.28} c={colors[1]} /><Ball p={[0, .32, 0]} s={[.14, .12, .14]} c="#fff4dc" /></>;
  return <><Ball p={[0, .22, 0]} s={[.2, .2, .2]} c={colors[2]} /><Ring p={[0, .22, 0]} r={.22} w={.03} c="#ffd632" flat /></>;
}

export function HouseInterior({ activate }: { activate: (id: string) => void }) {
  const houseIndex = useGame(s => s.house);
  const houseItemAt = useGame(s => s.houseItemAt);
  const propsRef = useRef<Array<T.Group | null>>([]);
  const keeperRef = useRef<T.Group>(null);

  useFrame(({ clock }) => {
    if (houseIndex === null) return;
    const t = clock.elapsedTime;
    const since = (performance.now() - houseItemAt) / 1000;
    const pulse = since < 1.3 ? Math.sin((since / 1.3) * Math.PI) : 0;
    propsRef.current.forEach((group, i) => {
      if (!group) return;
      group.position.y = .96 + Math.sin(t * 2.2 + i * 1.4) * .03 + pulse * .16;
      group.rotation.y = Math.sin(t * .9 + i) * .35;
    });
    if (keeperRef.current) {
      keeperRef.current.position.y = pulse * .18;
    }
  });

  if (houseIndex === null) return null;
  const house = houseAt(houseIndex);
  const celebrating = performance.now() - houseItemAt < 2500;

  return (
    <group position={[HOUSE_INTERIOR_ORIGIN.x, HOUSE_INTERIOR_ORIGIN.y, HOUSE_INTERIOR_ORIGIN.z]}>
      {/* Warm interior lighting */}
      <pointLight position={[0, 3.6, .8]} intensity={3.2} distance={14} color="#fff2d6" />
      <pointLight position={[0, 2.2, -1.8]} intensity={1.8} distance={8} color={house.accentColor} />

      {/* Floor & cozy rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[10.5, 9.5]} />
        <meshStandardMaterial color={house.floorColor} roughness={.85} />
      </mesh>
      <Disc p={[0, .02, .9]} top={2.2} h={.04} c={house.accentColor} />
      <Disc p={[0, .03, .9]} top={1.8} h={.03} c="#fff7eb" />

      {/* Back & side walls */}
      <Box p={[0, 2.3, -3.5]} s={[10.5, 4.6, .35]} c={house.wallColor} />
      <Box p={[-5.1, 2.3, 0]} s={[.35, 4.6, 9.5]} c={house.wallColor} />
      <Box p={[5.1, 2.3, 0]} s={[.35, 4.6, 9.5]} c={house.wallColor} />
      <Box p={[0, 4.65, 0]} s={[10.5, .25, 9.5]} c="#fff7eb" />

      {/* Decorative shelves & signboard */}
      <Sign p={[0, 3.35, -3.22]} width={4.6} text={house.name} color={house.accentColor} />
      {[-2.4, 2.4].map(sx => (
        <group key={sx} position={[sx, 2.15, -3.05]}>
          <Box p={[0, 0, 0]} s={[1.8, .12, .5]} c="#d59a6a" />
          <Ball p={[-.45, .22, 0]} s={[.18, .22, .18]} c={house.accentColor} />
          <Box p={[.35, .22, 0]} s={[.28, .28, .24]} c="#ffd632" r={.04} />
        </group>
      ))}

      {/* Fairy light garland across back wall */}
      {Array.from({ length: 9 }, (_, i) => (
        <Glow key={i} p={[(i - 4) * 1.05, 4.05 - Math.abs(i - 4) * .08, -3.15]} r={.11} c={i % 2 === 0 ? '#ffeaa3' : house.accentColor} />
      ))}

      {/* Friendly shopkeeper behind counter */}
      <group ref={keeperRef} position={[0, 0, -1.95]}>
        <Character
          c={house.shopkeeperColor}
          skin={house.shopkeeperSkin}
          mode={celebrating ? 'dance' : 'wave'}
          actor={{
            id: 'shopkeeper-' + house.index,
            name: house.shopkeeperName,
            x: HOUSE_INTERIOR_ORIGIN.x,
            z: HOUSE_INTERIOR_ORIGIN.z - 1.95,
            kind: 'person',
            gesture: celebrating ? 'dance' : 'wave',
            phrase: 'Welcome to ' + house.name + '!',
          }}
        />
      </group>

      {/* Main shop counter */}
      <Box p={[0, .48, -.95]} s={[4.6, .92, 1.05]} c="#fff4dc" r={.12} />
      <Box p={[0, .94, -.95]} s={[4.85, .1, 1.2]} c={house.accentColor} r={.05} />

      {/* Interactive 3D offerings on the counter */}
      {house.offers.map((offer, i) => {
        const x = (i - 1) * 1.35;
        return (
          <group
            key={offer.id}
            ref={node => { propsRef.current[i] = node; }}
            position={[x, .96, -.95]}
            onClick={e => {
              e.stopPropagation();
              activate('house-offer:' + house.index + ':' + offer.id);
            }}
          >
            <Disc p={[0, .02, 0]} top={.36} h={.04} c="#fff9ee" />
            <PropVisual kind={house.kind} slot={i} accent={house.accentColor} />
          </group>
        );
      })}
    </group>
  );
}
