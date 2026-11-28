import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as T from 'three';
import { Penguin } from './garden';
import { Ball,Character,Disc,Flower,Glow,Tree,Tube } from './models';
import { surprisePlaza } from './surprise';
import { useGame } from './state';

const flowers=['#ff82b1','#ffd454','#8ab9ff','#da9bff'];
const guests=[
  [-2.5,-.38,'#6bbde5','#b46d51'],[-1.29,.45,'#9365ef','#ce9063'],
  [0,-.78,'#e9a94e','#92634d'],[1.34,.35,'#da668f','#e8ac82'],[2.56,-.46,'#65c28b','#a3624e'],
] as const;

export function MidnightGarden(){
  const crowd=useRef<T.Group>(null);
  useFrame(({clock})=>{
    if(!crowd.current)return;
    const reduced=useGame.getState().reduced;
    const time=clock.elapsedTime;
    crowd.current.children.forEach((guest,i)=>{
      guest.position.y=reduced?0:Math.abs(Math.sin(time*6+i*.47))*.2;
      guest.rotation.y=reduced?0:Math.sin(time*2.9+i*.54)*.19;
    });
  });
  return <group position={[surprisePlaza.x,0,surprisePlaza.z]}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.063,0]}><circleGeometry args={[91,58]}/><meshStandardMaterial color="#41834b" roughness={.93}/></mesh>
    <Disc p={[0,-.012,0]} top={9.25} h={.075} n={48} c="#69a653"/>
    <Disc p={[0,.005,-.18]} top={4.85} h={.047} n={44} c="#78aa56"/>
    <pointLight color="#ffdc93" position={[2.7,5.4,3.5]} intensity={46} distance={14}/>
    <pointLight color="#ffb666" position={[-4.6,4,1.3]} intensity={28} distance={12}/>
    {[-1,1].map(side=><group key={side}>
      {[0,1,2].map(i=><Tree key={i} p={[side*(6.25+i*2.8),0,-4-i*3.45]} c={i%2?'#3f8c54':'#478949'} size={.88+i*.08}/>)}
      <Tube a={[side*5.1,0,-3.8]} b={[side*5.1,3.45,-3.8]} r={.069} c="#b89a6d"/>
      <Glow p={[side*5.1,3.45,-3.8]} c="#ffdda0" r={.14}/>
      {Array.from({length:9},(_,i)=><group key={i} position={[side*(3.9+(i%3)*.57),0,-2.3+i*.79]}>
        <group scale={.56+(i%2)*.13}><Flower c={flowers[i%4]}/></group>
        <Ball p={[0,.075,.13]} s={[.18,.14,.22]} c="#298451"/>
      </group>)}
    </group>)}
    {Array.from({length:19},(_,i)=>{
      const x=(i-9)*.57;
      return <Glow key={i} p={[x,2.51+x*x*.035,-3.8]} r={.066} c={i%3===0?'#ffb4ad':'#ffe39e'}/>;
    })}
    <group ref={crowd}>{guests.map(([x,z,color,skin],i)=><group key={x} position={[x,0,z]}>
      <Character c={color} skin={skin} celebrationGesture={i%2===0?'dance':'clap'}/>
    </group>)}</group>
    <Penguin index={0} midnight activate={()=>{}}/>
    <Penguin index={2} midnight activate={()=>{}}/>
    {[-1,1].flatMap(side=>Array.from({length:8},(_,i)=><Glow key={side+':'+i} p={[side*(1.28+i*.37),.064,2.35+i*.58]} r={.057} c={i%2?'#fff6bb':'#ffd889'}/>))}
  </group>;
}
