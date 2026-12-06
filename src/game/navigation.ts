import { actorPositions, actors, actorsById, dinnerSeat, dinnerTable, parkGate, penguinPark } from './actors';
import { discoveries, places, rides, type Place } from './config';
import { surprisePlaza } from './surprise';
import { journeyStop, type JourneyStop } from './journey';
import { car, liveView, useGame } from './state';

export type Point = { x: number; z: number };
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const bounds = { left: -34, right: 96, front: 32, back: -53 };
export const roads = [
  { x: 31, z: 10, w: 124, d: 6 }, { x: 31, z: -45, w: 124, d: 5 },
  { x: 0, z: -17.5, w: 6, d: 55 }, { x: 62, z: -17.5, w: 6, d: 55 },
  { x: -27, z: -17.5, w: 5, d: 55 }, { x: 90, z: -17.5, w: 5, d: 55 },
  { x: 31, z: 22, w: 124, d: 5 }, { x: 31, z: 16, w: 5, d: 13 },
];
export const lap = [[0, 10], [62, 10], [90, 10], [90, -45], [62, -45], [0, -45], [-27, -45], [-27, 10]] as const;
export const buildings = [
  [-22, 1, 3], [-27, 4, 3], [-22, 7, 3], [26, -20, 4], [28, -32, 4], [38, 7, 2], [42, 7, 2],
  [77, 4, 3], [84, 3, 3], [87, -8, 3], [41, -4, 3], [38, -11, 3], [40, -20, 3],
];
export function houseDoor(index: number): Point {
  const [bx, bz, br] = buildings[index] ?? [0, 0, 3];
  return { x: bx, z: bz + br + .55 };
}
export const dinnerTables = [dinnerTable, { x: -18.6, z: -17.55 }, { x: -11.4, z: -17.55 }];

const customApproaches: Record<string, Point & { reach: number }> = {
  plaza: { x: surprisePlaza.x, z: surprisePlaza.z+8.5, reach: 3.75 },
  dinner: { ...dinnerSeat, reach: 2.05 },
  cake: { x: 15, z: -11.25, reach: 2.65 },
  cinema: { x: 0, z: -22, reach: 4.2 },
  garage: { x: 10, z: 14.4, reach: 3.35 },
  gate: { x: parkGate.x, z: parkGate.z + 2.55, reach: 3.6 },
  animals: { x: penguinPark.x, z: penguinPark.z + 4.03, reach: 3.15 },
  carousel: { x: 47, z: -9.6, reach: 2.95 },
  parade: { x: 62, z: -8, reach: 3.75 },
  shops: { x: -18.8, z: 3.8, reach: 3.75 },
};

export const placeById = new Map(places.map(place => [place.id, place]));
export const approaches = new Map(places.map(place => [
  place.id,
  customApproaches[place.id] ?? { x: place.x, z: place.z + place.r + 1.7, reach: 3.75 },
]));
const placeTargets = places.filter(place => place.id !== 'candy' && place.id !== 'animals');

export function travelTo(place: Place, yaw = 0) {
  const target = approaches.get(place.id);
  const spawn = place.id === 'candy' ? { x: place.x, z: 17 } : target;
  if (!spawn) return;
  if (blocked(spawn.x,spawn.z,.45)) {
    travelToPoint(spawn.x,spawn.z);
    return;
  }
  useGame.getState().travel({ x: spawn.x, z: spawn.z, yaw, pitch: place.id === 'plaza' ? .19 : place.id === 'wheel' ? .13 : -.06 });
}

export function visitJourney(id?: JourneyStop) {
  const game=useGame.getState();
  const stop=journeyStop(id ?? game.step);
  if(!stop)return;
  game.guideTo(stop.id);
  if(stop.id==='fireworks'){game.startShow();return;}
  const place=placeById.get(stop.place);
  if(place)travelTo(place);
}

