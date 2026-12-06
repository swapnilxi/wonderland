import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { places } from '../../game/config';
import { approaches, bounds, lap, roads, roadRoute, travelTo, travelToPoint, type Point } from '../../game/navigation';
import { car, input, useGame } from '../../game/state';

const paths:Record<string,ReactNode>={
  map:<><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Z"/><path d="M9 3v16m6-14v16"/></>,
  sound:<><path d="M3 9v6h4l5 4V5L7 9Z"/><path d="M15 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></>,
  mute:<><path d="M3 9v6h4l5 4V5L7 9Z"/><path d="m16 10 5 5m0-5-5 5"/></>,
  menu:<><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  gear:<><circle cx="12" cy="12" r="3"/><path d="m10 3-1 3-3 1-3 3 2 2-1 4 3 2 3 1 2 2 3-2 3-1 2-3-1-3 2-2-3-3-3-1-1-3Z"/></>,
  arrow:<path d="M4 12h15m-6-6 6 6-6 6"/>,
  up:<path d="M12 20V4m-6 6 6-6 6 6"/>,
  down:<path d="M12 4v16m-6-6 6 6 6-6"/>,
  left:<path d="M20 12H4m6-6-6 6 6 6"/>,
  right:<path d="M4 12h16m-6-6 6 6-6 6"/>,
  compass:<><circle cx="12" cy="12" r="8.5"/><path d="m15.7 8.3-2.4 5-5 2.4 2.4-5 5-2.4Z"/></>,
  thumb:<path d="m8 6 4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4"/>,
  pin:<><path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/></>,
  star:<path d="m12 2 2.4 7.5H22l-6 4.3 2.3 7.2-6.3-4.5L5.7 21 8 13.8 2 9.5h7.6Z"/>,
  close:<path d="m5 5 14 14M19 5 5 19"/>,
  check:<path d="m5 12 4 4L19 6"/>,
  skip:<><path d="m5 6 9 6-9 6V6Zm13 0v12"/></>,
  car:<path d="M3 16V9l3-5h12l3 5v7H3Zm0-6h18M5 16v4m14-4v4M6 13h2m8 0h2"/>,
  chair:<path d="M6 14h13v4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 4 0v7Zm-1 4v3m12-3v3"/>,
  dinner:<><path d="M6 3v6a2 2 0 0 0 4 0V3m-2 8v10m8 0V4c-1.7 2-2 4-2 7h2"/></>,
  cake:<><path d="M3 20h18m-17 0v-8h16v8M4 15c2.6 2 5 2 8 0 2.8 2 5.2 2 8 0m-8-3V8m0-5s-2 2-2 3a2 2 0 0 0 4 0c0-1-2-3-2-3Z"/></>,
  gift:<><path d="M4 10h16v11H4zM3 6h18v4H3zM12 6v15"/><path d="M12 6H8.5a2 2 0 1 1 1.7-3A7 7 0 0 1 12 6Zm0 0h3.5a2 2 0 1 0-1.7-3A7 7 0 0 0 12 6Z"/></>,
  tap:<path d="M9 13V5a1.5 1.5 0 0 1 3 0v5h1.5c1 0 2 .2 2.5 1l2 .8c1 .4 1.5 1.2 1.4 2.2l-.3 3c-.3 2.3-1.5 4-4.4 4H12c-1.7 0-3-.7-4-2.1l-3-4.1a1.5 1.5 0 0 1 2.3-1.9L9 15"/>,
  glass:<path d="M7 4h10l-1.2 6a3.9 3.9 0 0 1-7.6 0L7 4Zm5 9.5V20m-4 0h8M8 8h8"/>,
  spark:<path d="M12 2c.8 5.8 4.2 9.2 10 10-5.8.8-9.2 4.2-10 10-.8-5.8-4.2-9.2-10-10 5.8-.8 9.2-4.2 10-10Z"/>,
  play:<path d="m8 5 11 7-11 7V5Z"/>,
  pause:<><path d="M9 5v14m6-14v14" strokeWidth="2.8"/></>,
  'rotate-left':<path d="M19 9a8 8 0 1 0 .2 5M19 9V4m0 5h-5"/>,
  replay:<path d="M5 9a8 8 0 1 1-.2 5m.2-5V4m0 5h5"/>,
  gate:<><path d="M5 21V9a7 7 0 0 1 14 0v12m-7-7v7m-9 0h18M6 11l6 3 6-3"/><circle cx="12" cy="7" r="1.1"/></>,
  inbox:<><path d="M3 5h18v13H3zM3 14h5l2 3h4l2-3h5"/></>,
  avatar:<><circle cx="12" cy="8" r="4"/><path d="M4 21c.4-4.2 3-7 8-7s7.6 2.8 8 7"/></>,
  ride:<><circle cx="12" cy="10" r="7"/><path d="M12 3v14M5 10h14m-12 9 5-9 5 9m-12 2h14"/></>,
  parade:<><path d="m4 20 3-11 8 8-11 3Zm8-12 2-5m2 8 5-2m-2 6 2 1M6 5l-1-2"/></>,
  heart:<path d="M20 7c-2.1-2.1-6-1.1-8 1.4C10 6 6.1 4.9 4 7c-5 5 4 11.2 8 14 4-2.8 13-9 8-14Z"/>,
  horn:<><path d="M4 10h3l8-4v12l-8-4H4v-4Zm5 5 1 4m8-10a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></>,
  exit:<path d="M10 5H5v14h5m-1-7h11m-4-4 4 4-4 4"/>,
  camera:<><path d="M3 7h5l1-2h6l1 2h5v12H3Z"/><circle cx="12" cy="13" r="3"/></>,
  look:<><circle cx="12" cy="12" r="2"/><path d="M12 3v5m0 8v5M3 12h5m8 0h5M9.5 5.5 12 3l2.5 2.5M9.5 18.5 12 21l2.5-2.5M5.5 9.5 3 12l2.5 2.5M18.5 9.5 21 12l-2.5 2.5"/></>,
  moon:<path d="M20.8 14A8 8 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>,
  sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
  fullscreen:<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>,
};

