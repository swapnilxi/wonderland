'use client';
import { AdventureWorld } from './adventure-world';
import { eatingDuration } from './meals';
import { GrandParade, paradeClock } from './parade';
import { HOUSE_INTERIOR_ORIGIN } from './house-interior';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { memo, useEffect, useMemo, useRef } from 'react';
import * as T from 'three';

// @react-three/fiber v9 internally instantiates THREE.Clock which Three.js 0.183+ marks deprecated in favor of THREE.Timer.
if (typeof window !== 'undefined' && !(console.warn as { __r3fClockPatched?: boolean }).__r3fClockPatched) {
  const originalWarn = console.warn;
  const filteredWarn = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('THREE.Clock: This module has been deprecated')) return;
    originalWarn.apply(console, args);
  };
  (filteredWarn as { __r3fClockPatched?: boolean }).__r3fClockPatched = true;
  console.warn = filteredWarn;
}
import { contextualAction } from './actions';
import { dinnerSeat, dinnerTable, parkGate } from './actors';
import { chime } from './audio';
import { pullCamera } from './camera';
import { birthday, discoveries } from './config';
import { burst } from './effects';
import { waypoint } from './journey';
import { Character, Sign } from './models';
import { getVisitorId, useMultiplayer, type RemotePlayer } from './multiplayer';
import { usePartyChat } from './party-chat';
import { atDestination, blocked, distance, lap, nearbyActions } from './navigation';
import { pointing } from './pointing';
import { Particles } from './particles';
import { ridePose } from './rides';
import { surprisePlaza, surpriseTiming } from './surprise';
import { MidnightGarden } from './midnight-garden';
import { Sky } from './sky';
import { cameraView, car, input, liveView, paradeLive, showTiming, useGame, viewZoom } from './state';
import { Town } from './town';

const { damp, clamp } = T.MathUtils;
const drivingCameras = [
  {distance:4.8,height:2.55,offset:0},
  {distance:-.28,height:1.37,offset:0},
  {distance:3.2,height:8.2,offset:1.7},
];
const collectibleRoadside = discoveries.filter(discovery=>discovery.type==='star'||discovery.type==='rainbow');
const up = new T.Vector3(0,1,0);

