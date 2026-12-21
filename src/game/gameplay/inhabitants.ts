import {clearSegment,distanceBetween,moveOnSurface,nextWaypoint,safePoint,type NavigationSurface} from './navigation';
import type {WorldWeather} from './events';
import type {WorldPoint} from '../world-activities';

export type ResidentRole='work'|'rest'|'festive'|'walk'|'shelter'|'greet';
export type ResidentStop={from:number;point:WorldPoint;role:Exclude<ResidentRole,'greet'|'walk'>};
export type ResidentPlan={
 home:WorldPoint;
 shelter:WorldPoint;
 festival?:WorldPoint;
 period:number;
 stops:readonly ResidentStop[];
};
export type ResidentState=WorldPoint&{
 role:ResidentRole;
 yaw:number;
 speed:number;
 greetingCooldown:number;
 waypoint:WorldPoint|null;
 replanIn:number;
};
export type FollowerState=WorldPoint&{yaw:number;speed:number;waypoint:WorldPoint|null;replanIn:number};

export function residentDestination(plan:ResidentPlan,time:number,weather:WorldWeather,celebration:boolean){
 if(weather.kind==='storm')return {point:plan.shelter,role:'shelter'} as const;
 if(celebration&&plan.festival)return {point:plan.festival,role:'festive'} as const;
 const clock=time%plan.period;
 return plan.stops.findLast(stop=>stop.from<=clock)??{point:plan.home,role:'rest'} as const;
}

function followRoute(state:FollowerState,target:WorldPoint,surface:NavigationSurface,paths:readonly WorldPoint[],speed:number,radius:number,dt:number){
 state.replanIn-=dt;
 if(clearSegment(surface,state,target,radius)){
  state.waypoint=target;
 }else if(state.replanIn<=0||!state.waypoint||distanceBetween(state,state.waypoint)<.55){
  state.waypoint=nextWaypoint(surface,state,target,paths,radius);
  state.replanIn=.75;
 }
 if(!state.waypoint){state.speed=0;return;}
 const dx=state.waypoint.x-state.x,dz=state.waypoint.z-state.z,d=Math.hypot(dx,dz);
 if(d<.04){state.speed=0;return;}
 const stride=Math.min(d,speed*dt);
 const next=moveOnSurface(surface,state,dx/d*stride,dz/d*stride,radius);
 state.speed=distanceBetween(state,next)/Math.max(dt,.001);
 state.yaw=Math.atan2(dx,dz);
 state.x=next.x;state.z=next.z;
}

export function updateResident(state:ResidentState,plan:ResidentPlan,player:WorldPoint,time:number,weather:WorldWeather,celebration:boolean,surface:NavigationSurface,paths:readonly WorldPoint[],dt:number){
 const destination=residentDestination(plan,time,weather,celebration);
 state.greetingCooldown=Math.max(0,state.greetingCooldown-dt);
 const near=distanceBetween(state,player)<3.3&&clearSegment(surface,state,player,.12);
 const greeting=near&&state.greetingCooldown===0;
 if(greeting)state.greetingCooldown=18;
 if(near){
  state.speed=0;
  state.yaw=Math.atan2(player.x-state.x,player.z-state.z);
  state.role='greet';
 }else if(distanceBetween(state,destination.point)<.65){
  state.speed=0;
  state.role=destination.role;
 }else{
  followRoute(state,destination.point,surface,paths,2.25,.44,dt);
  state.role=state.speed>.2?'walk':destination.role;
 }
 return greeting;
}

export function updateFollower(state:FollowerState,player:GroundedLeader,surface:NavigationSurface,paths:readonly WorldPoint[],dt:number,leash=21){
 const distance=distanceBetween(state,player);
 const target={x:player.x-Math.sin(player.yaw+Math.PI)*2.2,z:player.z-Math.cos(player.yaw+Math.PI)*2.2};
 if(distance>leash){
  const safe=safePoint(surface,target,.54,4);
  if(safe){state.x=safe.x;state.z=safe.z;state.speed=0;state.waypoint=null;}
 }else if(distance>2.5){
  followRoute(state,safePoint(surface,target,.44,4)??player,surface,paths,Math.min(11,3.5+distance*.55),.44,dt);
 }else state.speed=0;
}

type GroundedLeader=WorldPoint&{yaw:number};