export function travelToPoint(x: number, z: number) {
  const cx = Math.max(bounds.left + 1, Math.min(bounds.right - 1, x));
  const cz = Math.max(bounds.back + 1, Math.min(bounds.front - 1, z));
  let spot: Point | null = !blocked(cx, cz, .45) ? { x: cx, z: cz } : null;
  if (!spot) {
    for (const r of [.9, 1.8, 2.8, 4, 5.5, 7.5]) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const tx = Math.max(bounds.left + 1, Math.min(bounds.right - 1, cx + Math.cos(a) * r));
        const tz = Math.max(bounds.back + 1, Math.min(bounds.front - 1, cz + Math.sin(a) * r));
        if (!blocked(tx, tz, .45)) { spot = { x: tx, z: tz }; break; }
      }
      if (spot) break;
    }
  }
  const target = spot ?? { x: 0, z: 17 };
  useGame.getState().travel({ x: target.x, z: target.z, yaw: liveView.yaw, pitch: -.06 });
}

export function blocked(x: number, z: number, radius: number, gateOpen = useGame.getState().gateOpen) {
  if (x < bounds.left + radius || x > bounds.right - radius || z < bounds.back + radius || z > bounds.front - radius) return true;
  if (Math.hypot((x - 24) / 7, (z + 3) / 5) < 1 + radius / 8) return true;
  if (!gateOpen && Math.abs(x - parkGate.x) < 2.45 + radius && Math.abs(z - parkGate.z) < .32 + radius) return true;
  if (buildings.some(([bx, bz, r]) => Math.hypot(x - bx, z - bz) < r + radius)) return true;
  if (dinnerTables.some(table => Math.hypot(x - table.x, z - table.z) < 1.05 + radius)) return true;
  if (Math.abs(x - 62) < 6.2 + radius && Math.abs(z + 35.8) < .5 + radius) return true;
  if (Math.abs(z + 30) < 7 + radius && Math.abs(x - 62) < 6 + radius && Math.abs(x - 62) > 1.7 - radius &&
      (z > -26 || Math.abs(x - 62) > 5.1 - radius)) return true;
  return places.some(place => {
    if (!place.r || place.id === 'dinner' || place.id === 'castle') return false;
    if (place.id === 'cinema') return Math.abs(x - place.x) < 7 + radius && Math.abs(z - place.z + 1) < .8 + radius;
    return Math.hypot(x - place.x, z - place.z) < place.r + radius;
  });
}

export function atDestination(id: string, point: Point, padding = 0) {
  if (rides.includes(id)) {
    const place = placeById.get(id);
    if (place && distance(place, point) <= place.r + 4.8 + padding) return true;
  }
  const target = approaches.get(id);
  return !!target && distance(target, point) <= target.reach + padding;
}

export function nearActor(id: string, point: Point, range = 3.15) {
  const actor = actorPositions.get(id) ?? actorsById.get(id);
  return !!actor && distance(point, actor) < range;
}

export const emptyCars = [
  { id: 'car-entrance', name: 'Strawberry Buggy', vehicle: 0, x: -4.4, z: 15.6, yaw: -1.35 },
  { id: 'car-garage-1', name: 'Sunny Roadster', vehicle: 1, x: 8.2, z: 13.6, yaw: -.56 },
  { id: 'car-garage-2', name: 'Sky Cruiser', vehicle: 2, x: 11.8, z: 13.6, yaw: .4 },
  { id: 'car-cinema', name: 'Lavender Cab', vehicle: 3, x: -19.5, z: -16.5, yaw: .35 },
  { id: 'car-park', name: 'Mint Convertible', vehicle: 4, x: 35.5, z: 14.2, yaw: 1.57 },
  { id: 'car-parade', name: 'Royal Float Car', vehicle: 5, x: 58.2, z: -4.8, yaw: 3.14 },
] as const;