function Movement({activate}:{activate:(id:string)=>void}) {
  const chosenAvatar=useMultiplayer(s=>s.avatar);
  const { camera } = useThree();
  const travelSeen = useRef(-1);
  const arrival=useRef(performance.now());
  const speed = useRef({ x:0,z:0 });
  const touring = useRef({ active:false,index:0 });
  const confettiAt = useRef(0);
  const seated = useRef(false);
  const avatar = useRef<T.Group>(null);
  const focusAt = useRef(0);
  const cinemaEntered = useRef(false);
  const carView = useRef({ ...drivingCameras[0] });
  const driveLook = useRef({ yaw:0, pitch:0, active:false, camera:0 });
  const avatarYaw = useRef(0);
  const walkTurn = useRef(0);
  const zoomSmooth = useRef(1);
  const orbitSmooth = useRef({ yaw: liveView.yaw, pitch: liveView.pitch, x: liveView.x, z: liveView.z, ready: false });
  const pose = useMemo(()=>({
    pos:new T.Vector3(), look:new T.Vector3(), anchor:new T.Vector3(), dir:new T.Vector3(),
    orientation:new T.Quaternion(), matrix:new T.Matrix4(),
    savedPosition:new T.Vector3(), savedRotation:new T.Quaternion(), savedFov:65,
    lastActivity:useGame.getState().activity, transitioning:false, snapHouse:false, transitionAt:0,
    fromPosition:new T.Vector3(), fromRotation:new T.Quaternion(), fromFov:65,
    showStarted:-1,surpriseStarted:-1,
  }),[]);
  const ease = (value:number)=>T.MathUtils.smootherstep(clamp(value,0,1),0,1);
  const scanHeading = () => {
    camera.getWorldDirection(pose.dir);
    cameraView.yaw = Math.atan2(-pose.dir.x,-pose.dir.z);
  };

  useFrame((_,delta)=>{
    const dt=Math.max(0,Math.min(.067,delta));
    const now=performance.now();
    const state=useGame.getState();
    if(travelSeen.current!==state.trip){
      travelSeen.current=state.trip;
      Object.assign(liveView,state.spawn);
      speed.current.x=speed.current.z=0;
      seated.current=false;
      if (state.snap) cinemaEntered.current=false;
      focusAt.current=0;
      if(state.snap){
        camera.position.set(liveView.x,1.65,liveView.z);
        camera.rotation.set(liveView.pitch,liveView.yaw,0,'YXZ');
        orbitSmooth.current={yaw:liveView.yaw,pitch:liveView.pitch,x:liveView.x,z:liveView.z,ready:true};
        avatarYaw.current=liveView.yaw+Math.PI;
      }
    }

    if (pose.lastActivity !== state.activity) {
      const crossingHouse=pose.lastActivity?.kind==='house'||state.activity?.kind==='house';
      pose.lastActivity=state.activity;
      pose.snapHouse=crossingHouse;
      pose.transitioning=!crossingHouse && !state.reduced && !state.snap;
      // snap describes the last explicit map travel. An activity always starts
      // from the current camera, including one entered immediately after travel.
      if (state.activity && !state.reduced && !crossingHouse) pose.transitioning=true;
      pose.transitionAt=now;
      pose.fromPosition.copy(camera.position);
      pose.fromRotation.copy(camera.quaternion);
      pose.fromFov=camera instanceof T.PerspectiveCamera?camera.fov:65;
      speed.current.x=speed.current.z=walkTurn.current=0;
    }

    if(state.show){
      if(avatar.current)avatar.current.visible=false;
      const {started,restore}=state.show;
      if(pose.showStarted!==started){
        pose.showStarted=started;
        pose.savedPosition.copy(camera.position);
        pose.savedRotation.copy(camera.quaternion);
        pose.savedFov=camera instanceof T.PerspectiveCamera?camera.fov:65;
      }
      const aspect=camera instanceof T.PerspectiveCamera?camera.aspect:1;
      const depth=clamp(4.5/(Math.max(.32,aspect)*.59),11.8,26);
      pose.pos.set(surprisePlaza.x,3.32,surprisePlaza.z+depth);
      pose.look.set(surprisePlaza.x,3.63,surprisePlaza.z);
      pose.matrix.lookAt(pose.pos,pose.look,up);
      pose.orientation.setFromRotationMatrix(pose.matrix);
      const rise=ease(((restore||now)-started)/(state.reduced?180:showTiming.turn));
      const fall=restore?1-ease((now-restore)/showTiming.restore):1;
      const weight=rise*fall;
      camera.position.lerpVectors(pose.savedPosition,pose.pos,weight);
      camera.quaternion.slerpQuaternions(pose.savedRotation,pose.orientation,weight);
      if(camera instanceof T.PerspectiveCamera){
        camera.fov=T.MathUtils.lerp(pose.savedFov,63,weight);
        camera.updateProjectionMatrix();
      }
      scanHeading();
      return;
    }

    const gift=state.giftView?state.giftShow:null;
    if(state.surprise||gift){
      if(avatar.current)avatar.current.visible=false;
      const started=state.surprise?.started??gift!.started;
      const restoring=state.surprise?.restoring??0;
      if(pose.surpriseStarted!==started){
        pose.surpriseStarted=started;
        pose.savedPosition.copy(camera.position);
        pose.savedRotation.copy(camera.quaternion);
        pose.savedFov=camera instanceof T.PerspectiveCamera?camera.fov:65;
        speed.current.x=speed.current.z=0;
      }
      const aspect=camera instanceof T.PerspectiveCamera?camera.aspect:1;
      const broad=gift?.kind==='rainbow';
      const lanterns=gift?.kind==='gold';
      const distance=clamp((broad?8.75:5.95)/(Math.max(.34,aspect)*.6),13.8,36);
      pose.pos.set(surprisePlaza.x,(broad?7.1:5.3)+distance*.1,surprisePlaza.z+distance);
      pose.look.set(surprisePlaza.x,broad?7.2:lanterns?6.8:gift?2.7:4.13,surprisePlaza.z);
      pose.matrix.lookAt(pose.pos,pose.look,up);
      pose.orientation.setFromRotationMatrix(pose.matrix);
      const rise=ease(((restoring||now)-started)/(state.reduced?250:gift?850:surpriseTiming.focus));
      const fall=gift?1-ease((now-started-surpriseTiming.gift+1050)/1050):restoring?1-ease((now-restoring)/surpriseTiming.restore):1;
      camera.position.lerpVectors(pose.savedPosition,pose.pos,rise*fall);
      camera.quaternion.slerpQuaternions(pose.savedRotation,pose.orientation,rise*fall);
      if(camera instanceof T.PerspectiveCamera){camera.fov=T.MathUtils.lerp(pose.savedFov,65,rise*fall);camera.updateProjectionMatrix();}
      scanHeading();
      return;
    }

    const playing = !state.panel && !state.watching && !state.ride && !state.paradeView && state.house === null;
    const moving = playing && !state.chairs;
    const keys = input.keys;
    const key = (a:string,b:string)=>Number(keys.has(a)||keys.has(b));
    let desiredFov=65;
    let anchor = false;
    let movingSpeed = 0;

    if(state.house !== null){
      if(avatar.current)avatar.current.visible=false;
      const aspect=camera instanceof T.PerspectiveCamera?camera.aspect:1;
      const pullBack=aspect<1?Math.min(1.8,(1-aspect)*2.4):0;
      pose.pos.set(HOUSE_INTERIOR_ORIGIN.x, 1.88, HOUSE_INTERIOR_ORIGIN.z + 3.35 + pullBack);
      pose.look.set(HOUSE_INTERIOR_ORIGIN.x, 1.28, HOUSE_INTERIOR_ORIGIN.z - 1.45);
      desiredFov=60;
    } else if(state.ride&&ridePose.id===state.ride){
      pose.pos.copy(ridePose.eye);
      pose.look.copy(ridePose.look);
      desiredFov=state.external?58:state.reduced?66:state.ride==='coaster'?72+Math.min(10,state.rideSpeed*.12):70;
    } else if(state.paradeView){
      const aspect=camera instanceof T.PerspectiveCamera?camera.aspect:1;
      const distance=Math.max(16,10/Math.max(.35,aspect));
      const drift=state.reduced?0:Math.sin(paradeClock.time*.16)*.7;
      pose.pos.set(drift,5.5,distance);
      pose.look.set(0,3.2,0);
      desiredFov=50;
    } else if(state.driving){
      car.entry=Math.max(0,car.entry-dt);
      car.door=-Math.sin(car.entry/.85*Math.PI)*1.04;
      const arrowSteer=(input.steerRight?1:0)-(input.steerLeft?1:0);
      let steer=clamp(input.x+arrowSteer+key('d','arrowright')-key('a','arrowleft'),-1,1);
      const pedals=input.brake?-1:input.accelerator?1:0;
      const joyThrottle=Math.abs(input.y)>.18?-input.y:0;
      let throttle=key('s','arrowdown')?-1:key('w','arrowup')?1:pedals||joyThrottle;
      if(!throttle&&Math.abs(steer)>.22&&!input.brake)throttle=.45;
      if(state.tour && !steer && !throttle){
        if(!touring.current.active){
          touring.current.index=lap.reduce((closest,stop,i)=>Math.hypot(stop[0]-car.x,stop[1]-car.z)<Math.hypot(lap[closest][0]-car.x,lap[closest][1]-car.z)?i:closest,0);
        }
        let target=lap[touring.current.index%lap.length];
        if(Math.hypot(target[0]-car.x,target[1]-car.z)<3.6)target=lap[++touring.current.index%lap.length];
        const heading=Math.atan2(car.x-target[0],car.z-target[1]);
        steer=-clamp(Math.atan2(Math.sin(heading-car.yaw),Math.cos(heading-car.yaw))*1.6,-1,1);
        throttle=.52;
      }else if(state.tour&&(steer||throttle)){
        useGame.setState({tour:false});
      }
      touring.current.active=state.tour;
      if(!moving||car.entry>0)throttle=steer=0;
      const changingDirection=throttle*car.speed<0&&Math.abs(car.speed)>.3;
      const requested=changingDirection?0:throttle>0?10.5*throttle:4.2*throttle;
      car.speed=damp(car.speed,requested,changingDirection?13:throttle?4.2:4.5,dt);
      if(!state.drove&&Math.abs(car.speed)>1.15)useGame.setState({drove:true});
      movingSpeed=Math.abs(car.speed);
      car.steer=damp(car.steer,steer,10,dt);
      if(Math.abs(car.speed)>.12)car.yaw-=car.steer*dt*Math.sign(car.speed)*Math.min(2.1,Math.max(.5,Math.abs(car.speed)*.85));
      const nx=car.x-Math.sin(car.yaw)*car.speed*dt;
      const nz=car.z-Math.cos(car.yaw)*car.speed*dt;
      if(!blocked(nx,nz,.78)){
        car.x=nx;
        car.z=nz;
      }else{
        car.speed*=.61;
      }

      if(!state.driving){
        driveLook.current.active=false;
      }else{
        if(!driveLook.current.active||driveLook.current.camera!==state.camera){
          driveLook.current.yaw=0;
          driveLook.current.pitch=0;
          driveLook.current.active=true;
          driveLook.current.camera=state.camera;
        }
        if(playing){
          const vy=input.dx*.0065, vp=input.dy*.0055;
          if(vy||vp){
            driveLook.current.yaw-=vy;
            driveLook.current.pitch=clamp(driveLook.current.pitch-vp,-.85,1.05);
          }
        }
      }
      Object.assign(liveView,{x:car.x,z:car.z,yaw:car.yaw});
      const {distance,height,offset}=drivingCameras[state.camera];
      const view=carView.current;
      view.distance=damp(view.distance,distance,9,dt);
      view.height=damp(view.height,height,9,dt);
      view.offset=damp(view.offset,offset,9,dt);
      const lookYaw=car.yaw+driveLook.current.yaw;
      const sin=Math.sin(lookYaw),cos=Math.cos(lookYaw);
      const carSin=Math.sin(car.yaw),carCos=Math.cos(car.yaw);
      pose.anchor.set(car.x,1.31,car.z);
      anchor=true;
      if(state.camera===1){
        pose.pos.set(car.x-carSin*.28,view.height,car.z-carCos*.28);
        pose.look.set(pose.pos.x-sin*11,1.38+Math.sin(driveLook.current.pitch)*8,pose.pos.z-cos*11);
      }else{
        const cosP=Math.cos(driveLook.current.pitch);
        pose.pos.set(
          car.x+sin*view.distance*cosP+cos*view.offset,
          Math.max(.75,view.height+Math.sin(driveLook.current.pitch)*view.distance*.65),
          car.z+cos*view.distance*cosP-sin*view.offset,
        );
        pose.look.set(car.x-sin*3.25,.95-Math.sin(driveLook.current.pitch)*1.4,car.z-cos*3.25);
      }
      if(state.joined&&now-confettiAt.current>1750){
        confettiAt.current=now;
        burst(car.x,1.4,car.z,'confetti');
      }
      for(const item of collectibleRoadside){
        if(!state.found.includes(item.id)&&Math.hypot(car.x-item.x,car.z-item.z)<1.7){
          state.discover(item.id,item.message);
          burst(item.x,1.6,item.z);
        }
      }
    } else {
      driveLook.current.active=false;
      if(state.chairs&&!seated.current){
        liveView.x=dinnerSeat.x;
        liveView.z=dinnerSeat.z;
        liveView.yaw=Math.atan2(dinnerSeat.x-dinnerTable.x,dinnerSeat.z-dinnerTable.z);
        liveView.pitch=-.075;
        speed.current.x=speed.current.z=0;

      }
      seated.current=state.chairs;
      if(playing){
        const vy=input.dx*.0075, vp=input.dy*.0062;
        if(vy||vp){
          liveView.yaw-=vy;
          liveView.pitch=clamp(liveView.pitch-vp,-1.05,.95);
        }
      }
      walkTurn.current=damp(walkTurn.current,moving?input.x*1.65:0,7,dt);
      if(moving)liveView.yaw-=walkTurn.current*dt;
      let x=moving?key('d','arrowright')-key('a','arrowleft'):0;
      let z=moving?-input.y+key('w','arrowup')-key('s','arrowdown'):0;
      const mag=Math.hypot(x,z);
      if(mag>1){x/=mag;z/=mag;}
      const isBraking = mag < 0.04;
      const sin=Math.sin(liveView.yaw),cos=Math.cos(liveView.yaw);
      const accel = isBraking ? 12 : 7.5;
      speed.current.x=damp(speed.current.x,(x*cos-z*sin)*5.6,accel,dt);
      speed.current.z=damp(speed.current.z,(-x*sin-z*cos)*5.6,accel,dt);
      const walkSpeed=Math.hypot(speed.current.x,speed.current.z);
      liveView.speed=moving?walkSpeed:0;
      movingSpeed=liveView.speed;
      if(moving){
        if(!state.walked&&walkSpeed>.8)useGame.setState({walked:true});
        const nx=liveView.x+speed.current.x*dt;
        const nz=liveView.z+speed.current.z*dt;
        if(!blocked(nx,liveView.z,.34))liveView.x=nx;
        if(!blocked(liveView.x,nz,.34))liveView.z=nz;
      }
      const outside=state.third&&!state.chairs;
      const orb=orbitSmooth.current;
      if(!orb.ready||state.reduced){
        Object.assign(orb,{yaw:liveView.yaw,pitch:liveView.pitch,x:liveView.x,z:liveView.z,ready:true});
      }else{
        const yawDiff=Math.atan2(Math.sin(liveView.yaw-orb.yaw),Math.cos(liveView.yaw-orb.yaw));
        orb.yaw+=yawDiff*(1-Math.exp(-dt*22));
        orb.pitch=damp(orb.pitch,liveView.pitch,22,dt);
        orb.x=damp(orb.x,liveView.x,15,dt);
        orb.z=damp(orb.z,liveView.z,15,dt);
      }
      if(state.chairs)orb.ready=false;
      pose.anchor.set(orb.x,state.chairs?1.38:1.45,orb.z);
      anchor=true;
      const osin=Math.sin(orb.yaw),ocos=Math.cos(orb.yaw);
      const cosPitch=Math.cos(orb.pitch);
      const sinPitch=Math.sin(orb.pitch);
      if(outside){
        const dist=3.6;
        pose.pos.set(
          orb.x+osin*dist*cosPitch+ocos*1.16,
          Math.max(.42,1.62-sinPitch*dist*.82),
          orb.z+ocos*dist*cosPitch-osin*1.16,
        );
        pose.look.set(orb.x-osin*3,1.25+sinPitch*1.1,orb.z-ocos*3);
      }else{
        const height=state.chairs?1.38:1.65;
        pose.pos.set(orb.x,height,orb.z);
        pose.look.copy(pose.pos).add(pose.dir.set(-osin*cosPitch,sinPitch,-ocos*cosPitch).multiplyScalar(4));
      }
      if(state.chairs&&camera instanceof T.PerspectiveCamera){
        desiredFov=clamp(T.MathUtils.radToDeg(Math.atan(.48/camera.aspect)*2),65,96);
      }
    }

    if(now-arrival.current<2100 && state.trip<=1 && !state.activity && !state.reduced){
      const t=T.MathUtils.smootherstep((now-arrival.current)/2100,0,1);
      pose.pos.z+=(1-t)*6;
      pose.pos.y+=(1-t)*1.2;
    }
    input.dx=input.dy=0;
    if(state.watching && camera instanceof T.PerspectiveCamera){
      const distance=clamp(8/camera.aspect,10,17);
      const halfHeight=Math.max(7.2/(camera.aspect*.90),4.15/.68);
      desiredFov=T.MathUtils.radToDeg(2*Math.atan(halfHeight/distance));
      const eyeHeight=4-Math.min(.95,halfHeight*.13);
      pose.pos.set(0,eyeHeight,-31.96+distance);
      pose.look.set(0,eyeHeight,-31.96);
      anchor=false;
    }

    if(state.chairs&&state.dinnerEatingAt&&now-state.dinnerEatingAt<eatingDuration){
      // Keep both the chosen plate and the guest's hands in the dinner shot.
      const portrait=camera instanceof T.PerspectiveCamera&&camera.aspect<1;
      pose.pos.set(dinnerSeat.x+(portrait?5.2:3.3),portrait?2.7:2.25,dinnerSeat.z-(portrait?2.8:1));
      pose.look.set(dinnerSeat.x,1.1,dinnerSeat.z-.9);
      desiredFov=portrait?66:52;
      anchor=false;
    }

    zoomSmooth.current=damp(zoomSmooth.current,viewZoom.factor,10,dt);
    if(!state.watching&&!state.ride&&!state.dinnerEatingAt)desiredFov*=zoomSmooth.current;
    if(anchor)pullCamera(pose.anchor,pose.pos);
    const entering=pose.transitioning && now-pose.transitionAt<700;
    pose.transitioning=entering;
    pose.matrix.lookAt(pose.pos,pose.look,up);
    pose.orientation.setFromRotationMatrix(pose.matrix);
    if(pose.snapHouse){
      camera.position.copy(pose.pos);
      camera.quaternion.copy(pose.orientation);
      pose.snapHouse=false;
    }else if(entering){
      const t=ease((now-pose.transitionAt)/700);
      camera.position.lerpVectors(pose.fromPosition,pose.pos,t);
      camera.quaternion.slerpQuaternions(pose.fromRotation,pose.orientation,t);
      desiredFov=T.MathUtils.lerp(pose.fromFov,desiredFov,t);
    }else{
      const follow=state.ride?(state.external?10:28):state.driving?10:16;
      const weight=state.reduced?1:1-Math.exp(-dt*follow);
      camera.position.lerp(pose.pos,weight);
      camera.quaternion.slerp(pose.orientation,weight);
      if(anchor && (state.third||state.driving) && !state.chairs)pullCamera(pose.anchor,camera.position);
    }
    if(camera instanceof T.PerspectiveCamera && Math.abs(camera.fov-desiredFov)>.02){
      camera.fov=entering?desiredFov:damp(camera.fov,desiredFov,12,dt);
      camera.updateProjectionMatrix();
    }
    scanHeading();

    if(avatar.current){
      const onRide=!!state.ride&&state.external&&ridePose.id===state.ride;
      avatar.current.visible=onRide||state.third&&!state.ride&&!state.driving&&!state.watching&&!state.chairs&&!state.paradeView;
      avatar.current.scale.setScalar(onRide?.52:1);
      if(onRide){
        avatar.current.position.copy(ridePose.seat);
        avatar.current.rotation.y=ridePose.heading;
      }else{
        avatar.current.position.set(liveView.x,0,liveView.z);
        const moveLen=Math.hypot(speed.current.x,speed.current.z);
        if(moveLen>.15||Math.abs(walkTurn.current)>.04){
          const targetYaw=moveLen>.15?Math.atan2(speed.current.x,speed.current.z):liveView.yaw+Math.PI;
          const diff=Math.atan2(Math.sin(targetYaw-avatarYaw.current),Math.cos(targetYaw-avatarYaw.current));
          avatarYaw.current+=diff*(1-Math.exp(-dt*9));
        }
        avatar.current.rotation.y=avatarYaw.current;
      }
    }
    if(!state.gateOpen&&playing&&movingSpeed>.15&&distance(parkGate,liveView)<4.6){
      useGame.setState({gateOpen:true,destination:state.destination==='gate'?'':state.destination});
      burst(parkGate.x,2,parkGate.z,'confetti');
      chime('ride');
      state.record('gate');
    }
    if (!atDestination('cinema',liveView,2)) cinemaEntered.current=false;
    else if (state.watching || state.driving && car.entry>0) cinemaEntered.current=true;
    if (playing && !state.chairs && !cinemaEntered.current && atDestination('cinema',liveView)) {
      cinemaEntered.current=true;
      activate('cinema');
    }
    if(now>=focusAt.current&&!state.watching&&!state.ride){
      focusAt.current=now+95;
      const { near,focus }=nearbyActions(liveView,waypoint(state),state.driving);
      if(near!==state.near||focus!==state.focus)useGame.setState({near,focus});
    }
    if(keys.delete('e')&&playing){
      const action=contextualAction(useGame.getState());
      if(action)activate(action.id);
    }
  },1);

  return <group ref={avatar} visible={false}><Character c={chosenAvatar.outfit} skin={chosenAvatar.skin} hairColor={chosenAvatar.hair} accessory={chosenAvatar.accessory} player/></group>;
}

