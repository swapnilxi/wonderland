import { birthday } from './config';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as T from 'three';
import { Ball, Balloon, Box, Cake, Character, Disc, Flower, Glow, Ring, Sign, Tree, Tube, Vehicle } from './models';
import { animals } from './actors';
import { Animal, Penguin } from './garden';
import { burst } from './effects';
import { chime } from './audio';
import { useGame } from './state';

export const paradeActs=['Royal Birthday Float','Penguin Marching Band','Toy Soldiers','Magical Creatures','Animal Carnival','Toy Vehicle Parade','Birthday Dancers','Grand Birthday Cake'];
export const paradeClock={time:0,session:0};
export const paradeDuration=72;
export function paradeReaction(kind:'cheer'|'balloons'|'magic'='cheer'){
  const t=paradeClock.time;
  burst(0,2,0,kind==='magic'?'spark':'confetti');
  burst(-2,2,1,kind==='magic'?'heart':'confetti');
  useGame.setState({paradeEffect:performance.now(),paradeEffectKind:kind});
  chime(kind==='cheer'?'toast':'celebrate');
}

function Crown(){
 return <group position={[0,3.1,0]}>
  <Disc top={.8} h={.28} c="#ffd632"/>
  {[-1,0,1].map(x=><mesh key={x} position={[x*.5,.4,0]}><coneGeometry args={[.26,.7,5]}/><meshStandardMaterial color="#ffd632"/></mesh>)}
 </group>;
}
function Creature({unicorn=false}:{unicorn?:boolean}){
 return <group>
  <Ball p={[0,1,0]} s={[1,.5,.5]} c={unicorn?'#fff4dc':'#73dcbb'}/>
  <Ball p={[.8,1.65,0]} s={[.4,.6,.4]} c={unicorn?'#fff4dc':'#73dcbb'}/>
  {[-1,1].flatMap(x=>[-1,1].map(z=><Tube key={x+':'+z} a={[x*.6,.7,z*.3]} b={[x*.6,.15,z*.3]} r={.13} c="#b397e5"/>))}
  <mesh position={[.9,2.3,0]}><coneGeometry args={[.12,.8,7]}/><meshStandardMaterial color="#ffd632"/></mesh>
  {[-1,1].map(side=><Ball key={side} p={[-.1,1.4,side*.7]} s={[.7,.12,.8]} c={unicorn?'#f5b1e8':'#a591ed'}/>)}
  <Ball p={[1.1,1.8,.3]} s={[.06,.09,.04]} c="#362653"/>
 </group>;
}
function Drum({color='#ff5a7e'}:{color?:string}){
 return <group position={[.36,.82,0]}>
  <Disc top={.26} base={.26} h={.32} c={color}/>
  <Ring p={[0,.16,0]} r={.26} w={.03} c="#ffd632" flat/>
  <Ring p={[0,-.16,0]} r={.26} w={.03} c="#ffd632" flat/>
  <Disc p={[0,.165,0]} top={.24} h={.02} c="#fff6e6"/>
  <Tube a={[-.14,.42,-.12]} b={[.05,.18,-.04]} r={.018} c="#fff1c4"/>
  <Tube a={[-.14,.42,.12]} b={[.05,.18,.04]} r={.018} c="#fff1c4"/>
 </group>;
}
function Trumpet(){
 return <group position={[.32,1.12,.06]} rotation={[0,0,-Math.PI/2.2]}>
  <Tube a={[0,0,0]} b={[0,.34,0]} r={.025} c="#ffd632"/>
  <Disc p={[0,.38,0]} top={.11} base={.03} h={.14} c="#ffe37a"/>
 </group>;
}
function Cymbals(){
 return <group position={[.34,1.02,0]}>
  <Disc p={[0,.05,-.08]} top={.16} h={.02} c="#ffd632"/>
  <Disc p={[0,-.05,.08]} top={.16} h={.02} c="#ffe77a"/>
 </group>;
}
function Act({index}:{index:number}){
 if(index===0)return <>
  {/* Grand Royal Birthday Float */}
  <Box p={[0,.35,0]} s={[5.4,.62,2.7]} c="#9365ef"/>
  <Box p={[0,.68,0]} s={[5.55,.12,2.85]} c="#ffd632" r={.04}/>
  {[-1,1].map(x=><group key={x} position={[x*1.75,.7,0]}>
   <Disc top={.52} h={1.9} c="#ff93bd"/>
   <mesh position={[0,1.38,0]}><coneGeometry args={[.74,1.05,8]}/><meshStandardMaterial color="#39bdf8"/></mesh>
   <Balloon p={[0,2.1,0]} c={x<0?'#ffd632':'#ff73bb'} size={.72}/>
  </group>)}
  <Crown/>
  {[-.75,.75].map((x,i)=><Character key={'rider-'+i} p={[x,.68,0]} faced={Math.PI/2} c={i===0?'#ff73bb':'#39bdf8'} celebrationGesture="dance"/>)}
  <Sign text={'Happy Birthday, '+birthday.name+'!'} p={[0,1.25,1.45]} width={4.8}/>
  {/* Front Drumline (4 drummers marching forward along +X) */}
  {[-1.3,-.45,.45,1.3].map((z,i)=><group key={'drum-'+i} position={[3.6+(i%2)*.55,0,z]}>
   <Character mode="drum" faced={Math.PI/2} c={['#ff5a7e','#39bdf8','#ffd632','#9365ef'][i]} skin={i%2?'#dd986f':'#ae6643'}/>
   <Drum color={i%2?'#ff5a7e':'#39bdf8'}/>
  </group>)}
  {/* Brass & Cymbal Musicians flanking and leading the float */}
  {[-1.7,1.7].map((z,i)=><group key={'trumpet-'+i} position={[1.1,0,z]}>
   <Character mode="walk" faced={Math.PI/2} c={i===0?'#ff83ac':'#58cd45'}/>
   <Trumpet/>
  </group>)}
  {[-1.7,1.7].map((z,i)=><group key={'cymbal-'+i} position={[-1.4,0,z]}>
   <Character mode="drum" faced={Math.PI/2} c={i===0?'#f69b39':'#a454e8'}/>
   <Cymbals/>
  </group>)}
  {/* Rear Royal Banner Escorts marching along +X */}
  {[-.9,.9].map((z,i)=><group key={'escort-'+i} position={[-3.7,0,z]}>
   <Character mode="walk" faced={Math.PI/2} c={i===0?'#39bdf8':'#ff73bb'} rabbit={i===1}/>
   <Tube a={[.2,.7,.18]} b={[.2,2.2,.18]} r={.025} c="#ffd632"/>
   <Box p={[.2,2.05,.45]} s={[.04,.38,.55]} c={i===0?'#ff5a7e':'#ffd632'} r={.01}/>
  </group>)}
 </>;
 if(index===1)return <>{[0,1,2].map(i=><group key={i} position={[-2+i*2,0,0]}><Penguin index={i} midnight activate={()=>paradeReaction()}/><Disc p={[0,.7,.65]} top={.42} h={.45} c="#ffbf4a"/><Ring p={[0,1,.65]} r={.42} w={.04} c="#fff4dc" flat/></group>)}</>;
 if(index===2||index===6)return <>{Array.from({length:6},(_,i)=><Character key={i} p={[(i%3-1)*1.6,0,(Math.floor(i/3)-.5)*1.8]} faced={index===2?Math.PI/2:Math.PI/5} c={index===2?'#39bdf8':i%2?'#ff73bb':'#9365ef'} mode={index===2?'drum':'idle'}/>)}{index===2&&[-1.2,1.2].map((z,i)=><group key={'s-drum-'+i} position={[1.6,0,z-.9]}><Drum color="#ffd632"/></group>)}</>;
 if(index===3)return <><group position={[-1.7,0,0]}><Creature/></group><group position={[1.7,0,0]}><Creature unicorn/></group>{[-1,1].map(x=><group key={x} position={[x*2.6,2.6,-1]} scale={.5}><Character c="#ff73bb"/><Ball s={[.9,.6,.1]} c="#addefb"/></group>)}</>;
 if(index===4)return <>{[0,1,2,3].map(i=><group key={i} position={[(i-1.5)*1.6,0,0]}><Box p={[0,.25,0]} s={[1.3,.45,1.4]} c={['#ff73bb','#39bdf8','#ffd632','#9365ef'][i]}/><group position={[0,.5,0]} scale={.65}><group position={[-animals[[2,3,0,1][i]].x,0,-animals[[2,3,0,1][i]].z]}><Animal index={[2,3,0,1][i]} activate={()=>paradeReaction()}/></group></group></group>)}</>;
 if(index===5)return <>{[0,1,2].map(i=><group key={i} position={[(i-1)*2.5,0,0]} scale={.65} rotation={[0,Math.PI/2,0]}><Vehicle index={i+1}/></group>)}</>;
 return <><Box p={[0,.35,0]} s={[6,.6,3.4]} c="#9365ef"/><group position={[0,.7,0]}><Cake large/></group><Sign text={'Happy Birthday, '+birthday.name+'!'} p={[0,4.2,0]} width={6}/></>;
}
export function ParadeFireworks(){
 const particles=useRef<T.InstancedMesh>(null);
 const helper=useMemo(()=>new T.Object3D(),[]);
 const previous=useRef(-1);
 const colors=useMemo(()=>['#ffd67a','#ff9fda','#94dfff','#c3b3ff','#9ff6d5'].map(c=>new T.Color(c)),[]);
 useFrame(()=>{
  if(!particles.current)return;
  const game=useGame.getState();
  const t=game.joined&&!game.paradeView?(performance.now()-game.paradeAt)/1000:paradeClock.time;
  const finale=t>=60;
  const cycle=finale?2.5:4;
  const wave=Math.floor(t/cycle);
  if(previous.current!==wave){
   previous.current=wave;
   if(t>3&&!game.paradePaused)chime('firework');
  }
  let count=0;
  const bursts=game.reduced?2:5;
  for(let b=0;b<bursts;b++){
   const phase=((t+b*.61)%cycle)/cycle;
   const radius=phase*(finale?3:2.2);
   const cx=(b-2)*2.4;
   const cy=8+(b%3)*1.65;
   for(let i=0;i<48;i++){
    const angle=i*2.399963;
    const reach=radius*(.45+.55*(i%7)/6);
    const depth=Math.sin(i*2.399)*.35;
    helper.position.set(cx+Math.cos(angle)*reach,cy+Math.sin(angle)*reach-phase*phase*1.5,-11+depth);
    const size=(1-phase)*(.07+Math.sin(i*3)*.015);
    helper.scale.setScalar(Math.max(.008,size));
    helper.updateMatrix();
    particles.current.setMatrixAt(count,helper.matrix);
    particles.current.setColorAt(count,colors[(b+wave)%colors.length]);
    count++;
   }
  }
  particles.current.count=count;
  particles.current.instanceMatrix.needsUpdate=true;
  if(particles.current.instanceColor)particles.current.instanceColor.needsUpdate=true;
 });
 return <instancedMesh ref={particles} args={[undefined,undefined,240]} frustumCulled={false}>
  <sphereGeometry args={[1,5,4]}/><meshBasicMaterial toneMapped={false}/>
 </instancedMesh>;
}

