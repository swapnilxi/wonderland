import { actorsById } from './actors';
import { discoveries, rides } from './config';
import { hasCarRoom, placeById } from './navigation';
import { liveView, type Game } from './state';

type Action = { id: string; label: string; icon: string; name?: string };
const placeActions:Record<string,Omit<Action,'id'>> = {
  dinner:{label:'Sit',icon:'chair'},
  'dinner-toast':{label:'Toast',icon:'glass'},
  cake:{label:'Make a wish',icon:'cake'},
  fireworks:{label:'Look up',icon:'spark',name:'Look up for fireworks'},
  plaza:{label:'Open gift',icon:'gift'},
  garage:{label:'Drive',icon:'car'},
  'parked-car':{label:'Drive',icon:'car',name:'Drive parked car'},
  cinema:{label:'Play movie',icon:'play'},
  gate:{label:'Enter park',icon:'gate'},
  parade:{label:'Cheer',icon:'parade',name:'Cheer the parade'},
};

export function contextualAction(state: Game): Action | null {
  if(state.show||state.surprise||state.panel||state.ride||state.watching)return null;
  let id=state.near||state.focus;
  if(state.chairs)id='dinner-toast';
  else if(state.focus==='parked-car'&&!state.driving)id='parked-car';
  else if(!id&&state.guiding&&state.step==='fireworks'&&!state.destination)id='fireworks';
  if(!id||state.driving&&(id==='garage'||id==='parked-car'))return !state.driving&&!state.chairs&&hasCarRoom(liveView)?{id:'sit-and-drive',label:'Sit & Drive',icon:'car',name:'Sit and drive a toy car'}:null;
  if(id==='plaza'&&state.surpriseOpened)return {id,label:'Surprise gifts',icon:'gift'};
  if(placeActions[id])return {id,...placeActions[id]};
  const actor=actorsById.get(id);
  if(actor)return {id,label:'Say hi',icon:'heart',name:'Say hi to '+actor.name};
  const place=placeById.get(id);
  if(rides.includes(id))return {id,label:'Ride',icon:'ride',name:'Ride '+place?.name};
  if(place)return {id,label:place.name,icon:'pin'};
  const item=discoveries.find(discovery=>discovery.id===id);
  if(!item)return null;
  const friendly=['guest','rabbit','butterfly'].includes(item.type);
  return {id,label:friendly?'Say hi':'Discover',icon:friendly?'heart':'star',name:(friendly?'Say hi to ':'Discover ')+item.name};
}

export function secondaryAction(state: Game): Action | null {
  if(state.show||state.surprise||state.panel||state.ride||state.watching||state.driving||state.chairs)return null;
  const primary=contextualAction(state);
  if(!primary||primary.id==='garage'||primary.id==='parked-car'||primary.id==='sit-and-drive')return null;
  if(state.focus==='parked-car')return {id:'parked-car',label:'Sit & Drive',icon:'car',name:'Sit and drive parked car'};
  if(hasCarRoom(liveView))return {id:'sit-and-drive',label:'Sit & Drive',icon:'car',name:'Sit and drive a toy car'};
  return null;
}