export function Icon({name}:{name:string}) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.star}</svg>;
}
export function TapCue() {
  return <i className="tap-cue" aria-hidden="true"><Icon name="tap"/></i>;
}
export function IconButton({name,label,onClick,className='',pressed,cue=false}:{name:string;label:string;onClick:()=>void;className?:string;pressed?:boolean;cue?:boolean}) {
  return <button className={'icon-btn '+className} type="button" aria-label={label} title={label} onClick={onClick} aria-pressed={pressed} data-cue={cue||undefined}><Icon name={name}/>{cue&&<TapCue/>}</button>;
}

export function Joystick({driving,oneThumb,cue=false}:{driving:boolean;oneThumb:boolean;cue?:boolean}) {
  const [point,setPoint] = useState([0,0]);
  const pointer = useRef<number|null>(null);
  const move = (event:PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== event.pointerId) return;
    const r = event.currentTarget.getBoundingClientRect();
    const x = event.clientX-r.left-r.width/2;
    const y = event.clientY-r.top-r.height/2;
    const dist = Math.hypot(x,y);
    if(dist < 6){
      input.x = input.y = 0;
      setPoint([0,0]);
      return;
    }
    const maxR = r.width*.42;
    const travel = Math.min(1, (dist - 6) / (maxR - 6));
    const mag = travel * travel * (3 - 2 * travel);
    input.x = (x / dist) * mag;
    input.y = (y / dist) * mag;
    setPoint([input.x * r.width * .3, input.y * r.width * .3]);
  };
  const release = (event:PointerEvent<HTMLDivElement>) => {
    if(pointer.current!==event.pointerId)return;
    pointer.current=null;
    input.x=input.y=0;
    setPoint([0,0]);
  };
  useEffect(()=>()=>{input.x=input.y=0;},[]);
  return <div className="joystick" data-cue={cue||undefined} aria-label={driving?(oneThumb?'One-thumb driving joystick':'Steering joystick'):'Walking joystick: up and down to walk, left and right to turn'}
    onPointerDown={event=>{
      if(pointer.current!==null)return;
      pointer.current=event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      move(event);
    }} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <span style={{transform:'translate('+point[0]+'px,'+point[1]+'px)'}}><Icon name={driving?'compass':'thumb'}/></span>{cue&&<TapCue/>}
  </div>;
}

