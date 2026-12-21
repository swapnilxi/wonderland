import type {WorldPoint} from '../world-activities';

export type GroundPose=WorldPoint&{yaw:number};
export type NavigationSurface={
 height:(x:number,z:number)=>number;
 blocked:(x:number,z:number,radius:number)=>boolean;
 resolve:(x:number,z:number,radius:number)=>WorldPoint;
};

export const distanceBetween=(a:WorldPoint,b:WorldPoint)=>Math.hypot(a.x-b.x,a.z-b.z);

export function safePoint(surface:NavigationSurface,origin:WorldPoint,radius:number,limit=9):WorldPoint|null{
 if(!Number.isFinite(origin.x)||!Number.isFinite(origin.z))return null;
 if(!surface.blocked(origin.x,origin.z,radius)&&Number.isFinite(surface.height(origin.x,origin.z)))return origin;
 for(let r=.8;r<=limit;r+=.8){
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6,x=origin.x+Math.cos(angle)*r,z=origin.z+Math.sin(angle)*r;
   if(!surface.blocked(x,z,radius)&&Number.isFinite(surface.height(x,z)))return {x,z};
  }
 }
 return null;
}

export function clearSegment(surface:NavigationSurface,a:WorldPoint,b:WorldPoint,radius:number){
 const steps=Math.max(1,Math.ceil(distanceBetween(a,b)/.65));
 for(let i=1;i<=steps;i++){
  if(surface.blocked(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps,radius))return false;
 }
 return true;
}

export function moveOnSurface(surface:NavigationSurface,start:WorldPoint,dx:number,dz:number,radius:number,maxStepHeight=.65){
 let x=start.x,z=start.z;
 const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.35));
 for(let i=0;i<count;i++){
  const next=surface.resolve(x+dx/count,z+dz/count,radius);
  if(surface.blocked(next.x,next.z,radius)||Math.abs(surface.height(next.x,next.z)-surface.height(x,z))>maxStepHeight)break;
  x=next.x;z=next.z;
 }
 return {x,z};
}

/** Divide short stalls into safe physics steps and discard tab-suspension gaps. */
export function simulationSteps(delta:number){
 if(!Number.isFinite(delta)||delta<=0)return {count:0,step:0,elapsed:0};
 const elapsed=Math.min(delta,.18),count=Math.max(1,Math.ceil(elapsed/(1/60)));
 return {count,step:elapsed/count,elapsed};
}

/** Choose the first waypoint on a walkable route. Direct segments avoid graph work. */
export function nextWaypoint(surface:NavigationSurface,from:WorldPoint,to:WorldPoint,nodes:readonly WorldPoint[],radius:number){
 if(clearSegment(surface,from,to,radius))return to;
 const points=[from,...nodes,to],end=points.length-1;
 const cost=points.map(()=>Infinity),first=points.map(()=>-1);
 const open=new Set<number>([0]);
 cost[0]=0;
 while(open.size){
  let current=0,best=Infinity;
  for(const index of open){
   const score=cost[index]+distanceBetween(points[index],to);
   if(score<best){best=score;current=index;}
  }
  if(current===end)return points[first[end]];
  open.delete(current);
  for(let i=1;i<points.length;i++){
   const length=distanceBetween(points[current],points[i]),candidate=cost[current]+length;
   if(candidate>=cost[i]||length>30||!clearSegment(surface,points[current],points[i],radius))continue;
   cost[i]=candidate;
   first[i]=current===0?i:first[current];
   open.add(i);
  }
 }
 return null;
}
