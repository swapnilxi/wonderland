import { actorsById } from './actors';
import { discoveries, rides } from './config';
import { houseAt } from './houses';
import { emptyCars, hasCarRoom, placeById } from './navigation';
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
  parade:{label:'Start Parade',icon:'parade',name:'Start Parade'},
};

export function contextualAction(state: Game): Action | null {
  if(state.show||state.surprise||state.panel||state.ride||state.watching||state.paradeView)return null;
  if(rides.includes(state.near)||rides.includes(state.focus)){
    const rideId=rides.includes(state.near)?state.near:state.focus;
    const place=placeById.get(rideId);
    return {id:rideId,label:'Ride',icon:'ride',name:'Ride '+place?.name};
  }
  let id=state.near||state.focus;
  if(state.chairs)id='dinner-toast';
  else if(state.focus==='parked-car'&&!state.driving&&!state.near)id=state.focus;
  else if(!id&&state.guiding&&state.step==='fireworks'&&!state.destination)id='fireworks';
  if(!id||state.driving&&(id==='garage'||id==='parked-car'||id.startsWith('empty-car:')))return !state.driving&&!state.chairs&&hasCarRoom(liveView)?{id:'sit-and-drive',label:'Sit & Drive',icon:'car',name:'Sit and drive a toy car'}:null;
  if(id.startsWith('empty-car:')){
    const ec=emptyCars.find(c=>'empty-car:'+c.id===id);
    if(ec)return {id,label:'Drive '+ec.name.split(' ')[0],icon:'car',name:'Drive '+ec.name};
  }
  if(id.startsWith('house:')){
    const house=houseAt(+id.slice(6));
    return {id,label:'Enter '+house.shortName,icon:'gate',name:'Enter '+house.name};
  }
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
  if(state.show||state.surprise||state.panel||state.ride||state.watching||state.paradeView||state.driving||state.chairs)return null;
  const primary=contextualAction(state);
  if(!primary||primary.id==='garage'||primary.id==='parked-car'||primary.id==='sit-and-drive'||primary.id.startsWith('empty-car:'))return null;
  if(state.focus==='parked-car')return {id:'parked-car',label:'Sit & Drive',icon:'car',name:'Sit and drive parked car'};
  if(state.focus.startsWith('empty-car:')){
    const ec=emptyCars.find(c=>'empty-car:'+c.id===state.focus);
    if(ec)return {id:state.focus,label:'Drive '+ec.name.split(' ')[0],icon:'car',name:'Drive '+ec.name};
  }
  if(state.focus.startsWith('house:')&&primary.id!==state.focus){
    const house=houseAt(+state.focus.slice(6));
    return {id:state.focus,label:'Enter '+house.shortName,icon:'gate',name:'Enter '+house.name};
  }
  if(rides.includes(primary.id)||primary.id.startsWith('house:'))return null;
  if(hasCarRoom(liveView))return {id:'sit-and-drive',label:'Sit & Drive',icon:'car',name:'Sit and drive a toy car'};
  return null;
}