function ParadeBackdrop(){
 return <group>
  <pointLight position={[0,6,5]} color="#ffe1b1" intensity={85} distance={28}/>
  <pointLight position={[-7,5,-4]} color="#c5a5ff" intensity={48} distance={22}/>
  <pointLight position={[7,5,-4]} color="#96e6ff" intensity={48} distance={22}/>
  <Ball p={[-6,12,-18]} s={[.9,.9,.9]} c="#ffedba" lit/>
  <group position={[0,0,-16]}>
   <Box p={[0,2.4,0]} s={[7,4.8,2.6]} c="#725bba"/>
   <Box p={[0,1.3,1.35]} s={[1.8,2.6,.16]} c="#eac683" r={.6}/>
   <Box p={[0,1.22,1.45]} s={[1.45,2.42,.12]} c="#342650" r={.5}/>
   {[-2.35,2.35].flatMap(x=>[1.7,3.3].map(y=><group key={x+':'+y}>
    <Box p={[x,y,1.4]} s={[.6,.9,.14]} c="#ffe3a0" r={.22}/>
    <Glow p={[x,y,1.55]} r={.13}/>
   </group>))}
   {[-3,-2,-1,0,1,2,3].map(x=><Box key={x} p={[x,4.85,1.1]} s={[.5,.65,.6]} c="#a891d7"/>)}
   {[-1,0,1].map((side,i)=><group key={side} position={[side*3.6,0,side===0?-1:0]}>
    <Disc p={[0,3,0]} top={side===0?1.2:.9} h={6} c={side===0?'#a887dc':'#759fd7'}/>
    <mesh position={[0,6.8,0]}><coneGeometry args={[1.4,2.4,8]}/><meshStandardMaterial color={side===0?'#d995d0':'#7767c0'}/></mesh>
    {[1.5,3,4.5].map(y=><Box key={y} p={[0,y,1]} s={[.42,.7,.12]} c="#ffda81" r={.16}/>)}
    <Glow p={[0,8.1,0]} r={.16}/>
   </group>)}
  </group>
  {[-1,1].map(side=><group key={side}>
    <group position={[side*6,0,-5]} scale={.72}>
      {['#ffb4d7','#bfa7ff','#8dd9f1'].map((c,i)=><Ring key={c} p={[0,.3,0]} r={2.4+i*.22} w={.11} c={c} half/>)}
      <Disc p={[-2.9,1.2,0]} top={.14} h={2.4} c="#ffda81"/><Disc p={[2.9,1.2,0]} top={.14} h={2.4} c="#ffda81"/>
    </group>
    {Array.from({length:14},(_,i)=><group key={i} position={[side*(4.7+i*.6),0,-4]}>
      <Flower c={i%2?'#ffb5df':'#ffe49a'}/><Glow p={[0,1.1,0]} r={.055}/>
    </group>)}
    {[-7,-11,-15].map((z,i)=><group key={z}>
      <Tube a={[side*8,0,z]} b={[side*8,5,z]} r={.07} c="#c39d74"/>
      <Ball p={[side*8,5,z]} s={[.25,.36,.25]} c="#ffe7ad" lit/>
    </group>)}
  </group>)}
  {Array.from({length:25},(_,i)=><Glow key={i} p={[(i-12)*.65,5.1+Math.pow((i-12)*.11,2),-8]} r={.075} c={i%3===0?'#ffaee3':'#ffdda0'}/>)}
  <ParadeFireworks/>
 </group>;
}