export function nearbyActions(point: Point, target: string, driving: boolean) {
  const { gateOpen, guiding, step } = useGame.getState();
  const allowGate = !gateOpen || guiding && step === 'gate';
  const available = (id: string) => !(driving && id === 'garage') && (id !== 'gate' || allowGate);
  const preferred = placeTargets.find(place => place.id === target);
  let near = preferred && available(preferred.id) && atDestination(preferred.id, point) ? preferred.id : '';
  if (!near) {
    let closest = Infinity;
    for (const place of placeTargets) {
      if (!available(place.id) || !atDestination(place.id, point)) continue;
      const d = distance(approaches.get(place.id)!, point);
      if (d < closest) {
        near = place.id;
        closest = d;
      }
    }
  }

  let focus = '';
  let closest = Infinity;
  if (!driving) {
    for (const actor of actors) {
      const d = distance(actorPositions.get(actor.id) ?? actor, point);
      if (d < (target === 'animals' && actor.kind === 'penguin' ? 3.8 : 3.2) && d < closest) {
        focus = actor.id;
        closest = d;
      }
    }
    if (car.parked && distance(car, point) < 3.85 && distance(car, point) < closest) {
      focus = 'parked-car';
      closest = distance(car, point);
    }
    const picked = useGame.getState().pickedCars;
    for (const ec of emptyCars) {
      if (picked.includes(ec.id)) continue;
      const d = distance(ec, point);
      if (d < 4 && d < closest) {
        focus = 'empty-car:' + ec.id;
        closest = d;
      }
    }
  }
  for (const discovery of discoveries) {
    const d = distance(discovery, point);
    if (d < 3.2 && d < closest && !(target === 'animals' && actorsById.has(focus))) {
      focus = discovery.id;
      closest = d;
    }
  }
  for (let i = 0; i < buildings.length; i++) {
    const [bx, bz, br] = buildings[i];
    const d = Math.hypot(point.x - bx, point.z - (bz + br));
    if (d < 3.4 && d < closest) {
      focus = 'house:' + i;
      closest = d;
    }
  }
  return { near, focus };
}

export function hasCarRoom(point: Point) {
  if (car.parked && distance(car, point) < 4.2) return true;
  return [0, -Math.PI / 2, Math.PI / 2, Math.PI, Math.PI / 4, -Math.PI / 4].some(turn => {
    const x = point.x - Math.sin(liveView.yaw + turn) * 2.2;
    const z = point.z - Math.cos(liveView.yaw + turn) * 2.2;
    return !blocked(x, z, 1.05);
  });
}

export function enterCar(vehicle?: number, pickup?: Point, yawOverride?: number, exactSpot = false) {
  const state = useGame.getState();
  if (state.driving) {
    useGame.setState({vehicle:vehicle ?? state.vehicle, panel:''});
    return;
  }
  if (state.activity) return;
  let parking: Point | undefined = car;
  let yaw = yawOverride ?? car.yaw;
  if (pickup && exactSpot) {
    parking = { x: pickup.x, z: pickup.z };
  } else if (pickup) {
    yaw = yawOverride ?? liveView.yaw;
    const options = [0,-Math.PI/2,Math.PI/2,Math.PI,-Math.PI/4,Math.PI/4];
    parking = options.map(turn=>({
      x:pickup.x-Math.sin(yaw+turn)*2.2,z:pickup.z-Math.cos(yaw+turn)*2.2,
    })).find(point=>!blocked(point.x,point.z,1.05));
    if (!parking) {
      useGame.setState({panel:'',notice:'Walk onto an open path to call your car.'});
      return;
    }
  } else if (vehicle !== undefined || !car.parked) {
    parking = {x:10,z:12.5};
    yaw = -Math.PI/2;
  }
  if (!state.enterActivity('car',{vehicle:vehicle ?? state.vehicle,driving:true,drove:false,camera:0})) return;
  Object.assign(car,{...parking,yaw,speed:0,steer:0,entry:.85,door:0,parked:true});
  state.record('garage');
}

export function exitCar(force = false) {
  const state = useGame.getState();
  if (!state.driving) return false;
  // Try the doors first, then the rest of the perimeter, including tight corners.
  const radii = force ? [1.55,2.2,3,4.2,5.5] : [1.55,2.2,3,4.2];
  for (const radius of radii) {
    for (let side=0;side<8;side++) {
      const angle = car.yaw + (side%2 ? Math.PI : 0) + Math.floor(side/2)*Math.PI/4;
      const position = {x:car.x+Math.cos(angle)*radius,z:car.z-Math.sin(angle)*radius};
      if (blocked(position.x,position.z,.38)) continue;
      car.entry = .7;
      return state.exitActivity('car',position);
    }
  }
  if (force) {
    car.entry = .7;
    return state.exitActivity('car', { x: car.x, z: car.z });
  }
  return false;
}

