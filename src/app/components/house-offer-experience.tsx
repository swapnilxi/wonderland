'use client';

import { useState } from 'react';
import { chime } from '../../game/audio';
import { birthdayText } from '../../game/config';
import { houseAt } from '../../game/houses';
import { offerAction } from '../../game/house-offer-actions';
import { useGame } from '../../game/state';
import { Icon,Sheet } from './game-ui';

export function HouseOfferExperience({index,offerId,close,complete}:{index:number;offerId:string;close:()=>void;complete:()=>void}){
 const house=houseAt(index);
 const offer=house.offers.find(item=>item.id===offerId);
 const [step,setStep]=useState(0);
 if(!offer)return null;
 const action=offerAction(offer.id);
 const done=step===action.steps.length;
 const special=offer.id==='cotton-candy'||offer.id==='choco-truffle'||offer.id==='fizz-soda';
 const advance=()=>{
  if(done)return;
  const next=step+1;
  setStep(next);
  useGame.setState({houseItemAt:performance.now()});
  if(next===action.steps.length)complete();
  else chime('discover');
 };
 return <Sheet title={offer.label} kind="house-offer" close={close}>
  <div className="offer-experience" data-motion={action.motion} data-offer={offer.id} data-step={step} data-done={done||undefined}>
   <p className="offer-intro">{house.shopkeeperName} helps you make {offer.label.toLowerCase()}.</p>
   <div className="offer-stage" aria-label={offer.label+' activity'}>
    {special?<div className="offer-special" aria-hidden="true"><i/><i/><i/><b/></div>:<span className="offer-stage-emoji" aria-hidden="true">{offer.emoji}</span>}
    <div className="offer-stage-sparks" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span></div>
   </div>
   <div className="offer-progress" aria-label={step+' of '+action.steps.length+' steps complete'}>{action.steps.map((text,i)=><span key={text} data-complete={i<step||undefined}>{i<step?'✓':i+1}</span>)}</div>
   <strong role="status">{done?birthdayText(offer.message):action.steps[step]}</strong>
   <p>{done?'Your creation is ready! You can make it again whenever you like.':'Complete each small action to bring this item to life.'}</p>
   <div className="sheet-actions">
    {done?<button type="button" className="primary" onClick={()=>{setStep(0);}}>Make it again <Icon name="replay"/></button>:<button type="button" className="primary" onClick={advance}>{action.steps[step]} <Icon name="tap"/></button>}
    <button type="button" onClick={close}>{done?'Back to the shop':'Leave item'}</button>
   </div>
  </div>
 </Sheet>;
}
