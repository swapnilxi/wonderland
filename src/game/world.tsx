'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { memo, useEffect, useMemo, useRef } from 'react';
import * as T from 'three';
import { contextualAction } from './actions';
import { dinnerSeat, dinnerTable, parkGate } from './actors';
import { chime } from './audio';
import { pullCamera } from './camera';
import { birthday, discoveries } from './config';
import { burst } from './effects';
import { waypoint } from './journey';
import { Character } from './models';
import { blocked, distance, lap, nearbyActions } from './navigation';
import { pointing } from './pointing';
import { Particles } from './particles';
import { ridePose } from './rides';
import { surprisePlaza, surpriseTiming } from './surprise';
import { MidnightGarden } from './midnight-garden';
import { Sky } from './sky';
import { cameraView, car, input, liveView, showTiming, useGame, viewZoom } from './state';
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
  const { camera } = useThree();
  const travelSeen = useRef(-1);
  const speed = useRef({ x:0,z:0 });
  const touring = useRef({ active:false,index:0 });
  const confettiAt = useRef(0);
  const seated = useRef(false);
  const avatar = useRef<T.Group>(null);
  const focusAt = useRef(0);
  const carView = useRef({ ...drivingCameras[0] });
  const lookVel = useRef({ yaw:0, pitch:0 });
  const driveLook = useRef({ yaw:0, pitch:0, active:false, camera:0 });
  const avatarYaw = useRef(0);
  const walkTurn = useRef(0);
  const zoomSmooth = useRef(1);
  const orbitSmooth = useRef({ yaw: liveView.yaw, pitch: liveView.pitch, x: liveView.x, z: liveView.z, ready: false });
  const pose = useMemo(()=>({
    pos:new T.Vector3(), look:new T.Vector3(), anchor:new T.Vector3(), dir:new T.Vector3(),
    orientation:new T.Quaternion(), matrix:new T.Matrix4(),
    savedPosition:new T.Vector3(), savedRotation:new T.Quaternion(), savedFov:65,
    savedYaw:0, savedPitch:0,
    showStarted:-1,surpriseStarted:-1,
  }),[]);
  const ease = (value:number)=>T.MathUtils.smootherstep(clamp(value,0,1),0,1);
  const scanHeading = () => {
    camera.getWorldDirection(pose.dir);
    cameraView.yaw = Math.atan2(-pose.dir.x,-pose.dir.z);
  };

  useFrame((_,delta)=>{
    const dt=Math.min(.067,delta);
    const now=performance.now();
    const state=useGame.getState();
    if(travelSeen.current!==state.trip){
      travelSeen.current=state.trip;
      Object.assign(liveView,state.spawn);
      speed.current.x=speed.current.z=0;
      seated.current=false;
      focusAt.current=0;
      if(state.snap){
        camera.position.set(liveView.x,1.65,liveView.z);
        camera.rotation.set(liveView.pitch,liveView.yaw,0,'YXZ');
        orbitSmooth.current={yaw:liveView.yaw,pitch:liveView.pitch,x:liveView.x,z:liveView.z,ready:true};
        avatarYaw.current=liveView.yaw+Math.PI;
      }
    }

    if(pose.showStarted!==-1&&!state.show){
      pose.showStarted=-1;
      camera.position.copy(pose.savedPosition);
      camera.quaternion.copy(pose.savedRotation);
      if(camera instanceof T.PerspectiveCamera){camera.fov=pose.savedFov;camera.updateProjectionMatrix();}
      liveView.yaw=pose.savedYaw;
      liveView.pitch=pose.savedPitch;
      orbitSmooth.current.yaw=pose.savedYaw;
      orbitSmooth.current.pitch=pose.savedPitch;
      orbitSmooth.current.ready=true;
      lookVel.current.yaw=lookVel.current.pitch=0;
    }

    if(state.show){
      if(avatar.current)avatar.current.visible=false;
      const {started,restore}=state.show;
      if(pose.showStarted!==started){
        pose.showStarted=started;
        pose.savedPosition.copy(camera.position);
        pose.savedRotation.copy(camera.quaternion);
        pose.savedFov=camera instanceof T.PerspectiveCamera?camera.fov:65;
        pose.savedYaw=liveView.yaw;
        pose.savedPitch=liveView.pitch;
        lookVel.current.yaw=lookVel.current.pitch=0;
        speed.current.x=speed.current.z=0;
      }
      if(restore&&now-restore>showTiming.restore*.76){
        camera.position.copy(pose.savedPosition);
        camera.quaternion.copy(pose.savedRotation);
        if(camera instanceof T.PerspectiveCamera){camera.fov=pose.savedFov;camera.updateProjectionMatrix();}
        liveView.yaw=pose.savedYaw;
        liveView.pitch=pose.savedPitch;
        orbitSmooth.current.yaw=pose.savedYaw;
        orbitSmooth.current.pitch=pose.savedPitch;
        orbitSmooth.current.ready=true;
        lookVel.current.yaw=lookVel.current.pitch=0;
      }else{
        const aspect=camera instanceof T.PerspectiveCamera?camera.aspect:1;
        const depth=clamp(4.5/(Math.max(.34,aspect)*.59),11.8,23);
        const settle=ease((now-started)/showTiming.turn);
        camera.position.set(surprisePlaza.x,3.32,surprisePlaza.z+depth+(1-settle)*.95);
        pose.look.set(surprisePlaza.x,3.47+settle*.16,surprisePlaza.z);
        camera.lookAt(pose.look);
        if(camera instanceof T.PerspectiveCamera){camera.fov=63;camera.updateProjectionMatrix();}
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

    const playing = !state.panel && !state.watching && !state.ride;
    const moving = playing && !state.chairs;
    const keys = input.keys;
    const key = (a:string,b:string)=>Number(keys.has(a)||keys.has(b));
    let desiredFov=65;
    let anchor = false;
    let movingSpeed = 0;

    if(state.ride && ridePose.id===state.ride){
      pose.pos.copy(ridePose.eye);
      pose.look.copy(ridePose.look);
    } else if(state.driving){
      car.entry=Math.max(0,car.entry-dt);
      car.door=-Math.sin(car.entry/.85*Math.PI)*1.04;
      let steer=clamp(input.x+key('d','arrowright')-key('a','arrowleft'),-1,1);
      const pedals=input.brake?-1:input.accelerator?1:0;
      const joyThrottle=Math.abs(input.y)>.18?-input.y:0;
      let throttle=key('s','arrowdown')?-1:key('w','arrowup')?1:pedals||joyThrottle;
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
      const changingDirection=throttle*car.speed<0&&Math.abs(car.speed)>.25;
      const requested=changingDirection?0:throttle>0?10.5*throttle:3.8*throttle;
      car.speed=damp(car.speed,requested,changingDirection?9.5:throttle?3.6:4.2,dt);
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
            const step=Math.max(dt,.012);
            lookVel.current.yaw=T.MathUtils.lerp(lookVel.current.yaw,vy/step,.45);
            lookVel.current.pitch=T.MathUtils.lerp(lookVel.current.pitch,vp/step,.45);
          }else if(!state.reduced){
            driveLook.current.yaw-=lookVel.current.yaw*dt;
            driveLook.current.pitch=clamp(driveLook.current.pitch-lookVel.current.pitch*dt,-.85,1.05);
            lookVel.current.yaw=damp(lookVel.current.yaw,0,18,dt);
            lookVel.current.pitch=damp(lookVel.current.pitch,0,18,dt);
            if(Math.abs(lookVel.current.yaw)<0.02)lookVel.current.yaw=0;
            if(Math.abs(lookVel.current.pitch)<0.02)lookVel.current.pitch=0;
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
        lookVel.current.yaw=lookVel.current.pitch=0;
      }
      seated.current=state.chairs;
      if(playing){
        const vy=input.dx*.0075, vp=input.dy*.0062;
        if(vy||vp){
          liveView.yaw-=vy;
          liveView.pitch=clamp(liveView.pitch-vp,-1.05,.95);
          const step=Math.max(dt,.012);
          lookVel.current.yaw=T.MathUtils.lerp(lookVel.current.yaw,vy/step,.5);
          lookVel.current.pitch=T.MathUtils.lerp(lookVel.current.pitch,vp/step,.5);
        }else if(!state.reduced){
          liveView.yaw-=lookVel.current.yaw*dt;
          liveView.pitch=clamp(liveView.pitch-lookVel.current.pitch*dt,-1.05,.95);
          lookVel.current.yaw=damp(lookVel.current.yaw,0,18,dt);
          lookVel.current.pitch=damp(lookVel.current.pitch,0,18,dt);
          if(Math.abs(lookVel.current.yaw)<0.02)lookVel.current.yaw=0;
          if(Math.abs(lookVel.current.pitch)<0.02)lookVel.current.pitch=0;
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
      const accel = isBraking ? 8 : 5.5;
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
          orb.x+osin*dist*cosPitch,
          Math.max(.42,1.62-sinPitch*dist*.82),
          orb.z+ocos*dist*cosPitch,
        );
        pose.look.set(orb.x,1.25+sinPitch*1.1,orb.z);
      }else{
        const height=state.chairs?1.38:1.65;
        pose.pos.set(orb.x,height,orb.z);
        pose.look.copy(pose.pos).add(pose.dir.set(-osin*cosPitch,sinPitch,-ocos*cosPitch).multiplyScalar(4));
      }
      if(state.chairs&&camera instanceof T.PerspectiveCamera){
        desiredFov=clamp(T.MathUtils.radToDeg(Math.atan(.48/camera.aspect)*2),65,96);
      }
    }

    input.dx=input.dy=0;
    if(state.watching && camera instanceof T.PerspectiveCamera){
      const distance=clamp(7.05/(Math.tan(T.MathUtils.degToRad(65/2))*camera.aspect*.81),9.5,17);
      desiredFov=clamp(T.MathUtils.radToDeg(2*Math.atan(Math.max(7.05/(distance*camera.aspect*.86),4.1/(distance*.7)))),53,106);
      pose.pos.set(0,2.35,-31.96+distance);
      pose.look.set(0,4,-31.96);
      anchor=false;
    }

    zoomSmooth.current=damp(zoomSmooth.current,viewZoom.factor,10,dt);
    if(!state.watching&&!state.ride)desiredFov*=zoomSmooth.current;
    if(anchor)pullCamera(pose.anchor,pose.pos);
    const isWalking=!state.ride&&!state.driving&&!state.chairs&&!state.watching;
    const easePos=1-Math.exp(-dt*(state.ride?8.5:state.chairs||state.watching?8:state.driving?11:isWalking?28:13));
    camera.position.lerp(pose.pos,state.reduced&&!state.ride?1:easePos);
    if(anchor && (state.third||state.driving) && !state.chairs)pullCamera(pose.anchor,camera.position);
    pose.matrix.lookAt(camera.position,pose.look,up);
    pose.orientation.setFromRotationMatrix(pose.matrix);
    const easeRot=1-Math.exp(-dt*(state.ride?9.5:isWalking?32:15));
    camera.quaternion.slerp(pose.orientation,state.reduced?1:easeRot);

    if(camera instanceof T.PerspectiveCamera && Math.abs(camera.fov-desiredFov)>.05){
      camera.fov=damp(camera.fov,desiredFov,11,dt);
      camera.updateProjectionMatrix();
    }
    scanHeading();

    if(avatar.current){
      const onRide=!!state.ride&&state.external&&ridePose.id===state.ride;
      avatar.current.visible=onRide||state.third&&!state.ride&&!state.driving&&!state.watching&&!state.chairs;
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

  return <group ref={avatar} visible={false}><Character c="#9365ef" skin="#c17a55" player/></group>;
}

function Pointing(){
  const anchor=useMemo(()=>new T.Vector3(),[]);
  useFrame(({camera})=>{
    const state=useGame.getState();
    pointing.kind='';
    if(!state.guiding||state.panel||state.show||state.surprise||state.giftView||state.watching||state.ride||state.driving)return;
    if(state.step==='fireworks'){
      pointing.kind='sky';
      pointing.x=51;
      pointing.y=17;
      return;
    }
    if(state.step!=='surprise'||state.surpriseOpened||state.near!=='plaza')return;
    camera.updateMatrixWorld();
    anchor.set(surprisePlaza.x,3.6,surprisePlaza.z+2.32).project(camera);
    if(anchor.z>1||anchor.z< -1||Math.abs(anchor.x)>.89||Math.abs(anchor.y)>.86)return;
    pointing.kind='gift';
    pointing.x=Math.max(22,Math.min(78,(anchor.x+1)*50));
    pointing.y=Math.max(18,Math.min(62,(1-anchor.y)*50-8));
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

function Draw() {
  useFrame(({gl,scene,camera})=>{gl.render(scene,camera);},2);
  return null;
}

function WorldView({activate}:{activate:(id:string)=>void}) {
  const quality=useGame(s=>s.quality);
  const midnight=useGame(s=>!!s.show);
  const max=birthday.graphics[quality];
  return <Canvas aria-label="Interactive three-dimensional toy town" dpr={[.7,max]} gl={{antialias:quality!=='low',powerPreference:'high-performance'}} camera={{position:[0,1.65,17],fov:65,near:.055,far:240}}>
    <group visible={!midnight}><Town activate={activate}/></group>
    {midnight&&<MidnightGarden/>}
    <Sky/>
    <Movement activate={activate}/>
    <Pointing/>
    <Particles/>
    <AdaptResolution max={max}/>
    {quality==='high'?<EffectComposer renderPriority={2} multisampling={0}><Bloom intensity={.28} luminanceThreshold={.86} mipmapBlur/></EffectComposer>:<Draw/>}
  </Canvas>;
}

export default memo(WorldView);