const gridSize = 2;
const columns = Math.floor((bounds.right - bounds.left) / gridSize);
const rows = Math.floor((bounds.front - bounds.back) / gridSize);
const cells = Array.from({ length: columns * rows }, (_, i) => ({
  x: bounds.left + (i % columns + .5) * gridSize,
  z: bounds.back + (Math.floor(i / columns) + .5) * gridSize,
}));
const street = cells.map(cell => roads.some(road => Math.abs(cell.x - road.x) < road.w * .5 && Math.abs(cell.z - road.z) < road.d * .5));
const grids = new Map<string, boolean[]>();
const neighbours = [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

function clearPath(a: Point, b: Point, radius: number, open: boolean) {
  const steps = Math.ceil(distance(a, b) / .65);
  for (let i = 1; i <= steps; i++) {
    if (blocked(a.x + (b.x - a.x) * (i / steps), a.z + (b.z - a.z) * (i / steps), radius, open)) return false;
  }
  return true;
}

function nearestCell(point: Point, passable: boolean[], radius: number, open: boolean) {
  const x = Math.max(0, Math.min(columns - 1, Math.floor((point.x - bounds.left) / gridSize)));
  const z = Math.max(0, Math.min(rows - 1, Math.floor((point.z - bounds.back) / gridSize)));
  let best = -1;
  let min = Infinity;
  for (let row = Math.max(0, z - 3); row <= Math.min(rows - 1, z + 3); row++) {
    for (let col = Math.max(0, x - 3); col <= Math.min(columns - 1, x + 3); col++) {
      const i = row * columns + col;
      const d = distance(point, cells[i]);
      if (passable[i] && d < min && clearPath(point, cells[i], radius, open)) {
        min = d;
        best = i;
      }
    }
  }
  return best;
}

export function roadRoute(from: Point, to: Point, driving = false, open = useGame.getState().gateOpen): Point[] {
  const radius = driving ? .84 : .42;
  if ((!driving || distance(from, to) <= 10) && clearPath(from, to, radius, open)) return [from, to];
  const key = String(open) + ':' + String(driving);
  if (!grids.has(key)) grids.set(key, cells.map(cell => !blocked(cell.x, cell.z, radius, open)));
  const passable = grids.get(key)!;
  const start = nearestCell(from, passable, radius, open);
  const end = nearestCell(to, passable, radius, open);
  if (start < 0 || end < 0) return [from, to];

  const cost = new Float32Array(cells.length).fill(Infinity);
  const score = new Float32Array(cells.length).fill(Infinity);
  const previous = new Int16Array(cells.length).fill(-1);
  const closed = new Uint8Array(cells.length);
  const frontier = new Set([start]);
  cost[start] = 0;
  score[start] = distance(cells[start], to);
  while (frontier.size) {
    let current = -1;
    for (const option of frontier) {
      if (current < 0 || score[option] < score[current]) current = option;
    }
    if (current === end) break;
    frontier.delete(current);
    closed[current] = 1;
    const cx = current % columns;
    const cz = Math.floor(current / columns);
    for (const [dx, dz] of neighbours) {
      const x = cx + dx;
      const z = cz + dz;
      if (x < 0 || x >= columns || z < 0 || z >= rows) continue;
      const i = z * columns + x;
      if (closed[i] || !passable[i]) continue;
      if (dx && dz && (!passable[cz * columns + x] || !passable[z * columns + cx])) continue;
      if (!clearPath(cells[current], cells[i], radius, open)) continue;
      const tentative = cost[current] + (dx && dz ? Math.SQRT2 : 1) * gridSize * (driving && !street[i] ? 1.75 : 1);
      if (tentative >= cost[i]) continue;
      previous[i] = current;
      cost[i] = tentative;
      score[i] = tentative + distance(cells[i], to);
      frontier.add(i);
    }
  }
  if (start !== end && previous[end] < 0) return [from, to];

  const path = [to];
  for (let i = end; i >= 0; i = previous[i]) path.push(cells[i]);
  path.push(from);
  path.reverse();
  const trimmed = [from];
  let at = 0;
  while (at < path.length - 1) {
    const here = at;
    for (let next = at + 1; next < path.length; next++) {
      if (driving && next > here + 3) break;
      if (!clearPath(path[here], path[next], radius, open)) break;
      at = next;
    }
    if (at === here) at++;
    trimmed.push(path[at]);
  }
  return trimmed;
}

export const routeIndicator = { place: '', active: false, x: 0, z: 0 };
