'use client';

import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState } from 'react';
import { actorsById, actorPositions, dinnerSeat, dinnerTable, parkGate, reactions } from '../game/actors';
import { audioVolume, chime, disableAudio, enableAudio } from '../game/audio';
import { birthday, discoveries, places, rides } from '../game/config';
import { burst, lastToast } from '../game/effects';
import { journeyStop, waypoint } from '../game/journey';
import { film, filmDuration, filmTitle, pauseFilm, playFilm, replayFilm, seekFilm } from '../game/media';
import { approaches, atDestination, distance, enterCar, exitCar, nearActor, placeById, roadRoute, routeIndicator, travelTo } from '../game/navigation';
import { pointing } from '../game/pointing';
import { surpriseGifts,surpriseName,surprisePlaza } from '../game/surprise';
import { cameraView, car, clearInput, input, liveView, tickShow, tickSurprise, useGame } from '../game/state';
import { Icon, IconButton, TapCue } from './components/game-ui';
import { useWorldGestures } from './components/use-world-gestures';
import { Invite } from './components/invitation';
import { TownHud, type HudSnapshot } from './components/town-hud';
import { TownSheets } from './components/town-sheets';

const WorldView=dynamic(()=>import('../game/world'),{ssr:false,loading:()=> <div className="world-loading">Opening the town gates…</div>});
const keys=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e','h']);
const shortLocations:Record<string,string>={animals:'Animal Friends',shops:'Food Street',plaza:'Surprise Plaza',cinema:'Outdoor Cinema',gate:'Park entrance'};
const discoveryById=new Map(discoveries.map(item=>[item.id,item]));
const initialHud:HudSnapshot={
  position:{x:0,z:17},heading:0,compass:{active:false,place:'',angle:0,remaining:0},
};