export function LookPad() {
  const [point,setPoint] = useState([0,0]);
  const [active,setActive] = useState(false);
  const pointer = useRef<{id:number;x:number;y:number}|null>(null);
  const move = (event:PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (!p || p.id !== event.pointerId) return;
    const dx = event.clientX - p.x;
    const dy = event.clientY - p.y;
    p.x = event.clientX;
    p.y = event.clientY;
    input.dx += dx * 1.12;
    input.dy += dy * 1.12;
    const r = event.currentTarget.getBoundingClientRect();
    const ox = Math.max(-r.width*.26, Math.min(r.width*.26, event.clientX - r.left - r.width/2));
    const oy = Math.max(-r.height*.26, Math.min(r.height*.26, event.clientY - r.top - r.height/2));
    setPoint([ox, oy]);
  };
  const release = (event:PointerEvent<HTMLDivElement>) => {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    setActive(false);
    setPoint([0,0]);
  };
  return <div className="look-pad" data-active={active||undefined} aria-label="360 degree look trackpad" title="Drag to look 360° (or drag anywhere)"
    onPointerDown={event=>{
      if(pointer.current)return;
      pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY};
      setActive(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <span className="look-pad-ring" aria-hidden="true">LOOK</span>
    <span className="look-pad-thumb" style={{transform:'translate('+point[0]+'px,'+point[1]+'px)'}}><Icon name="look"/></span>
  </div>;
}

export function Pedal({reverse=false,cue=false}:{reverse?:boolean;cue?:boolean}) {
  const control=reverse?'brake':'accelerator';
  const [pressed,setPressed]=useState(false);
  const release=()=>{
    input[control]=false;
    setPressed(false);
  };
  useEffect(()=>()=>{input[control]=false;},[control]);
  return <button type="button" className={reverse?'pedal brake':'pedal go'} aria-label={reverse?'Brake or reverse':'Accelerate'} data-pressed={pressed} data-cue={cue&&!pressed||undefined}
    onPointerDown={e=>{
      e.currentTarget.setPointerCapture(e.pointerId);
      input[control]=true;
      setPressed(true);
    }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <Icon name={reverse?'down':'up'}/><span>{reverse?'Brake':'Go'}</span>{cue&&!pressed&&<TapCue/>}
  </button>;
}

export function SteerArrow({direction}:{direction:'left'|'right'}) {
  const control=direction==='left'?'steerLeft':'steerRight';
  const [pressed,setPressed]=useState(false);
  const release=()=>{
    input[control]=false;
    setPressed(false);
  };
  useEffect(()=>()=>{input[control]=false;},[control]);
  return <button type="button" className={'pedal steer '+direction} aria-label={direction==='left'?'Steer left':'Steer right'} data-pressed={pressed}
    onPointerDown={e=>{
      e.currentTarget.setPointerCapture(e.pointerId);
      input[control]=true;
      setPressed(true);
    }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <Icon name={direction}/>
  </button>;
}

export function Sheet({title,close,children,wide=false, kind}:{title:string;close:()=>void;children:ReactNode;wide?:boolean;kind?:string}) {
  const body=useRef<HTMLElement>(null);
  useEffect(()=>{
    const previous=document.activeElement as HTMLElement|null;
    const dialog=body.current;
    dialog?.querySelector<HTMLElement>('.sheet-close')?.focus({preventScroll:true});
    const anim=gsap.fromTo(dialog,{y:useGame.getState().reduced?0:18,opacity:0},{y:0,opacity:1,duration:.22,clearProps:'transform,opacity'});
    const trap=(event:KeyboardEvent)=>{
      if(event.key!=='Tab'||!dialog)return;
      const items=Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, [tabindex="0"]'));
      const first=items[0], last=items.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
      if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
    };
    dialog?.addEventListener('keydown',trap);
    return()=>{
      anim.kill();
      dialog?.removeEventListener('keydown',trap);
      if(previous?.isConnected)previous.focus({preventScroll:true});
    };
  },[]);
  return <>
    <div className="sheet-backdrop" aria-hidden="true" onClick={close}/>
    <section ref={body} className={'sheet '+(wide?'sheet-wide':'')} data-sheet={kind} role="dialog" aria-modal="true" aria-label={title}>
      <header className="sheet-head"><h2>{title}</h2></header>
      <div className="sheet-scroll">{children}</div>
      <button type="button" className="sheet-close icon-btn" aria-label="Close" onClick={close}>
        <Icon name="close"/><span>Done</span>
      </button>
    </section>
  </>;
}

export function TownMap({current,destination,driving}:{current:Point;destination:string;driving:boolean}) {
  const ox=(x:number)=>x-bounds.left,oz=(z:number)=>z-bounds.back;
  const target=approaches.get(destination);
  const guide=useMemo(()=>target?roadRoute(current,target,driving):null,[current,target,driving]);
  const teleport=(clientX:number,clientY:number,svg:SVGSVGElement)=>{
    const ctm=svg.getScreenCTM();
    if(!ctm)return;
    const pt=svg.createSVGPoint();
    pt.x=clientX;
    pt.y=clientY;
    const local=pt.matrixTransform(ctm.inverse());
    travelToPoint(bounds.left+local.x,bounds.back+local.y);
  };
  return <svg className="town-map" viewBox="0 0 130 85" role="img" aria-label="Map of the connected toy town. Tap anywhere to teleport."
    onClick={event=>teleport(event.clientX,event.clientY,event.currentTarget)}>
    <title>Tap anywhere on the map to teleport</title>
    <rect width="130" height="85" rx="3" fill="#a8dda3"/>
    <ellipse cx={ox(24)} cy={oz(-3)} rx="7" ry="5" fill="#58bfe0"/>
    {roads.map(r=><rect key={r.x+':'+r.z} x={ox(r.x-r.w/2)} y={oz(r.z-r.d/2)} width={r.w} height={r.d} rx="1.1" fill="#eac8a4"/>)}
    <polyline points={[...lap,lap[0]].map(p=>ox(p[0])+','+oz(p[1])).join(' ')} fill="none" stroke="#bd6188" strokeWidth=".7" strokeDasharray="2 1"/>
    {guide&&<polyline points={guide.map(p=>ox(p.x)+','+oz(p.z)).join(' ')} fill="none" stroke="#7c5295" strokeOpacity=".58" strokeWidth=".85" strokeDasharray="2.2 1.6"/>}
    {places.map(p=><circle key={p.id} cx={ox(p.x)} cy={oz(p.z)} r={p.id===destination?2.7:2.15}
      fill={p.world==='park'?'#8043ae':'#ac2864'} stroke="#fff5da" strokeWidth=".65"
      role="button" tabIndex={0} aria-label={'Map pin: '+p.name} style={{cursor:'pointer'}}
      onClick={event=>{event.stopPropagation();travelTo(p);}}
      onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();travelTo(p);}}}/>) }
    {car.parked&&<rect x={ox(car.x)-1.7} y={oz(car.z)-1.7} width="3.4" height="3.4" rx=".7" fill="#ffd632" stroke="#6f375b" strokeWidth=".55"/>}
    <circle className="map-player" cx={ox(current.x)} cy={oz(current.z)} r="2.35" fill="#30264e" stroke="white" strokeWidth=".82"/>
  </svg>;
}
