import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import { useLayoutEffect,useRef } from 'react';
import * as T from 'three';
import { chime } from './audio';
import { birthday } from './config';
import { Penguin } from './garden';
import { Arch,Ball,Balloon,Box,Cake,Character,Disc,Flower,Glow,Ring,Sign,Tube } from './models';
import { tickSurprise,useGame } from './state';
import { surpriseGifts,surprisePlaza } from './surprise';
import { SurpriseEffects } from './surprise-effects';

const gold='#ffd154';
const cream='#fff1cd';
const red='#e33454';
const frosting=['#ff6fae','#9265e4','#47c0ec','#ffd55e'];

function GiftPackage({ color, lid }: { color:string;lid?:boolean }) {
  return <>
    <Box p={[0,lid?0:.48,0]} s={lid?[1.13,.22,1.12]:[1,.96,1]} c={color} r={.115}/>
    <Box p={[0,lid?0:.49,.505]} s={[.17,lid?.23:.99,.025]} c={gold} r={.009}/>
    <Box p={[.505,lid?0:.49,0]} s={[.025,lid?.23:.99,.18]} c={gold} r={.009}/>
  </>;
}
function Bow() {
  return <group position={[0,.17,0]}>
    {[-1,1].map(side=><group key={side} position={[side*.285,.13,0]} scale={[1.14,.69,.72]} rotation={[0,side*.68,side*.45]}>
      <Ring r={.25} w={.074} c={gold}/>
    </group>)}
    <Ball s={[.151,.12,.11]} c="#ffe199"/>
  </group>;
}
function Tower({x,z,height,color}:{x:number;z:number;height:number;color:string}) {
  return <group position={[x,0,z]}>
    <Disc p={[0,height/2,0]} top={.56} base={.64} h={height} c={color}/>
    <Disc p={[0,height-.07,0]} top={.67} h={.18} c={cream}/>
    <Disc p={[0,height+.57,0]} top={.06} base={.7} h={1.14} c={color==='#ff86ab'?'#8664d6':'#ff82ac'}/>
    <Glow p={[0,height+1.15,0]} r={.11} c={gold}/>
    <Box p={[0,height-.66,.55]} s={[.24,.47,.10]} c="#ffe9a0" r={.105}/>
    <Box p={[0,.17,0]} s={[1.32,.34,1.25]} c={cream} r={.14}/>
  </group>;
}
function Fountain({side}:{side:number}) {
  const water=useRef<T.Group>(null);
  useFrame(({clock})=>{
    if(water.current)water.current.rotation.y=clock.elapsedTime*.32;
  });
  return <group position={[side*4.75,.13,1.18]}>
    <Disc top={1.08} h={.25} c="#efae75"/>
    <Disc p={[0,.15,0]} top={.91} h={.08} c="#58d4e9"/>
    <Ring r={.94} w={.09} flat c={cream} p={[0,.2,0]}/>
    <Disc p={[0,.49,0]} top={.16} base={.28} h={.65} c="#fff3dc"/>
    <Ball p={[0,.88,0]} s={[.37,.20,.37]} c="#74ddf1"/>
    <group ref={water}>{Array.from({length:9},(_,i)=><Ball key={i} p={[Math.cos(i*.7)*(.25+i*.055),.42+(9-i)*.06,Math.sin(i*.7)*(.25+i*.055)]} s={[.061,.1,.06]} c={i%2?'#a6f7ff':'#ffe9ae'} lit/>)}</group>
  </group>;
}
function Guests() {
  const dancing=useRef<T.Group>(null);
  useFrame(({clock})=>{
    if(!dancing.current)return;
    const {surprise,giftShow,reduced}=useGame.getState();
    const now=performance.now();
    const parade=giftShow?.kind==='animals'&&now-giftShow.started<11000;
    const show=surprise&&now-surprise.started>4300;
    const t=clock.elapsedTime;
    dancing.current.children.forEach((guest,i)=>{
      const x=(i-2.5)*1.76;
      const a=i*Math.PI/3+(now-(giftShow?.started??now))*.00069;
      guest.position.set(parade?Math.sin(a)*5.25:x,
        (show||parade)&&!reduced?Math.abs(Math.sin(t*7+i*.44))*.25:0,
        parade?2.3+Math.cos(a)*2.35:2.2+(i%2)*.43);
      guest.rotation.y=parade?a+1.25:(show?.36*Math.sin(t*4+i*.48):0);
    });
  });
  return <group ref={dancing}>
    <Character rabbit c="#d761a4"/>
    <Character c="#34a5dc" skin="#a75d44" celebrationGesture="clap"/>
    <group>
      <Ball p={[0,.42,0]} s={[.41,.48,.32]} c="#303046"/>
      <Ball p={[0,.43,.215]} s={[.3,.37,.18]} c="#fff3df"/>
      <Ball p={[0,.97,.04]} s={[.39,.33,.31]} c="#fff7e5"/>
      {[-1,1].map(side=><group key={side}>
        <Ball p={[side*.28,1.2,.08]} s={[.136,.14,.11]} c="#353048"/>
        <Ball p={[side*.14,.99,.29]} s={[.104,.112,.062]} c="#3e3048"/>
        <Ball p={[side*.143,1.015,.339]} s={[.023,.031,.018]} c="#fff8e7"/>
      </group>)}
      <Ball p={[0,.907,.338]} s={[.061,.039,.049]} c="#3e3048"/>
    </group>
    <Character c="#e99940" skin="#de9879" celebrationGesture="clap"/>
    <Character rabbit c="#59bb81"/>
    <Character c="#946bdd" skin="#975e51" celebrationGesture="clap"/>
  </group>;
}

