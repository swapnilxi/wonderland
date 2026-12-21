'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef, type RefObject } from 'react';
import * as T from 'three';
import {
 bootColorMap,
 gloveColorMap,
 resolveAvatar,
 scarfColorMap,
 type Avatar,
 type CharacterEmote,
} from './avatar';

type WardrobeCharacterProps={
 avatar:Avatar;
 walkSpeed?:RefObject<number>;
 emote?:CharacterEmote;
 driving?:boolean;
 seated?:boolean;
 jumpOffset?:RefObject<number>;
 scale?:number;
};

export function WardrobeCharacter({
 avatar,
 walkSpeed,
 emote='none',
 driving=false,
 seated=false,
 jumpOffset,
 scale=1,
}:WardrobeCharacterProps){
 const a=resolveAvatar(avatar);
 const bodyRef=useRef<T.Group>(null);
 const headRef=useRef<T.Group>(null);
 const leftArm=useRef<T.Group>(null);
 const rightArm=useRef<T.Group>(null);
 const leftLeg=useRef<T.Group>(null);
 const rightLeg=useRef<T.Group>(null);
 const wingL=useRef<T.Mesh>(null);
 const wingR=useRef<T.Mesh>(null);
 const auraRef=useRef<T.Group>(null);
 const phase=useRef(0);
 const smoothSpeed=useRef(0);

 const isSnowman=a.preset==='snowman';
 const isRoboCat=a.preset==='robo-cat';
 const isSanta=a.preset==='santa';
 const isMrsClaus=a.preset==='mrs-claus';
 const isElf=a.preset==='elf';
 const isReindeer=a.preset==='reindeer';
 const isCheekyKid=a.preset==='cheeky-kid';
 const isMizuka=a.preset==='mizuka';
 const isConductor=a.preset==='conductor';
 const isKnight=a.preset==='knight';
 const isAstronaut=a.preset==='astronaut';
 const isNinja=a.preset==='ninja';
 const isWizard=a.preset==='wizard';
 const isRobotHero=a.preset==='robot-hero';

 const coatColor=isMizuka&&a.outfit==='#ef4983'?'#f29eb4':a.outfit;
 const isSeated=seated||driving||emote==='sit';
 const bootColor=a.boots==='default'?(isSanta?'#2a2229':isCheekyKid?'#facc15':isMizuka?'#6b3c26':'#4b344d'):bootColorMap[a.boots];
 const gloveColor=a.gloves==='none'?(isSnowman?'#6f4e37':a.skin):gloveColorMap[a.gloves];
 const scarfColor=a.scarf==='none'?null:scarfColorMap[a.scarf];
 const faceColor=isSnowman?'#f2f7fc':isRoboCat?'#39bdf8':a.skin;
 const trimColor=a.outfitStyle==='santa-suit'||isSanta?'#fffaf0':a.outfitStyle==='elf-coat'||isElf?'#e63946':'#fff4e4';
 const skirtColor=a.outfit==='#39bdf8'?'#0284c7':'#c93b37';
 const shift=isSeated?-0.22:0;

 useFrame(({clock},dt)=>{
  if(!bodyRef.current||!leftArm.current||!rightArm.current||!leftLeg.current||!rightLeg.current)return;
  const t=clock.elapsedTime;
  const rawSpeed=driving||isSeated?0:(walkSpeed?.current??0);
  smoothSpeed.current=T.MathUtils.damp(smoothSpeed.current,rawSpeed,12,dt);
  const walkAmt=Math.min(1,smoothSpeed.current/5.2);
  const runAmt=Math.max(0,Math.min(1,(smoothSpeed.current-5.2)/3.5));

  if(walkAmt>.04){
   phase.current+=dt*(8.5+runAmt*5.5);
  }else{
   phase.current=T.MathUtils.damp(phase.current,Math.round(phase.current/Math.PI)*Math.PI,10,dt);
  }
  const s=Math.sin(phase.current);
  const jumpY=jumpOffset?.current??(emote==='jump'?Math.abs(Math.sin(t*5.5))*.42:0);
  const bob=emote==='dance'?Math.abs(Math.sin(t*7.5))*.14:(emote==='cheer'||emote==='laugh')?Math.abs(Math.sin(t*9))*.1:walkAmt>.04?Math.abs(s)*.055*(1+runAmt*.5):.016*Math.sin(t*2.4);

  bodyRef.current.position.y=bob+jumpY;
  bodyRef.current.rotation.x=T.MathUtils.damp(bodyRef.current.rotation.x,emote==='kneel'?.25:driving?.08:walkAmt*(.09+runAmt*.1),11,dt);
  bodyRef.current.rotation.y=emote==='dance'?Math.sin(t*4.5)*.4:walkAmt>.04?-s*.06*walkAmt:0;
  bodyRef.current.rotation.z=emote==='dance'?Math.sin(t*3.8)*.08:walkAmt>.04?s*.04*walkAmt:0;

  if(headRef.current){
   headRef.current.rotation.x=emote==='sip'?-.23:emote==='cheer'||emote==='laugh'?-.12+Math.sin(t*6)*.06:.03*Math.sin(t*2.2);
   headRef.current.rotation.z=emote==='wave'?Math.sin(t*5)*.08:emote==='dance'?Math.sin(t*4.5)*.1:0;
  }
  if(wingL.current&&wingR.current){
   const flap=.18+Math.sin(t*4.2)*.14;
   wingL.current.rotation.y=-.4-flap;
   wingR.current.rotation.y=.4+flap;
  }
  if(auraRef.current){
   auraRef.current.rotation.y=t*1.1;
  }

  if(emote==='kneel'){
   leftLeg.current.rotation.x=-.86;rightLeg.current.rotation.x=-.12;
   leftLeg.current.position.y=.35;rightLeg.current.position.y=.28;
  }else if(isSeated){
   leftLeg.current.rotation.x=-1.15;
   rightLeg.current.rotation.x=-1.15;
   leftLeg.current.position.y=.38;
   rightLeg.current.position.y=.38;
  }else{
   leftLeg.current.rotation.x=-s*(.7+runAmt*.3)*walkAmt;
   rightLeg.current.rotation.x=s*(.7+runAmt*.3)*walkAmt;
   leftLeg.current.position.y=.42+Math.max(0,-s)*.08*walkAmt;
   rightLeg.current.position.y=.42+Math.max(0,s)*.08*walkAmt;
  }

  if(driving){
   leftArm.current.rotation.set(-1.15,0,-.22);
   rightArm.current.rotation.set(-1.15,0,.22);
  }else if(emote==='wave'){
   leftArm.current.rotation.set(0,0,-.15);
   rightArm.current.rotation.set(-2.35,0,.4+Math.sin(t*11)*.45);
  }else if(emote==='sip'){
   leftArm.current.rotation.set(-.14,0,.10);
   rightArm.current.rotation.set(-1.35,-.22,.47);
  }else if(emote==='cheer'||emote==='jump'||emote==='laugh'){
   leftArm.current.rotation.set(-2.55,0,-.35+Math.sin(t*10)*.16);
   rightArm.current.rotation.set(-2.55,0,.35-Math.sin(t*10)*.16);
  }else if(emote==='dance'){
   leftArm.current.rotation.set(-.9+Math.sin(t*8)*.55,0,-.5+Math.cos(t*8)*.4);
   rightArm.current.rotation.set(-.9-Math.sin(t*8)*.55,0,.5-Math.cos(t*8)*.4);
  }else{
   leftArm.current.rotation.set(s*.65*walkAmt,0,-.14-walkAmt*.06);
   rightArm.current.rotation.set(a.handheld!=='none'?-.52:-s*.65*walkAmt,0,.14+walkAmt*.06);
  }
 });

 return <group scale={scale}>
  <group ref={bodyRef}>
   {/* Legs & Boots */}
   {!isSnowman&&[-.14,.14].map((x,i)=><group key={x} ref={node=>{if(i===0)leftLeg.current=node;else rightLeg.current=node;}} position={[x,isSeated?.38:.42,isSeated?.12:0]}>
    {isCheekyKid?<>
     {/* Sunny yellow cartoon shorts cuff + bare legs + white ankle socks */}
     <mesh position={[0,-.03,0]}><cylinderGeometry args={[.115,.125,.16,12]}/><meshStandardMaterial color="#facc15" roughness={.65}/></mesh>
     <mesh position={[0,-.17,0]}><capsuleGeometry args={[.068,.13,6,10]}/><meshStandardMaterial color={faceColor} roughness={.65}/></mesh>
     <mesh position={[0,-.27,0]}><cylinderGeometry args={[.076,.078,.08,10]}/><meshStandardMaterial color="#fffaf7" roughness={.85}/></mesh>
     <mesh position={[0,-.33,.045]}><boxGeometry args={[.16,.11,.24]}/><meshStandardMaterial color={a.boots==='gold'?'#facc15':bootColor} roughness={.45}/></mesh>
    </>:isMizuka?<>
     {/* Bare knees, crisp white calf socks & rounded brown Mary-Jane loafers */}
     <mesh position={[0,-.11,0]}><capsuleGeometry args={[.068,.13,6,10]}/><meshStandardMaterial color={faceColor} roughness={.62}/></mesh>
     <mesh position={[0,-.245,0]}><cylinderGeometry args={[.075,.072,.16,12]}/><meshStandardMaterial color="#f8f6f2" roughness={.85}/></mesh>
     <mesh position={[0,-.34,.04]} scale={[1,.76,1.15]}><sphereGeometry args={[.095,12,10]}/><meshStandardMaterial color="#6b3c26" roughness={.42}/></mesh>
     <mesh position={[0,-.36,.04]}><boxGeometry args={[.16,.04,.22]}/><meshStandardMaterial color="#422416" roughness={.7}/></mesh>
    </>:<>
     <mesh position={[0,-.15,0]}><capsuleGeometry args={[.085,.17,6,10]}/><meshStandardMaterial color={isSanta?'#b52332':isElf?'#2a9d8f':isRoboCat?'#39bdf8':'#2c334a'} roughness={.65}/></mesh>
     <mesh position={[0,-.32,.045]}><boxGeometry args={[.17,.14,.26]}/><meshStandardMaterial color={bootColor} roughness={.5}/></mesh>
     {a.boots==='frost'&&<mesh position={[0,-.4,.04]}><boxGeometry args={[.04,.04,.29]}/><meshStandardMaterial color="#e8f4fc" metalness={.85} roughness={.18}/></mesh>}
     {a.boots==='snow-red'&&<mesh position={[0,-.24,.02]}><cylinderGeometry args={[.105,.105,.055,10]}/><meshStandardMaterial color="#fffaf0" roughness={.9}/></mesh>}
    </>}
   </group>)}
   {isSnowman&&<group>
    <group ref={node=>{leftLeg.current=node;}}/>
    <group ref={node=>{rightLeg.current=node;}}/>
    <mesh position={[0,.34+shift,0]}><sphereGeometry args={[.37,16,14]}/><meshStandardMaterial color="#f2f7fc" roughness={.88}/></mesh>
   </group>}

   {/* Torso */}
   {isSnowman?<>
    <mesh position={[0,.74+shift,0]}><sphereGeometry args={[.29,16,14]}/><meshStandardMaterial color="#f6f9fd" roughness={.85}/></mesh>
    {[.66,.78,.89].map(y=><mesh key={y} position={[0,y+shift,.26]}><sphereGeometry args={[.035,8,8]}/><meshStandardMaterial color="#252830" roughness={.4}/></mesh>)}
   </>:isRoboCat?<>
    <mesh position={[0,.67+shift,0]}><sphereGeometry args={[.28,16,14]}/><meshStandardMaterial color="#39bdf8" roughness={.45}/></mesh>
    <mesh position={[0,.64+shift,.17]}><sphereGeometry args={[.19,14,12]}/><meshStandardMaterial color="#ffffff" roughness={.55}/></mesh>
    <mesh position={[0,.60+shift,.31]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.11,.11,.02,12,1,false,0,Math.PI]}/><meshStandardMaterial color="#e9f4ff"/></mesh>
    <mesh position={[0,.86+shift,.19]}><sphereGeometry args={[.065,10,10]}/><meshStandardMaterial color="#f4c95d" metalness={.7} roughness={.25}/></mesh>
   </>:isCheekyKid?<>
    {/* Classic bright red cartoon tee + sunny yellow shorts waistband */}
    <mesh position={[0,.67+shift,0]}><cylinderGeometry args={[.225,.26,.36,16]}/><meshStandardMaterial color={coatColor} roughness={.62}/></mesh>
    <mesh position={[0,.83+shift,0]}><torusGeometry args={[.135,.028,8,16]}/><meshStandardMaterial color="#991b22" roughness={.7}/></mesh>
    <mesh position={[0,.45+shift,0]}><cylinderGeometry args={[.265,.285,.16,16]}/><meshStandardMaterial color="#facc15" roughness={.62}/></mesh>
   </>:isMizuka?<>
    {/* Soft pink long-sleeve knit sweater with crisp ivory pointed Peter Pan collar & button */}
    <mesh position={[0,.73+shift,0]}><cylinderGeometry args={[.21,.245,.32,18]}/><meshStandardMaterial color={coatColor} roughness={.72}/></mesh>
    {/* Subtle vertical front placket + tiny button */}
    <mesh position={[0,.77+shift,.212]}><boxGeometry args={[.058,.18,.03]}/><meshStandardMaterial color="#e887a2" roughness={.7}/></mesh>
    <mesh position={[0,.815+shift,.228]}><sphereGeometry args={[.024,8,6]}/><meshStandardMaterial color="#f6c7d2" roughness={.4}/></mesh>
    {/* Ivory pointed double collar */}
    {[-1,1].map(side=><mesh key={'col'+side} position={[side*.105,.885+shift,.125]} rotation={[.45,side*-.22,side*-.48]} scale={[1,.42,.82]}>
     <coneGeometry args={[.12,.14,4]}/><meshStandardMaterial color="#fff8f0" roughness={.78}/>
    </mesh>)}
    <mesh position={[0,.89+shift,-.02]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.155,.028,8,18]}/><meshStandardMaterial color="#fff8f0" roughness={.8}/></mesh>
    {/* Pleated A-line skirt (warm crimson default, blue if outfit color is sky-blue!) */}
    <mesh position={[0,.48+shift,0]}><cylinderGeometry args={[.22,.36,.27,20]}/><meshStandardMaterial color={skirtColor} roughness={.76}/></mesh>
    {Array.from({length:8},(_,pi)=>{
     const pa=(pi/8)*Math.PI*2;
     return <mesh key={'pl'+pi} position={[Math.cos(pa)*.285,.475+shift,Math.sin(pa)*.285]} rotation={[Math.sin(pa)*-.26,0,Math.cos(pa)*.26]}>
      <boxGeometry args={[.075,.25,.055]}/><meshStandardMaterial color={skirtColor} roughness={.74}/>
     </mesh>;
    })}
   </>:isConductor?<>
    <mesh position={[0,.64+shift,0]}><cylinderGeometry args={[.23,.29,.46,16]}/><meshStandardMaterial color={coatColor} roughness={.55}/></mesh>
    {[-.08,.08].flatMap(bx=>[.56,.7,.82].map(by=><mesh key={bx+':'+by} position={[bx,by+shift,.26]}><sphereGeometry args={[.024,8,6]}/><meshStandardMaterial color="#f4c95d" metalness={.85} roughness={.2}/></mesh>))}
    <mesh position={[0,.52+shift,0]}><cylinderGeometry args={[.278,.288,.06,16]}/><meshStandardMaterial color="#f4c95d" metalness={.75}/></mesh>
   </>:isKnight?<>
    <mesh position={[0,.64+shift,0]}><cylinderGeometry args={[.24,.28,.44,14]}/><meshStandardMaterial color="#8ecae6" metalness={.72} roughness={.25}/></mesh>
    <mesh position={[0,.67+shift,.24]}><octahedronGeometry args={[.085]}/><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={.7}/></mesh>
    {[-.29,.29].map(sx=><mesh key={sx} position={[sx,.8+shift,0]}><sphereGeometry args={[.11,10,8]}/><meshStandardMaterial color="#bae6fd" metalness={.75} roughness={.22}/></mesh>)}
   </>:isAstronaut?<>
    <mesh position={[0,.64+shift,0]}><cylinderGeometry args={[.26,.29,.46,16]}/><meshStandardMaterial color="#f8fafc" roughness={.38}/></mesh>
    <mesh position={[0,.67+shift,.24]}><boxGeometry args={[.22,.16,.08]}/><meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={.45}/></mesh>
    <mesh position={[0,.86+shift,0]}><torusGeometry args={[.23,.038,8,18]}/><meshStandardMaterial color="#94a3b8" metalness={.7}/></mesh>
   </>:isRobotHero?<>
    <mesh position={[0,.64+shift,0]}><boxGeometry args={[.44,.44,.32]}/><meshStandardMaterial color={coatColor} metalness={.45} roughness={.35}/></mesh>
    <mesh position={[0,.66+shift,.17]}><boxGeometry args={[.24,.18,.04]}/><meshStandardMaterial color="#f4c95d" emissive="#f59e0b" emissiveIntensity={.5}/></mesh>
   </>:<>
    <mesh position={[0,.64+shift,0]}><cylinderGeometry args={[.22,isSanta?.31:.28,.44,16]}/><meshStandardMaterial color={coatColor} roughness={.65}/></mesh>
    {a.outfitStyle==='sweater'&&<mesh position={[0,.66+shift,0]}><cylinderGeometry args={[.255,.265,.09,16]}/><meshStandardMaterial color={trimColor} roughness={.85}/></mesh>}
    {(a.outfitStyle==='santa-suit'||a.outfitStyle==='jacket'||a.outfitStyle==='elf-coat'||isSanta)&&<>
     <mesh position={[0,.44+shift,0]}><cylinderGeometry args={[.29,.3,.075,16]}/><meshStandardMaterial color={trimColor} roughness={.92}/></mesh>
     <mesh position={[0,.64+shift,.235]}><boxGeometry args={[.07,.38,.05]}/><meshStandardMaterial color={trimColor} roughness={.9}/></mesh>
    </>}
    <mesh position={[0,.53+shift,0]}><cylinderGeometry args={[.275,.285,.07,16]}/><meshStandardMaterial color={isElf?'#3b2b20':'#232028'} roughness={.4}/></mesh>
    <mesh position={[0,.53+shift,.255]}><boxGeometry args={[.095,.085,.05]}/><meshStandardMaterial color="#f4c95d" metalness={.75} roughness={.22}/></mesh>
   </>}

   {/* Scarf */}
   {scarfColor&&<group position={[0,.86+shift,0]}>
    <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.21,.055,8,18]}/><meshStandardMaterial color={scarfColor} roughness={.85}/></mesh>
    {a.scarf==='peppermint'&&<mesh rotation={[Math.PI/2,0,.35]}><torusGeometry args={[.215,.022,6,18]}/><meshStandardMaterial color="#fffaf0"/></mesh>}
    <mesh position={[.14,-.13,.19]} rotation={[.12,0,-.15]}><boxGeometry args={[.095,.28,.045]}/><meshStandardMaterial color={scarfColor} roughness={.85}/></mesh>
   </group>}

   {/* Backpack */}
   {a.backpack!=='none'&&!isSeated&&<group position={[0,.67+shift,-.28]}>
    {a.backpack==='gift-sack'&&<><mesh><sphereGeometry args={[.22,12,10]}/><meshStandardMaterial color="#9e2a2b" roughness={.85}/></mesh><mesh position={[0,.2,0]}><cylinderGeometry args={[.08,.11,.1,8]}/><meshStandardMaterial color="#f4c95d"/></mesh></>}
    {a.backpack==='candy-pack'&&<><mesh><boxGeometry args={[.28,.32,.14]}/><meshStandardMaterial color="#ef4983" roughness={.55}/></mesh><mesh position={[.06,.18,0]}><cylinderGeometry args={[.04,.04,.18,8]}/><meshStandardMaterial color="#fffaf0"/></mesh></>}
    {a.backpack==='star-pack'&&<><mesh><boxGeometry args={[.28,.32,.14]}/><meshStandardMaterial color="#3d5a80" roughness={.5}/></mesh><mesh position={[0,0,-.09]} rotation={[0,0,Math.PI/4]}><octahedronGeometry args={[.1]}/><meshStandardMaterial color="#ffd166" emissive="#ffd166" emissiveIntensity={.4}/></mesh></>}
    {a.backpack==='lantern-pack'&&<><mesh><boxGeometry args={[.26,.28,.13]}/><meshStandardMaterial color="#5c3d2e" roughness={.7}/></mesh><mesh position={[0,-.02,-.1]}><sphereGeometry args={[.08,10,8]}/><meshStandardMaterial color="#ffe599" emissive="#ffb703" emissiveIntensity={.9}/></mesh></>}
   </group>}

   {/* Cape / Wings */}
   {a.cape==='winter-cloak'&&<group position={[0,.62+shift,-.22]}>
    <mesh rotation={[.18,0,0]}><boxGeometry args={[.48,.58,.08]}/><meshStandardMaterial color="#1e3a5f" roughness={.88}/></mesh>
    <mesh position={[0,.26,0]}><boxGeometry args={[.52,.1,.1]}/><meshStandardMaterial color="#eef5fb" roughness={.95}/></mesh>
   </group>}
   {a.cape==='santa-cape'&&<group position={[0,.62+shift,-.22]}>
    <mesh rotation={[.18,0,0]}><boxGeometry args={[.52,.6,.08]}/><meshStandardMaterial color="#b91c1c" roughness={.85}/></mesh>
    <mesh position={[0,-.28,-.04]}><boxGeometry args={[.56,.1,.1]}/><meshStandardMaterial color="#fffaf5" roughness={.95}/></mesh>
   </group>}
   {(a.cape==='angel-wings'||a.cape==='frost-wings')&&<group position={[0,.74+shift,-.22]}>
    <mesh ref={wingL} position={[-.28,.04,-.02]}>
     <boxGeometry args={[.46,.3,.05]}/><meshStandardMaterial color={a.cape==='frost-wings'?'#bae6fd':'#fffaf5'} emissive={a.cape==='frost-wings'?'#38bdf8':'#fde68a'} emissiveIntensity={.35} roughness={.35}/>
    </mesh>
    <mesh ref={wingR} position={[.28,.04,-.02]}>
     <boxGeometry args={[.46,.3,.05]}/><meshStandardMaterial color={a.cape==='frost-wings'?'#bae6fd':'#fffaf5'} emissive={a.cape==='frost-wings'?'#38bdf8':'#fde68a'} emissiveIntensity={.35} roughness={.35}/>
    </mesh>
   </group>}

   {/* Orbiting Magic Aura */}
   {a.aura!=='none'&&<group ref={auraRef} position={[0,.88+shift,0]}>
    {Array.from({length:6},(_,i)=>{
     const ang=(i/6)*Math.PI*2;
     const col=a.aura==='snowflakes'?'#e0f2fe':a.aura==='stars'?'#fde047':a.aura==='hearts'?'#f472b6':i%2?'#5eead4':'#c084fc';
     return <mesh key={i} position={[Math.cos(ang)*.68,Math.sin(i*1.9)*.28,Math.sin(ang)*.68]}>
      {a.aura==='stars'?<octahedronGeometry args={[.065]}/>:<sphereGeometry args={[.058,8,6]}/>}
      <meshBasicMaterial color={col}/>
     </mesh>;
    })}
   </group>}

   {/* Head */}
   <group ref={headRef} position={[0,1.22+shift,0]}>
    {isRobotHero?<group>
     <mesh><boxGeometry args={[.52,.44,.46]}/><meshStandardMaterial color={coatColor} metalness={.5} roughness={.32}/></mesh>
     <mesh position={[0,.02,.24]}><boxGeometry args={[.42,.26,.04]}/><meshStandardMaterial color="#0f172a"/></mesh>
     {[-.1,.1].map(ex=><mesh key={ex} position={[ex,.03,.265]}><boxGeometry args={[.1,.08,.02]}/><meshBasicMaterial color="#4ade80"/></mesh>)}
     <mesh position={[0,.32,0]}><cylinderGeometry args={[.02,.02,.22,6]}/><meshStandardMaterial color="#94a3b8" metalness={.8}/></mesh>
     <mesh position={[0,.44,0]}><sphereGeometry args={[.055,8,6]}/><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.1}/></mesh>
    </group>:<mesh scale={isCheekyKid?[1.12,1.02,1.02]:[1,1,1]}><sphereGeometry args={[isRoboCat?.33:isCheekyKid?.34:.31,18,16]}/><meshStandardMaterial color={faceColor} roughness={isSnowman?.85:.58}/></mesh>}
    {isAstronaut&&<mesh>
     <sphereGeometry args={[.39,20,16]}/><meshStandardMaterial color="#bae6fd" transparent opacity={.45} metalness={.5} roughness={.1}/>
    </mesh>}
    {isNinja&&<>
     <mesh position={[0,.05,0]}><sphereGeometry args={[.325,16,12]}/><meshStandardMaterial color="#1e293b" roughness={.8}/></mesh>
     <mesh position={[0,-.07,.16]}><boxGeometry args={[.46,.22,.26]}/><meshStandardMaterial color="#0f172a" roughness={.85}/></mesh>
     <mesh position={[0,.16,0]}><torusGeometry args={[.295,.032,6,18]}/><meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={.7}/></mesh>
    </>}
    {isConductor&&<group position={[0,.28,0]}>
     <mesh><cylinderGeometry args={[.33,.3,.14,16]}/><meshStandardMaterial color="#1e3a5f"/></mesh>
     <mesh position={[0,-.05,.24]}><boxGeometry args={[.36,.04,.18]}/><meshStandardMaterial color="#0f172a"/></mesh>
     <mesh position={[0,.04,.31]}><octahedronGeometry args={[.055]}/><meshStandardMaterial color="#fde047" metalness={.85}/></mesh>
    </group>}
    {isWizard&&<group position={[0,.27,0]}>
     <mesh><cylinderGeometry args={[.46,.46,.04,18]}/><meshStandardMaterial color="#4c1d95" roughness={.75}/></mesh>
     <mesh position={[0,.34,-.02]} rotation={[-.1,0,.06]}><coneGeometry args={[.29,.68,14]}/><meshStandardMaterial color="#5b21b6" roughness={.75}/></mesh>
     <mesh position={[.04,.67,-.08]}><octahedronGeometry args={[.085]}/><meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.2}/></mesh>
    </group>}
    {isKnight&&<group position={[0,.09,0]}>
     <mesh><sphereGeometry args={[.335,16,12,0,Math.PI*2,0,Math.PI*.55]}/><meshStandardMaterial color="#cbd5e1" metalness={.78} roughness={.2}/></mesh>
     <mesh position={[0,.28,-.02]}><boxGeometry args={[.08,.2,.38]}/><meshStandardMaterial color="#ef4444"/></mesh>
    </group>}
    {/* Plump cartoon cheeks, ears, thick expressive eyebrows & cheeky grin for Cheeky Kid */}
    {isCheekyKid&&<>
     {[-1,1].map(side=><group key={'ck'+side}>
      <mesh position={[side*.24,-.08,.12]} scale={[1.15,.95,.95]}><sphereGeometry args={[.135,14,12]}/><meshStandardMaterial color={faceColor} roughness={.58}/></mesh>
      <mesh position={[side*.36,-.01,-.01]} scale={[.65,1.05,.7]}><sphereGeometry args={[.085,10,8]}/><meshStandardMaterial color={faceColor} roughness={.6}/></mesh>
      {/* Signature bold thick playful eyebrows */}
      <mesh position={[side*.125,.135,.325]} rotation={[0,side*-.16,side*-.16]}>
       <boxGeometry args={[.155,.054,.042]}/><meshStandardMaterial color="#18121b" roughness={.75}/>
      </mesh>
     </group>)}
     {/* Cheeky curved smile */}
     <mesh position={[.02,-.135,.32]} rotation={[0,0,Math.PI+.12]}><torusGeometry args={[.07,.014,6,14,Math.PI]}/><meshStandardMaterial color="#5c2329"/></mesh>
    </>}
    {isRoboCat&&<>
     <mesh position={[0,-.04,.09]}><sphereGeometry args={[.26,16,12]}/><meshStandardMaterial color="#ffffff" roughness={.55}/></mesh>
     <mesh position={[0,.01,.325]}><sphereGeometry args={[.048,10,8]}/><meshStandardMaterial color="#e63946" roughness={.3}/></mesh>
     {[-1,1].map(side=>[.03,-.02,-.07].map((dy,k)=><mesh key={side+':'+k} position={[side*.18,dy,.23]} rotation={[0,side*-.35,side*dy*3]}><boxGeometry args={[.14,.012,.012]}/><meshStandardMaterial color="#232028"/></mesh>))}
    </>}
    {/* Cute rounded ears, scalloped bangs & sweet smile for Mizuka */}
    {isMizuka&&<>
     {[-1,1].map(side=><group key={'mz'+side}>
      <mesh position={[side*.31,-.015,-.02]} scale={[.58,1.0,.68]}><sphereGeometry args={[.09,10,8]}/><meshStandardMaterial color={faceColor} roughness={.56}/></mesh>
      {/* Delicate upper lash curve */}
      <mesh position={[side*.115,.11,.3]} rotation={[0,side*-.12,side*-.18]}>
       <boxGeometry args={[.115,.018,.02]}/><meshStandardMaterial color="#1d1822"/>
      </mesh>
     </group>)}
     {/* Soft warm smile */}
     <mesh position={[0,-.115,.295]} rotation={[0,0,Math.PI]}>
      <torusGeometry args={[.068,.014,6,14,Math.PI]}/><meshStandardMaterial color="#9e4d4d"/>
     </mesh>
     {/* Subtle cute nose */}
     <mesh position={[0,-.035,.325]} scale={[.85,.95,1.1]}><sphereGeometry args={[.032,8,6]}/><meshStandardMaterial color={faceColor} roughness={.52}/></mesh>
    </>}
    {/* Hair for humanoid presets */}
    {!isSnowman&&!isRoboCat&&!isRobotHero&&!isNinja&&!isAstronaut&&<>
     {isMizuka?<>
      {/* Glossy sculpted dark hair dome + signature 3-tuft scalloped bangs */}
      <mesh position={[0,.095,-.055]} scale={[1.05,.96,1.02]}><sphereGeometry args={[.325,18,14]}/><meshStandardMaterial color={a.hair} roughness={.68}/></mesh>
      {[-.14,0,.14].map((bx,bi)=>(
       <mesh key={'bg'+bi} position={[bx,.21-(bi===1?.02:0),.255-(Math.abs(bx)*.22)]} rotation={[.22,0,bi===0?.24:bi===2?-.24:0]} scale={[.95,1.18,.68]}>
        <coneGeometry args={[.115,.26,10]}/><meshStandardMaterial color={a.hair} roughness={.66}/>
       </mesh>
      ))}
      <mesh position={[-.24,.17,.14]} rotation={[.1,0,.38]} scale={[.85,1.05,.72]}>
       <sphereGeometry args={[.14,10,8]}/><meshStandardMaterial color={a.hair} roughness={.68}/>
      </mesh>
      <mesh position={[.24,.17,.14]} rotation={[.1,0,-.38]} scale={[.85,1.05,.72]}>
       <sphereGeometry args={[.14,10,8]}/><meshStandardMaterial color={a.hair} roughness={.68}/>
      </mesh>
     </>:isCheekyKid?<>
      {/* Cropped dark cartoon hair cap leaving forehead & thick brows visible */}
      <mesh position={[0,.165,-.065]} scale={[1.08,.78,.98]}><sphereGeometry args={[.33,16,12,0,Math.PI*2,0,Math.PI*.52]}/><meshStandardMaterial color={a.hair} roughness={.88}/></mesh>
      <mesh position={[0,.12,-.135]} scale={[1.08,.92,.88]}><sphereGeometry args={[.32,16,12]}/><meshStandardMaterial color={a.hair} roughness={.88}/></mesh>
     </>:<mesh position={[0,.08,-.05]}><sphereGeometry args={[.32,16,12]}/><meshStandardMaterial color={a.hair} roughness={.82}/></mesh>}
     {isMrsClaus&&<mesh position={[0,.1,-.32]}><sphereGeometry args={[.14,12,10]}/><meshStandardMaterial color={a.hair} roughness={.85}/></mesh>}
     {a.hairStyle==='ponytail'&&<mesh position={[0,.02,-.34]} rotation={[.4,0,0]}><capsuleGeometry args={[.09,.24,6,10]}/><meshStandardMaterial color={a.hair} roughness={.85}/></mesh>}
     {a.hairStyle==='pigtails'&&[-1,1].map(s=><group key={'pg'+s} position={[s*.28,-.1,-.14]} rotation={[.18,0,s*.82]}>
      {/* Small hair band + flared sculpted teardrop pigtail */}
      <mesh position={[0,.08,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.065,.02,6,12]}/><meshStandardMaterial color="#f29eb4" roughness={.6}/></mesh>
      <mesh position={[0,-.08,0]} scale={[.82,1.28,.75]}><sphereGeometry args={[.125,12,10]}/><meshStandardMaterial color={a.hair} roughness={.68}/></mesh>
      <mesh position={[s*.035,-.22,0]} rotation={[0,0,s*-.28]}><coneGeometry args={[.072,.2,8]}/><meshStandardMaterial color={a.hair} roughness={.68}/></mesh>
      <mesh position={[s*-.035,-.21,0]} rotation={[0,0,s*.24]}><coneGeometry args={[.058,.16,8]}/><meshStandardMaterial color={a.hair} roughness={.68}/></mesh>
     </group>)}
     {a.hairStyle==='bob'&&[-1,1].map(s=><mesh key={'bob'+s} position={[s*.28,-.06,-.04]}><capsuleGeometry args={[.09,.22,6,10]}/><meshStandardMaterial color={a.hair} roughness={.85}/></mesh>)}
     {a.hairStyle==='braids'&&[-1,1].map(s=><mesh key={'br'+s} position={[s*.3,-.12,.02]} rotation={[0,0,s*.16]}><capsuleGeometry args={[.058,.28,6,8]}/><meshStandardMaterial color={a.hair} roughness={.85}/></mesh>)}
     {a.hairStyle==='spiky'&&[-.14,0,.14].map((sx,k)=><mesh key={'sp'+k} position={[sx,.32,.02]} rotation={[.12,0,-sx*1.5]}><coneGeometry args={[.08,.22,6]}/><meshStandardMaterial color={a.hair} roughness={.8}/></mesh>)}
     {a.hairStyle==='curly'&&[[-.18,.26,-.02],[.18,.26,-.02],[0,.3,-.08],[-.26,.12,-.08],[.26,.12,-.08]].map(([cx,cy,cz],k)=><mesh key={'cu'+k} position={[cx,cy,cz]}><sphereGeometry args={[.13,10,8]}/><meshStandardMaterial color={a.hair} roughness={.9}/></mesh>)}
     {a.hairStyle==='side-part'&&<mesh position={[.1,.22,.16]} rotation={[0,0,-.35]}><boxGeometry args={[.26,.12,.18]}/><meshStandardMaterial color={a.hair} roughness={.82}/></mesh>}
     {isElf&&[-1,1].map(side=><mesh key={side} position={[side*.34,.02,0]} rotation={[0,0,side*-1.25]}><coneGeometry args={[.075,.2,8]}/><meshStandardMaterial color={faceColor}/></mesh>)}
    </>}
    {/* Santa Beard & Mustache */}
    {isSanta&&<group position={[0,-.13,.21]}>
     <mesh position={[0,-.03,0]} scale={[1.05,.92,.78]}><sphereGeometry args={[.2,14,12]}/><meshStandardMaterial color="#fffaf5" roughness={.95}/></mesh>
     <mesh position={[0,-.16,.02]} scale={[.85,.95,.65]}><coneGeometry args={[.16,.24,10]}/><meshStandardMaterial color="#fffaf5" roughness={.95}/></mesh>
     <mesh position={[-.08,.07,.11]} rotation={[0,0,.38]} scale={[1.2,.6,.7]}><sphereGeometry args={[.075,10,8]}/><meshStandardMaterial color="#ffffff"/></mesh>
     <mesh position={[.08,.07,.11]} rotation={[0,0,-.38]} scale={[1.2,.6,.7]}><sphereGeometry args={[.075,10,8]}/><meshStandardMaterial color="#ffffff"/></mesh>
     <mesh position={[0,.095,.15]}><sphereGeometry args={[.042,8,6]}/><meshStandardMaterial color="#f2a799"/></mesh>
    </group>}
    {/* Snowman carrot nose */}
    {isSnowman&&<mesh position={[0,-.02,.36]} rotation={[Math.PI/2,0,0]}><coneGeometry args={[.055,.26,10]}/><meshStandardMaterial color="#f77f00" roughness={.7}/></mesh>}
    {/* Reindeer snout & red nose */}
    {isReindeer&&<group position={[0,-.05,.27]}>
     <mesh><sphereGeometry args={[.14,12,10]}/><meshStandardMaterial color="#d4a373"/></mesh>
     <mesh position={[0,.03,.13]}><sphereGeometry args={[.058,10,10]}/><meshStandardMaterial color="#e63946" emissive="#e63946" emissiveIntensity={.7}/></mesh>
    </group>}
    {/* Eyes & Cheeks + Expressions */}
    {[-1,1].map(side=><group key={side}>
     {a.expression==='sleepy'||(a.expression==='wink'&&side===1)?(
      <mesh position={[side*(isCheekyKid?.12:.11),isCheekyKid?.05:.04,isCheekyKid?.31:.28]}><boxGeometry args={[.095,.02,.02]}/><meshStandardMaterial color="#1f1826"/></mesh>
     ):isMizuka?(<>
      {/* Expressive bright eyes: white sclera, warm dark brown iris, crisp dark pupil & dual catchlights */}
      <mesh position={[side*.118,.042,.268]} scale={[1.0,1.22,.55]}><sphereGeometry args={[.078,12,10]}/><meshStandardMaterial color="#ffffff" roughness={.18}/></mesh>
      <mesh position={[side*.118,.038,.296]} scale={[1.0,1.18,.55]}><sphereGeometry args={[.052,12,10]}/><meshStandardMaterial color="#4a2c1c" roughness={.14}/></mesh>
      <mesh position={[side*.118,.038,.314]} scale={[1.0,1.15,.5]}><sphereGeometry args={[.03,10,8]}/><meshBasicMaterial color="#160f12"/></mesh>
      <mesh position={[side*.134,.065,.326]}><sphereGeometry args={[.017,8,6]}/><meshBasicMaterial color="#ffffff"/></mesh>
      <mesh position={[side*.105,.018,.322]}><sphereGeometry args={[.009,6,6]}/><meshBasicMaterial color="#ffffff"/></mesh>
     </>):(<>
      <mesh position={[side*(isCheekyKid?.12:.11),isCheekyKid?.05:.04,isCheekyKid?.31:.275]} scale={a.expression==='surprised'?[1.2,1.35,1]:isCheekyKid?[1.1,1.2,1]:[1,1,1]}><sphereGeometry args={[isCheekyKid?.046:.044,10,8]}/><meshStandardMaterial color="#1f1826" roughness={.22}/></mesh>
      <mesh position={[side*(isCheekyKid?.132:.125),isCheekyKid?.072:.058,isCheekyKid?.348:.308]}><sphereGeometry args={[.015,8,6]}/><meshBasicMaterial color="#ffffff"/></mesh>
     </>)}
     {!isRoboCat&&!isSnowman&&<mesh position={[side*(isCheekyKid?.225:.185),isCheekyKid?-.06:-.045,isCheekyKid?.265:.23]} scale={a.expression==='blush'?1.4:1}><sphereGeometry args={[isCheekyKid?.052:.045,8,6]}/><meshStandardMaterial color={a.expression==='blush'?'#fb7185':'#ff859d'} transparent opacity={a.expression==='blush'?.88:isCheekyKid?.72:.65}/></mesh>}
    </group>)}
    {!isCheekyKid&&!isSanta&&a.expression==='grin'&&<mesh position={[0,-.105,.295]} rotation={[0,0,Math.PI]}><torusGeometry args={[.06,.014,6,12,Math.PI]}/><meshStandardMaterial color="#4a1d24"/></mesh>}
    {!isCheekyKid&&!isSanta&&a.expression==='surprised'&&<mesh position={[0,-.11,.3]}><sphereGeometry args={[.036,8,6]}/><meshStandardMaterial color="#4a1d24"/></mesh>}
    {/* Glasses */}
    {a.glasses!=='none'&&<group position={[0,.04,.308]}>
     {a.glasses==='ski'?<mesh><boxGeometry args={[.36,.12,.06]}/><meshStandardMaterial color="#ff9f43" metalness={.4} roughness={.2}/></mesh>:
     [-1,1].map(side=><mesh key={side} position={[side*.11,0,0]}>
      <torusGeometry args={[.062,.009,8,16]}/>
      <meshStandardMaterial color={a.glasses==='gold'||isSanta?'#f4c95d':a.glasses==='sunglasses'?'#1a1a2e':'#7c5a3c'} metalness={.72} roughness={.2}/>
     </mesh>)}
     {a.glasses!=='ski'&&<mesh><boxGeometry args={[.09,.011,.011]}/><meshStandardMaterial color={a.glasses==='gold'||isSanta?'#f4c95d':'#5c4033'}/></mesh>}
    </group>}
    {/* Hats */}
    {a.hat==='santa'&&<group position={[0,.24,0]}>
     <mesh><cylinderGeometry args={[.31,.33,.09,18]}/><meshStandardMaterial color="#fffaf5" roughness={.95}/></mesh>
     <mesh position={[0,.22,-.04]} rotation={[-.22,0,.15]}><coneGeometry args={[.26,.46,16]}/><meshStandardMaterial color="#c82333" roughness={.8}/></mesh>
     <mesh position={[.08,.44,-.14]}><sphereGeometry args={[.08,10,8]}/><meshStandardMaterial color="#fffaf5"/></mesh>
    </group>}
    {a.hat==='beanie'&&<group position={[0,.24,0]}>
     <mesh><sphereGeometry args={[.3,16,12,0,Math.PI*2,0,Math.PI*.55]}/><meshStandardMaterial color={scarfColor||'#e63946'} roughness={.88}/></mesh>
     <mesh position={[0,.31,0]}><sphereGeometry args={[.085,10,8]}/><meshStandardMaterial color="#fffaf5"/></mesh>
    </group>}
    {a.hat==='elf'&&<group position={[0,.25,0]}>
     <mesh><cylinderGeometry args={[.29,.31,.08,16]}/><meshStandardMaterial color="#e63946" roughness={.85}/></mesh>
     <mesh position={[0,.22,-.03]} rotation={[-.15,0,-.12]}><coneGeometry args={[.25,.48,14]}/><meshStandardMaterial color="#1e6f5c" roughness={.8}/></mesh>
     <mesh position={[-.06,.45,-.09]}><sphereGeometry args={[.065,10,8]}/><meshStandardMaterial color="#f4c95d" metalness={.65} roughness={.3}/></mesh>
    </group>}
    {a.hat==='top-hat'&&<group position={[0,.28,0]}>
     <mesh><cylinderGeometry args={[.34,.34,.04,18]}/><meshStandardMaterial color="#252830"/></mesh>
     <mesh position={[0,.19,0]}><cylinderGeometry args={[.22,.21,.36,16]}/><meshStandardMaterial color="#252830"/></mesh>
     <mesh position={[0,.06,0]}><cylinderGeometry args={[.225,.225,.07,16]}/><meshStandardMaterial color="#c82333"/></mesh>
    </group>}
    {a.hat==='earmuffs'&&<group>
     <mesh rotation={[0,0,0]}><torusGeometry args={[.32,.028,8,20,Math.PI]}/><meshStandardMaterial color="#d62839"/></mesh>
     {[-1,1].map(side=><mesh key={side} position={[side*.32,.02,0]}><sphereGeometry args={[.1,10,8]}/><meshStandardMaterial color="#fffaf5" roughness={.95}/></mesh>)}
    </group>}
    {a.hat==='antlers'&&<group position={[0,.26,0]}>
     {[-1,1].map(side=><group key={side} position={[side*.16,0,0]} rotation={[0,0,side*-.42]}>
      <mesh position={[0,.18,0]}><cylinderGeometry args={[.024,.034,.36,8]}/><meshStandardMaterial color="#6c4a32"/></mesh>
      <mesh position={[side*.09,.25,0]} rotation={[0,0,side*-.7]}><cylinderGeometry args={[.016,.024,.18,6]}/><meshStandardMaterial color="#6c4a32"/></mesh>
     </group>)}
    </group>}
    {a.hat==='cap'&&<group position={[0,.24,0]}>
     <mesh><cylinderGeometry args={[.29,.3,.13,14]}/><meshStandardMaterial color={coatColor}/></mesh>
     <mesh position={[0,-.05,.25]}><boxGeometry args={[.34,.035,.18]}/><meshStandardMaterial color={coatColor}/></mesh>
    </group>}
    {a.hat==='crown'&&<group position={[0,.29,0]}>
     <mesh><cylinderGeometry args={[.25,.23,.16,12]}/><meshStandardMaterial color="#f4c95d" metalness={.7} roughness={.25}/></mesh>
     <mesh position={[0,.11,0]}><sphereGeometry args={[.055,10,8]}/><meshStandardMaterial color="#e63946"/></mesh>
    </group>}
   </group>

   {/* Left Arm */}
   <group ref={leftArm} position={[-.29,.82+shift,0]}>
    {isSnowman?<mesh position={[-.12,-.12,0]} rotation={[0,0,.5]}><cylinderGeometry args={[.025,.032,.36,6]}/><meshStandardMaterial color="#6f4e37"/></mesh>:<>
     <mesh position={[-.03,-.13,0]}><capsuleGeometry args={[.075,.18,6,8]}/><meshStandardMaterial color={coatColor}/></mesh>
     <mesh position={[-.04,-.26,.02]}><sphereGeometry args={[.085,10,8]}/><meshStandardMaterial color={gloveColor}/></mesh>
    </>}
   </group>

   {/* Right Arm + Handheld Accessory */}
   <group ref={rightArm} position={[.29,.82+shift,0]}>
    {isSnowman?<mesh position={[.12,-.12,0]} rotation={[0,0,-.5]}><cylinderGeometry args={[.025,.032,.36,6]}/><meshStandardMaterial color="#6f4e37"/></mesh>:<>
     <mesh position={[.03,-.13,0]}><capsuleGeometry args={[.075,.18,6,8]}/><meshStandardMaterial color={coatColor}/></mesh>
     <mesh position={[.04,-.26,.02]}><sphereGeometry args={[.085,10,8]}/><meshStandardMaterial color={gloveColor}/></mesh>
    </>}
    {!driving&&a.handheld==='lantern'&&<group position={[.06,-.32,.14]}>
     <mesh><cylinderGeometry args={[.08,.07,.16,6]}/><meshStandardMaterial color="#ffe599" emissive="#ffb703" emissiveIntensity={1.1}/></mesh>
     <mesh position={[0,.09,0]}><coneGeometry args={[.1,.06,6]}/><meshStandardMaterial color="#3d342b"/></mesh>
    </group>}
    {!driving&&a.handheld==='candy-cane'&&<group position={[.06,-.24,.15]} rotation={[.5,0,0]}>
     <mesh><cylinderGeometry args={[.025,.025,.42,8]}/><meshStandardMaterial color="#e63946"/></mesh>
     <mesh position={[0,.21,.05]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.05,.024,8,12,Math.PI]}/><meshStandardMaterial color="#fffaf0"/></mesh>
    </group>}
    {!driving&&a.handheld==='gift-box'&&<group position={[.05,-.28,.2]}>
     <mesh><boxGeometry args={[.22,.22,.22]}/><meshStandardMaterial color="#e63946"/></mesh>
     <mesh><boxGeometry args={[.23,.05,.05]}/><meshStandardMaterial color="#ffd166"/></mesh>
     <mesh><boxGeometry args={[.05,.23,.05]}/><meshStandardMaterial color="#ffd166"/></mesh>
    </group>}
    {!driving&&a.handheld==='cocoa'&&<group position={[.05,-.27,.16]}>
     <mesh><cylinderGeometry args={[.075,.065,.14,12]}/><meshStandardMaterial color="#d62839"/></mesh>
     <mesh position={[0,.07,0]}><cylinderGeometry args={[.068,.068,.02,12]}/><meshStandardMaterial color="#fff8e8"/></mesh>
    </group>}
    {!driving&&a.handheld==='bell'&&<group position={[.05,-.27,.15]}>
     <mesh><coneGeometry args={[.09,.15,12]}/><meshStandardMaterial color="#f4c95d" metalness={.78} roughness={.22}/></mesh>
     <mesh position={[0,-.07,0]}><sphereGeometry args={[.03,8,6]}/><meshStandardMaterial color="#c9932c"/></mesh>
    </group>}
    {!driving&&a.handheld==='snowball'&&<mesh position={[.05,-.27,.16]}><sphereGeometry args={[.095,12,10]}/><meshStandardMaterial color="#f2f7fc" roughness={.9}/></mesh>}
   </group>
  </group>
 </group>;
}

