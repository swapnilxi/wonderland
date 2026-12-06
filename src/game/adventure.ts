import { nameLetters } from './name-hunt';
import { create } from 'zustand';
import { birthday } from './config';
import { chime } from './audio';
import { burst } from './effects';
import { blocked, distance } from './navigation';
import { liveView, useGame } from './state';

export const gemSpots = [
  [0, 12], [-8, 17], [8, 22], [-16, 22], [-28, 15], [-28, -8], [-28, -24], [-20, -27],
  [-7, -23], [8, -24], [17, -8], [30, 17], [40, 22], [50, 13], [62, 3], [70, 10],
  [82, 14], [90, -4], [90, -24], [84, -45], [70, -45], [54, -45], [36, -45], [30, -37],
].map(([x,z],i)=>({id:'gem-'+i,x,z,park:x>34}));
export const secretSpots = [
  [-12, 5], [-30, -15], [-19, -25], [8, -38], [20, 16], [30, -12], [32, 27],
  [52, 18], [70, 17], [83, -15], [87, -38], [50, -43], [72, -8], [40, -29],
].map(([x,z],i)=>({id:'secret-'+i,x,z,park:x>34}));
export const keepsakes = [
  {id:'starlight',name:'Starlight trail',cost:8,icon:'✨',detail:'Golden stars swirl around you as you explore.'},
  {id:'petals',name:'Petal halo',cost:12,icon:'🌸',detail:'A ring of rosy petals follows your adventures.'},
  {id:'ribbons',name:'Party car ribbons',cost:18,icon:'🎀',detail:'Balloons and ribbons decorate every car you drive.'},
] as const;
export type Keepsake = typeof keepsakes[number]['id'];
type Journal = {letters:string[];nameComplete:boolean;day:string;gems:string[];secrets:string[];opened:string[];shops:number[];balance:number;lifetime:number;owned:Keepsake[];wear:Keepsake|''};
type Adventure = Journal & {ready:boolean;scope:string;nearby:string;feedback:string;storageWarning:boolean;reveal:{x:number;z:number;at:number;rare:boolean}|null;
  load:(scope:string)=>void;collect:(id:string)=>boolean;completeShop:(index:number)=>boolean;
  claimLetter:(id:string)=>boolean;buy:(id:Keepsake)=>void;equip:(id:Keepsake)=>void;refreshDay:()=>void;
};
const today=()=>new Date().toLocaleDateString('en-CA');
const shuffled=<T,>(items:T[])=>{
  const result=[...items];
  for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
};
const plan=()=>{
  const pool=secretSpots.filter(s=>!blocked(s.x,s.z,.5,true));
  const anchors=[...shuffled(pool.filter(s=>!s.park)).slice(0,2),...shuffled(pool.filter(s=>s.park)).slice(0,2)];
  return shuffled([...anchors,...shuffled(pool.filter(s=>!anchors.includes(s))).slice(0,5-anchors.length)]).map(s=>s.id);
};
const fresh=():Journal=>({letters:[],nameComplete:false,day:today(),gems:[],secrets:plan(),opened:[],shops:[],balance:0,lifetime:0,owned:[],wear:''});
const validIds=(value:unknown,ids:string[])=>Array.isArray(value)?[...new Set(value.filter((v):v is string=>typeof v==='string'&&ids.includes(v)))]:[];
const amount=(value:unknown)=>typeof value==='number'&&Number.isFinite(value)?Math.min(1000000,Math.max(0,Math.floor(value))):0;
function readJournal(value:unknown):Journal{
  const base=fresh();
  if(!value||typeof value!=='object')return base;
  const saved=value as Partial<Journal>;
  const owned=validIds(saved.owned,keepsakes.map(k=>k.id)) as Keepsake[];
  const lasting={letters:validIds(saved.letters,nameLetters().map(l=>l.id)),nameComplete:!!saved.nameComplete,balance:amount(saved.balance),lifetime:amount(saved.lifetime),owned,wear:owned.includes(saved.wear as Keepsake)?saved.wear as Keepsake:'' as const};
  if(saved.day!==base.day)return {...base,...lasting};
  const secrets=validIds(saved.secrets,secretSpots.map(s=>s.id));
  return {...base,...lasting,gems:validIds(saved.gems,gemSpots.map(s=>s.id)),secrets:secrets.length===5?secrets:base.secrets,
    opened:validIds(saved.opened,secrets),shops:Array.isArray(saved.shops)?[...new Set(saved.shops.filter(i=>Number.isInteger(i)&&i>=0&&i<13))]:[]};
}
function save(s:Adventure){
  try{
    const {letters,nameComplete,day,gems,secrets,opened,shops,balance,lifetime,owned,wear}=s;
    localStorage.setItem(s.scope,JSON.stringify({letters,nameComplete,day,gems,secrets,opened,shops,balance,lifetime,owned,wear}));
  }catch{useAdventure.setState({storageWarning:true});}
}
export function adventureScope(){
  const party=new URLSearchParams(location.search).get('party');
  return 'wonderlaand-treasures-v1:'+encodeURIComponent(party||birthday.name);
}
export function explorationAvailable(){
  const g=useGame.getState();
  return !g.panel&&!g.show&&!g.surprise&&!g.giftView&&!g.watching&&!g.ride&&!g.paradeView&&g.house===null&&!g.chairs;
}
export const useAdventure=create<Adventure>((set,get)=>({
  letters:[],nameComplete:false,day:'',gems:[],secrets:[],opened:[],shops:[],balance:0,lifetime:0,owned:[],wear:'',ready:false,scope:'',nearby:'',feedback:'',storageWarning:false,reveal:null,
  load:(scope)=>{
    if(get().ready&&get().scope===scope){get().refreshDay();return;}
    let journal=fresh(),storageWarning=false;
    try{journal=readJournal(JSON.parse(localStorage.getItem(scope)||'null'));}catch{storageWarning=true;}
    set({...journal,ready:true,scope,nearby:'',feedback:'',storageWarning});
    save(get());
  },
  refreshDay:()=>{
    if(!get().ready||get().day===today())return;
    set({...fresh(),letters:get().letters,nameComplete:get().nameComplete,balance:get().balance,lifetime:get().lifetime,owned:get().owned,wear:get().wear,nearby:''});save(get());
  },
  collect:(id)=>{
    if(id.startsWith('letter-'))return get().claimLetter(id);
    const g=get();
    if(!g.ready||!explorationAvailable())return false;
    g.refreshDay();
    const s=get();
    const gem=gemSpots.find(p=>p.id===id),secret=secretSpots.find(p=>p.id===id);
    const spot=gem||secret;
    if(!spot||distance(spot,liveView)>4.3)return false;
    if(gem&&s.gems.includes(id)||secret&&(!s.secrets.includes(id)||s.opened.includes(id)))return false;
    const reward=gem?1:3+Math.floor(Math.random()*5);
    const surprise=reward>=6?'A rare shooting-star gift!':reward>=4?'A butterfly wish burst!':'A secret confetti party!';
    set({balance:s.balance+reward,lifetime:s.lifetime+reward,gems:gem?[...s.gems,id]:s.gems,opened:secret?[...s.opened,id]:s.opened,
      nearby:'',reveal:secret?{x:spot.x,z:spot.z,at:performance.now(),rare:reward>=6}:s.reveal,feedback:(gem?'Gem collected!':surprise)+' +'+reward+(reward===1?' gem':' gems')});
    burst(spot.x,1.2,spot.z,gem?'spark':reward>=4?'heart':'confetti');
    if(secret){burst(spot.x-.7,1.9,spot.z+.3,'confetti');burst(spot.x+.7,2.4,spot.z-.3,'spark');}
    chime(gem?'discover':'celebrate');save(get());return true;
  },
  claimLetter:(id)=>{
    const s=get(),letters=nameLetters(),token=letters.find(l=>l.id===id),g=useGame.getState();
    if(!s.ready||!token||s.letters.includes(id))return false;
    if(token.source==='world'&&(!explorationAvailable()||distance(token,liveView)>4.3))return false;
    if(token.source==='shop'&&(g.house!==token.shop||!s.shops.includes(token.shop)))return false;
    if(token.source==='ride'&&(g.ride!==token.ride||(!g.rideLaps&&g.rideProgress<25)))return false;
    const found=[...s.letters,id],complete=found.length===letters.length&&!s.nameComplete,reward=complete?15:0;
    set({letters:found,nameComplete:s.nameComplete||complete,balance:s.balance+reward,lifetime:s.lifetime+reward,nearby:'',feedback:complete?'You found '+birthday.name+'! +15 gems':'Found '+token.letter+'! '+found.length+'/'+letters.length+' name letters'});
    burst(token.source==='world'?token.x:liveView.x,1.7,token.source==='world'?token.z:liveView.z,complete?'confetti':'spark');chime(complete?'celebrate':'discover');save(get());return true;
  },
  completeShop:(index)=>{
    const s=get();s.refreshDay();
    if(!s.ready||useGame.getState().house!==index)return false;
    const claim=()=>nameLetters().filter(l=>l.source==='shop'&&l.shop===index).forEach(l=>get().claimLetter(l.id));
    if(get().shops.includes(index)){claim();return false;}
    const current=get();
    set({shops:[...current.shops,index],balance:current.balance+5,lifetime:current.lifetime+5,feedback:'Shop challenge complete! +5 gems'});
    claim();save(get());return true;
  },
  buy:(id)=>{
    const s=get(),item=keepsakes.find(k=>k.id===id);
    if(!s.ready||!item||s.owned.includes(id)||s.balance<item.cost)return;
    set({balance:s.balance-item.cost,owned:[...s.owned,id],wear:id,feedback:item.name+' unlocked!'});
    if(id==='ribbons'||s.wear==='ribbons')useGame.setState({decorated:id==='ribbons'});
    burst(liveView.x,1.4,liveView.z,'confetti');chime('celebrate');save(get());
  },
  equip:(id)=>{
    if(!get().owned.includes(id))return;
    const previous=get().wear;
    set({wear:previous===id?'':id});
    if(id==='ribbons'||previous==='ribbons')useGame.setState({decorated:get().wear==='ribbons'});
    save(get());
  },
}));
