export const yardTrack={length:69,stopStart:54,stopEnd:60,recoveryPoint:44,maxSpeed:10};

export function createYardRun(){
 return {distance:0,speed:0,finished:false,recovered:false};
}

export function stepYard(run:ReturnType<typeof createYardRun>,throttle:boolean,brake:boolean,dt:number){
 if(run.finished)return;
 const acceleration=brake?-6.2:throttle?3.1:-.85;
 run.speed=Math.min(yardTrack.maxSpeed,Math.max(0,run.speed+acceleration*dt));
 run.distance+=run.speed*dt;
 if(run.distance>=yardTrack.length){
  run.distance=yardTrack.recoveryPoint;
  run.speed=0;run.recovered=true;
  return 'recovered';
 }
 if(run.speed<.1&&run.distance>=yardTrack.stopStart&&run.distance<=yardTrack.stopEnd){
  run.speed=0;
  run.finished=true;
  return 'parked';
 }
}