function Pointing(){
  const anchor=useMemo(()=>new T.Vector3(),[]);
  useFrame(({camera})=>{
    const state=useGame.getState();
    pointing.kind='';
    if(!state.guiding||state.panel||state.show||state.surprise||state.giftView||state.watching||state.ride||state.driving)return;
    if(state.step==='fireworks'){
      pointing.kind='sky';
      pointing.x=70;
      pointing.y=15;
      return;
    }
    if(state.step!=='surprise'||state.surpriseOpened||state.near!=='plaza')return;
    camera.updateMatrixWorld();
    anchor.set(surprisePlaza.x,3.6,surprisePlaza.z+2.32).project(camera);
    if(anchor.z>1||anchor.z< -1||Math.abs(anchor.x)>.89||Math.abs(anchor.y)>.86)return;
    pointing.kind='gift';
    pointing.x=Math.max(22,Math.min(78,(anchor.x+1)*50));
    pointing.y=Math.max(18,Math.min(62,(1-anchor.y)*50-10));
  },1.45);
  return null;
}

function AdaptResolution({max}:{max:number}) {
  const setDpr=useThree(state=>state.setDpr);
  const performance=useRef({ elapsed:0,frames:0,value:1,limit:1,slow:0,fast:0 });
  useEffect(()=>{
    const limit=Math.min(window.devicePixelRatio||1,max);
    performance.current={ elapsed:0,frames:0,value:limit,limit,slow:0,fast:0 };
    setDpr(limit);
  },[max,setDpr]);
  useFrame((_,dt)=>{
    if(dt<=0||dt>.28||document.hidden)return;
    const sample=performance.current;
    sample.frames++;
    sample.elapsed+=dt;
    if(sample.elapsed<2)return;
    const fps=sample.frames/sample.elapsed;
    sample.slow=fps<31?sample.slow+1:0;
    sample.fast=fps>52?sample.fast+1:0;
    sample.frames=sample.elapsed=0;
    const next=sample.slow>=2?Math.max(.7,sample.value-.14):sample.fast>=4?Math.min(sample.limit,sample.value+.09):sample.value;
    if(Math.abs(next-sample.value)>.035){
      sample.value=next;
      sample.slow=sample.fast=0;
      setDpr(next);
    }
  });
  return null;
}

