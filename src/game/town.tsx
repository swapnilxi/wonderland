import { useFrame } from '@react-three/fiber';
import { useLayoutEffect,useRef, type ReactNode } from 'react';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { birthday, discoveries, places, rides, type Discovery } from './config';
import { ParkGate, Wayfinding } from './extras';
import { SurprisePlaza } from './surprise-plaza';
import { AnimalGarden } from './garden';
import { Dinner } from './dinner';
import { burst } from './effects';
import { people, reactions } from './actors';
import { ParadeFireworks } from './parade';
import { Cinema } from './cinema';
import { houseAt } from './houses';
import { HouseInterior } from './house-interior';
import { Arch, Ball, Balloon, Box, Cake, Character, Disc, Flower, Glow, Ring, Sign, Tree, Tube, Vehicle } from './models';
import { buildings, emptyCars, lap, roads } from './navigation';
import { Ride } from './rides';
import { car, environment, paradeLive, useGame } from './state';

const cream='#fff4dc', gold='#ffd632';
const point=(i:number)=>birthday.colors[i%8];
function Gift({c}:{c:string}){
  return <><Box p={[0,.38,0]} s={[.8,.76,.74]} c={c}/><Box p={[0,.76,0]} s={[.89,.18,.84]} c={c}/><Box p={[0,.44,0]} s={[.13,.88,.85]} c={gold}/>
    <Box p={[0,.44,0]} s={[.87,.88,.13]} c={gold}/>{[-.15,.15].map(x=><Ball key={x} p={[x,.94,0]} s={[.19,.12,.1]} c={gold}/>)}</>;
}
function Fountain({chocolate=false}:{chocolate?:boolean}){
  return <><Disc top={1.2} h={.28} c={cream} p={[0,.15,0]}/><Disc top={1.04} h={.05} c={chocolate?'#753743':'#55cde9'} p={[0,.31,0]}/>
    <Ring flat r={1.08} w={.12} c="#ffd06c" p={[0,.32,0]}/><Disc p={[0,.61,0]} top={.19} h={.62} c={cream}/>
    <Disc top={.64} base={.25} h={.23} p={[0,.88,0]} c={cream}/>
    {Array.from({length:10},(_,i)=><Ball key={i} p={[Math.cos(i)*.48,.99+Math.sin(i*2)*.24,Math.sin(i)*.48]} s={[.072,.13,.072]} c={chocolate?'#ac6356':'#8deaff'}/>)}</>;
}
function DiscoveryModel({d,activate}:{d:Discovery;activate:(id:string)=>void}){
  const g=useRef<T.Group>(null), latest=useRef(0), found=useGame(s=>s.found.includes(d.id));
  const focus=useGame(s=>s.focus===d.id);
  useFrame(({clock})=>{
    if(!g.current)return;
    const t=clock.elapsedTime, since=(performance.now()-latest.current)/1000;
    const pulse=since<1.25?Math.sin(since*Math.PI/1.25):0;
    g.current.position.y=d.type==='balloon'?(since<3?Math.sin(since*Math.PI/3)*3:.15*Math.sin(t*2)):d.type==='butterfly'?.15*Math.sin(t*5)+pulse:0;
    g.current.rotation.y=d.type==='star'?t*1.25:pulse*(d.type==='fountain'?0:.9);
    g.current.scale.setScalar(1+pulse*.27);
  });
  return <group position={[d.x,0,d.z]}>
    <group ref={g} onClick={e=>{e.stopPropagation();activate(d.id);latest.current=performance.now();}}>
      {d.type==='rainbow'&&<Arch/>}
      {d.type==='candy'&&<><Tube a={[0,0,0]} b={[0,1.9,0]} r={.10} c={cream}/><Ball p={[0,1.92,0]} s={[.64,.64,.22]} c={d.color}/>{[.14,.31,.49].map(r=><Ring key={r} p={[0,1.92,.19]} r={r} w={.034} c={cream}/>)}</>}
      {d.type==='flower'&&<Flower c={d.color}/>}
      {d.type==='tree'&&<Tree c={d.color}/>}
      {d.type==='balloon'&&<Balloon c={d.color}/>}
      {d.type==='rabbit'&&<Character rabbit c={d.color}/>}
      {d.type==='guest'&&<Character c={d.color} skin={d.world==='park'?'#783d31':'#e5a47c'}
        actor={{id:d.id,name:d.name,x:d.x,z:d.z,phrase:d.world==='park'?'Let’s dance!':'Happy birthday!',kind:'person',gesture:d.world==='park'?'dance':'wave'}}/>}
      {d.type==='cake'&&<Cake/>}
      {d.type==='gift'&&<Gift c={d.color}/>}
      {d.type==='fountain'&&<Fountain chocolate={d.world==='garden'}/>}
      {d.type==='cup'&&<><Disc p={[0,.44,0]} top={.38} base={.26} h={.82} c={d.color}/><Ring p={[0,.87,0]} r={.36} w={.043} c={cream} flat/><Ball p={[0,.87,0]} s={[.3,.08,.3]} c={gold}/></>}
      {d.type==='candle'&&<><Disc p={[0,.5,0]} top={.23} h={1} c={d.color}/><Glow p={[0,1.18,0]} r={.16}/></>}
      {d.type==='star'&&<mesh position={[0,1.12,0]}><octahedronGeometry args={[.59]}/><meshStandardMaterial color={gold} emissive="#b35d00" emissiveIntensity={.48}/></mesh>}
      {d.type==='butterfly'&&<group position={[0,1.37,0]}>{[-1,1].map(x=><group key={x} rotation={[0,x*.33,x*.3]}><Ball p={[x*.26,.07,0]} s={[.26,.33,.07]} c={d.color}/><Ball p={[x*.25,-.19,0]} s={[.19,.16,.07]} c="#ff7bb7"/></group>)}<Ball s={[.058,.3,.07]} c="#694481"/></group>}
    </group>
    {focus&&d.type==='star'&&<Sign text={d.name} p={[0,2.41,.15]} width={1.8}/>}
    {!found&&<Glow p={[0,d.type==='rainbow'?3.8:2.95,0]} r={.075} c="#fff4a7"/>}
  </group>;
}
function Hut({x,z,index,activate}:{x:number;z:number;index:number;activate:(id:string)=>void}){
  const color=point(index);
  const house=houseAt(index);
  const door=useRef<T.Group>(null);
  const near=useGame(s=>s.focus==='house:'+index||s.house===index);
  useFrame((_,dt)=>{
    if(door.current)door.current.rotation.y=T.MathUtils.damp(door.current.rotation.y,near?-1.25:0,7,dt);
  });
  return <group position={[x,0,z]} onClick={e=>{e.stopPropagation();activate('house:'+index);}}>
    <Box p={[0,1.3,0]} s={[4.2,2.6,3.6]} c={color} r={.32}/>
    <Box p={[0,.14,0]} s={[4.6,.29,3.93]} c={cream}/>
    <mesh position={[0,3,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[3.15,1.8,4]}/><meshStandardMaterial color={point(index+3)}/></mesh>
    {/* Dark cozy doorway recess & swinging door */}
    <Box p={[0,.82,1.8]} s={[.88,1.62,.06]} c="#2a1936"/>
    <group ref={door} position={[-.45,0,1.84]}>
      <Box p={[.45,.82,0]} s={[.91,1.66,.1]} c="#5f406e" r={.12}/>
      <Ball p={[.78,.82,.06]} s={[.06,.06,.06]} c={gold}/>
    </group>
    {/* Welcoming doormat & porch glow */}
    <Box p={[0,.025,2.28]} s={[1.15,.04,.65]} c={house.accentColor} r={.04}/>
    {near&&<Glow p={[0,1.82,1.95]} r={.14} c="#ffeaa3"/>}
    {[-1.2,1.2].map(w=><group key={w}><Box p={[w,1.46,1.81]} s={[.73,.85,.13]} c={cream}/><Box p={[w,1.46,1.9]} s={[.51,.66,.08]} c="#9ee8f2"/><Glow p={[w,1.47,1.97]} r={.08}/></group>)}
    {Array.from({length:7},(_,i)=><Box key={i} p={[(i-3)*.57,2.24,1.95]} s={[.57,.15,.77]} c={i%2?cream:color}/>)}
    <Sign p={[0,2.53,1.88]} text={house.name} width={2.77}/>
  </group>;
}
function Castle(){
  return <group position={[62,0,-30]}>
    {[-1,1].map(i=><group key={i}>
      <Box p={[i*3.88,2.05,3.8]} s={[4.21,4.15,1]} c="#ff8caf" r={.26}/>
      <Box p={[i*5.7,2.05,-1.08]} s={[1,4.15,9.4]} c="#f98db3"/>
    </group>)}
    <Box p={[0,2.42,-5.83]} s={[12,4.9,1]} c="#ff81b0"/>
    <Box p={[0,4.75,3.8]} s={[12.7,1.45,1.4]} c="#ff73bb"/>
    <Box p={[0,0.015,-.7]} s={[10.7,.03,8.5]} c="#e7a8e4"/>
    <Box p={[0,.4,-4.21]} s={[3,.8,1.8]} c="#ffd632"/>
    <Box p={[0,1.37,-4.5]} s={[1.58,1.92,.59]} c="#9365ef" r={.25}/>
    <Sign p={[0,2.93,-4.92]} width={5} text="Royal Ballroom"/>
    {[-1,1].flatMap(i=>[-1,1].map(j=><group key={i+':'+j} position={[i*5.55,0,j*4.14]}>
      <Disc p={[0,3.04,0]} top={1.24} h={6.08} c={j<0?'#55c9e8':'#ff9ab2'}/>
      <Disc p={[0,5.98,0]} top={1.41} h={.38} c={cream}/>
      <Disc p={[0,7.42,0]} base={1.57} top={.07} h={2.64} c={i<0?'#9365ef':'#39bdf8'}/>
      <Glow p={[0,8.9,0]} r={.16}/><Flag p={[0,8.9,0]} c={j<0?'#ff414d':gold}/>
      {[2.15,4.42].map(y=><group key={y}><Box p={[0,y,1.18]} s={[.54,.97,.2]} c={cream} r={.25}/><Box p={[0,y,1.29]} s={[.32,.7,.13]} c="#ffd632" r={.14}/><Glow p={[0,y,1.37]} r={.11}/></group>)}
    </group>))}
    <Disc p={[0,6.1,-3]} top={1.25} h={3.8} c="#ff9eb4"/>
    <Disc p={[0,9.1,-3]} top={.07} base={1.54} h={2.4} c={gold}/>
    <Flag p={[0,10.32,-3]} c="#ff414d"/>
    <Sign p={[0,4.63,4.58]} width={9.5} text={('Happy Birthday '+birthday.name).toUpperCase()}/>
  </group>;
}
function Flag({p,c}:{p:[number,number,number];c:string}){
  const flag=useRef<T.Mesh>(null);
  useFrame(({clock})=>{if(flag.current)flag.current.rotation.y=Math.sin(clock.elapsedTime*3+p[0])*.42;});
  return <group position={p}><Tube a={[0,0,0]} b={[0,.96,0]} r={.033} c={gold}/><mesh ref={flag} position={[.39,.73,0]}><planeGeometry args={[.78,.34]}/><meshStandardMaterial color={c} side={T.DoubleSide}/></mesh></group>;
}
const trafficRoute=new T.CurvePath<T.Vector3>();
for(let i=0;i<lap.length;i++){const a=lap[i],b=lap[(i+1)%lap.length];trafficRoute.add(new T.LineCurve3(new T.Vector3(a[0],0,a[1]),new T.Vector3(b[0],0,b[1])));}
const parkParadeRoute=new T.CurvePath<T.Vector3>();
const parkParadeStops=[[62,-8],[62,-45],[90,-45],[90,10],[62,10]];
for(let i=0;i<parkParadeStops.length;i++){
 const a=parkParadeStops[i],b=parkParadeStops[(i+1)%parkParadeStops.length];
 parkParadeRoute.add(new T.LineCurve3(new T.Vector3(a[0],0,a[1]),new T.Vector3(b[0],0,b[1])));
}
function Traffic({index,parade=false}:{index:number;parade?:boolean}){
  const g=useRef<T.Group>(null);
  const lastBurst=useRef(0);
  const joined=useGame(s=>s.joined);
  useFrame(({clock})=>{
    if(!g.current)return;
    const game=useGame.getState();
    const participating=parade&&game.joined;
    const elapsed=participating?Math.max(0,(performance.now()-game.paradeAt)/1000):Math.max(0,clock.elapsedTime);
    const t=(elapsed*(participating?.013:parade?.012:.018)+(participating?0:parade?.18:index*.21))%1;
    const route=participating?parkParadeRoute:trafficRoute;
    const p=route.getPointAt(t), next=route.getPointAt((t+.002)%1);
    const heading=Math.atan2(p.x-next.x,p.z-next.z);
    g.current.position.set(p.x+Math.cos(heading)*(parade?.62:1.12),.035,p.z-Math.sin(heading)*(parade?.62:1.12));
    g.current.rotation.y=heading;
    if(parade){
      paradeLive.x=g.current.position.x;
      paradeLive.z=g.current.position.z;
      paradeLive.yaw=heading;
      const now=performance.now();
      const at=useGame.getState().paradeAt;
      if(at>0&&now-at<11000&&now-lastBurst.current>650){
        lastBurst.current=now;
        burst(g.current.position.x,2.25,g.current.position.z,'confetti');
      }
    }
  });
  return <group ref={g}>{parade?<>
    {joined&&<>
      <ParadeFireworks/>
      {[-1,1].flatMap(side=>[0,1,2].map(i=><group key={side+':'+i} position={[side*2,0,3+i*1.2]} scale={.7}>
        <Character rabbit={i===1} mode="walk" c={side<0?'#39bdf8':'#ff73bb'}/>
      </group>))}
    </>}
    <Box p={[0,.42,0]} s={[2.62,.62,5.45]} c="#ff414d" r={.2}/>
    <group position={[0,.72,-.29]} scale={.61}><Cake large/></group>
    <Sign p={[0,1.08,2.77]} width={3} text={('Happy Birthday '+birthday.name).toUpperCase()}/>
    <group position={[1,.76,1.24]} scale={.68}><Character faced={Math.PI} rabbit c="#39bdf8" mode="drum"/></group>
    <group position={[-1,.76,1.24]} scale={.68}><Character faced={Math.PI} c="#9365ef" mode="drum"/></group>
    <group position={[0,0,-3.4]} scale={.85}><Character faced={Math.PI} c="#ff5a7e" mode="drum"/></group>
    {[-1,1].map(i=><group key={i}><Balloon p={[i*1.22,1.04,-1.88]} c={i<0?gold:'#ff73bb'}/><Glow p={[i*1.26,.61,2.3]} c={gold}/></group>)}
  </>:<Vehicle npc index={index%6}/>}</group>;
}
function Pedestrian({index}:{index:number}){
  const g=useRef<T.Group>(null);
  useFrame(({clock})=>{
    if(!g.current)return;
    const x=(index<3?0:61)+Math.sin(clock.elapsedTime*.23+index)*13;
    g.current.position.set(x,0,(index%2===0?5.6:15));
    g.current.rotation.y=Math.cos(clock.elapsedTime*.23+index)>0?Math.PI/2:-Math.PI/2;
  });
  return <group ref={g}><Character mode="walk" rabbit={index%3===0} c={point(index)} skin={index%2===0?'#9e5438':'#dd986f'}/></group>;
}
function Lake(){
  const water=useRef<T.Mesh>(null);
  useFrame(({clock})=>{if(water.current)water.current.position.y=.035+Math.sin(clock.elapsedTime*1.5)*.012;});
  return <group position={[24,0,-3]}>
    <group scale={[7,1,5]}><Disc top={1.06} h={.12} c="#ffde9a"/><mesh ref={water}><cylinderGeometry args={[1,1,.11,56]}/><meshPhysicalMaterial color="#249fc7" roughness={.25} metalness={.25} clearcoat={.6}/></mesh></group>
    {[-3,-1,2,4].map((x,i)=><Ring key={x} p={[x,.112,(i%2)*2-1]} r={.47+i*.12} w={.025} c="#85eff1" flat/>)}
    <Fountain/>
    <Sign p={[0,1.5,5.7]} text="Magical Lake" width={4.1}/>
  </group>;
}
function TrafficLight({p}:{p:[number,number,number]}){
  const indicator=useRef<T.Group>(null);
  useFrame(({clock})=>{if(indicator.current)indicator.current.position.y=clock.elapsedTime%18<8?2.68:clock.elapsedTime%18<11?2.42:2.16;});
  return <group position={p}><Tube a={[0,0,0]} b={[0,2.5,0]} c="#685480" r={.075}/><Box p={[0,2.43,0]} s={[.44,.92,.32]} c="#473558"/>
    {[2.68,2.42,2.16].map((y,i)=><Ball key={y} p={[0,y,.17]} s={[.102,.108,.04]} c={['#7c334b','#8b673b','#327e5d'][i]}/>)}
    <group ref={indicator}><Ball p={[0,0,.21]} s={[.095,.099,.04]} c="#ffeaa3" lit/></group></group>;
}

function StaticScenery({children}:{children:ReactNode}){
  const source=useRef<T.Group>(null), merged=useRef<T.Group>(null);
  useLayoutEffect(()=>{
    if(!source.current||!merged.current)return;
    const input=source.current, output=merged.current;
    const buckets=new Map<string,{material:T.MeshStandardMaterial|T.MeshBasicMaterial; geometries:T.BufferGeometry[]}>();
    input.updateWorldMatrix(true,true);
    input.traverse(obj=>{
      if(!(obj instanceof T.Mesh)||!(obj.material instanceof T.MeshStandardMaterial || obj.material instanceof T.MeshBasicMaterial))return;
      const material=obj.material;
      const key=material.color.getHexString()+':'+material.type+':'+(material instanceof T.MeshStandardMaterial?material.roughness:'');
      const bucket=buckets.get(key)??{material,geometries:[]};
      const geometry=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();
      bucket.geometries.push(geometry.applyMatrix4(obj.matrixWorld));
      buckets.set(key,bucket);
    });
    const meshes:T.Mesh[]=[];
    buckets.forEach(({material,geometries})=>{
      const geometry=mergeGeometries(geometries);
      geometries.forEach(g=>g.dispose());
      if(!geometry)return;
      const mesh=new T.Mesh(geometry,material);
      meshes.push(mesh);output.add(mesh);
    });
    input.visible=false;
    return()=>{input.visible=true;meshes.forEach(mesh=>{output.remove(mesh);mesh.geometry.dispose();});};
  },[]);
  return <><group ref={source}>{children}</group><group ref={merged}/></>;
}

function WelcomeGate(){
  const doors=useRef<T.Group[]>([]);
  const start=useRef(performance.now());
  useFrame(()=>{
    const t=T.MathUtils.smootherstep((performance.now()-start.current)/1900,0,1);
    if(t<1) {reactions.set('welcome-0',performance.now()+1800);reactions.set('welcome-1',performance.now()+1800);}
    doors.current.forEach((door,i)=>{door.rotation.y=(i?1:-1)*t*Math.PI*.5;});
  });
  return <group position={[0,0,21]}>
    {[-1,1].map((side,i)=><group key={side} position={[side*3.2,0,0]}>
      <Disc top={.2} h={2.6} p={[0,1.3,0]} c="#9365ef"/><Glow p={[0,2.7,0]} r={.24}/>
      <group ref={node=>{if(node)doors.current[i]=node;}}>
        {[.5,1,1.5,2,2.5,3].map(x=><Tube key={x} a={[-side*x,.2,0]} b={[-side*x,1.9,0]} r={.05} c="#ffd632"/>)}
        <Tube a={[0,.5,0]} b={[-side*3.1,.5,0]} r={.08} c="#ffd632"/>
      </group>
      <Character p={[side*.9,0,-2]} c={side<0?'#39bdf8':'#ff73bb'} actor={{id:'welcome-'+i,name:'Welcome friend',x:side*4,z:19,kind:'person',gesture:'wave',phrase:'Welcome to Wonderland!'}}/>
    </group>)}
  </group>;
}

function ExplorePortal({x,activate}:{x:number;activate:()=>void}){
  return <group position={[x,0,16]} onClick={event=>{event.stopPropagation();activate();}}>
    <Disc top={3.3} h={.12} c="#2c7084" p={[0,.05,0]}/>
    <Arch/><Sign p={[0,3.55,.15]} text="Explore Worlds" width={3.9} color="#fff0ce" ink="#36556c"/>
    <mesh position={[0,1.6,0]}><planeGeometry args={[4.5,3.4]}/><meshBasicMaterial color="#79d1c9" transparent opacity={.48} side={T.DoubleSide}/></mesh>
    {[-1,1].map(side=><Glow key={side} p={[side*2.7,2.7,.25]} r={.22} c="#fff2b6"/>)}
  </group>;
}

export function Town({activate,parkOnly=false}:{activate:(id:string)=>void;parkOnly?:boolean}){
  const st=useGame(s=>s.candles), cut=useGame(s=>s.cut), index=useGame(s=>s.vehicle), pickedCars=useGame(s=>s.pickedCars);
  const vehicle=useRef<T.Group>(null), driver=useRef<T.Group>(null), headlights=useRef<T.SpotLight>(null);
  useFrame(()=>{
    if(vehicle.current){vehicle.current.visible=car.parked;vehicle.current.position.set(car.x,.02,car.z);vehicle.current.rotation.y=car.yaw;}
    if(driver.current){const s=useGame.getState();driver.current.visible=s.driving&&(s.camera!==1||car.entry>0);driver.current.position.set(Math.min(1.4,car.entry*2)-.26,.48,-.05);}
    if(headlights.current)headlights.current.intensity=environment.darkness*13;
  });
  return <>
    <mesh rotation={[-Math.PI/2,0,0]} position={[31,-.07,-11]} onClick={e=>e.stopPropagation()} receiveShadow><planeGeometry args={[162,111]}/><meshStandardMaterial color="#69c956" roughness={.9}/></mesh>
    <StaticScenery>{roads.map(({x,z,w,d},i)=><group key={i}>
      <mesh rotation={[-Math.PI/2,0,0]} position={[x,.001,z]}><planeGeometry args={[w+1.7,d+1.7]}/><meshStandardMaterial color="#f2b87f"/></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[x,.007+i*.00024,z]}><planeGeometry args={[w,d]}/><meshStandardMaterial color="#74668c"/></mesh>
      {Array.from({length:Math.floor(Math.max(w,d)/5)},(_,j)=><mesh key={j} rotation={[-Math.PI/2,0,0]} position={[w>d?x-w/2+2+j*5:x,.018,w>d?z:z-d/2+2+j*5]}><planeGeometry args={w>d?[1.7,.095]:[.095,1.7]}/><meshBasicMaterial color="#ffe0a2"/></mesh>)}
    </group>)}
    </StaticScenery>
    {(!parkOnly?[0,62]:[62]).map(x=><group key={x}><TrafficLight p={[x-4,0,6]}/>{Array.from({length:7},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[x-2.4+i*.8,.021,10]}><planeGeometry args={[.42,2.4]}/><meshBasicMaterial color={cream}/></mesh>)}</group>)}
    {!parkOnly&&<><group position={[0,0,3.8]}><Disc top={8} h={.04} c="#ffc497"/><Arch><Sign text={birthday.name+'’s Wonderland'} p={[-.24,4.25,.05]} width={5.1}/></Arch></group><WelcomeGate/><ExplorePortal x={-9} activate={()=>activate('explore-worlds')}/></>}
    <ExplorePortal x={53} activate={()=>activate('explore-worlds')}/>
    <ParkGate activate={()=>activate('gate')}/>{!parkOnly&&<AnimalGarden activate={activate}/>}<Wayfinding/>
    {people.filter(person=>!person.id.startsWith('dinner-')&&(!parkOnly||person.x>31)).map(person=><group key={person.id} onClick={event=>{event.stopPropagation();activate(person.id);}}>
      <Character actor={person} p={[person.x,0,person.z]} c={person.color} skin={person.skin}/>
    </group>)}
    {!parkOnly&&<group position={[31,0,10]} rotation={[0,Math.PI/2,0]}><Arch/><Sign p={[-1,3.58,0]} width={3.92} text="Rainbow Boulevard"/>
      {[-1,1].map(side=><Box key={side} p={[side*3.16,.44,0]} s={[.2,.78,8]} c="#fff4dc"/>)}</group>}
    {!parkOnly&&[32,35,38].map(x=><group key={x} position={[x,0,22]} rotation={[0,Math.PI/2,0]}><Arch/></group>)}
    {!parkOnly&&<group position={[10,0,15.3]}>
      <Sign p={[0,2.25,.3]} text="Toy Car Garage" width={3.8}/>
      <Box p={[0,.018,-2.6]} s={[8,.035,5]} c="#ffcc92"/>
    </group>}
    {emptyCars.filter(ec=>!pickedCars.includes(ec.id)&&(!parkOnly||ec.x>31)).map(ec=><group key={ec.id} position={[ec.x,.04,ec.z]} rotation={[0,ec.yaw,0]} onClick={e=>{e.stopPropagation();activate('empty-car:'+ec.id);}}>
      <Vehicle index={ec.vehicle}/>
    </group>)}
    {buildings.map(([x,z],i)=>!parkOnly||x>31?<Hut key={i} x={x} z={z} index={i} activate={activate}/>:null)}
    <HouseInterior activate={activate}/>
    <StaticScenery>{Array.from({length:40},(_,i)=>{
      const x=-32+(i*17.381)%126,z=i%2?-48.5:27.4;
      return parkOnly&&x<31?null:<Tree key={i} p={[x,0,z]} c={i%4===0?'#ff73bb':i%3===0?'#86d044':'#39b96a'} size={.73+(i%5)*.12}/>;
    })}
    </StaticScenery>
    {Array.from({length:35},(_,i)=>parkOnly&&(-30+i*3.55)<31?null:<group key={i} position={[i===8?-3.82:-30+i*3.55,0,i%2?6.47:14.32]}>
      <Tube a={[0,0,0]} b={[0,2.34,0]} r={.055} c="#975e62"/><Glow p={[0,2.43,0]} r={.17}/>
      {i%2===0&&<Tree p={[0,0,1.9]} size={.67} c={i%4===0?'#ff83ac':'#4cc265'}/>}
    </group>)}
    {Array.from({length:14},(_,i)=><Balloon key={i} p={[32+(i*3.213)%14,i%4,14+(i%3)*2]} c={point(i)} size={1+i%3*.31}/>)}
    {!parkOnly&&<StaticScenery>
      {[-1,1].flatMap(side=>Array.from({length:8},(_,i)=><group key={side+':'+i} position={[side*(3.4+(i%2)*.48),0,12-i*1.13]}>
        <Disc top={.42} h={.15} c="#eaa569"/><group scale={.67}><Flower c={point(i+3)}/></group>
      </group>))}
      {[-1,1].map(side=><group key={side}><Tree p={[side*5.1,0,7]} c={side<0?'#ff73bb':'#58cd45'} size={1.27}/><Tree p={[side*5.7,0,1]} c={side<0?'#58cd45':'#9365ef'} size={1.15}/></group>)}
    </StaticScenery>}
    {!parkOnly&&<><Lake/><SurprisePlaza activate={activate}/><Dinner activate={activate}/></>}<Castle/>
    {!parkOnly&&<group position={[15,0,-16]}>
      <Disc top={3.45} h={.27} c="#ffd632"/><Disc p={[0,.16,0]} top={3.21} h={.16} c="#ffb7d3"/>
      <group position={[cut?-.22:0,.23,0]} rotation={[0,cut?.22:0,0]} onClick={e=>{e.stopPropagation();activate('cake');}}><Cake large candles={st}/></group>
      {cut&&<group position={[2.47,.3,0]}><Cake candles={false}/></group>}
      <Sign p={[2.7,1.35,2.84]} text="Cake Pavilion" width={2.75}/>
    </group>}
    {!parkOnly&&<Cinema open={()=>activate('cinema')}/>}
    {places.filter(p=>rides.includes(p.id)).map(p=><Ride key={p.id} p={p} activate={()=>activate(p.id)}/>)}
    {discoveries.filter(d=>!parkOnly||d.world==='park').map(d=><DiscoveryModel key={d.id} d={d} activate={activate}/>)}
    {places.filter(p=>['balloons','parade','shops','boulevard'].includes(p.id)&&(!parkOnly||p.world==='park')).map(p=><group key={p.id} position={[p.x,0,p.z]}><Sign p={[0,2.45,1.3]} width={4.5} text={p.name}/><Disc top={1.19} h={.12} c="#ffc98e"/><Glow p={[0,.22,0]} r={.16}/></group>)}
    {(!parkOnly?[0,1,3]:[3]).map(i=><Traffic key={i} index={i}/>)}<Traffic index={0} parade/>
    {!parkOnly&&Array.from({length:6},(_,i)=><Pedestrian key={i} index={i}/>)}
    <group ref={vehicle} visible={false}>
      <group onClick={e=>{e.stopPropagation();activate('parked-car');}}><Vehicle index={index} active/></group>
      <group ref={driver} scale={.65} rotation={[0,Math.PI,0]}><Character mode="seated" c="#9365ef" skin="#c17a55"/></group>
      <spotLight ref={headlights} position={[0,.61,-1.35]} angle={.47} penumbra={.82} distance={11} intensity={0} color="#ffe1a6" target-position={[0,0,-7]}/>
    </group>
  </>;
}
