'use client';
import { AdventureOverlay } from './components/adventure-ui';
import { paradeActs, paradeClock, paradeReaction } from '../game/parade';

import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState } from 'react';
import { actorsById, actorPositions, dinnerSeat, dinnerTable, parkGate, reactions } from '../game/actors';
import { audioVolume, chime, disableAudio, enableAudio } from '../game/audio';
import { birthday, discoveries, places, rides } from '../game/config';
import { burst, lastToast } from '../game/effects';
import { applySettings } from '../game/runtime-settings';
import { validateSettings } from '../game/settings';
import { dinnerMenu, eatingDuration } from '../game/meals';
import { houseAt } from '../game/houses';
import { HOUSE_INTERIOR_ORIGIN } from '../game/house-interior';
import { journeyStop, waypoint } from '../game/journey';
import { attachFilm, birthdayFilm, enableFilmSound, film, filmDuration, filmTitle, syncFilmSound, updateFilmProgress, pauseFilm, playFilm, replayFilm, seekFilm } from '../game/media';
import { approaches, atDestination, distance, emptyCars, enterCar, exitCar, houseDoor, nearActor, placeById, roadRoute, routeIndicator, travelTo, travelToPoint } from '../game/navigation';
import { pointing } from '../game/pointing';
import { surpriseGifts,surpriseName,surprisePlaza } from '../game/surprise';
import { cameraView, car, clearInput, input, liveView, tickShow, tickSurprise, useGame } from '../game/state';
import { useAdventure } from '../game/adventure';
import { getVisitorId, useMultiplayer, visitorColor } from '../game/multiplayer';
import { Icon, IconButton, TapCue } from './components/game-ui';
import { useWorldGestures } from './components/use-world-gestures';
import { Invite } from './components/invitation';
import { TownHud, type HudSnapshot } from './components/town-hud';
import { TownSheets } from './components/town-sheets';
import { ExploreWorlds } from './components/explore-worlds';
import { BirthdayParty } from './components/birthday-party';
import { PartySocial } from './components/party-social';
import { validAvatar } from '../game/avatar';

const WorldView=dynamic(()=>import('../game/world'),{ssr:false,loading:()=> <div className="world-loading">Opening the town gates…</div>});
const keys=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e','h']);
const shortLocations:Record<string,string>={animals:'Animal Friends',shops:'Food Street',plaza:'Surprise Plaza',cinema:'Outdoor Cinema',gate:'Park entrance'};
const discoveryById=new Map(discoveries.map(item=>[item.id,item]));
const initialHud:HudSnapshot={
  position:{x:0,z:17},heading:0,compass:{active:false,place:'',angle:0,remaining:0},
};

