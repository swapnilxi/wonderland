import { nameLetters } from '../../game/name-hunt';
import { places } from '../../game/config';
import { ridePose } from '../../game/rides';
import { useEffect, useState } from 'react';
import { gemSpots, keepsakes, secretSpots, useAdventure } from '../../game/adventure';
import { houses, houseAt, type HouseKind } from '../../game/houses';
import { blocked, distance, houseDoor, travelTo, travelToPoint } from '../../game/navigation';
import { chime } from '../../game/audio';
import { burst } from '../../game/effects';
import { HOUSE_INTERIOR_ORIGIN } from '../../game/house-interior';
import { clearInput, liveView, useGame } from '../../game/state';
import { Icon, Sheet } from './game-ui';
import { HouseOfferExperience } from './house-offer-experience';

export function AdventurePocket(){
  const s=useAdventure();
  const g=useGame();
  const [toast,setToast]=useState('');
  useEffect(()=>{if(!s.feedback)return;setToast(s.feedback);const id=setTimeout(()=>setToast(''),3300);return()=>clearTimeout(id);},[s.feedback,s.balance]);
  if(!s.ready||g.ride||g.chairs)return null;
  return <div className="adventure-pocket">
    <button type="button" className="gem-pouch" aria-label="Gem pouch" onClick={()=>{clearInput();useGame.setState({panel:'treasures'});}}>
      <span aria-hidden="true">💎</span><strong>{s.balance}</strong><span className="sr-only"> gems. Open treasures and keepsakes</span>
    </button>
    {s.nearby&&<button type="button" className="gem-nearby" onClick={()=>s.collect(s.nearby)}>{s.nearby.startsWith('secret')?'Open hidden gift':s.nearby.startsWith('letter')?'Collect letter '+nameLetters().find(l=>l.id===s.nearby)?.letter:'Collect gem'} <Icon name="tap"/></button>}
    {toast&&<div className="gem-toast" role="status">{toast}</div>}
  </div>;
}
export const challengeNames:Record<HouseKind,string>={
  sweet:'Build a candy rainbow',icecream:'Stack a sundae',popcorn:'Pack the movie snacks',bakery:'Decorate a birthday cake',gift:'Find the glowing gift',
  flower:'Arrange a bouquet',toy:'Repeat the toy parade',balloon:'Find the wishing balloon',candy:'Mix a candy cloud',craft:'Make a party garland',
  cafe:'Prepare a picnic tray',music:'Echo the melody',photo:'Remember the party poses',
};
const workshopRecipes:Record<HouseKind,{product:string;steps:[string,string,string];icons:[string,string,string]}>= {
  sweet:{product:'🍭',steps:['Pour rainbow sugar','Twirl the candy','Add bright sprinkles'],icons:['🍬','🌀','✨']},
  icecream:{product:'🍨',steps:['Set out the sundae bowl','Stack the scoops','Add sweet toppings'],icons:['🥣','🍦','🍓']},
  popcorn:{product:'🍿',steps:['Pop the kernels','Drizzle caramel','Fill the movie bucket'],icons:['🌽','🍯','🍿']},
  bakery:{product:'🎂',steps:['Stack cake layers','Spread pink frosting','Add birthday candles'],icons:['🍰','🧁','🕯️']},
  gift:{product:'🎁',steps:['Choose a box','Open its ribbon','Find the birthday wish'],icons:['🎁','🎀','✨']},
  flower:{product:'💐',steps:['Gather fresh flowers','Arrange the stems','Tie the bouquet'],icons:['🌹','🌻','🎀']},
  toy:{product:'🚂',steps:['Wind the train','Wave the star wand','Fly the party kite'],icons:['🚂','🪄','🪁']},
  balloon:{product:'🎈',steps:['Choose a balloon','Fill it with air','Find the wishing balloon'],icons:['🎈','💨','✨']},
  candy:{product:'☁️',steps:['Pour pink sugar','Spin the cloud','Mix in rainbow fizz'],icons:['🍬','🌀','🌈']},
  craft:{product:'🎉',steps:['Cut colorful paper','Paint bright patterns','String the garland'],icons:['✂️','🎨','🧵']},
  cafe:{product:'🧺',steps:['Pour warm cocoa','Add a berry tart','Pack the picnic tray'],icons:['☕','🥧','🧺']},
  music:{product:'🎵',steps:['Spin the record','Ring the bells','Tap the parade drum'],icons:['💿','🔔','🥁']},
  photo:{product:'📸',steps:['Frame the pose','Snap the photo','Save the keepsake'],icons:['🖼️','📸','💌']},
};
export function AdventureOverlay({parkOnly=false,activate}:{parkOnly?:boolean;activate:(id:string)=>void}){
  const panel=useGame(s=>s.panel),house=useGame(s=>s.house),houseOffer=useGame(s=>s.houseOffer);
  const s=useAdventure();
  const close=()=>useGame.setState({panel:''});
  if(panel==='shop-game'&&house!==null)return <ShopGame key={house} index={house} close={close}/>;
  if(panel==='house-offer'&&house!==null)return <HouseOfferExperience key={house+':'+houseOffer} index={house} offerId={houseOffer} close={close} complete={()=>activate('complete-house-offer:'+house+':'+houseOffer)}/>;
  if(panel!=='treasures')return null;
  const gems=gemSpots.filter(p=>(!parkOnly||p.park)&&!blocked(p.x,p.z,.5,true));
  const secrets=secretSpots.filter(p=>s.secrets.includes(p.id)&&(!parkOnly||p.park));
  const collected=gems.filter(p=>s.gems.includes(p.id)).length;
  const opened=secrets.filter(p=>s.opened.includes(p.id)).length;
  const canTravel=!useGame.getState().activity;
  const next=gems.filter(p=>!s.gems.includes(p.id)).sort((a,b)=>distance(a,liveView)-distance(b,liveView))[0];
  return <Sheet title="Treasures & keepsakes" kind="treasures" close={close}>
    <div className="treasure-summary"><span aria-hidden="true">💎</span><div><strong>{s.balance} gems</strong><p>{s.lifetime} found on your adventures</p></div></div>
    <p>Walk through glowing gems. Look behind gardens and beside roads for tiny golden-lidded gifts.</p>
    <div className="treasure-counts"><span>Gems today <b>{collected}/{gems.length}</b></span><span>Hidden gifts <b>{opened}/{secrets.length}</b></span><span>Shop stamps <b>{s.shops.length}/13</b></span></div>
    <p className="adventure-note">Gems and shop rewards refresh daily. Five hidden gifts move to random spots each day; every gift holds 3–7 gems. Your balance and keepsakes stay with you.</p>
    {next&&canTravel&&<button type="button" className="primary" onClick={()=>{travelToPoint(next.x,next.z+2.8);close();}}>Find a gem nearby <Icon name="spark"/></button>}
    <h3>The birthday name hunt</h3>
    <p>Find every letter of the birthday name for 15 bonus gems. Repeated letters each have their own hiding place.</p>
    <div className="name-hunt" aria-label="Birthday name letters">{nameLetters().map(l=><span key={l.id} data-found={s.letters.includes(l.id)||undefined} aria-label={l.letter+(s.letters.includes(l.id)?' found':' missing')}>{l.letter}</span>)}</div>
    <p className="adventure-note">{s.letters.length}/{nameLetters().length} letters found · {s.nameComplete?'Birthday name complete!':'Your letters stay collected across days.'}</p>
    <div className="letter-clues">{nameLetters().filter(l=>!s.letters.includes(l.id)&&(!parkOnly||l.source==='ride'||l.source==='shop'&&houseDoor(l.shop).x>31||l.source==='world'&&l.x>31)).map(l=>{
      const place=places.find(p=>p.id===l.ride),h=houseAt(l.shop);
      return <button type="button" key={l.id} disabled={!canTravel} onClick={()=>{
        if(l.source==='world')travelToPoint(l.x,l.z+2.6);
        else if(l.source==='shop'){const p=houseDoor(l.shop);travelToPoint(p.x,p.z+.65);}
        else if(place)travelTo(place);close();
      }}><b>{l.letter}</b><span>{l.source==='world'?'Search the sparkling path':l.source==='shop'?'Play at '+h.name:'Catch it on '+place?.name}</span><Icon name="arrow"/></button>;
    })}</div>
    {parkOnly&&<p className="adventure-note">More letters await in the <a href={'/birthday'+location.search}>Birthday world</a>.</p>}
    <h3>Make your magic</h3>
    <div className="keepsake-list">{keepsakes.map(k=>{
      const owned=s.owned.includes(k.id),wear=s.wear===k.id;
      return <div key={k.id} className="keepsake"><span aria-hidden="true">{k.icon}</span><div><strong>{k.name}</strong><p>{k.detail}</p></div>
        <button type="button" aria-label={owned?(wear?'Remove ':'Wear ')+k.name:'Unlock '+k.name+' for '+k.cost+' gems'} disabled={!owned&&s.balance<k.cost} aria-pressed={owned?wear:undefined} onClick={()=>owned?s.equip(k.id):s.buy(k.id)}>{owned?(wear?'Remove':'Wear'):k.cost+' 💎'}</button></div>;
    })}</div>
    <h3>Your shop passport</h3><p>Play each shop’s challenge for 5 gems and a daily stamp. Replays are always free.</p>
    <div className="shop-passport">{houses.filter(h=>!parkOnly||houseDoor(h.index).x>34).map(h=><button key={h.id} type="button" disabled={!canTravel} aria-label={'Visit '+h.name} onClick={()=>{const p=houseDoor(h.index);travelToPoint(p.x,p.z+.65);close();}}><span aria-hidden="true">{s.shops.includes(h.index)?'✅':h.offers[0].emoji}</span>{h.name}</button>)}</div>
    <p className="adventure-note">Progress saves in this browser for this birthday world.{s.storageWarning?' Browser storage is unavailable, so this session’s progress may not save.':''}</p>
  </Sheet>;
}

