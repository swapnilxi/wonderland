import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as T from 'three';
import { birthday, type Place } from './config';
import { Ball, Box, Disc, Glow, Ring, Sign, Tube } from './models';
import { chime } from './audio';
import { input, useGame, type RideControl } from './state';

const coaster = new T.CatmullRomCurve3([
  [-5,1.4,3],[-7,2.8,-1],[-5,5,-5],[0,7,-6],[5,7.8,-4],[7,4,0],[5,2,4],[0,3.2,6],
].map(p=>new T.Vector3(...p)),true,'catmullrom',0.48);
const trackLength=coaster.getLength();
export const ridePose={eye:new T.Vector3(),look:new T.Vector3(),seat:new T.Vector3(),heading:0,id:''};
const spoke=Array.from({length:10},(_,i)=>i*Math.PI/5);
const horses=spoke.slice(0,5).map((_,i)=>i*Math.PI*2/5);
const cups=spoke.slice(0,4).map((_,i)=>i*Math.PI/2);
const wheelPt=(a:number,r:number):[number,number,number]=>[Math.sin(a)*r,Math.cos(a)*r,0];

function Horse({color}:{color:string}) {
  return <group>
    <Ball p={[0,0.74,0]} s={[0.53,0.25,0.23]} c="#fff4dc"/>
    <Ball p={[0.33,0.96,0]} s={[0.21,0.4,0.17]} c="#fff4dc"/>
    <Ball p={[0.53,1.22,0]} s={[0.26,0.17,0.15]} c="#fff4dc"/>
    <Ball p={[0.58,1.24,0.13]} s={[0.044,0.037,0.022]} c="#312649"/>
    <Ball p={[0.25,1.12,0]} s={[0.19,0.32,0.18]} c={color}/>
    <Ball p={[-0.56,0.61,0]} s={[0.18,0.32,0.1]} c={color}/>
    <Ball p={[0,0.96,0]} s={[0.22,0.07,0.25]} c={color}/>
    {[-0.33,0.33].flatMap(x=>[-0.13,0.13].map(z=><Tube key={x+':'+z} a={[x,0.64,z]} b={[x*1.46,0.26,z]} r={0.071} c="#ffdbcf"/>))}
  </group>;
}
export function Ride({p,activate}:{p:Place;activate:()=>void}) {
  const moving=useRef<T.Group>(null);
  const cabin=useRef<T.Group[]>([]);
  const occupiedCabin=useGame(s=>p.id==='wheel'&&s.ride==='wheel'&&!s.external?s.cabin:-1);
  const motion=useRef({ session:-1,turns:0,time:0,speed:0,spin:0,spinSpeed:0,hop:0,hopStart:-1,lookAngle:0,reportAt:0 });
  const vectors=useMemo(()=>({ point:new T.Vector3(), tangent:new T.Vector3(), ahead:new T.Vector3() }),[]);
  const rails=useMemo(()=>p.id==='coaster'?[-0.31,0.31].map(offset=>new T.CatmullRomCurve3(coaster.getSpacedPoints(110).slice(0,-1).map((point,i)=>{
    const tangent=coaster.getTangentAt(i/110);
    return point.add(new T.Vector3(tangent.z*offset,0,-tangent.x*offset));
  }),true)):[],[p.id]);
  useFrame(({camera},delta)=>{
    if(!moving.current)return;
    const state=useGame.getState();
    const active=state.ride===p.id;
    const m=motion.current;
    if(active&&m.session!==state.rideSession){
      Object.assign(m,{session:state.rideSession,turns:0,time:0,speed:0,spin:0,spinSpeed:0,hop:0,hopStart:-1,lookAngle:0,reportAt:0});
    }
    const now=performance.now();
    const dt=Math.min(delta,.067)*(state.reduced?.62:1);
    const held=(action:RideControl,key:string,arrow?:string)=>input.rideHeld.has(action)||
      (input.ridePulse.get(action)??0)>now||input.keys.has(key)||!!arrow&&input.keys.has(arrow);
    const boost=active&&held('boost','w','arrowup');
    const brake=active&&held('brake','s','arrowdown');
    const movingRide=active?state.rideRunning&&!state.show&&!state.surprise&&!state.panel:true;
    const pace=p.id==='wheel'?(boost?.054:.035):p.id==='coaster'?(brake?.016:boost?.148:.075):p.id==='carousel'?.062:.068;
    m.speed=movingRide?T.MathUtils.damp(m.speed,active?pace:pace*.72,brake?6:3.7,dt):0;
    const oldLaps=Math.floor(m.turns);
    m.turns+=m.speed*dt;
    if(movingRide)m.time+=dt;
    const angle=m.turns*Math.PI*2;
    const {eye,look}=ridePose;

    if(p.id==='wheel'){
      cabin.current.forEach((group,i)=>{
        const [x,y]=wheelPt(spoke[i]+angle,5.2);
        group.position.set(x,6.1+y,0);
      });
      moving.current.rotation.z=-angle;
      if(active){
        const [x,y]=wheelPt(spoke[state.cabin]+angle,5.2);
        // Keep the rider's eye ahead of the front rail and roof edge.
        eye.set(p.x+x,6.1+y+.42,p.z+1.72);
        ridePose.seat.set(p.x+x,6.1+y-.48,p.z+.18);
        m.lookAngle=T.MathUtils.damp(m.lookAngle,state.wheelView*1.15,5.5,dt);
        look.set(eye.x+Math.sin(m.lookAngle)*12,eye.y-.5,eye.z+Math.cos(m.lookAngle)*12);
      }
    }
    if(p.id==='coaster'){
      const u=m.turns%1;
      coaster.getPointAt(u,vectors.point);
      coaster.getTangentAt(u,vectors.tangent);
      moving.current.position.copy(vectors.point);
      moving.current.rotation.y=Math.atan2(vectors.tangent.x,vectors.tangent.z);
      if(active){
        eye.copy(vectors.point);
        eye.x+=p.x;
        eye.y+=.86;
        eye.z+=p.z;
        coaster.getPointAt((u+.059)%1,vectors.ahead);
        const reach=Math.hypot(vectors.ahead.x-vectors.point.x,vectors.ahead.z-vectors.point.z);
        const rise=T.MathUtils.clamp(vectors.ahead.y-vectors.point.y-.53,-reach*.46,reach*.43);
        look.set(p.x+vectors.ahead.x,eye.y+rise,p.z+vectors.ahead.z);
      }
    }
    if(p.id==='carousel'||p.id==='cups'){
      const carousel=p.id==='carousel';
      const angles=carousel?horses:cups;
      const r=carousel?2.8:2.3;
      moving.current.rotation.y=angle;
      if(active&&movingRide){
        if(carousel){
          const jumpDuration=.56;
          if(held('hop','w','arrowup')&&m.time-m.hopStart>=jumpDuration)m.hopStart=m.time;
          const jump=m.time-m.hopStart;
          m.hop=jump<jumpDuration?Math.sin(jump/jumpDuration*Math.PI)*.54:0;
        }else{
          const steering=Number(held('right','d','arrowright'))-Number(held('left','a','arrowleft'));
          m.spinSpeed=T.MathUtils.damp(m.spinSpeed,steering*2.9+state.spin*.27,5.6,dt);
          m.spin+=m.spinSpeed*dt;
        }
      }
      cabin.current.forEach((group,i)=>{
        const hop=active&&state.horse===i?m.hop:0;
        group.position.y=carousel?.3+Math.sin(m.time*2.7+i)*.24+hop:.27;
        group.rotation.y=carousel?-angles[i]:i===0&&active?-m.spin-angle:angles[i]+angle*.55;
      });
      if(active){
        const index=carousel?state.horse:0;
        const bearing=angles[index]-angle;
        const seat=cabin.current[index];
        const facing=carousel?Math.PI/2-bearing:-m.spin;
        const forward=carousel?.38:0;
        eye.set(p.x+Math.cos(bearing)*r+Math.sin(facing)*forward,(seat?.position.y??.27)+(carousel?1.64:1.16),p.z+Math.sin(bearing)*r+Math.cos(facing)*forward);
        look.set(eye.x+Math.sin(facing)*5,eye.y-.13,eye.z+Math.cos(facing)*5);
      }
    }
    if(active){
      if(p.id!=='wheel'){
        ridePose.seat.copy(eye);
        ridePose.seat.y-=.72;
      }
      ridePose.heading=Math.atan2(look.x-eye.x,look.z-eye.z);
      if(state.external){
        const width=p.id==='wheel'?6.9:p.id==='coaster'?8.1:5.15;
        const aspect=camera instanceof T.PerspectiveCamera?camera.aspect:1;
        const distance=Math.max(11,width/(Math.max(.35,aspect)*.58));
        eye.set(p.x+distance*(p.id==='wheel'?.78:.3),p.id==='wheel'?8.1:p.id==='coaster'?8.5:5,p.z+distance*(p.id==='wheel'?.88:1));
        look.set(p.x,p.id==='wheel'?6.2:p.id==='coaster'?3.7:1.75,p.z);
      }
      ridePose.id=p.id;
      const laps=Math.floor(m.turns);
      if(laps>oldLaps)chime('ride');
      if(now>=m.reportAt){
        m.reportAt=now+125;
        const progress=Math.floor((m.turns%1)*100);
        const speed=p.id==='coaster'?m.speed*trackLength*3.6:0;
        const displaySpeed=Math.round(speed);
        const spin=p.id==='cups'?Math.round(T.MathUtils.radToDeg(m.spin)):0;
        if(laps!==state.rideLaps||progress!==state.rideProgress||displaySpeed!==state.rideSpeed||spin!==state.rideSpin){
          useGame.setState({rideLaps:laps,rideProgress:progress,rideSpeed:displaySpeed,rideSpin:spin});
        }
      }
    }
  },-1);
  return <group position={[p.x,0,p.z]}>
    <group onClick={e=>{e.stopPropagation();activate();}}>
      {p.id==='wheel'&&<>
        <Disc top={3} h={0.25} c="#ffd632"/>
        {[-1,1].map(i=><Tube key={i} a={[i*3.2,0,0.72]} b={[0,6.1,0.18]} r={0.2} c="#39bdf8"/>)}
        <group position={[0,6.1,0]} ref={moving}>
          <Ring r={5.2} w={0.18} c="#ff414d"/><Ring r={4.8} w={0.09} c="#ffd632"/>
          <Ball s={[0.56,0.56,0.34]} c="#ffd632"/>
          {spoke.map((a,i)=><group key={a}><Tube a={[0,0,0]} b={wheelPt(a,5.2)} r={0.065} c="#ffd632"/><Glow p={wheelPt(a,4.9)} c={birthday.colors[i%8]}/></group>)}
        </group>
        {spoke.map((a,i)=><group key={a} ref={e=>{if(e)cabin.current[i]=e;}}><Box p={[0,-0.32,0]} s={[1.2,0.78,0.93]} c={birthday.colors[i%8]} r={.24}/><Ball p={[0,.26,0]} s={[.66,.27,.53]} c="#fff4dc"/>{i!==occupiedCabin&&<>{[-.52,.52].map(x=><Tube key={x} a={[x,-.22,1.05]} b={[x,-.06,1.05]} r={.045} c="#ffd632"/>)}<Tube a={[-.58,-.06,1.05]} b={[.58,-.06,1.05]} r={.04} c="#ffd632"/></>}</group>)}
      </>}
      {p.id==='coaster'&&<>
        {rails.map((rail,i)=><mesh key={i}><tubeGeometry args={[rail,128,.1,7,true]}/><meshStandardMaterial color={i?'#ffd632':'#ff414d'}/></mesh>)}
        {Array.from({length:23},(_,i)=>{const pt=coaster.getPointAt(i/23);return <group key={i}><Tube a={[pt.x,0,pt.z]} b={[pt.x,pt.y-.1,pt.z]} r={.13} c="#9365ef"/><Box p={[pt.x,pt.y-.1,pt.z]} s={[.9,.12,.38]} c="#ff8c59"/></group>;})}
        <group ref={moving}><Box s={[.95,.5,1.45]} c="#39bdf8"/><Box p={[0,.31,-.34]} s={[.84,.37,.21]} c="#ff73bb"/><Glow p={[0,.16,.72]} r={.13}/></group>
      </>}
      {(p.id==='carousel'||p.id==='cups')&&<>
        <Disc p={[0,.1,0]} top={3.9} h={.2} c="#fff4dc"/><Ring flat r={3.76} w={.12} c="#ffd632" p={[0,.23,0]}/>
        {p.id==='carousel'&&<><Disc p={[0,2,0]} top={.36} h={4} c="#ffd632"/>
          {birthday.colors.map((color,i)=><mesh key={color} position={[0,4.05,0]} rotation={[0,i*Math.PI/4,0]}><coneGeometry args={[4,1.4,8,1,false,0,Math.PI/4]}/><meshStandardMaterial color={color} side={T.DoubleSide}/></mesh>)}
          <Ring flat r={3.98} w={.13} c="#ffd632" p={[0,3.36,0]}/><Glow p={[0,4.9,0]} r={.24}/>
        </>}
        <group ref={moving}>{(p.id==='carousel'?horses:cups).map((a,i)=><group key={a} position={[Math.cos(a)*(p.id==='carousel'?2.8:2.3),0,Math.sin(a)*(p.id==='carousel'?2.8:2.3)]} ref={e=>{if(e)cabin.current[i]=e;}}>
          {p.id==='carousel'?<><Tube a={[0,0,0]} b={[0,3.2,0]} r={.045} c="#ffd632"/><Horse color={birthday.colors[i]}/></>:<>
            <Disc top={1.1} h={.12} c="#fff4dc"/><Disc p={[0,.38,0]} top={.86} base={.56} h={.69} c={birthday.colors[i]}/><Ring p={[0,.74,0]} r={.82} w={.1} c="#fff4dc" flat/><Disc p={[0,.715,0]} top={.74} h={.026} c="#a25c49"/><Ring p={[.92,.44,0]} r={.27} w={.075} c={birthday.colors[i]}/>
          </>}
        </group>)}</group>
      </>}
    </group>
    <Sign p={[0,p.id==='wheel'?2.35:1.5,p.r+1]} width={4} text={p.name}/>
  </group>;
}
