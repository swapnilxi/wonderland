import gsap from 'gsap';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { birthday } from '../../game/config';
import { useMultiplayer } from '../../game/multiplayer';
import { useGame } from '../../game/state';
import { Icon, IconButton, TapCue } from './game-ui';

type Props = {
  open: (guided: boolean) => void;
  fallback: boolean;
  onUnfold: () => void;
  audioOn: boolean;
  onAudio: () => void;
};

export function Invite({open, fallback, onUnfold, audioOn, onAudio}: Props) {
  const [chosen, setChosen] = useState('');
  const partySlug = useMultiplayer(s => s.partySlug);
  const guestName = useMultiplayer(s => s.guestName);
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'open'>(fallback ? 'open' : 'sealed');
  const envelope = useRef<HTMLButtonElement>(null);
  const ticket = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => () => { timeline.current?.kill(); }, []);

  function unfold() {
    if (phase !== 'sealed' || timeline.current || !envelope.current || !stage.current || !ticket.current) return;
    onUnfold();
    const finish = () => setPhase('open');
    if (useGame.getState().reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    setPhase('open');
    timeline.current = gsap.timeline({defaults: {ease: 'power2.inOut'}})
      .to(envelope.current.querySelector('.wax-seal'), {scale: 1.14, rotation: -14, opacity: 0, duration: .23})
      .to(envelope.current.querySelector('.envelope-flap'), {rotateX: 162, duration: .39, transformOrigin: 'center top'}, .12)
      .to(stage.current, {y: 26, opacity: 0, duration: .32}, .34)
      .fromTo(ticket.current, {autoAlpha: 0, y: 20, scale: .97}, {autoAlpha: 1, y: 0, scale: 1, duration: .45}, .44);
  }

  useEffect(() => {
    if (phase === 'open') ticket.current?.querySelector('button')?.focus({preventScroll: true});
  }, [phase]);

  return <main id="main" className="invite" data-phase={phase}>
    <div className="invite-art" aria-hidden="true">
      <i>✦</i><i>✧</i><i>✦</i>
      <span className="paper-butterfly"/><span className="paper-butterfly second"/>
    </div>
    <section className="invite-paper" data-enter>
      {(phase !== 'sealed' || audioOn) && <IconButton name={audioOn ? 'sound' : 'mute'} className="invitation-audio" label={audioOn ? 'Mute town audio' : 'Enable town audio'} onClick={onAudio}/>}
      {phase !== 'open' && <div className="letter-stage" ref={stage} inert={phase === 'opening'}>
        <div className="letter-title">
          <h1>{birthday.name}’s<br/><em>Wonderland</em></h1>
        </div>
        <button className="envelope" ref={envelope} onClick={unfold} aria-label="Tap to open" data-cue="true">
          <span className="envelope-lining"/><span className="envelope-flap"/><span className="wax-seal">{birthday.name.slice(0, 1).toUpperCase() || 'W'}</span>
          <span className="envelope-note">A Magical Experience</span><TapCue/>
        </button>
        <span className="open-hint"><span aria-hidden="true">✧</span> Tap to open <span aria-hidden="true">✧</span></span>
      </div>}
      {phase !== 'sealed' && <div className="ticket-sparks" aria-hidden="true">{Array.from({length: 9}, (_, i) => <i key={i} style={{'--spark-x': 19+i*8+'%', '--spark-delay': i*.052+'s'} as CSSProperties}>✦</i>)}</div>}
      <article ref={ticket} className={'paper-content ticket '+(phase === 'open' ? 'open' : 'sealed')} inert={phase !== 'open'}>
        <p className="eyebrow ticket-admit">{birthday.welcomeMessage}</p>
        <div className="ornament" aria-hidden="true"><span/> ✺ <span/></div>
        <h1>{birthday.name}’s<br/><em>Wonderland</em></h1>
        <p className="invite-event">{birthday.event} · Movie Night · Celebration</p>
        <div className="event-date"><span>{birthday.date}</span><b aria-hidden="true">|</b><span>{birthday.time}</span></div>
        <p className="ticket-stub">Admit one · Unlimited magic</p>
        {partySlug && <label style={{display:'flex',flexDirection:'column',gap:'4px',margin:'8px auto 12px',maxWidth:'240px',fontSize:'.85rem'}}>
          <span>Your name for the party</span>
          <input type="text" maxLength={30} placeholder="Guest" value={guestName} onChange={e=>{
            const v=e.target.value;
            useMultiplayer.setState({guestName:v});
            try{localStorage.setItem('wonderlaand-guest-name',v);}catch{}
          }} style={{padding:'6px 10px',borderRadius:'8px',border:'1px solid rgba(135,37,77,.3)',textAlign:'center'}}/>
        </label>}
        {fallback ? <div className="fallback">
          <button onClick={() => setChosen('Happy Birthday, '+birthday.name+'! ✦')}>Make a birthday wish</button>
          <p aria-live="polite">{chosen}</p>
        </div> : <div className="invite-actions">
          <button className="primary" aria-label="Enter Birthday Wonderland" onClick={() => open(true)}>Enter Wonderland <Icon name="arrow"/></button>
          <button className="secondary" onClick={() => open(false)}>Explore freely <Icon name="arrow"/></button>
        </div>}
      </article>
    </section>
  </main>;
}