export default function Home() {
  const [started,setStarted]=useState(false);
  const [fallback,setFallback]=useState(false);
  const [volume,setVolume]=useState(.55);
  const [seconds,setSeconds]=useState(0);
  const [hand,setHand]=useState({...pointing});
  const [skyCaption,setSkyCaption]=useState(false);
  const [hud,setHud]=useState(initialHud);
  const [,refreshFilm]=useState(0);
  const state=useGame();
  const app=useRef<HTMLElement>(null);
  const curtain=useRef<HTMLDivElement>(null);
  const enter=useRef<gsap.core.Timeline|null>(null);
  const gestures=useWorldGestures();
  const musicAllowed=useRef(true);

  const close=useCallback(()=>useGame.setState({panel:''}),[]);
  const menu=useCallback((panel:string)=>{
    if(useGame.getState().show||useGame.getState().surprise||useGame.getState().giftView)return;
    clearInput();
    useGame.setState({panel});
  },[]);
  const suggestNext=useCallback(()=>{
    const g=useGame.getState();
    const next=g.step?journeyStop(g.step):null;
    if(next)useGame.setState({notice:'Next: '+next.label});
  },[]);
  const stand=useCallback(()=>{
    clearInput();
    useGame.setState({chairs:false});
    suggestNext();
  },[suggestNext]);
  const leaveRide=useCallback(()=>{
    clearInput();
    useGame.setState({ride:'',rideRunning:false,external:false});
    suggestNext();
  },[suggestNext]);
  const stopWatching=useCallback(()=>{
    pauseFilm();
    useGame.setState({watching:false,panel:''});
    suggestNext();
  },[suggestNext]);
  const openCars=useCallback(()=>{
    const game=useGame.getState();
    if(game.watching)stopWatching();
    menu(game.driving?'driving':'garage-quick');
  },[menu,stopWatching]);
  const leaveCar=useCallback(()=>{
    if(!exitCar())useGame.setState({notice:'Park where there is room to step out.'});
    else suggestNext();
  },[suggestNext]);
  const horn=useCallback(()=>{
    const game=useGame.getState();
    if(!game.driving || game.show)return;
    useGame.setState({horn:performance.now(),hornX:liveView.x,hornZ:liveView.z,notice:'Beep beep!'});
    if(!game.audioOn&&musicAllowed.current)void enableAudio(volume).then(ok=>{if(ok)chime('horn');});
    else chime('horn');
  },[volume]);
  const cheer=useCallback(()=>{
    const game=useGame.getState();
    useGame.setState({joined:true,paradeAt:performance.now(),decorated:true,panel:''});
    burst(liveView.x,1.4,liveView.z,'confetti');
    chime('celebrate');
    if(atDestination('parade',liveView))game.record('parade');
  },[]);

  const activate=useCallback((id:string)=>{
    const game=useGame.getState();
    if(game.show||game.surprise||game.giftView||game.ride)return;
    if(id==='surprise-open'||id==='plaza'){
      if(!atDestination('plaza',liveView,game.near==='plaza'?.45:0)&&distance(surprisePlaza,liveView)>7.4){
        useGame.setState({destination:'plaza'});
        return;
      }
      if(id==='plaza'&&game.surpriseOpened)menu('surprise-gifts');
      else game.startSurprise();
      return;
    }
    if(id.startsWith('gift-')){
      const gift=surpriseGifts.find(item=>item.id===id.slice(5));
      if(gift&&game.surpriseOpened&&(distance(surprisePlaza,liveView)<11||atDestination('plaza',liveView,.45))){
        clearInput();
        car.speed=0;
        useGame.setState({giftShow:{kind:gift.id,started:performance.now()},giftView:true,panel:''});
        chime(gift.id==='animals'?'penguin':'celebrate');
      }
      return;
    }
    if(id==='fireworks'){game.startShow();return;}

    const actor=actorsById.get(id);
    if(actor){
      if(!nearActor(id,liveView,actor.kind==='penguin'?3.65:3.25))return;
      const point=actorPositions.get(actor.id)??actor;
      reactions.set(id,performance.now()+3700);
      burst(point.x,actor.kind==='person'?1.4:.91,point.z,actor.kind==='person'?'spark':'heart');
      chime(actor.kind==='penguin'?'penguin':actor.kind==='animal'?'animal':'discover');
      if(actor.kind!=='person')game.record('animals');
      if(id==='host'&&!game.guiding)useGame.setState({destination:'dinner'});
      return;
    }
    const item=discoveryById.get(id);
    if(item){
      if(distance(item,liveView)>birthday.radius)return;
      if(item.type==='guest')reactions.set(id,performance.now()+3200);
      game.discover(id,item.type==='guest'?'Happy birthday, Bhavna!':item.message);
      burst(item.x,1.3,item.z,item.type==='rabbit'?'heart':'spark');
      chime(item.type==='rabbit'?'animal':'discover');
      return;
    }

    if(id==='parked-car'||id==='sit-and-drive'){
      if(!game.driving){
        if(car.parked&&distance(car,liveView)<4.2)enterCar();
        else enterCar(game.vehicle,{...liveView});
      }
      return;
    }
    if(id==='dinner-food'||id==='dinner-toast'){
      if(!game.chairs&&distance(dinnerTable,liveView)>3.8)return;
      if(id==='dinner-toast'){
        lastToast.at=performance.now();
        reactions.set('dinner-left',lastToast.at+2400);
        reactions.set('dinner-right',lastToast.at+2400);
        useGame.setState({notice:'To Bhavna!',dinnerToasted:true});
      }
      burst(dinnerTable.x-.35,1.23,dinnerTable.z+.22,id==='dinner-toast'?'confetti':'spark');
      chime(id==='dinner-toast'?'toast':'discover');
      return;
    }
    if(id.endsWith('-celebrate')){
      if(id==='shops-celebrate')useGame.setState({decorated:true,notice:'A balloon for your toy car.'});
      burst(liveView.x,1.3,liveView.z,'confetti');
      chime();
      return;
    }

    const place=placeById.get(id);
    if(!place)return;
    if(!atDestination(id,liveView,game.near===id?.42:0)){
      if(id==='gate')useGame.setState({destination:'gate'});
      return;
    }
    if(id==='gate'){
      if(!game.gateOpen){
        useGame.setState({gateOpen:true,destination:''});
        burst(parkGate.x,2,parkGate.z,'confetti');
        chime('ride');
      }
      game.record('gate');
      return;
    }
    if(id==='dinner'){
      if(game.chairs)return;
      if(game.driving&&!exitCar()){useGame.setState({notice:'Park where there is room to step out.'});return;}
      clearInput();
      useGame.setState({chairs:true,dinnerToasted:false,panel:''});
      game.record('dinner');
      return;
    }
    if(id==='cake'){
      game.discover('souvenir','A birthday wish for Bhavna.');
      burst(place.x,2.9,place.z,'confetti');
      chime('celebrate');
      game.record('cake');
      return;
    }
    if(id==='cinema'){
      if(game.watching)return;
      clearInput();
      car.speed=0;
      film.watched=0;
      useGame.setState({watching:true,chairs:false,panel:''});
      playFilm();
      return;
    }
    if(rides.includes(id)){
      if(game.driving&&!exitCar()){useGame.setState({notice:'Park where there is room to step out.'});return;}
      clearInput();
      useGame.setState({
        ride:id,rideSession:game.rideSession+1,rideRunning:false,rideLaps:0,rideProgress:0,rideSpeed:0,rideSpin:0,
        cabin:5,horse:0,spin:0,external:game.reduced,panel:'',chairs:false,
      });
      chime('ride');
      game.record('rides');
      return;
    }
    if(id==='parade'){cheer();return;}
    menu(id);
  },[cheer,menu]);

  useEffect(()=>{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    useGame.setState({quality:matchMedia('(pointer: coarse)').matches?'low':'medium',reduced});
    try{
      musicAllowed.current=localStorage.getItem('bhavna-music')!=='muted';
      useGame.setState({
        controlSide:localStorage.getItem('bhavna-joystick-side')==='right'?'right':'left',
        oneThumbDrive:localStorage.getItem('bhavna-driving-controls')==='one-thumb',
      });
      const saved=JSON.parse(localStorage.getItem('bhavna-discoveries')||'[]');
      if(Array.isArray(saved))useGame.setState({found:saved.filter(id=>typeof id==='string'&&(id==='souvenir'||discoveryById.has(id)))});
    }catch{}
    return()=>{enter.current?.kill();};
  },[]);

  useEffect(()=>{
    if(!started)return;
    const sample=()=>{
      const game=useGame.getState();
      const position={x:Math.round(liveView.x*20)/20,z:Math.round(liveView.z*20)/20};
      const place=waypoint(game);
      const target=approaches.get(place);
      const route=routeIndicator.place===place&&routeIndicator.active?routeIndicator:target;
      const active=!!route&&!!target&&routeIndicator.active&&routeIndicator.place===place;
      const heading=Math.round(cameraView.yaw*100)/100;
      const bearing=active?Math.atan2(position.x-route.x,position.z-route.z)-heading:0;
      const remaining=active?Math.round(distance(position,target)):0;
      setHud(prior=>{
        const previous=active&&prior.compass.place===place?prior.compass.angle:0;
        const delta=bearing-previous;
        const angle=active?Math.round((previous+Math.atan2(Math.sin(delta),Math.cos(delta)))*100)/100:0;
        return prior.position.x===position.x&&prior.position.z===position.z&&prior.heading===heading&&
          prior.compass.place===place&&prior.compass.active===active&&prior.compass.angle===angle&&prior.compass.remaining===remaining
          ?prior:{position,heading,compass:{place,active,angle,remaining}};
      });
      const now=performance.now();
      tickSurprise(now);
      tickShow(now);
      const activeState = useGame.getState();
      if(activeState.guiding&&!activeState.panel&&!activeState.show&&!activeState.surprise&&!activeState.giftView&&!activeState.watching&&!activeState.ride&&!activeState.driving){
        if(activeState.step==='fireworks'){
          pointing.kind='sky';
          pointing.x=51;
          pointing.y=17;
        }
      }
      setHand(previous=>{
        const x=Math.round(pointing.x),y=Math.round(pointing.y);
        return previous.kind===pointing.kind&&previous.x===x&&previous.y===y?previous:{kind:pointing.kind,x,y};
      });
      setSkyCaption(!!activeState.show&&!activeState.show.restore&&now>=activeState.show.reveal||
        !!activeState.surprise&&!activeState.surprise.restoring&&now-activeState.surprise.started>=6000);
      setSeconds(Math.max(0,Math.ceil((activeState.ends-now)/1000)));
      if(activeState.watching)refreshFilm(n=>n+1);
    };
    sample();
    const timer=window.setInterval(sample,125);
    const keydown=(event:KeyboardEvent)=>{
      const game=useGame.getState();
      if(event.key==='Escape'){
        if(game.show)game.skipShow();
        else if(game.surprise)game.skipSurprise();
        else if(game.giftView)useGame.setState({giftView:false});
        else if(game.panel)close();
        else if(game.watching)stopWatching();
        else if(game.ride)leaveRide();
        else if(game.chairs)stand();
        return;
      }
      if(event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement||game.show||game.surprise||game.giftView||game.panel||game.watching)return;
      const key=event.key.toLowerCase();
      if(!keys.has(key))return;
      event.preventDefault();
      if(key==='h'){if(!event.repeat)horn();}
      else input.keys.add(key);
    };
    const keyup=(event:KeyboardEvent)=>{input.keys.delete(event.key.toLowerCase());};
    window.addEventListener('keydown',keydown);
    window.addEventListener('keyup',keyup);
    window.addEventListener('blur',clearInput);
    document.addEventListener('visibilitychange',clearInput);
    return()=>{
      window.clearInterval(timer);
      window.removeEventListener('keydown',keydown);
      window.removeEventListener('keyup',keyup);
      window.removeEventListener('blur',clearInput);
      document.removeEventListener('visibilitychange',clearInput);
      clearInput();
    };
  },[started,close,horn,leaveRide,stand,stopWatching]);

  useEffect(()=>{
    const viewport=window.visualViewport;
    if(!started||!viewport)return;
    const adjust=()=>{
      const typing=document.activeElement?.matches('.map-search input');
      const overlap=typing?Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop):0;
      app.current?.style.setProperty('--keyboard-overlap',overlap+'px');
    };
    viewport.addEventListener('resize',adjust);
    viewport.addEventListener('scroll',adjust);
    document.addEventListener('focusout',adjust);
    return()=>{
      viewport.removeEventListener('resize',adjust);
      viewport.removeEventListener('scroll',adjust);
      document.removeEventListener('focusout',adjust);
    };
  },[started]);

  useEffect(()=>{
    if(!state.notice)return;
    const timer=window.setTimeout(()=>useGame.setState({notice:''}),2750);
    return()=>window.clearTimeout(timer);
  },[state.notice]);

  const toggleAudio=()=>{
    musicAllowed.current=!state.audioOn;
    try{localStorage.setItem('bhavna-music',musicAllowed.current?'on':'muted');}catch{}
    if(state.audioOn)disableAudio();
    else void enableAudio(volume);
  };
  const invitationOpened=()=>{
    useGame.getState().record('invitation');
    if(musicAllowed.current)void enableAudio(volume);
  };
  const open=(guided:boolean)=>{
    if(enter.current?.isActive())return;
    let probe:WebGL2RenderingContext|null=null;
    try{probe=document.createElement('canvas').getContext('webgl2');}catch{}
    if(!probe){setFallback(true);return;}
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    if(musicAllowed.current&&!useGame.getState().audioOn)void enableAudio(volume);

    const begin=()=>{
      const game=useGame.getState();
      game.setPhase('DAY');
      game.record('entrance');
      if(guided)game.guideTo();
      else game.pauseGuide();
      const target=approaches.get(waypoint(useGame.getState()));
      const entry={x:0,z:17};
      const ahead=target?roadRoute(entry,target)[1]:null;
      const yaw=ahead?Math.atan2(entry.x-ahead.x,entry.z-ahead.z):0;
      travelTo(placeById.get('candy')!,yaw);
      setHud(initialHud);
      setStarted(true);
    };
    begin();
    const duration=useGame.getState().reduced?0:.4;
    enter.current=gsap.timeline().fromTo(curtain.current,{opacity:1},{opacity:0,duration,delay:.05});
  };

  const full=()=>{
    if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});
    else void app.current?.requestFullscreen?.().catch(()=>{});
  };
  const syncFilm=(fn:()=>void)=>{fn();refreshFilm(n=>n+1);};
  const returnToInvitation=()=>{
    stopWatching();
    close();
    clearInput();
    useGame.setState({joined:false,paradeAt:0,show:null,notice:''});
    setStarted(false);
  };
  const resetCar=()=>{
    Object.assign(car,{x:10,z:12.5,yaw:-Math.PI/2,speed:0,steer:0});
    clearInput();
    useGame.setState({tour:false,panel:'',notice:'Back at the garage.'});
  };
  const cakeCut=()=>{
    useGame.setState({cut:true});
    burst(15,2,-16,'confetti');
    chime('celebrate');
  };

  const nearby=state.near==='plaza'?placeById.get('plaza'):state.ride?placeById.get(state.ride):state.chairs?placeById.get('dinner'):places.reduce((best,place)=>
    distance(place,hud.position)<distance(best,hud.position)?place:best);
  const atEntrance=!state.ride&&Math.abs(hud.position.x)<4.6&&hud.position.z>10.5&&hud.position.z<21;
  const location=atEntrance?'Wonderland entrance':nearby?shortLocations[nearby.id]??nearby.name:'Wonderland';
  const movieTime=film.element?.currentTime??film.time;
  const movieLength=film.element?film.element.duration:filmDuration;
  const movieProgress=Number.isFinite(movieLength)&&movieLength>0?Math.min(1,movieTime/movieLength):0;

  return <>
    <a href="#main" className="skip">Skip to main content</a>
    {!started?<Invite open={open} fallback={fallback} onUnfold={invitationOpened} audioOn={state.audioOn} onAudio={toggleAudio}/>:<main id="main" ref={app} className="game">
      <div className="world" inert={!!state.panel} {...gestures}>
        <WorldView activate={activate}/>
      </div>
      {hand.kind&&!state.show&&!state.surprise&&!state.giftView&&!state.panel&&<button
        type="button" className="world-hand" style={{left:hand.x+'%',top:hand.y+'%'}} data-reduced={state.reduced}
        aria-label={hand.kind==='gift'?'Tap to Open!':'Now Tap the Sky!'}
        onClick={()=>activate(hand.kind==='gift'?'surprise-open':'fireworks')}>
        <TapCue/><span>{hand.kind==='gift'?'Tap to Open!':'Now Tap the Sky!'}</span>
      </button>}
      <TownHud state={state} location={location} compass={hud.compass} activate={activate} audio={toggleAudio} menu={menu} openCars={openCars} leaveCar={leaveCar} horn={horn} stand={stand} leaveRide={leaveRide}/>
      {(state.show||state.surprise)&&skyCaption&&<p className="sr-only" role="status">Happy Birthday, {birthday.name}!</p>}
      <div className="sky-veil" aria-hidden="true" data-phase={state.show?.restore?'out':state.show?'in':'idle'}/>
      {state.show&&!state.show.restore&&<button className="skip-cinematic" aria-label="Skip sky show" onClick={state.skipShow}><Icon name="skip"/>Skip</button>}
      {state.surprise&&!state.surprise.restoring&&<button className="skip-cinematic" aria-label={'Skip '+surpriseName} onClick={state.skipSurprise}><Icon name="skip"/>Skip</button>}
      {state.watching&&!state.show&&!state.surprise&&<section className="movie-hud" aria-label="Outdoor cinema" data-reduced={state.reduced} inert={!!state.panel}>
        <div className="movie-tools">
          <div className="movie-label"><span>{filmTitle()}</span>
            <progress className="sr-only" aria-label="Film progress" value={movieProgress} max={1}/>
            <input type="range" aria-label="Seek movie" min={0} max={Number.isFinite(movieLength)?movieLength:filmDuration}
              step=".05" value={movieTime} onChange={event=>syncFilm(()=>seekFilm(+event.target.value))}/></div>
          <div className="movie-buttons">
            <IconButton name={film.playing?'pause':'play'} label={film.playing?'Pause':'Play'} onClick={()=>syncFilm(film.playing?pauseFilm:playFilm)}/>
            <IconButton name="replay" label="Replay movie" onClick={()=>syncFilm(replayFilm)}/>
            <IconButton name="gear" label="Movie settings" onClick={()=>menu('movie-options')}/>
            <IconButton name="close" label="Leave cinema" onClick={stopWatching} cue={film.watched>=5}/>
            <IconButton name="car" className="car-movie" label="Toy cars" onClick={openCars}/>
          </div>
        </div>
      </section>}
      <TownSheets state={state} position={hud.position} seconds={seconds} volume={volume} close={close} menu={menu}
        onVolume={value=>{setVolume(value);audioVolume(value);}} pickCar={index=>enterCar(index,state.panel==='garage-quick'?{...liveView}:undefined)} full={full} returnToInvitation={returnToInvitation}
        activate={activate} resetCar={resetCar} cheer={cheer} cakeCut={cakeCut} syncFilm={syncFilm}/>
    </main>}
    <div ref={curtain} className="curtain" aria-hidden="true"><span>✦</span></div>
  </>;
}
