export type CeremonyCue<T extends string>={duration:number;kind:T;title:string;text:string};
export type Ceremony<T extends string>={title:string;cues:readonly CeremonyCue<T>[]};

export function ceremonyCue<T extends string>(ceremony:Ceremony<T>,seconds:number){
 let start=0;
 for(const [index,cue] of ceremony.cues.entries()){
  if(seconds<start+cue.duration)return {...cue,index,elapsed:Math.max(0,seconds-start)};
  start+=cue.duration;
 }
 return null;
}