function RemotePlayerAvatar({player}:{player:RemotePlayer}) {
  const group=useRef<T.Group>(null);
  const label=player.role==='host'?`${player.name} (Host)`:player.name;
  const recent=usePartyChat(s=>s.messages.findLast(message=>message.visitorId===player.visitorId));
  const nearby=Math.hypot(player.x-liveView.x,player.z-liveView.z)<=12;
  const bubble=recent?.visitorId===player.visitorId&&Date.now()-recent.createdAt<9000&&nearby?recent.body:'';
  useFrame((_,dt)=>{
    if(!group.current)return;
    group.current.position.x=damp(group.current.position.x,player.x,8,dt);
    group.current.position.z=damp(group.current.position.z,player.z,8,dt);
    group.current.rotation.y=player.heading;
  });
  return <group ref={group} position={[player.x,0,player.z]}>
    <Character c={player.avatar.outfit} skin={player.avatar.skin} hairColor={player.avatar.hair} accessory={player.avatar.accessory} mode="idle" faced={player.heading}/>
    <Sign text={label} p={[0,2.05,0]} width={Math.max(1.2,label.length*0.13)} color="#fff1de" ink="#683255" font="bold 44px system-ui"/>
    {bubble&&<Sign text={(bubble.length>54?bubble.slice(0,51)+'…':bubble).replaceAll('|','/')} p={[0,2.55,0]} width={3.3} color="#fff8ee" ink="#513044" font="bold 43px system-ui" overlay/>}
  </group>;
}