export function SurprisePlaza({activate}:{activate:(id:string)=>void}) {
  const titleInFront=useGame(state=>!!state.surprise&&!state.surprise.restoring);
  const packageBox=useRef<T.Group>(null);
  const lid=useRef<T.Group>(null);
  const ribbon=useRef<T.Group>(null);
  const cake=useRef<T.Group>(null);
  const castle=useRef<T.Group>(null);
  const tag=useRef<T.Group>(null);
  const greeting=useRef<T.Group>(null);
  const gifts=useRef<T.Group>(null);
  const aura=useRef<T.Group>(null);
  const animation=useRef<gsap.core.Timeline|null>(null);
  const last=useRef({started:-1,released:false});
  useLayoutEffect(()=>{
    const timeline=gsap.timeline({paused:true});
    timeline
      .to(ribbon.current.rotation,{z:1.38,y:.45,duration:1.45,ease:'power2.inOut'},1.15)
      .to(ribbon.current.position,{x:2.75,y:1.05,z:.18,duration:1.65,ease:'power2.inOut'},1.15)
      .to(ribbon.current.scale,{x:.04,y:.04,z:.04,duration:.38},2.48)
      .to(packageBox.current.rotation,{z:.036,repeat:7,yoyo:true,duration:.15,ease:'sine.inOut'},1.85)
      .to(packageBox.current.rotation,{z:0,duration:.22},3.05)
      .to(aura.current.scale,{x:1.9,y:1.9,z:1.9,duration:.9,ease:'power2.out'},2.52)
      .to(lid.current.position,{y:5.8,z:-1.1,duration:1.44,ease:'power3.inOut'},3.18)
      .to(lid.current.rotation,{x:-1.18,z:.15,duration:1.45,ease:'power2.inOut'},3.2)
      .to(lid.current.position,{x:2.45,y:1.08,z:-2.65,duration:1.28,ease:'power2.inOut'},4.56)
      .to(lid.current.scale,{x:.57,y:.57,z:.57,duration:1.28},4.56)
      .to(cake.current.position,{y:3.38,duration:2.12,ease:'power2.out'},3.85)
      .to(castle.current.scale,{x:1,y:1,z:1,duration:2.1,ease:'back.out(1.42)'},4.6)
      .to(greeting.current.scale,{x:1,y:1,z:1,duration:.97,ease:'back.out(1.28)'},5.9)
      .to(gifts.current.scale,{x:1,y:1,z:1,duration:1.08,ease:'back.out(1.45)'},8.6);
    animation.current=timeline;
    return()=>{timeline.kill();};
  },[]);
  useFrame(({camera,clock})=>{
    const now=performance.now();
    tickSurprise(now);
    const {surprise,surpriseOpened,reduced}=useGame.getState();
    const elapsed=surprise?(now-surprise.started)/1000:surpriseOpened?12:0;
    const progress=surprise?.restoring?Math.max(10,elapsed):elapsed;
    animation.current?.seek(progress,true);
    if(reduced&&packageBox.current)packageBox.current.rotation.z=0;
    if(tag.current){
      tag.current.visible=!surprise&&!surpriseOpened;
      tag.current.position.y=4.96+(reduced?0:.095*Math.sin(clock.elapsedTime*3));
    }
    if(greeting.current){
      greeting.current.quaternion.copy(camera.quaternion);
      greeting.current.visible=progress>=5.8;
    }
    if(cake.current)cake.current.visible=progress>=3.8;
    if(castle.current)castle.current.visible=progress>=4.6;
    if(gifts.current)gifts.current.visible=progress>=8.5;
    if(surprise){
      if(last.current.started!==surprise.started)last.current={started:surprise.started,released:false};
      if(elapsed>=3.45&&!last.current.released&&!surprise.restoring){
        last.current.released=true;
        chime('celebrate');
      }
    }
  });
  return <group position={[surprisePlaza.x,0,surprisePlaza.z]}>
    <mesh position={[0,.021,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[7.12,56]}/><meshStandardMaterial color="#f7ba90"/></mesh>
    <Ring p={[0,.05,0]} r={6.8} w={.075} c="#fff1bf" flat/>
    <group position={[0,0,-3.65]} scale={[1.48,1.48,1.2]}>
      <Arch/>
      {Array.from({length:15},(_,i)=>{
        const angle=Math.PI*i/14;
        return <Glow key={i} p={[Math.cos(angle)*3.09,.28+Math.sin(angle)*3.06,.14]} r={.085} c={i%2?'#ffe388':'#ff9ed0'}/>;
      })}
    </group>
    <Disc top={3.34} h={.16} p={[0,.12,0]} c="#fff0d2"/>
    <Disc top={3.12} h={.13} p={[0,.26,0]} c="#f8b86d"/>
    <group ref={aura} position={[0,.36,0]} scale={[1,1,1]}><Ring flat r={2.62} w={.045} c="#ffb342"/></group>
    <group ref={castle} visible={false} position={[0,.32,-.69]} scale={[0,0,0]}>
      <Tower x={-3.08} z={-.53} height={3.9} color="#ff86ab"/><Tower x={3.08} z={-.53} height={3.9} color="#73c6ef"/>
      <Tower x={-2.26} z={-1.37} height={4.97} color="#73c6ef"/><Tower x={2.26} z={-1.37} height={4.97} color="#ff86ab"/>
      <Box p={[0,1.43,-1.08]} s={[5.4,2.45,.46]} c="#f099af" r={.2}/>
    </group>
    <group ref={cake} visible={false} position={[0,0,0]}><Cake large c="#ff96bd" topper={false}/></group>
    <group ref={packageBox} onClick={event=>{event.stopPropagation();activate('surprise-open');}}>
      <Box p={[0,1.66,0]} s={[4.65,2.66,4.15]} c={red} r={.28}/>
      {[-1,1].map(side=><group key={side}>
        <Box p={[side*2.31,1.66,0]} s={[.085,2.95,.61]} c={gold} r={.04}/>
        <Box p={[0,1.66,side*2.064]} s={[.64,2.88,.08]} c={gold} r={.035}/>
      </group>)}
      <group ref={lid} position={[0,3.07,0]}><Box s={[4.96,.66,4.48]} c="#fa4c57" r={.23}/>
        <Box p={[0,.17,0]} s={[.65,.36,4.53]} c={gold} r={.045}/>
        <Box p={[0,.17,0]} s={[4.99,.36,.63]} c={gold} r={.045}/>
      </group>
      <group ref={ribbon} position={[0,3.56,0]}><group scale={3.4}><Bow/></group></group>
      <group ref={tag} position={[0,4.96,.58]}><Sign p={[0,0,0]} text="🎁 Welcome to the Party!|A Surprise for You · Tap to Open" width={5.8} color="#87254d" font="bold 62px Georgia"/></group>
    </group>
    <group ref={greeting} position={[0,7.02,.12]} scale={0}>
      <Sign p={[0,0,0]} text={'Welcome to '+birthday.name+'’s|Birthday Party! 🎁'} width={8.1} overlay={titleInFront} font="bold 72px Georgia" color="#a32f65" ink="#fff5cc"/>
      {[-1,1].map(side=><Glow key={side} p={[side*3.83,.05,.06]} r={.09}/>)}
    </group>
    <group ref={gifts} scale={0}>
      {surpriseGifts.map(gift=><group key={gift.id} position={[gift.x,.12,gift.z]} onClick={event=>{event.stopPropagation();activate('gift-'+gift.id);}}>
        <Disc top={.82} h={.2} c="#ffedba"/>
        <GiftPackage color={gift.color}/>
        <group position={[0,1,0]}><GiftPackage color={gift.color} lid/><Bow/></group>
        <Sign p={[0,1.67,.36]} width={1.9} text={gift.icon+' '+gift.name} color="#8c3760" font="bold 63px Georgia"/>
      </group>)}
    </group>
    <Fountain side={-1}/><Fountain side={1}/>
    {[-1,1].map(side=><group key={'balloons-'+side} position={[side*6.3,0,-2.15]}>
      {Array.from({length:4},(_,i)=><Balloon key={i} p={[(i-1.5)*.34,3.3+(i%2)*.62,.16*(i-1)]} c={frosting[(i+(side>0?1:0))%frosting.length]} size={.76}/>) }
    </group>)}
    {[-1,1].map(side=><group key={side} position={[side*5.55,0,-.4]} rotation={[0,side*.12,side*.12]}>
      <Tube a={[0,0,0]} b={[0,2.54,0]} r={.075} c={cream}/>
      <Ball p={[0,2.65,0]} s={[.58,.64,.25]} c={side<0?'#ff7fa7':'#8b6de3'}/>
      {[.16,.35,.49].map((radius,index)=><Ring key={radius} p={[0,2.65,.15+(.09-index*.027)]} r={radius} w={.027} c={cream}/>)}
    </group>)}
    {Array.from({length:12},(_,i)=>{
      const x=Math.cos(i*Math.PI/6)*6.24,z=Math.sin(i*Math.PI/6)*5.9;
      const color=frosting[i%4];
      return <group key={i} position={[x,0,z]}>
        <Glow p={[0,.16,0]} r={.082} c={i%2?gold:'#ff9ed1'}/>
        {i%2===0&&<><Flower c={color}/><Balloon p={[.14,.49,-.19]} c={color} size={.73}/></>}
      </group>;
    })}
    {[-1,1].flatMap(side=>Array.from({length:6},(_,i)=><Glow key={side+':'+i} p={[side*(1.16+i*.10),.06,5.53+i*.49]} r={.069} c={i%2?'#fff2a5':'#ffb1e0'}/>))}
    <Guests/>
    {[0,1,2].map(index=><Penguin key={index} index={index} aroundPlaza activate={()=>activate('gift-animals')}/>)}
    <SurpriseEffects/>
  </group>;
}