function ShopGame({index,close}:{index:number;close:()=>void}){
  const house=houseAt(index),s=useAdventure();
  const recipe=workshopRecipes[house.kind];
  const memory=['music','toy','photo'].includes(house.kind),seek=['gift','balloon'].includes(house.kind);
  const [sequence,setSequence]=useState(()=>memory?Array.from({length:3},()=>Math.floor(Math.random()*3)):[0,1,2]);
  const [step,setStep]=useState(0),[done,setDone]=useState(false),[earned,setEarned]=useState(false),[message,setMessage]=useState('');
  const [watch,setWatch]=useState(memory?0:-1),[opened,setOpened]=useState<number[]>([]);
  const [lucky,setLucky]=useState(()=>Math.floor(Math.random()*3));
  const [picked,setPicked]=useState<number[]>([]);
  const [active,setActive]=useState(-1);
  const [beatLit,setBeatLit]=useState(true);
  useEffect(()=>{
    if(watch<0)return;
    setBeatLit(true);
    chime((['discover','toast','ride'] as const)[sequence[watch]]);
    const off=setTimeout(()=>setBeatLit(false),550);
    const id=setTimeout(()=>setWatch(value=>value>=2?-1:value+1),850);
    return()=>{clearTimeout(id);clearTimeout(off);};
  },[watch]);
  useEffect(()=>{if(active<0)return;const id=setTimeout(()=>setActive(-1),220);return()=>clearTimeout(id);},[active,picked]);
  const finish=()=>{
    setDone(true);const rewarded=useAdventure.getState().completeShop(index);setEarned(rewarded);
    useGame.setState({houseItemAt:performance.now()});
    burst(HOUSE_INTERIOR_ORIGIN.x,1.6,HOUSE_INTERIOR_ORIGIN.z-1,'confetti');chime('celebrate');
  };
  const choose=(slot:number)=>{
    if(done||watch>=0)return;
    setActive(slot);
    if(seek){
      if(opened.includes(slot))return;
      setOpened([...opened,slot]);chime('discover');
      if(slot===lucky)finish();else setMessage('A little heart! Try another — your gift is still waiting.');
      return;
    }
    if(slot!==sequence[step]){setMessage(memory?'Almost! Watch the pattern and try again.':'Try the highlighted ingredient. Your creation is safe.');chime('toast');if(memory){setStep(0);setPicked([]);setWatch(0);}return;}
    chime('discover');setMessage('');setPicked([...picked,slot]);setStep(step+1);
    useGame.setState({houseItemAt:performance.now()});
    burst(HOUSE_INTERIOR_ORIGIN.x+(slot-1)*1.35,1.5,HOUSE_INTERIOR_ORIGIN.z-1,'spark');
    if(step===2)finish();
  };
  const replay=()=>{setSequence(memory?Array.from({length:3},()=>Math.floor(Math.random()*3)):[0,1,2]);setStep(0);setDone(false);setEarned(false);setMessage('');setOpened([]);setPicked([]);setLucky(Math.floor(Math.random()*3));setWatch(memory?0:-1);};
  return <Sheet title={challengeNames[house.kind]} kind="shop-game" close={close}>
    <p className="shop-host">{house.shopkeeperName}’s workshop · {s.shops.includes(index)?'Today’s stamp earned':'Earn 5 gems + a shop stamp'}</p>
    <div className="shop-game-stage" data-done={done||undefined} data-kind={house.kind} data-progress={picked.length}>
      <div className="shop-game-tray" aria-label="Your creation">{done?<><span>🎉</span><span>{recipe.product}</span></>:seek?<span>🎁 ✨ 🎁</span>:<><span className="shop-project" aria-hidden="true">{recipe.product}</span>{[0,1,2].map((_,i)=><span key={i} data-filled={i<picked.length||undefined}>{i<picked.length?recipe.icons[sequence[i]]:'✧'}</span>)}</>}</div>
      <strong role="status">{done?(earned?'Wonderful! +5 gems':'Beautiful! You already earned today’s gems.'):seek?'One holds a glowing birthday wish':watch>=0?'Watch note '+(watch+1)+' of 3':memory?'Your turn! Repeat the 3-step pattern':'Step '+(step+1)+' of 3: '+recipe.steps[sequence[step]]}</strong>
      {!done&&<p>{seek?'Open the gifts and find the magic. Every try is free.':memory?'Remember which objects light up, then tap them in the same order.':'Tap the requested item to add it to your creation.'}</p>}
      <div className="shop-game-choices">{house.offers.map((o,i)=><button type="button" key={o.id} aria-label={(seek?'Open gift ':recipe.steps[i]+' choice ')+(i+1)} disabled={done||watch>=0||seek&&opened.includes(i)}
        data-lit={watch>=0&&beatLit&&sequence[watch]===i||!memory&&!seek&&sequence[step]===i||(memory||seek)&&active===i||undefined} onClick={()=>choose(i)}>
        <span aria-hidden="true">{seek?(opened.includes(i)?(i===lucky?'💎':'💝'):'🎁'):recipe.icons[i]}</span><small>{seek?'Gift '+(i+1):recipe.steps[i]}</small>
      </button>)}</div>
    </div>
    {message&&<p role="status" className="adventure-note">{message}</p>}
    <div className="sheet-actions">{done?<button type="button" className="primary" onClick={replay}>Play again <Icon name="replay"/></button>:memory&&watch<0&&<button type="button" onClick={()=>{setStep(0);setPicked([]);setWatch(0);}}>Show the pattern again</button>}<button type="button" onClick={close}>{done?'Back to the shop':'Leave workshop'}</button></div>
  </Sheet>;
}

export function RideLetter(){
 const ride=useGame(s=>s.ride),progress=useGame(s=>s.rideProgress),laps=useGame(s=>s.rideLaps);
 const found=useAdventure(s=>s.letters),ready=useAdventure(s=>s.ready);
 const token=nameLetters().find(l=>l.source==='ride'&&l.ride===ride&&!found.includes(l.id));
 if(!token||!ready)return null;
 const available=progress>=25||laps>0;
 return <button type="button" className="ride-letter" disabled={!available} onClick={()=>{if(useAdventure.getState().claimLetter(token.id))burst(ridePose.eye.x,ridePose.eye.y,ridePose.eye.z+1,'confetti');}}>{available?'Catch letter '+token.letter:'A letter appears at 25% of this ride'} <span aria-hidden="true">{token.letter}</span></button>;
}