function RemotePlayers() {
  const players=useMultiplayer(s=>s.players);
  const myId=getVisitorId();
  return <>{players.filter(p=>p.visitorId!==myId).map(p=><RemotePlayerAvatar key={p.visitorId} player={p}/>)}</>;
}

function Ready({onReady}:{onReady:()=>void}) {
  const sent=useRef(false);
  useFrame(()=>{if(!sent.current){sent.current=true;requestAnimationFrame(onReady);}},3);
  return null;
}

function Draw() {
  useFrame(({gl,scene,camera})=>{gl.render(scene,camera);},2);
  return null;
}

function WorldView({activate,onReady,parkOnly=false}:{activate:(id:string)=>void;onReady:()=>void;parkOnly?:boolean}) {
  const quality=useGame(s=>s.quality);
  const midnight=useGame(s=>!!s.show);
  const parade=useGame(s=>s.paradeView);
  const max=birthday.graphics[quality];
  return <Canvas aria-label="Interactive three-dimensional toy town" dpr={[.7,max]} gl={{antialias:quality!=='low',powerPreference:'high-performance'}} camera={{position:[0,1.65,17],fov:65,near:.055,far:240}}>
    <group visible={!midnight&&!parade}><Town activate={activate} parkOnly={parkOnly}/><AdventureWorld parkOnly={parkOnly}/><RemotePlayers/></group>
    {midnight&&<MidnightGarden/>}
    {parade&&<GrandParade/>}
    <Sky/>
    <Movement activate={activate}/>
    <Pointing/>
    <Particles/>
    <AdaptResolution max={max}/>
    <Ready onReady={onReady}/>
    {quality==='high'?<EffectComposer renderPriority={2} multisampling={0}><Bloom intensity={.28} luminanceThreshold={.86} mipmapBlur/></EffectComposer>:<Draw/>}
  </Canvas>;
}

export default memo(WorldView);
