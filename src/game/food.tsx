import { Ball, Disc, Ring, Tube } from './models';
import type { DinnerDish } from './meals';

export function DinnerFood({dish}:{dish:DinnerDish}){
 return <group>
  <Disc top={.42} h={.05} c="#fff8e5"/>
  <Ring p={[0,.025,0]} r={.37} w={.025} c="#e4b561" flat/>
  {dish==='pizza'&&<group position={[0,.06,0]}>
   <Disc top={.34} h={.07} c="#dc9850"/><Disc p={[0,.045,0]} top={.29} h={.025} c="#f4d16a"/>
   {Array.from({length:5},(_,i)=><Ball key={i} p={[Math.cos(i*1.26)*.19,.07,Math.sin(i*1.26)*.19]} s={[.055,.016,.055]} c={i%2?'#58a858':'#e35a54'}/>)}
  </group>}
  {dish==='pasta'&&<>{Array.from({length:12},(_,i)=><Tube key={i} a={[(i%4-1.5)*.12,.08,Math.floor(i/4)*.12-.12]} b={[(i%4-1.5)*.12+.06,.13,Math.floor(i/4)*.12-.06]} r={.045} c={i%4===0?'#e96750':'#f4ca70'}/>)}</>}
  {dish==='cupcake'&&<><Disc p={[0,.16,0]} top={.23} base={.17} h={.25} c="#e9ab69"/><Ball p={[0,.33,0]} s={[.26,.13,.26]} c="#f5a3c2"/><Ball p={[0,.44,0]} s={[.16,.13,.16]} c="#fff2d7"/><Ball p={[0,.55,0]} s={[.055,.055,.055]} c="#ef5078"/></>}
  {dish==='sundae'&&<><Disc p={[0,.14,0]} top={.26} base={.13} h={.22} c="#a5dfe5"/>{[-1,1].map(side=><Ball key={side} p={[side*.1,.32,0]} s={[.16,.16,.16]} c={side<0?'#ffb4cc':'#fff0d0'}/>)}<Ball p={[0,.47,0]} s={[.055,.055,.055]} c="#e74d6c"/></>}
 </group>;
}