export default function Home({entryWorld='birthday'}:{entryWorld?:'birthday'|'park'}) {
  const [settingsLoaded,setSettingsLoaded]=useState(false);
  const [settingsError,setSettingsError]=useState('');
  const [settingsAttempt,setSettingsAttempt]=useState(0);
  const [passcodeGate,setPasscodeGate]=useState<{partySlug:string;hostUsername:string}|null>(null);
  const [passcodeInput,setPasscodeInput]=useState('');
  const [passcodeError,setPasscodeError]=useState('');
  const [passcodeBusy,setPasscodeBusy]=useState(false);
  const [started,setStarted]=useState(false);
  const [removedFromParty,setRemovedFromParty]=useState(false);
  const [exploreGate,setExploreGate]=useState(false);
  const [exploring,setExploring]=useState(false);
  const [ready,setReady]=useState(false);
  const sceneReady=useCallback(()=>{setReady(true);gsap.to(curtain.current,{opacity:0,duration:.65});},[]);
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

  useEffect(()=>{
    const controller=new AbortController();
    const load=async()=>{
      try{
        const party=new URLSearchParams(window.location.search).get('party')?.trim()||'';
        const url=party?'/api/config?party='+encodeURIComponent(party):'/api/config';
        const response=await fetch(url,{cache:'no-store',signal:controller.signal});
        if(!response.ok)throw new Error('Shared settings could not be loaded.');
        const result=await response.json();
        if(result.requiresPasscode){
          setPasscodeGate({partySlug:result.partySlug,hostUsername:result.hostUsername});
          setSettingsError('');
          return;
        }
        setPasscodeGate(null);
        const settings=validateSettings(result.settings);
        applySettings(settings);
        if(party||result.host?.slug){
          let savedGuest='';
          try{savedGuest=localStorage.getItem('wonderlaand-guest-name')||'';}catch{}
          useMultiplayer.getState().setParty({
            partySlug:party||result.host.slug,
            hostUsername:result.host?.username||settings.name,
            guestName:savedGuest,
            role:result.role==='host'?'host':'guest',
          });
          try{useMultiplayer.getState().setAvatar(validAvatar(JSON.parse(localStorage.getItem('wonderlaand-avatar')||'{}')));}catch{}
        }
        birthdayFilm.url=settings.movieUrl;
        birthdayFilm.title=settings.movieTitle;
        if(film.element){film.element.src=settings.movieUrl;film.element.load();}
        setVolume(settings.musicVolume);
        useGame.setState({quality:settings.graphics==='auto'?(matchMedia('(pointer: coarse)').matches?'low':'medium'):settings.graphics});
        musicAllowed.current=settings.musicEnabled;
        try{
          const preference=localStorage.getItem('wonderlaand-music');
          if(preference)musicAllowed.current=preference!=='muted';
        }catch{}
        document.title=settings.name+'’s Wonderland · '+settings.event;
        setSettingsError('');
        setSettingsLoaded(true);
      }catch(error){
        if(!controller.signal.aborted)setSettingsError('The birthday settings could not load. Please retry.');
      }
    };
    void load();
    return ()=>controller.abort();
  },[settingsAttempt]);
  const partySlug=useMultiplayer(s=>s.partySlug);
  useEffect(()=>{
    if(!started||!partySlug||removedFromParty)return;
    const visitorId=getVisitorId();
    const color=visitorColor(visitorId);
    let active=true;
    const sync=async()=>{
      if(!active)return;
      const mp=useMultiplayer.getState();
      const g=useGame.getState();
      const name=(mp.role==='host'?mp.hostUsername:mp.guestName||'').trim()||'Guest';
      try{
        const adv=useAdventure.getState();
        const res=await fetch('/api/party/'+encodeURIComponent(partySlug)+'/presence',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({visitorId,name,x:liveView.x,z:liveView.z,heading:liveView.yaw,color,avatar:mp.avatar,gems:adv.gems.length,letters:adv.letters.length}),
        });
        if(res.ok&&active){
          const data=await res.json();
          if(Array.isArray(data.players))useMultiplayer.getState().setPlayers(data.players,data.role);
        }else if(res.status===403&&active){
          const data=await res.json().catch(()=>({}));
          if(data.removed)setRemovedFromParty(true);
        }
      }catch{}
    };
    void sync();
    const timer=setInterval(()=>void sync(),1500);
    const leave=()=>{
      fetch('/api/party/'+encodeURIComponent(partySlug)+'/presence',{
        method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitorId}),keepalive:true,
      }).catch(()=>{});
    };
    window.addEventListener('pagehide',leave);
    return ()=>{active=false;clearInterval(timer);window.removeEventListener('pagehide',leave);leave();};
  },[started,partySlug,removedFromParty]);
  const close=useCallback(()=>useGame.setState({panel:''}),[]);
  useEffect(()=>{
    if(!exploreGate)return;
    const dismiss=(event:KeyboardEvent)=>{
      if(event.key!=='Escape')return;
      event.stopImmediatePropagation();
      setExploreGate(false);
      useGame.setState({panel:''});
    };
    window.addEventListener('keydown',dismiss,true);
    return ()=>window.removeEventListener('keydown',dismiss,true);
  },[exploreGate]);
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
    useGame.getState().exitActivity('dinner');
    suggestNext();
  },[suggestNext]);
  const leaveRide=useCallback(()=>{
    useGame.getState().exitActivity('ride');
    if(car.parked&&distance(car,liveView)<14){
      useGame.setState({notice:'Your car is parked nearby whenever you want to drive!'});
    }else{
      suggestNext();
    }
  },[suggestNext]);
  const stopWatching=useCallback(()=>{
    pauseFilm();
    useGame.getState().exitActivity('cinema');
    suggestNext();
  },[suggestNext]);
  const watchParade=useCallback(()=>{
    const game=useGame.getState();
    if(game.paradeView)return;
    if(!game.enterActivity('parade',{paradeView:true,joined:false,paradeAt:performance.now(),paradePaused:false,paradePausedAt:0,paradePauseDuration:0,paradeDone:false,paradeAct:0,paradeSession:game.paradeSession+1,panel:''}))return;
    burst(liveView.x,1.4,liveView.z,'confetti');
    chime('celebrate');
  },[]);
  const stopParade=useCallback(()=>{
    useGame.getState().exitActivity('parade');
    suggestNext();
  },[suggestNext]);
  const joinParade=useCallback(()=>{
    const game=useGame.getState();
    if(game.paradeView)game.exitActivity('parade');
    travelToPoint(65,-6);
    useGame.getState().setPhase('SUNSET',20);
    useGame.setState({joined:true,paradeAt:performance.now(),guiding:false,destination:'',notice:'You’re in the parade! Walk or drive alongside the floats.'});
    burst(62,1.5,-8,'confetti');
    chime('celebrate');
  },[]);
  const openCars=useCallback(()=>{
    const game=useGame.getState();
    if(game.watching)stopWatching();
    if(game.paradeView)stopParade();
    menu(game.driving?'driving':'garage-quick');
  },[menu,stopWatching,stopParade]);
  const leaveCar=useCallback(()=>{
    if(!exitCar())useGame.setState({notice:'Park where there is room to step out.'});
    else suggestNext();
  },[suggestNext]);
  const horn=useCallback(()=>{
    const game=useGame.getState();
    if(!game.driving || game.show)return;
    useGame.setState({horn:performance.now(),hornX:liveView.x,hornZ:liveView.z,notice:'Beep beep!'});
    burst(liveView.x,1.35,liveView.z,'confetti');
    if(!game.audioOn&&musicAllowed.current)void enableAudio(volume).then(ok=>{if(ok)chime('horn');});
    else chime('horn');
  },[volume]);
  const activate=useCallback((id:string)=>{
    const game=useGame.getState();
    if(id==='explore-worlds'){
      clearInput();
      useGame.setState({panel:'explore-consent'});
      setExploreGate(true);
      return;
    }
    if(game.show||game.surprise||game.giftView||game.ride||game.watching)return;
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
        if(!game.enterActivity('gift',{giftShow:{kind:gift.id,started:performance.now()},giftView:true}))return;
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
      game.discover(id,item.type==='guest'?'Happy birthday, '+birthday.name+'!':item.message);
      burst(item.x,1.3,item.z,item.type==='rabbit'?'heart':'spark');
      chime(item.type==='rabbit'?'animal':'discover');
      return;
    }

    if(id.startsWith('empty-car:')){
      if(!game.driving){
        const ec=emptyCars.find(c=>'empty-car:'+c.id===id);
        if(ec){
          useGame.setState({pickedCars:game.pickedCars.includes(ec.id)?game.pickedCars:[...game.pickedCars,ec.id]});
          enterCar(ec.vehicle,{x:ec.x,z:ec.z},ec.yaw,true);
          burst(ec.x,1.2,ec.z,'confetti');
          chime('ride');
          useGame.setState({notice:'Hopped into '+ec.name+'! Use arrows or joystick, and tap Horn!'});
        }
      }
      return;
    }
    if(id.startsWith('house:')){
      const index=+id.slice(6);
      const house=houseAt(index);
      const door=houseDoor(index);
      if(distance(door,liveView)>5.4){
        travelToPoint(door.x,door.z+.65);
        useGame.setState({notice:'Outside '+house.name+' — tap Enter to step inside!'});
        return;
      }
      if(game.driving)exitCar(true);
      if(!game.enterActivity('house',{house:index,notice:'Welcome to '+house.name+'!'}))return;
      chime('ride');
      return;
    }
    if(id.startsWith('house-offer:')){
      const [,idxStr,offerId]=id.split(':');
      const index=+idxStr;
      const house=houseAt(index);
      const offerIndex=house.offers.findIndex(o=>o.id===offerId);
      const offer=house.offers[offerIndex];
      if(!offer||game.house!==index)return;
      clearInput();
      useGame.setState({houseOffer:offerId,panel:'house-offer'});
      return;
    }
    if(id.startsWith('complete-house-offer:')){
      const [,idxStr,offerId]=id.split(':');
      const index=+idxStr;
      const house=houseAt(index);
      const offerIndex=house.offers.findIndex(o=>o.id===offerId);
      const offer=house.offers[offerIndex];
      if(!offer||game.house!==index||game.houseOffer!==offerId||game.panel!=='house-offer')return;
      const key=index+':'+offer.id;
      const collected=game.houseCollected.includes(key)?game.houseCollected:[...game.houseCollected,key];
      burst(HOUSE_INTERIOR_ORIGIN.x+(offerIndex-1)*1.35,1.45,HOUSE_INTERIOR_ORIGIN.z-.95,offer.effect??'confetti');
      chime(offer.chime??'discover');
      useGame.setState({
        houseItemAt:performance.now(),
        houseCollected:collected,
        notice:offer.message,
        ...(offer.reward==='decorate-car'?{decorated:true}:{}),
      });
      return;
    }
    if(id==='parked-car'||id==='sit-and-drive'){
      if(!game.driving){
        if(car.parked&&distance(car,liveView)<4.2)enterCar();
        else enterCar(game.vehicle,{...liveView});
        chime('ride');
      }
      return;
    }
    if(id==='dinner-food'){
      if(!game.chairs){
        if(distance(dinnerTable,liveView)>3.8)return;
        if(game.driving)exitCar(true);
        if(!game.enterActivity('dinner',{chairs:true,panel:'dinner-menu'}))return;
        game.record('dinner');
      }else menu('dinner-menu');
      return;
    }
    if(id.startsWith('meal-')||id==='eat-selected'){
      if(!game.chairs)return;
      const meal=dinnerMenu.find(item=>item.id===(id==='eat-selected'?game.dinnerDish:id.slice(5)));
      if(!meal)return;
      clearInput();
      useGame.setState({dinnerDish:meal.id,dinnerEatingAt:performance.now(),panel:'',notice:'Enjoying '+meal.name});
      burst(dinnerTable.x,1.5,dinnerTable.z,'heart');
      chime('discover');
      return;
    }
    if(id==='dinner-toast'){
      if(!game.chairs&&distance(dinnerTable,liveView)>3.8)return;
      if(id==='dinner-toast'){
        lastToast.at=performance.now();
        reactions.set('dinner-left',lastToast.at+2400);
        reactions.set('dinner-right',lastToast.at+2400);
        useGame.setState({notice:'To '+birthday.name+'!',dinnerToasted:true});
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
      if(game.driving)exitCar(true);
      if(!game.enterActivity('dinner',{chairs:true,dinnerToasted:false,panel:'dinner-menu'}))return;
      game.record('dinner');
      return;
    }
    if(id==='cake'){
      game.discover('souvenir','A birthday wish for '+birthday.name+'.');
      burst(place.x,2.9,place.z,'confetti');
      chime('celebrate');
      game.record('cake');
      return;
    }
    if(id==='cinema'){
      if(game.watching)return;
      if(game.enterActivity('cinema',{watching:true}))void playFilm();
      return;
    }
    if(rides.includes(id)){
      const wasDriving=game.driving;
      if(wasDriving)exitCar(true);
      if(!game.enterActivity('ride',{
        ride:id,rideSession:game.rideSession+1,rideRunning:false,rideLaps:0,rideProgress:0,rideSpeed:0,rideSpin:0,
        cabin:5,wheelView:0,horse:0,spin:0,external:game.reduced,
        notice:wasDriving?'Parked your car nearby — enjoy the ride!':'',
      }))return;
      chime('ride');
      game.record('rides');
      return;
    }
    if(id==='parade'){watchParade();return;}
    menu(id);
  },[menu,watchParade]);

  useEffect(()=>{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    useGame.setState({reduced});
    try{

      useGame.setState({
        controlSide:localStorage.getItem('wonderlaand-joystick-side')==='right'?'right':'left',
        oneThumbDrive:localStorage.getItem('wonderlaand-driving-controls')==='one-thumb',
      });
      const saved=JSON.parse(localStorage.getItem('wonderlaand-discoveries')||'[]');
      if(Array.isArray(saved))useGame.setState({found:saved.filter(id=>typeof id==='string'&&(id==='souvenir'||discoveryById.has(id)))});
    }catch{}
    return()=>{enter.current?.kill();};
  },[]);

  useEffect(()=>{
    if(!started||exploring)return;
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
      if(activeState.dinnerEatingAt && now-activeState.dinnerEatingAt>=eatingDuration){
        useGame.setState({dinnerEatingAt:0,notice:'Delicious! Choose another dish or enjoy the party.'});
      }
      if(activeState.guiding&&!activeState.panel&&!activeState.show&&!activeState.surprise&&!activeState.giftView&&!activeState.watching&&!activeState.ride&&!activeState.driving){
        if(activeState.step==='fireworks'){
          pointing.kind='sky';
          pointing.x=70;
          pointing.y=15;
        }
      }
      setHand(previous=>{
        const x=Math.round(pointing.x),y=Math.round(pointing.y);
        return previous.kind===pointing.kind&&previous.x===x&&previous.y===y?previous:{kind:pointing.kind,x,y};
      });
      setSkyCaption(!!activeState.show&&!activeState.show.restore&&now>=activeState.show.reveal||
        !!activeState.surprise&&!activeState.surprise.restoring&&now-activeState.surprise.started>=6000);
      setSeconds(Math.max(0,Math.ceil((activeState.ends-now)/1000)));
      if(activeState.paradeView)refreshFilm(n=>n+1);
      if(activeState.watching)refreshFilm(n=>n+1);
    };
    sample();
    const timer=window.setInterval(sample,125);
    const keydown=(event:KeyboardEvent)=>{
      const game=useGame.getState();
      if(event.key==='Escape'){
        if(game.show)game.skipShow();
        else if(game.surprise)game.skipSurprise();
        else if(game.giftView)game.exitActivity('gift');
        else if(game.paradeView)stopParade();
        else if(game.panel)close();
        else if(game.watching)stopWatching();
        else if(game.ride)leaveRide();
        else if(game.chairs)stand();
        else if(game.driving)exitCar();
        return;
      }
      if(event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement||game.show||game.surprise||game.giftView||game.paradeView||game.panel||game.watching)return;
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
  },[started,exploring,close,horn,leaveRide,stand,stopParade,stopWatching]);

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

  useEffect(()=>{
    let resumeWhenVisible=false;
    const visibility=()=>{
      if(document.hidden){
        resumeWhenVisible=useGame.getState().watching && !!film.element && !film.element.paused;
        pauseFilm();
      } else if(resumeWhenVisible && useGame.getState().watching){
        resumeWhenVisible=false;
        void playFilm();
      }
    };
    const unsubscribe=useGame.subscribe((current,previous)=>{
      if(previous.watching&&!current.watching){resumeWhenVisible=false;pauseFilm();}
      if(current.audioOn!==previous.audioOn)syncFilmSound();
    });
    document.addEventListener('visibilitychange',visibility);
    return ()=>{unsubscribe();document.removeEventListener('visibilitychange',visibility);pauseFilm();disableAudio();};
  },[]);

  const toggleAudio=()=>{
    musicAllowed.current=!state.audioOn;
    try{localStorage.setItem('wonderlaand-music',musicAllowed.current?'on':'muted');}catch{}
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
      if(entryWorld==='park'){
        useGame.setState({gateOpen:true});
        travelTo(placeById.get('gate')!,0);
      }else travelTo(placeById.get('candy')!,yaw);
      setHud(initialHud);
      setReady(false);
      setStarted(true);
    };
    begin();
    gsap.set(curtain.current,{opacity:1});
  };
  const autoEntered=useRef(false);
  useEffect(()=>{
    if(entryWorld!=='park'||!settingsLoaded||autoEntered.current)return;
    autoEntered.current=true;
    open(false);
  },[entryWorld,settingsLoaded]);

  const full=()=>{
    if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});
    else void app.current?.requestFullscreen?.().catch(()=>{});
  };
  const syncFilm=(fn:()=>void)=>{fn();refreshFilm(n=>n+1);};
  const returnToInvitation=()=>{
    stopWatching();
    close();
    clearInput();
    useGame.getState().travel({x:0,z:17,yaw:0,pitch:-.06});
    useGame.setState({joined:false,paradeAt:0,notice:''});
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
  const location=state.house!==null?houseAt(state.house).name:atEntrance?'Wonderland entrance':nearby?shortLocations[nearby.id]??nearby.name:'Wonderland';
  const movieTime=film.element?.currentTime??0;
  const movieLength=film.element?film.element.duration:filmDuration;
  const movieProgress=Number.isFinite(movieLength)&&movieLength>0?Math.min(1,movieTime/movieLength):0;

  return <>
    <video className="cinema-source" ref={attachFilm} src={birthdayFilm.url} preload="auto" playsInline crossOrigin="anonymous" aria-hidden="true" tabIndex={-1}
      onPlaying={()=>{ film.playing=true; film.message=''; refreshFilm(n=>n+1); }}
      onPause={()=>{ film.playing=false; refreshFilm(n=>n+1); }}
      onEnded={()=>{ film.playing=false; refreshFilm(n=>n+1); }}
      onTimeUpdate={event=>updateFilmProgress(event.currentTarget)}
      onError={()=>{ film.playing=false; film.message='The film could not load. Tap Play to retry.'; refreshFilm(n=>n+1); }}
    />
    <a href="#main" className="skip">Skip to main content</a>
    {passcodeGate?<main className="settings-loading">
      <span aria-hidden="true">✦</span>
      <h1>{passcodeGate.hostUsername}’s Party</h1>
      <p>Enter the party passcode from your host to join.</p>
      <form onSubmit={async event=>{
        event.preventDefault();
        setPasscodeError('');
        setPasscodeBusy(true);
        try{
          const res=await fetch('/api/party/'+encodeURIComponent(passcodeGate.partySlug)+'/join',{
            method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({passcode:passcodeInput}),
          });
          const data=await res.json();
          if(!res.ok)throw new Error(data.error||'Incorrect party passcode.');
          setPasscodeInput('');
          setPasscodeGate(null);
          setSettingsAttempt(n=>n+1);
        }catch(err){
          setPasscodeError(err instanceof Error?err.message:'Incorrect party passcode.');
        }finally{
          setPasscodeBusy(false);
        }
      }} style={{display:'flex',flexDirection:'column',gap:'10px',width:'min(300px,90vw)',marginTop:'8px'}}>
        <input type="password" placeholder="Party passcode" required value={passcodeInput} onChange={e=>setPasscodeInput(e.target.value)} style={{padding:'10px 12px',borderRadius:'10px',border:'1px solid rgba(135,37,77,.35)',textAlign:'center'}}/>
        {passcodeError&&<p role="alert" style={{color:'#c81e4a',margin:0,fontSize:'.9rem'}}>{passcodeError}</p>}
        <button className="primary" disabled={passcodeBusy}>{passcodeBusy?'Checking…':'Join party'}</button>
      </form>
      <a href="/config">Host sign in</a>
    </main>:!settingsLoaded?<main className="settings-loading"><span aria-hidden="true">✦</span>
      <p role="status">{settingsError||'Preparing your birthday adventure…'}</p>
      {settingsError&&<button onClick={()=>setSettingsAttempt(n=>n+1)}>Retry</button>}
      <a href="/config">Configuration</a>
    </main>:!started?<Invite open={open} fallback={fallback} onUnfold={invitationOpened} audioOn={state.audioOn} onAudio={toggleAudio}/>:exploring?<ExploreWorlds partySlug={partySlug} onExit={()=>{setExploring(false);setReady(false);}}/>:<main id="main" ref={app} className="game" data-ready={ready}>
      <div className="world" inert={!!state.panel} {...gestures}>
        <WorldView activate={activate} onReady={sceneReady} parkOnly={entryWorld==='park'}/>
      </div>
      {hand.kind&&!state.show&&!state.surprise&&!state.giftView&&!state.panel&&<button
        type="button" className="world-hand" style={{left:hand.x+'%',top:hand.y+'%'}} data-reduced={state.reduced} data-kind={hand.kind}
        aria-label={hand.kind==='gift'?'Tap to Open!':'Now Tap the Sky!'}
        onClick={()=>activate(hand.kind==='gift'?'surprise-open':'fireworks')}>
        <TapCue/><span>{hand.kind==='gift'?'Tap to Open!':'Now Tap the Sky!'}</span>
      </button>}
      <TownHud state={state} location={location} compass={hud.compass} activate={activate} audio={toggleAudio} menu={menu} openCars={openCars} leaveCar={leaveCar} horn={horn} stand={stand} leaveRide={leaveRide} watchParade={watchParade} exploreWorlds={()=>{clearInput();useGame.setState({panel:'explore-consent'});setExploreGate(true);}} parkOnly={entryWorld==='park'}/>
      {entryWorld==='birthday'&&!removedFromParty&&<BirthdayParty/>}
      {!removedFromParty&&<PartySocial/>}
      {removedFromParty&&<div className="party-removed" role="dialog" aria-modal="true"><div><h2>Removed from this party</h2><p>The host removed your guest session.</p><a href="/birthday">Back to birthday world</a></div></div>}
      {exploreGate&&<div className="explore-consent-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget){setExploreGate(false);close();}}}>
        <section className="explore-consent" role="dialog" aria-modal="true" aria-labelledby="explore-consent-title" aria-describedby="explore-consent-copy">
          <span className="explore-consent-mark" aria-hidden="true"><Icon name="gate"/></span>
          <p className="eyebrow">Beyond the gate</p><h2 id="explore-consent-title">Explore worlds</h2>
          <p id="explore-consent-copy">With your consent, this mode can keep creating new worlds indefinitely. Scenes are made with code, and AI can help shape worlds you describe when an API key is available.</p>
          <p className="explore-consent-note"><strong>Experimental.</strong> Things may fail or not work as expected.</p>
          <div className="explore-consent-actions"><button type="button" autoFocus onClick={()=>{setExploreGate(false);close();}}>Not now</button><button type="button" className="primary" onClick={()=>{setExploreGate(false);close();clearInput();setExploring(true);}}>Yes, explore worlds</button></div>
        </section>
      </div>}
      {state.show&&skyCaption&&<p className="sr-only" role="status">Happy Birthday, {birthday.name}!</p>}
      {state.surprise&&skyCaption&&<p className="sr-only" role="status">Welcome to {birthday.name}’s Birthday Party! Here is your surprise!</p>}
      <div className="sky-veil" aria-hidden="true" data-phase={state.show?.restore?'out':state.show?'in':'idle'}/>
      {state.show&&!state.show.restore&&<button className="skip-cinematic" aria-label="Skip sky show" onClick={state.skipShow}><Icon name="skip"/>Skip</button>}
      {state.paradeView&&<section className="parade-hud" aria-label="Grand Birthday Parade">
        <div className="parade-title" role="status">{state.paradeDone?'Happy Birthday, '+birthday.name+'!':paradeClock.time<4?'The magic begins in '+Math.max(1,Math.ceil(4-paradeClock.time)):paradeActs[state.paradeAct]}
          {state.paradeDone&&<><p>{birthday.finaleMessage}</p><p>Your magical adventure continues!</p></>}
        </div>
        <div className="parade-controls">
          <IconButton name={state.paradePaused?'play':'pause'} label={state.paradePaused?'Resume parade':'Pause parade'} onClick={()=>{
            const now=performance.now();
            useGame.setState(state.paradePaused
              ? {paradePaused:false,paradePauseDuration:state.paradePauseDuration+now-state.paradePausedAt}
              : {paradePaused:true,paradePausedAt:now});
          }}/>
          <IconButton name="replay" label="Replay parade" onClick={()=>{paradeClock.time=0;useGame.setState({paradeSession:state.paradeSession+1,paradeAt:performance.now(),paradePausedAt:0,paradePauseDuration:0,paradeDone:false,paradePaused:false,paradeAct:0});}}/>
          <IconButton name="parade" label="Cheer parade" onClick={()=>paradeReaction()}/>
          <IconButton name="heart" label="Release parade balloons" onClick={()=>paradeReaction('balloons')}/>
          <IconButton name="spark" label="Parade magic" onClick={()=>paradeReaction('magic')}/>
          <IconButton name="skip" label="Skip parade" onClick={()=>{paradeClock.time=72;useGame.setState({paradeDone:true});state.record('parade','skipped');}}/>
          <IconButton name="exit" label="Stop watching parade" onClick={stopParade}/>
        </div>
        <button className="parade-join primary" onClick={joinParade}>Join &amp; Walk <Icon name="parade"/></button>
        {state.paradeDone&&<button className="parade-continue primary" onClick={()=>{
          stopParade();
          travelTo(placeById.get('animals')!);
          useGame.setState({guiding:false,destination:'',notice:'Your magical adventure continues!'});
          reactions.set('penguin-0',performance.now()+4500);
          reactions.set('animal-0',performance.now()+4500);
        }}>Meet the animal friends <Icon name="heart"/></button>}
      </section>}
      {state.joined&&!state.paradeView&&(!state.activity||state.driving)&&<div className="walking-parade-actions">
        <IconButton name="parade" label="Cheer while walking" onClick={()=>{burst(liveView.x,2,liveView.z,'confetti');chime('celebrate');}}/>
        <button onClick={()=>useGame.setState({joined:false,notice:'Explore the amusement park at your own pace.'})}>Leave parade</button>
      </div>}
      {state.giftView&&<button className="skip-cinematic" aria-label="Leave gift" onClick={()=>state.exitActivity('gift')}><Icon name="exit"/>Exit</button>}
      {state.surprise&&!state.surprise.restoring&&<button className="skip-cinematic" aria-label={'Skip '+surpriseName} onClick={state.skipSurprise}><Icon name="skip"/>Skip</button>}
      {state.watching&&!state.show&&!state.surprise&&<section className="movie-hud" aria-label="Outdoor cinema" data-reduced={state.reduced} inert={!!state.panel}>
        <div className="movie-tools">
          <div className="movie-label"><span>{film.message || filmTitle()}</span>
            <progress className="sr-only" aria-label="Film progress" value={movieProgress} max={1}/>
            <input type="range" aria-label="Seek movie" min={0} max={Number.isFinite(movieLength)?movieLength:filmDuration}
              step=".05" value={movieTime} onChange={event=>syncFilm(()=>seekFilm(+event.target.value))}/></div>
          <div className="movie-buttons">
            <IconButton name={film.playing?'pause':'play'} label={film.playing?'Pause':'Play'} onClick={()=>syncFilm(film.playing?pauseFilm:playFilm)}/>
            {film.autoplayMuted&&state.audioOn&&<IconButton name="mute" label="Enable movie sound" onClick={()=>syncFilm(enableFilmSound)}/>}
            <IconButton name="replay" label="Replay movie" onClick={()=>syncFilm(replayFilm)}/>
            <IconButton name="gear" label="Movie settings" onClick={()=>menu('movie-options')}/>
            <IconButton name="close" label="Leave cinema" onClick={stopWatching} cue={film.watched>=5}/>
            <IconButton name="car" className="car-movie" label="Toy cars" onClick={openCars}/>
          </div>
        </div>
      </section>}
      <AdventureOverlay parkOnly={entryWorld==='park'} activate={activate}/>
      <TownSheets state={state} position={state.panel==='map'?{x:liveView.x,z:liveView.z}:hud.position} seconds={seconds} volume={volume} close={close} menu={menu}
        parkOnly={entryWorld==='park'}
        onVolume={value=>{setVolume(value);audioVolume(value);}} pickCar={index=>enterCar(index,state.panel==='garage-quick'?{...liveView}:undefined)} full={full} returnToInvitation={returnToInvitation}
        activate={activate} resetCar={resetCar} joinParade={joinParade} watchParade={watchParade} cakeCut={cakeCut} syncFilm={syncFilm}/>
    </main>}
    <div ref={curtain} className="curtain" aria-hidden="true"><span>✦</span></div>
  </>;
}