export type PreviewBackdrop='cozy'|'aurora'|'frost'|'gold';
const previewBgColors:Record<PreviewBackdrop,string>={cozy:'#3b121c',aurora:'#0f1e38',frost:'#1e3a5f',gold:'#3b2814'};

/** Live rotating 3D preview widget for the global Character Wardrobe panel. */
export function CharacterPreview3D({avatar,emote='none',backdrop='cozy'}:{avatar:Avatar;emote?:CharacterEmote;backdrop?:PreviewBackdrop}){
 return <div className="cv-preview-canvas" aria-label="Live 3D character preview">
  <Canvas camera={{position:[0,1.28,3.88],fov:38}} dpr={[1,1.75]}>
   <color attach="background" args={[previewBgColors[backdrop]]}/>
   <ambientLight intensity={1.3}/>
   <directionalLight position={[2.5,4,3.5]} intensity={2.2} color="#fff6e6"/>
   <directionalLight position={[-3,2,-2]} intensity={.85} color="#fde68a"/>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.02,0]}>
    <circleGeometry args={[1.25,28]}/>
    <meshStandardMaterial color="#d9ecf5" roughness={.82}/>
   </mesh>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}>
    <ringGeometry args={[1.1,1.18,32]}/>
    <meshBasicMaterial color="#f4c95d" transparent opacity={.7}/>
   </mesh>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}>
    <circleGeometry args={[.62,20]}/>
    <meshBasicMaterial color="#0f172a" transparent opacity={.26}/>
   </mesh>
   <group position={[0,0,0]}>
    <WardrobeCharacter avatar={avatar} emote={emote}/>
   </group>
   <OrbitControls enablePan={false} minDistance={2.2} maxDistance={5.2} autoRotate autoRotateSpeed={1.6} target={[0,.98,0]} minPolarAngle={Math.PI*.25} maxPolarAngle={Math.PI*.52}/>
  </Canvas>
 </div>;
}
