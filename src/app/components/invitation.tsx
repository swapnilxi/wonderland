import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { birthday } from '../../game/config';
import { useGame } from '../../game/state';
import { Icon, IconButton, TapCue } from './game-ui';

export function Invite({open,fallback,onUnfold,audioOn,onAudio}:{open:(guided:boolean)=>void;fallback:boolean;onUnfold:()=>void;audioOn:boolean;onAudio:()=>void}) {
  const [chosen,setChosen]=useState('');
  const [opened,setOpened]=useState(fallback), [hydrated,setHydrated]=useState(false);
  const animating=useRef(false);
  useEffect(()=>setHydrated(true),[]);
  const envelope=useRef<HTMLButtonElement>(null), ticket=useRef<HTMLElement>(null);
  const unfold=()=>{
    if(opened||animating.current||!envelope.current||!ticket.current)return;
    animating.current=true;
    onUnfold();
    const reduced=useGame.getState().reduced;
    const flap=envelope.current.querySelector('.envelope-flap');
    const seal=envelope.current.querySelector('.wax-seal');
    const motion=gsap.timeline({onComplete:()=>{
      setOpened(true);
      requestAnimationFrame(()=>ticket.current?.querySelector('button')?.focus({preventScroll:true}));
    }});
    motion.to(seal,{scale:1.3,rotation:-35,opacity:0,duration:reduced?0:.25})
      .to(flap,{rotateX:178,duration:reduced?0:.42,transformOrigin:'center top'},'<.1')
      .to(envelope.current,{y:45,opacity:0,duration:reduced?0:.3},'<.2')
      .fromTo(ticket.current,{y:62,opacity:0,visibility:'visible'},{y:0,opacity:1,duration:reduced?0:.44},'<.08');
  };
  return <main id="main" className="invite">
    <div className="invite-art" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></div>
    <section className="invite-paper" data-enter>
      {(opened||audioOn)&&<IconButton name={audioOn?'sound':'mute'} className="invitation-audio" label={audioOn?'Mute town audio':'Enable town audio'} onClick={onAudio}/>}
      {!opened&&<div className="letter-stage">
        <button className="envelope" ref={envelope} disabled={!hydrated} onClick={unfold} aria-label="Tap to open" data-cue={hydrated||undefined}>
          <span className="envelope-lining"/><span className="envelope-flap"/><span className="wax-seal">♥</span>
          <span className="envelope-note">A Magical Experience</span>{hydrated&&<TapCue/>}
        </button>
        <span className="open-hint">Tap to open</span>
      </div>}
      {opened&&<div className="ticket-sparks" aria-hidden="true">{Array.from({length:9},(_,i)=><i key={i} style={{'--spark-x':19+i*8+'%','--spark-delay':i*.052+'s'} as React.CSSProperties}>✦</i>)}</div>}
      <article ref={ticket} className={'paper-content ticket '+(opened?'open':'sealed')} inert={!opened}>
        <p className="eyebrow ticket-admit">Your golden ticket</p>
        <div className="ornament" aria-hidden="true"><span/> ✺ <span/></div>
        <h1>{birthday.name}’s<br/><em>Wonderland</em></h1>
        <p className="invite-event">Birthday Dinner · Movie Night · Celebration</p>
        <div className="event-date"><span>{birthday.date}</span><b aria-hidden="true">|</b><span>{birthday.time}</span></div>
        <p className="ticket-stub">Admit one · Unlimited magic</p>
        {fallback?<div className="fallback">
          <button onClick={()=>setChosen('Happy Birthday, '+birthday.name+'! ✦')}>Make a birthday wish</button>
          <p aria-live="polite">{chosen}</p>
        </div>:<div className="invite-actions">
          <button className="primary" aria-label="Enter Birthday Wonderland" onClick={()=>open(true)}>Enter Wonderland <Icon name="arrow"/></button>
          <button className="secondary" onClick={()=>open(false)}>Explore freely <Icon name="arrow"/></button>
        </div>}
      </article>
    </section>
  </main>;
}
