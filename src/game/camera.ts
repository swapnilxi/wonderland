import * as T from 'three';
import { buildings, dinnerTables } from './navigation';

const solid = (x:number,z:number,w:number,d:number,height:number,bottom=0) => new T.Box3(
  new T.Vector3(x-w/2,bottom,z-d/2),
  new T.Vector3(x+w/2,bottom+height,z+d/2),
);
const obstacles = [
  ...buildings.map(([x,z])=>solid(x,z,4.35,3.75,3.65)),
  ...dinnerTables.map(table=>solid(table.x,table.z,1.8,1.8,.92)),
  solid(0,-32.18,14.9,.48,8.25),
  solid(15,-16,4.4,4.4,3.15),
  solid(58.12,-26.2,4.2,1.1,4.15), solid(65.88,-26.2,4.2,1.1,4.15),
  solid(56.3,-31,1.15,9.4,4.15), solid(67.7,-31,1.15,9.4,4.15),
  solid(62,-35.8,12,1.15,4.92), solid(62,-26.2,12.7,1.4,1.5,4),
  ...[-5.1,5.1].map(x=>solid(x,7,1.55,1.5,2.1,1.05)),
  solid(78,-21,6.6,1.15,10.6),
];

const ray = new T.Ray();
const hit = new T.Vector3();
const direction = new T.Vector3();

function clearance(from:T.Vector3, along:T.Vector3, max:number) {
  ray.set(from, along);
  let distance = max;
  for (const bounds of obstacles) {
    if (bounds.containsPoint(from)) continue;
    const intersect = ray.intersectBox(bounds, hit);
    if (intersect) distance = Math.min(distance, from.distanceTo(intersect));
  }
  return distance;
}

export function pullCamera(anchor:T.Vector3, desired:T.Vector3, margin=.24) {
  direction.subVectors(desired, anchor);
  const wanted = direction.length();
  if (wanted < .05) return;
  direction.divideScalar(wanted);
  const clear = clearance(anchor, direction, wanted + margin);
  if (clear < wanted+margin) desired.copy(anchor).addScaledVector(direction, Math.max(.09, clear-margin));
}

