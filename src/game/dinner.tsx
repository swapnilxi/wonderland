import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as T from 'three';
import { people, dinnerSeat, dinnerTable } from './actors';
import { Ball, Box, Cake, Character, Disc, Flower, Glow, Ring, Sign, Tube } from './models';
import { dinnerTables } from './navigation';
import { lastToast } from './effects';
import { DinnerFood } from './food';
import { useGame } from './state';

function Chair({color, empty=false}:{color:string;empty?:boolean}) {
  return <group>
    {[-.27,.27].flatMap(x=>[-.26,.26].map(z=><Tube key={x+':'+z} a={[x,.04,z]} b={[x,.49,z]} r={.044} c="#b77553"/>))}
    <Box p={[0,.44,0]} s={[.67,.17,.64]} c={color}/>
    <Box p={[0,.72,.292]} s={[.65,.62,.14]} c={color}/>
    <Box p={[0,.75,.37]} s={[.49,.43,.065]} c={empty?'#ffc677':'#ffe29d'}/>
  </group>;
}
function Glass() {
  return <>
    <Disc p={[0,.035,0]} top={.13} h={.045} c="#ffe4a2"/>
    <Disc p={[0,.115,0]} top={.045} h={.15} c="#ffe4a2"/>
    <Disc p={[0,.28,0]} top={.135} base={.07} h={.19} c="#ec699e"/>
    <Ring p={[0,.38,0]} r={.13} w={.016} flat c="#fff1c1"/>
  </>;
}

export function Dinner({activate}:{activate:(id:string)=>void}) {
  const dish=useGame(s=>s.dinnerDish);
  const eating=useGame(s=>s.chairs&&!!s.dinnerEatingAt);
  const empty = useRef<T.Group>(null);
  const toast = useRef<T.Group>(null);
  const host = people.find(person=>person.id==='dinner-left')!;
  const guest = people.find(person=>person.id==='dinner-right')!;
  useFrame(({ clock }, dt) => {
    if (empty.current) {
      const { near, chairs } = useGame.getState();
      empty.current.visible = near === 'dinner' && !chairs;
      empty.current.position.y = 1.24 + Math.sin(clock.elapsedTime * 4) * .1;
    }
    if (toast.current) {
      const on = performance.now() - lastToast.at < 1100;
      toast.current.position.y = T.MathUtils.damp(toast.current.position.y, on ? 1.43 : 1.08, 8, dt);
      toast.current.rotation.z = T.MathUtils.damp(toast.current.rotation.z, on ? -.24 : 0, 7, dt);
    }
  });
  return <>
    <mesh rotation={[-Math.PI/2,0,0]} position={[-15,.031,-16]}><circleGeometry args={[7.3,52]}/><meshStandardMaterial color="#f4bd96"/></mesh>
    <Sign text="Birthday Dinner" p={[-18.2,1.8,-11.25]} width={3.25}/>
    {dinnerTables.map(({x,z}, i) => <group key={x} position={[x,0,z]} onClick={event=>{if(i===0){event.stopPropagation();activate('dinner-food');}}}>
      <Disc p={[0,.51,0]} top={.17} base={.28} h={1.02} c="#b17a5c"/>
      <Disc p={[0,.9,0]} top={1.16} base={1.06} h={.32} c={i===0?'#ff6499':'#9f73e7'}/>
      <Disc p={[0,1.01,0]} top={1.2} h={.13} c="#fff5dd"/>
      <Ring p={[0,1.07,0]} r={1.104} w={.024} c="#f4bb6f" flat/>
      <group position={[-.45,1.075,-.36]} scale={.48}><Flower c="#ff73bb"/></group>
      <Disc p={[-.49,1.096,.38]} top={.245} h={.03} c="#f2d2ac"/>
      <Disc p={[.48,1.096,.42]} top={.249} h={.03} c="#fff2dc"/>
      <group position={[-.13,1.08,-.42]}><Disc top={.07} h={.21} c="#9d72e4"/><Glow p={[0,.153,0]} r={.054} c="#ffe98f"/></group>
      <group position={[.43,1.11,.37]} scale={i===0&&dish?1.2:.45} onClick={e=>{e.stopPropagation();activate('dinner-food');}}>{i===0&&dish?<DinnerFood dish={dish}/>:<Cake candles={false}/>}</group>
      <group position={[-.41,1.08,.11]} scale={.76} ref={i===0?toast:undefined} onClick={e=>{e.stopPropagation();activate('dinner-toast');}}><Glass/></group>
      <group position={[.52,1.08,-.35]} scale={.76} onClick={e=>{e.stopPropagation();activate('dinner-toast');}}><Glass/></group>
      {[-1,1].map(side=><group key={side} position={i===0?[side*.89,0,-1.18]:[side*1.47,0,-.31]} rotation={[0,i===0?Math.PI:-side*Math.PI/2,0]}><Chair color={side<0?'#f2aa60':'#f58fb5'}/></group>)}
    </group>)}
    <group position={[dinnerSeat.x,0,dinnerSeat.z]} onClick={e=>{e.stopPropagation();activate('dinner');}}>
      <Chair color="#e94573"/>
      <group ref={empty} position={[0,1.24,0]} visible={false}><Sign text="↓" p={[0,0,0]} width={.82} color="#fff1be" ink="#9f2260" font="bold 69px system-ui"/></group>
    </group>
    {eating&&<Character player mode="seated" p={[dinnerSeat.x,.33,dinnerSeat.z]} faced={Math.PI} c="#9365ef" skin="#c17a55"/>}
    {[host,guest].map((person,i)=><group key={person.id} onClick={e=>{e.stopPropagation();activate(person.id);}}>
      <Character actor={person} p={[person.x,.32,person.z]} faced={i===0?.18:-.18} c={person.color} skin={person.skin} mode="seated"/>
    </group>)}
    {dinnerTables.slice(1).flatMap(table=>[-1,1].map(i=><Character key={table.x+':'+i} p={[table.x+i*1.46,.33,table.z-.31]} c={i<0?'#38abdf':'#ff805f'} skin={i<0?'#a55d43':'#e29e75'} faced={i<0?1.16:-1.16} mode="seated"/>))}
    {[-5,5].map(x=><Tube key={x} a={[dinnerTable.x+x,0,-16.7]} b={[dinnerTable.x+x,3.7,-16.7]} r={.07} c="#a9634c"/>)}
    {Array.from({ length: 18 }, (_, i) => {
      const x = (i - 8.5) * .58;
      return <Glow key={i} p={[x+dinnerTable.x,2.93+(x/5)**2*.65,-16.7]} r={.091} c={i%3?'#ffdd8c':'#ff94d1'}/>;
    })}
  </>;
}

