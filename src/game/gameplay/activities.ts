type Pattern={kind:'pattern';moves:readonly string[];previewSeconds:number;mistakes:number};
type Targets={kind:'targets';sequence:readonly string[];attempts:number};
type Route={kind:'route';checkpoints:readonly string[]};
type Assembly={kind:'assembly';slots:readonly {id:string;part:string}[];mistakes:number};
type Timing={kind:'timing';stages:readonly {cue:string;center:number;width:number}[];period:number;mistakes:number};

export type ActivityDefinition=(Pattern|Targets|Route|Assembly|Timing)&{
 id:string;
 title:string;
 instructions:string;
 seconds:number;
 reward:{id:string;label:string};
};
export type ActivityRun={
 id:string;
 elapsed:number;
 step:number;
 misses:number;
 score:number;
 filled:string[];
 phase:'running'|'won'|'lost';
 reason?:string;
};
export type ActivityInput=
 |{kind:'note'|'hit'|'gate';id:string}
 |{kind:'miss'}
 |{kind:'place';slot:string;part:string}
 |{kind:'time'};

export type ActivityRecord={wins:number;bestScore:number;bestSeconds:number};

export function startActivity(definition:ActivityDefinition):ActivityRun{
 return {id:definition.id,elapsed:0,step:0,misses:0,score:0,filled:[],phase:'running'};
}

export function activityLength(definition:ActivityDefinition){
 switch(definition.kind){
  case 'pattern':return definition.moves.length;
  case 'targets':return definition.sequence.length;
  case 'route':return definition.checkpoints.length;
  case 'assembly':return definition.slots.length;
  case 'timing':return definition.stages.length;
 }
}

export function timeActivity(definition:ActivityDefinition,run:ActivityRun,seconds:number):ActivityRun{
 if(run.phase!=='running'||!Number.isFinite(seconds)||seconds<=0)return run;
 const elapsed=Math.min(run.elapsed+seconds,definition.seconds);
 return elapsed>=definition.seconds
  ?{...run,elapsed,phase:'lost',reason:'Time ran out.'}
  :{...run,elapsed};
}

export function timingPosition(definition:Timing,run:ActivityRun){
 return (run.elapsed%definition.period)/definition.period;
}

export function playActivity(definition:ActivityDefinition,run:ActivityRun,input:ActivityInput):ActivityRun{
 if(run.id!==definition.id||run.phase!=='running')return run;
 let correct:boolean;
 let filled=run.filled;
 let allowedMisses=0;
 switch(definition.kind){
  case 'route':
   if(input.kind!=='gate'||definition.checkpoints[run.step]!==input.id)return run;
   correct=true;
   break;
  case 'targets':
   if(input.kind!=='hit'&&input.kind!=='miss')return run;
   correct=input.kind==='hit'&&definition.sequence[run.step]===input.id;
   allowedMisses=definition.attempts-definition.sequence.length;
   break;
  case 'pattern':
   if(input.kind!=='note'||run.elapsed<definition.previewSeconds)return run;
   correct=definition.moves[run.step]===input.id;
   allowedMisses=definition.mistakes;
   break;
  case 'assembly':{
   if(input.kind!=='place'||run.filled.includes(input.slot))return run;
   const slot=definition.slots.find(item=>item.id===input.slot);
   if(!slot||!definition.slots.some(item=>item.part===input.part))return run;
   correct=slot.part===input.part;
   if(correct)filled=[...filled,slot.id];
   allowedMisses=definition.mistakes;
   break;
  }
  case 'timing':{
   if(input.kind!=='time')return run;
   const gap=Math.abs(timingPosition(definition,run)-definition.stages[run.step].center);
   correct=gap<=definition.stages[run.step].width*.5;
   allowedMisses=definition.mistakes;
   break;
  }
 }
 if(!correct){
  const misses=run.misses+1;
  return misses>allowedMisses
   ?{...run,misses,phase:'lost',reason:'Too many misses.'}
   :{...run,misses};
 }
 const step=run.step+1;
 return {
  ...run,step,filled,score:run.score+100,
  phase:step===activityLength(definition)?'won':'running',
 };
}

export function recordActivity(record:ActivityRecord|undefined,run:ActivityRun):ActivityRecord{
 const score=Math.max(0,run.score-run.misses*20)+Math.floor(12/(Math.max(1,run.elapsed))*100);
 return {
  wins:(record?.wins??0)+1,
  bestScore:Math.max(record?.bestScore??0,score),
  bestSeconds:Math.min(record?.bestSeconds??Infinity,Math.max(.01,run.elapsed)),
 };
}
