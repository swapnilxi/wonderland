export type Objective={
 label:string;
 signals:readonly string[];
 count?:number;
};

export type QuestDefinition={
 id:string;
 title:string;
 introduction:string;
 offeredBy:string;
 stages:readonly (readonly Objective[])[];
 reward:{id:string;label:string};
 recurring?:'daily';
 hidden?:boolean;
 available?:readonly string[];
};

export type QuestProgress={stage:number;startedDay:string;completedDay?:string};
export type QuestLog=Record<string,QuestProgress>;
export type WorldFacts=ReadonlySet<string>;

export function objectiveCount(objective:Objective,facts:WorldFacts){
 return objective.signals.filter(signal=>facts.has(signal)).length;
}

export function questStatus(quest:QuestDefinition,log:QuestLog,day:string){
 const entry=log[quest.id];
 if(!entry||quest.recurring==='daily'&&entry.startedDay!==day)return undefined;
 return entry;
}

export function canAcceptQuest(quest:QuestDefinition,facts:WorldFacts){
 return (quest.available??[]).every(signal=>facts.has(signal));
}

export function advanceQuests(definitions:readonly QuestDefinition[],log:QuestLog,facts:WorldFacts,day:string){
 let next=log;
 const completed:QuestDefinition[]=[];
 for(const quest of definitions){
  const current=questStatus(quest,log,day);
  if(!current||current.completedDay)continue;
  let stage=current.stage;
  while(stage<quest.stages.length&&quest.stages[stage].every(goal=>objectiveCount(goal,facts)>=(goal.count??goal.signals.length)))stage++;
  if(stage===current.stage)continue;
  if(next===log)next={...log};
  if(stage===quest.stages.length){
   next[quest.id]={...current,stage,completedDay:day};
   completed.push(quest);
  }else next[quest.id]={...current,stage};
 }
 return {log:next,completed};
}
