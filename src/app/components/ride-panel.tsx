import { RideLetter } from './adventure-ui';
import { useEffect,useRef,useState } from 'react';
import { chime } from '../../game/audio';
import { clearInput,input,useGame,type Game,type RideControl } from '../../game/state';
import { Icon,IconButton,TapCue } from './game-ui';

function Hold({control,label,icon,disabled,cue=false}:{control:RideControl;label:string;icon:string;disabled:boolean;cue?:boolean}){
  const pointer=useRef<number|null>(null);
  const [held,setHeld]=useState(false);
  const pulse=()=>input.ridePulse.set(control,performance.now()+190);
  const release=(id:number)=>{
    if(pointer.current!==id)return;
    pointer.current=null;
    input.rideHeld.delete(control);
    setHeld(false);
  };
  useEffect(()=>()=>{input.rideHeld.delete(control);input.ridePulse.delete(control);},[control]);

  return <button type="button" className="ride-control" disabled={disabled} data-held={held} data-cue={cue&&!held||undefined}
    onPointerDown={event=>{
      if(pointer.current!==null||event.button!==0)return;
      pointer.current=event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      input.rideHeld.add(control);
      setHeld(true);
      pulse();
    }}
    onPointerUp={event=>release(event.pointerId)}
    onPointerCancel={event=>release(event.pointerId)}
    onLostPointerCapture={event=>release(event.pointerId)}
    onClick={event=>{if(event.detail===0)pulse();}}>
    <Icon name={icon}/>{label}{cue&&!held&&<TapCue/>}
  </button>;
}

export function RidePanel({state,options,exit}:{state:Game;options:()=>void;exit:()=>void}){
  const wheel=state.ride==='wheel';
  const carousel=state.ride==='carousel';
  const coaster=state.ride==='coaster';
  const seat=wheel?(state.wheelView===0?'Cabin '+(state.cabin+1):state.wheelView<0?'Left view':'Right view'):carousel?'Horse '+(state.horse+1):null;
  const running=state.rideRunning;
  const cueControls=running&&!state.rideLaps&&state.rideProgress<28;
  const cueExit=state.rideLaps>0;
  return <section className="ride-panel" data-wheel={wheel||undefined} aria-label="Ride controls">
    <div className="ride-readout">
      <span>Lap {state.rideLaps+1}</span>
      <progress aria-label="Ride progress" max={100} value={state.rideProgress}/>
      {coaster?<span>{state.rideSpeed} km/h</span>:state.ride==='cups'?<span aria-label="Cup rotation">{state.rideSpin}°</span>:<span>{seat}</span>}
    </div>
    <div className="ride-primary-row">
      <button type="button" className="ride-start" data-cue={!running&&!cueExit||undefined} onClick={()=>{
        clearInput();
        useGame.setState({rideRunning:!running});
        if(!running)chime('ride');
      }}><Icon name={running?'pause':'play'}/>{running?'Pause ride':(state.rideProgress||state.rideLaps)?'Resume ride':'Start ride'}{!running&&!cueExit&&<TapCue/>}</button>
      <IconButton name="camera" label={state.external?'Switch to rider view':'Switch to outside view'} onClick={()=>useGame.setState({external:!state.external})}/>
      <IconButton name="gear" label="Ride options" onClick={options}/>
      <IconButton name="exit" label="Exit ride" onClick={exit} cue={cueExit}/>
    </div>
    <RideLetter/>
    <div className="ride-actions">
      {(wheel||coaster)&&<Hold control="boost" label={wheel?'Faster':'Boost'} icon="up" disabled={!running} cue={cueControls}/>}
      {coaster&&<Hold control="brake" label="Brake" icon="down" disabled={!running}/>}
      {carousel&&<Hold control="hop" label="Hop" icon="up" disabled={!running} cue={cueControls}/>}
      {wheel&&<>
        <button type="button" className="ride-control" aria-pressed={state.wheelView===-1} onClick={()=>useGame.setState({wheelView:state.wheelView===-1?0:-1})}><Icon name="left"/>View left</button>
        <button type="button" className="ride-control" aria-pressed={state.wheelView===1} onClick={()=>useGame.setState({wheelView:state.wheelView===1?0:1})}><Icon name="right"/>View right</button>
      </>}
      {carousel&&<button type="button" className="ride-control" onClick={()=>useGame.setState({horse:(state.horse+1)%5})}><Icon name="replay"/>Next horse</button>}
      {state.ride==='cups'&&<>
        <Hold control="left" label="Turn left" icon="rotate-left" disabled={!running} cue={cueControls}/>
        <Hold control="right" label="Turn right" icon="replay" disabled={!running}/>
      </>}
    </div>
  </section>;
}