export function GrandParade(){
 const effects=useRef<T.Group>(null);
 const float=useRef<T.Group>(null);
 const time=useRef({session:-1,last:0,burst:0});
 const act=useGame(s=>s.paradeAct);
 useFrame(()=>{
  const state=useGame.getState();
  if(time.current.session!==state.paradeSession){
   time.current={session:state.paradeSession,last:0,burst:0};
  }
  const now=state.paradePaused?state.paradePausedAt:performance.now();
  paradeClock.time=state.paradeDone?72:Math.max(0,Math.min(paradeDuration,(now-state.paradeAt-state.paradePauseDuration)/1000));
  const t=paradeClock.time;
  const index=Math.min(7,Math.max(0,Math.floor((t-4)/8)));
  if(index!==state.paradeAct)useGame.setState({paradeAct:index});
  if(t>=72&&!state.paradeDone){useGame.setState({paradeDone:true});state.record('parade');}
  if(effects.current){
   const elapsed=(performance.now()-state.paradeEffect)/1000;
   effects.current.visible=state.paradeEffectKind==='balloons'&&elapsed<6;
   effects.current.position.y=elapsed*1.6;
  }
  if(float.current){
   const local=Math.max(0,t-4-index*8);
   const x=index===7?T.MathUtils.lerp(-14,0,T.MathUtils.smootherstep(local,0,3)):local<2?T.MathUtils.lerp(-15,0,T.MathUtils.smootherstep(local,0,2)):local>6?T.MathUtils.lerp(0,15,T.MathUtils.smootherstep(local,6,8)):Math.sin(local)*.25;
   float.current.position.set(x,t<4?-20:0,0);
   float.current.rotation.y=Math.sin(t*.6)*.05;
  }
  if(t>4&&!state.paradePaused&&t-time.current.burst>(index===7?.65:2)){
   time.current.burst=t;burst(Math.sin(t)*3,3,0,'confetti');
  }
 });
 return <group>
  <ParadeBackdrop/>
  <Box p={[0,-.25,0]} s={[100,.4,65]} c="#69c956"/>
  <Box p={[0,-.02,0]} s={[48,.08,7]} c="#ad9ecb"/>
  {[-1,1].map(side=><group key={side}>
   {Array.from({length:9},(_,i)=>i===4&&side===1?null:<group key={i} position={[(i-4)*4.4,0,side*5.5]}>
    <group scale={.7}><Character faced={side<0?0:Math.PI} c={i%2?'#ff73bb':'#39bdf8'}/></group>
    <Glow p={[0,2.3,0]} r={.13}/><Flower c={i%2?'#ffd632':'#ff73bb'}/>
    <Balloon p={[.7,.4,0]} c={i%2?'#9365ef':'#ff73bb'}/>
   </group>)}
   {[-16,-8,8,16].map(x=><Tree key={x} p={[x,0,side*10]} size={.85}/>)}
  </group>)}
  {[-18,18].map(x=><group key={x} position={[x,0,-2]}><Box p={[0,2,-6]} s={[4,4,3]} c="#ff93bd"/><Sign text={birthday.name+'’s Birthday'} p={[0,4.6,-4.4]} width={5}/></group>)}
  {act===7&&<group position={[0,0,-3.2]}>
    {[-4,-2,2,4].map((x,i)=><Character key={x} p={[x,0,0]} c={i%2?'#ff73bb':'#39bdf8'}/>)}
    <group position={[-5,0,1]} scale={.6}><Creature/></group>
    <group position={[5,0,1]} scale={.6}><Creature unicorn/></group>
  </group>}
  <group ref={effects} visible={false}>{Array.from({length:9},(_,i)=><Balloon key={i} p={[(i-4)*1.2,1,(i%3)-1]} c={['#ff73bb','#ffd632','#39bdf8'][i%3]}/>)}</group>
  <group ref={float} onClick={event=>{event.stopPropagation();paradeReaction('magic');}}><Act key={act} index={act}/></group>
 </group>;
}
