import { create } from 'zustand';
import { defaultAvatar,type Avatar } from './avatar';

export type RemotePlayer={
 visitorId:string;
 name:string;
 role:'host'|'guest';
 x:number;
 z:number;
 heading:number;
 color:string;
 avatar:Avatar;
 updatedAt:number;
};

type MultiplayerState={
 partySlug:string;
 hostUsername:string;
 guestName:string;
 visitorId:string;
 role:'host'|'guest';
 avatar:Avatar;
 players:RemotePlayer[];
 setParty:(party:{partySlug:string;hostUsername:string;guestName?:string;role?:'host'|'guest'})=>void;
 setGuestName:(guestName:string)=>void;
 setPlayers:(players:RemotePlayer[],role?:'host'|'guest')=>void;
 setAvatar:(avatar:Avatar)=>void;
};

const palette=['#ef4983','#39bdf8','#58cd45','#9365ef','#ff943d','#ffd632'];

export function getVisitorId(){
 if(typeof window==='undefined')return '';
 try{
  let id=sessionStorage.getItem('wonderlaand-visitor-id');
  if(!id){
   id=(typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2))+Math.random().toString(36).slice(2,6);
   sessionStorage.setItem('wonderlaand-visitor-id',id);
  }
  return id;
 }catch{
  return 'visitor-'+Math.random().toString(36).slice(2,10);
 }
}

export function visitorColor(visitorId:string){
 let hash=0;
 for(let i=0;i<visitorId.length;i++)hash=(hash*31+visitorId.charCodeAt(i))>>>0;
 return palette[hash%palette.length];
}

export const useMultiplayer=create<MultiplayerState>(set=>({
 partySlug:'',
 hostUsername:'',
 guestName:'',
 visitorId:'',
 role:'guest',
 avatar:defaultAvatar,
 players:[],
 setParty:party=>set(state=>({
  partySlug:party.partySlug,
  hostUsername:party.hostUsername,
  guestName:party.guestName??state.guestName,
  role:party.role??state.role,
  visitorId:state.visitorId||getVisitorId(),
 })),
 setGuestName:guestName=>set({guestName}),
 setPlayers:(players,role)=>set(state=>({players,role:role??state.role})),
 setAvatar:avatar=>set({avatar}),
}));
