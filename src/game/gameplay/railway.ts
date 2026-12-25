import {MathUtils, Vector3, type Curve} from 'three';

export type RailStop = {id:string; distance:number; dwell:number};
export type RailState = {distance:number; speed:number; stoppedAt:string|null; next:string; seconds:number};

export function createRailway<T extends RailStop>(curve:Curve<Vector3>, stops:readonly T[], speed:number, acceleration:number) {
 const length=curve.getLength();
 const ordered=[...stops].sort((a,b)=>a.distance-b.distance);
 const loop=(distance:number)=>MathUtils.euclideanModulo(distance,length);
 const legs=ordered.map((stop,i)=>{
  const next=ordered[(i+1)%ordered.length];
  const distance=loop(next.distance-stop.distance)||length;
  const peak=Math.min(speed,Math.sqrt(distance*acceleration));
  const ramp=peak/acceleration;
  const cruise=Math.max(0,(distance-peak*ramp)/peak);
  return {stop,next,distance,peak,ramp,cruise,duration:stop.dwell+2*ramp+cruise};
 });
 const arrivals=new Map<string,number>();
 let period=0;
 for(const leg of legs){
  arrivals.set(leg.stop.id,period);
  period+=leg.duration;
 }
 const first=ordered[0];
 function untilStop(id:string,seconds:number){
  const arrival=arrivals.get(id);
  if(arrival===undefined)return null;
  const time=MathUtils.euclideanModulo(seconds,period);
  const stop=ordered.find(item=>item.id===id)!;
  return time>=arrival&&time<arrival+stop.dwell?0:MathUtils.euclideanModulo(arrival-time,period);
 }
 function sample(seconds:number):RailState {
  let time=MathUtils.euclideanModulo(seconds,period);
  for(const leg of legs){
   if(time>=leg.duration){time-=leg.duration;continue;}
   if(time<leg.stop.dwell)return {distance:leg.stop.distance,speed:0,stoppedAt:leg.stop.id,next:leg.next.id,seconds:leg.stop.dwell-time};
   const t=time-leg.stop.dwell;
   const remaining=leg.duration-time;
   const traveled=t<leg.ramp?.5*acceleration*t*t:remaining<leg.ramp?leg.distance-.5*acceleration*remaining*remaining:leg.peak*(t-leg.ramp*.5);
   return {distance:loop(leg.stop.distance+traveled),speed:Math.min(leg.peak,acceleration*t,acceleration*remaining),stoppedAt:null,next:leg.next.id,seconds:remaining};
  }
  return {distance:first.distance,speed:0,stoppedAt:first.id,next:legs[0].next.id,seconds:first.dwell};
 }
 // Pre-sample the curve once. Each frame needs two interpolations per vehicle and no curve searches.
 const steps=Math.ceil(length*6);
 const points=Array.from({length:steps+1},(_,i)=>curve.getPointAt(i/steps));
 function point(distance:number,target:Vector3) {
  const index=loop(distance)/length*steps;
  const base=Math.min(steps-1,Math.floor(index));
  return target.copy(points[base]).lerp(points[base+1],index-base);
 }
 const rear=new Vector3(),front=new Vector3();
 function pose(distance:number,halfWheelbase:number,position:Vector3,direction:Vector3){
  point(distance-halfWheelbase,rear);
  point(distance+halfWheelbase,front);
  position.copy(front).add(rear).multiplyScalar(.5);
  direction.subVectors(front,rear).normalize();
 }
 return {length,stops:ordered,period,sample,untilStop,point,pose};
}
