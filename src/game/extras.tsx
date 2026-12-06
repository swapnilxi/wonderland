import { birthdayText } from './config';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as T from 'three';
import { parkGate } from './actors';
import { waypoint } from './journey';
import { Arch, Disc, Glow, Sign, Tube } from './models';
import { approaches, atDestination, distance, placeById, roadRoute, routeIndicator, type Point } from './navigation';
import { liveView, useGame } from './state';

export function ParkGate({activate}:{activate:()=>void}) {
  const doors = useRef<T.Group[]>([]);
  useFrame((_,dt)=>{
    const { gateOpen } = useGame.getState();
    doors.current.forEach((g,i)=>{
      g.rotation.y = T.MathUtils.damp(g.rotation.y,gateOpen?(i?1:-1)*Math.PI/2:0,4.5,dt);
    });
  });
  return <group position={[parkGate.x,0,parkGate.z]}>
    <Arch/>
    <group onClick={e=>{e.stopPropagation();activate();}}>
      <Sign text="Birthday Park" p={[0,3.54,.11]} width={4.7}/>
      {[-1,1].map((side,i)=><group key={side} position={[side*2.52,0,0]} ref={node=>{if(node)doors.current[i]=node;}}>
        {[.32,.74,1.22,1.65,2.04].map((j,k)=><group key={j}>
          <Tube a={[-side*j,.29,0]} b={[-side*j,1.72+(k%2)*.13,0]} r={.047} c="#ffbf39"/>
          <Glow p={[-side*j,1.83+(k%2)*.13,0]} r={.073} c="#ffd632"/>
        </group>)}
        <Tube a={[0,.34,0]} b={[-side*2.47,.34,0]} r={.066} c="#ffbc3e"/>
        <Tube a={[0,1.24,0]} b={[-side*2.47,1.24,0]} r={.066} c="#ffbc3e"/>
      </group>)}
    </group>
    {[-1,1].map(i=><group key={i}><Disc p={[i*2.55,1.05,0]} top={.16} h={2.1} c="#ff943d"/><Glow p={[i*2.55,2.17,0]} r={.23}/></group>)}
  </group>;
}

const markers = [
  ['dinner','🍽  Dinner →',-4.3,6.1], ['gate','🎡  Birthday Park →',5.5,8.2], ['cake','🎂  Make a Wish →',3.8,-7],
  ['cinema','🎬  Movie Night →',-3.8,-16], ['garage','🚗  Toy Cars →',7.6,15], ['animals','🐧  Animal Friends →',9.2,5.1],
  ['plaza','🎁  Mystery Gift ←',5.5,9.7], ['plaza','🎁  {{name}}’s Surprise ←',15.8,-10.9], ['plaza','🎁  {{name}}’s Surprise ←',32.2,9.7], ['castle','🏰  Castle →',65,-13], ['parade','🎉  Parade →',66.5,-4.8],
] as const;
const chevron = new T.Shape();
chevron.moveTo(0,.62);
chevron.lineTo(.43,.04);
chevron.lineTo(.28,-.11);
chevron.lineTo(0,.21);
chevron.lineTo(-.28,-.11);
chevron.lineTo(-.43,.04);
chevron.closePath();

const arrowColors = ['#ffcf64','#ffd477','#ff9ad3','#d07afb'].map(color=>new T.Color(color));
const arrowCount = 16;
export function Wayfinding() {
  const trail = useRef<T.InstancedMesh>(null);
  const beacon = useRef<T.Group>(null);
  const config = useRef({ id: '', from: { x: Infinity, z: Infinity }, at: -1, driving: false, gate: false, points: [] as Point[] });
  const helper = useMemo(()=>new T.Object3D(),[]);
  const route = useGame(waypoint);
  const stop = placeById.get(route);
  const target = approaches.get(route);
  useFrame(({clock, camera}) => {
    if (!trail.current || !beacon.current) return;
    const state = useGame.getState();
    const active = !!target && !state.show && !state.surprise && !state.giftView && !state.watching && !state.ride && !state.chairs && !atDestination(route, liveView);
    Object.assign(routeIndicator,{ place: route, active });
    if (!active || !target) {
      trail.current.count = 0;
      beacon.current.visible = false;
      return;
    }

    const t = clock.elapsedTime;
    const last = config.current;
    if (last.id !== route || last.driving !== state.driving || last.gate !== state.gateOpen || t - last.at > .24 && distance(last.from, liveView) > .65) {
      const point = { x: liveView.x, z: liveView.z };
      config.current = { id: route, from: point, at: t, driving: state.driving, gate: state.gateOpen, points: roadRoute(point, target, state.driving) };
    }
    const points = config.current.points;
    let next = 1;
    const first = points[next];
    if (first) {
      for (let i=1;i<points.length-1 && distance(points[i],liveView) < 1.2;i++) next=i+1;
      routeIndicator.x = points[next].x;
      routeIndicator.z = points[next].z;
    }

    let segment = next;
    let origin: Point = liveView;
    let dest = points[segment];
    let length = dest ? distance(origin,dest) : 0;
    let traveled = 0;
    let index = 0;
    const spacing = state.driving ? 2.25 : 1.3;
    for (; index<arrowCount; index++) {
      const d = 1.25 + index * spacing + (state.reduced ? 0 : t%1.3*.23);
      while (dest && d > traveled + length) {
        traveled += length;
        origin = dest;
        dest = points[++segment];
        length = dest ? distance(origin,dest) : 0;
      }
      if (!dest || length<.05) break;
      const f = (d-traveled)/length;
      helper.position.set(origin.x+(dest.x-origin.x)*f, .135+(state.reduced?0:.058*Math.sin(t*4-index*.47)), origin.z+(dest.z-origin.z)*f);
      helper.rotation.set(0,Math.atan2(origin.x-dest.x,origin.z-dest.z),0);
      helper.rotateX(-Math.PI/2);
      helper.scale.setScalar(state.driving?1.12:.83);
      helper.updateMatrix();
      trail.current.setMatrixAt(index,helper.matrix);
      trail.current.setColorAt(index,arrowColors[Math.floor(index/2)%arrowColors.length]);
    }
    trail.current.count = index;
    trail.current.instanceMatrix.needsUpdate = true;
    if (trail.current.instanceColor) trail.current.instanceColor.needsUpdate = true;
    beacon.current.visible = distance(liveView,target) < 28;
    if (beacon.current.visible) {
      beacon.current.position.set(target.x,2.95+(state.reduced?0:Math.sin(t*4)*.2),target.z);
      beacon.current.quaternion.copy(camera.quaternion);
    }
  }, 1.25);

  return <>
    {markers.map(([id,text,x,z])=><group key={id+':'+x} position={[x,0,z]} onClick={e=>{
      e.stopPropagation();
      useGame.setState({ destination: id });
    }}>
      <Tube a={[0,0,0]} b={[0,1.5,0]} r={.055} c="#e0954f"/>
      <Sign text={birthdayText(text)} p={[0,1.45,.1]} width={2.48} navigation fadeNear={1.65} color="#793a9c" font="bold 48px Georgia"/>
    </group>)}
    <instancedMesh ref={trail} args={[undefined,undefined,arrowCount]} count={0} frustumCulled={false}>
      <shapeGeometry args={[chevron]}/><meshBasicMaterial side={T.DoubleSide} toneMapped={false}/>
    </instancedMesh>
    <group ref={beacon} visible={false}>
      {stop && <Sign text={stop.icon+'  ↓'} p={[0,0,0]} width={1.16} color="#ffe0a4" ink="#743059" font="bold 61px system-ui"/>}
    </group>
  </>;
}
