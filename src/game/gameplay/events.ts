import {worldEventProgress,type WorldEventWindow} from '../world-activities';

export type WorldEventDefinition=WorldEventWindow&{label:string};
export type EventTransition={id:string;phase:'start'|'end';cycle:number};
export type WorldWeather={kind:'clear'|'snow'|'storm';intensity:number};

export function eventCycle(elapsed:number,event:WorldEventWindow){
 if(elapsed<event.start||event.period<=0)return null;
 const cycle=Math.floor((elapsed-event.start)/event.period);
 return (elapsed-event.start)%event.period<event.duration?cycle:null;
}

export function eventTransitions(previous:number,current:number,events:Readonly<Record<string,WorldEventDefinition>>):EventTransition[]{
 const transitions:EventTransition[]=[];
 for(const [id,event] of Object.entries(events)){
  const before=eventCycle(previous,event),after=eventCycle(current,event);
  if(before===after)continue;
  if(before!==null)transitions.push({id,phase:'end',cycle:before});
  if(after!==null)transitions.push({id,phase:'start',cycle:after});
 }
 return transitions;
}

export function timeToEvent(elapsed:number,event:WorldEventWindow){
 if(elapsed<event.start)return event.start-elapsed;
 if(eventCycle(elapsed,event)!==null)return 0;
 return event.period-(elapsed-event.start)%event.period;
}

export function eventWeather(elapsed:number,storm:WorldEventWindow):WorldWeather{
 const phase=worldEventProgress(elapsed,storm);
 const strength=phase===null?0:Math.sin(phase*Math.PI)**2;
 return {kind:strength>.28?'storm':'snow',intensity:.22+strength*.78};
}

export interface WorldAudioCues {
 note(index:number,x:number,z:number):void;
 greeting():void;
 reward():void;
}

export type WorldPresence={
 worldId:string;
 playerId:string;
 x:number;
 z:number;
 yaw:number;
 vehicle?:string;
 emote?:string;
};

export interface WorldPresenceAdapter {
 publish(presence:WorldPresence):void;
 subscribe(worldId:string,onUpdate:(visitors:readonly WorldPresence[])=>void):()=>void;
}
