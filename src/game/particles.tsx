import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as T from 'three';
import { birthday } from './config';
import { bursts } from './effects';

const colors = birthday.colors.map(color => new T.Color(color));
const heart = new T.Shape();
heart.moveTo(0, -.85);
heart.bezierCurveTo(-.45, -.48, -1, -.13, -1, .32);
heart.bezierCurveTo(-1, .98, -.3, 1.06, 0, .55);
heart.bezierCurveTo(.3, 1.06, 1, .98, 1, .32);
heart.bezierCurveTo(1, -.13, .45, -.48, 0, -.85);

export function Particles() {
  const sparks = useRef<T.InstancedMesh>(null);
  const hearts = useRef<T.InstancedMesh>(null);
  const helper = useMemo(() => new T.Object3D(), []);
  useFrame(({ camera }) => {
    if (!sparks.current || !hearts.current) return;
    const now = performance.now();
    while (bursts.length && now - bursts[0].at > 2700) bursts.shift();
    if (!bursts.length && sparks.current.count === 0 && hearts.current.count === 0) return;
    let sparkCount = 0;
    let heartCount = 0;
    for (const burst of bursts) {
      const t = (now - burst.at) / 1000;
      const isHeart = burst.kind === 'heart';
      const confetti = burst.kind === 'confetti';
      const amount = isHeart ? 7 : confetti ? 32 : 20;
      const mesh = isHeart ? hearts.current : sparks.current;
      for (let j = 0; j < amount && (isHeart ? heartCount < 96 : sparkCount < 432); j++) {
        const angle = j * 2.39996;
        const radius = t * (isHeart ? .48 : confetti ? 1.7 : .8) * (1 - (j % 4) * .17);
        const height = isHeart ? t * .7 + (j % 5) * .09 : t * (1.45 + (j % 6) * .21) - .85 * t * t;
        let size = Math.max(.001, (1 - t / 2.7) * (isHeart ? .102 : confetti ? .105 : .075));
        helper.position.set(burst.x + Math.cos(angle) * radius, burst.y + height, burst.z + Math.sin(angle) * radius);
        if (isHeart) {
          const distance = helper.position.distanceTo(camera.position);
          if (distance < .65) continue;
          size *= Math.min(1, distance / 3);
          helper.quaternion.copy(camera.quaternion);
        } else {
          helper.rotation.set(t + j, t * 2, j);
        }
        helper.scale.set(size, confetti ? size * .53 : size, size);
        helper.updateMatrix();
        const index = isHeart ? heartCount++ : sparkCount++;
        mesh.setMatrixAt(index, helper.matrix);
        mesh.setColorAt(index, colors[isHeart ? (j % 2 ? 5 : 0) : j % colors.length]);
      }
    }
    [[sparks.current, sparkCount], [hearts.current, heartCount]].forEach(([object, count]: [T.InstancedMesh, number]) => {
      object.count = count;
      object.instanceMatrix.needsUpdate = true;
      if (object.instanceColor) object.instanceColor.needsUpdate = true;
    });
  });
  return <>
    <instancedMesh ref={sparks} args={[undefined, undefined, 432]} count={0} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]}/><meshBasicMaterial toneMapped={false}/>
    </instancedMesh>
    <instancedMesh ref={hearts} args={[undefined, undefined, 96]} count={0} frustumCulled={false}>
      <shapeGeometry args={[heart, 7]}/><meshBasicMaterial toneMapped={false} side={T.DoubleSide}/>
    </instancedMesh>
  </>;
}
