import {MathUtils} from 'three';

export const sleighLanes=[-4.4,0,4.4] as const;
export const sleighCourses={
 timed:{label:'Timed course',length:240,pace:16,obstacles:true,coins:120},
 collection:{label:'Present collection',length:240,pace:12,obstacles:false,coins:120},
 advanced:{label:'Advanced obstacle course',length:336,pace:19,obstacles:true,coins:240},
 practice:{label:'Practice',length:96,pace:10,obstacles:false,coins:0},
} as const;
export type SleighMode=keyof typeof sleighCourses;
export type CourseMarker={distance:number;lane:number;kind:'present'|'star'|'crystal'|'checkpoint'};
const presentLanes=[1,0,2,1,2,0,1,0,2,1,0,2,1];

export function sleighCourseMarkers(mode:SleighMode):CourseMarker[]{
 const course=sleighCourses[mode];
 const markers:CourseMarker[]=[];
 for(let i=0,distance=24;distance<course.length;distance+=24,i++){
  if(distance%72===0)markers.push({distance,lane:1,kind:'checkpoint'});
  else{
   markers.push({distance,lane:presentLanes[i],kind:i%3===1?'star':'present'});
   if(course.obstacles)markers.push({distance,lane:i===4||i===7?1:(presentLanes[i]+1+i%2)%3,kind:'crystal'});
   if(mode==='advanced'&&i%2)markers.push({distance:distance+10,lane:(presentLanes[i]+1)%3,kind:'crystal'});
  }
 }
 return markers.sort((a,b)=>a.distance-b.distance);
}

export const crystalX=(marker:CourseMarker,seconds:number)=>sleighLanes[marker.lane]+Math.sin(seconds*2+marker.distance)*.46;

export function createSleighRun(){
 return {distance:0,elapsed:0,x:0,speed:0,steering:0,score:0,checkpoint:0,recovery:0,boost:1,boostLocked:false,bumps:0,finished:false,collected:new Set<number>()};
}

type SleighInput={steering:number;accelerate:boolean;brake:boolean;boost:boolean};
export function stepSleigh(run:ReturnType<typeof createSleighRun>,mode:SleighMode,markers:readonly CourseMarker[],input:SleighInput,dt:number){
 if(run.finished)return;
 run.elapsed+=dt;
 run.steering=MathUtils.damp(run.steering,input.steering,9,dt);
 run.x=MathUtils.clamp(run.x+run.steering*10.8*dt,-5.7,5.7);
 if(run.recovery>0){run.recovery=Math.max(0,run.recovery-dt);return;}
 const course=sleighCourses[mode];
 if(!input.boost)run.boostLocked=false;
 const boosted=input.boost&&!run.boostLocked&&run.boost>0&&!input.brake;
 run.boost=MathUtils.clamp(run.boost+(boosted?-.46:.14)*dt,0,1);
 if(run.boost===0)run.boostLocked=true;
 const target=input.brake?0:course.pace+(boosted?11:input.accelerate?4:0);
 run.speed=MathUtils.damp(run.speed,target,input.brake?7:3,dt);
 const next=Math.min(course.length,run.distance+run.speed*dt);
 for(const [i,marker] of markers.entries()){
  if(marker.distance<=run.distance||marker.distance>next)continue;
  if(marker.kind==='checkpoint'){run.checkpoint=marker.distance;continue;}
  if(marker.kind==='crystal'&&Math.abs(run.x-crystalX(marker,run.elapsed))<1.36){
   run.distance=run.checkpoint;run.speed=0;run.recovery=.8;run.bumps++;
   return 'hurt';
  }
  if(marker.kind!=='crystal'&&!run.collected.has(i)&&Math.abs(run.x-sleighLanes[marker.lane])<1.45){
   run.collected.add(i);run.score+=marker.kind==='star'?150:100;
  }
 }
 run.distance=next;
 run.finished=next>=course.length;
}
