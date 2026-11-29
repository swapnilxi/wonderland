import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as T from 'three';
import { actorPositions, animals, animalActor, penguinPark, penguins, reactions, type Actor } from './actors';
import { Ball, Balloon, Box, Disc, Flower, Ring, Sign, Speech, Tube } from './models';
import { surprisePlaza } from './surprise';
import { environment, liveView, useGame } from './state';

const nearHorn = (actor: Actor, now: number) => {
  const { horn, hornX, hornZ } = useGame.getState();
  return horn > 0 && now - horn < 1500 && Math.hypot(actor.x - hornX, actor.z - hornZ) < 12;
};

export function Animal({ index, activate }: { index: number; activate: (id: string) => void }) {
  const animal = animals[index];
  const actor = animalActor(index);
  const model = useRef<T.Group>(null);
  const tail = useRef<T.Group>(null);
  const wing = useRef<T.Group>(null);
  const position = useRef<{x:number;z:number}>({ x: actor.x, z: actor.z });
  useEffect(() => {
    actorPositions.set(actor.id, position.current);
    return () => { actorPositions.delete(actor.id); };
  }, [actor.id]);
  useFrame(({clock}, dt) => {
    const m = model.current;
    if (!m || (liveView.x-actor.x)**2+(liveView.z-actor.z)**2>46**2) return;
    const t = clock.elapsedTime + index;
    if(useGame.getState().paradeView&&useGame.getState().paradePaused)return;
    const now = performance.now();
    const active = (reactions.get(actor.id) ?? 0) > now;
    const paradeAt=useGame.getState().paradeAt;
    const dancing = active || environment.celebration > .04 || nearHorn(actor, now) || paradeAt>0&&now-paradeAt<12000;
    const follow = active && index !== 7;
    const tx = follow ? T.MathUtils.clamp(liveView.x, 10, 18) : actor.x + (index===1 ? Math.sin(t) * .66 : 0);
    const tz = follow ? T.MathUtils.clamp(liveView.z + .85, -1, 7) : actor.z;
    m.position.x = T.MathUtils.damp(m.position.x, tx, 3, dt);
    m.position.z = T.MathUtils.damp(m.position.z, tz, 3, dt);
    m.position.y = index===7 ? 1.1+Math.sin(t*4)*.2 : index===6 ? .1 : dancing ? Math.abs(Math.sin(t*7))*.22 : index===0||index===8 ? Math.abs(Math.sin(t*2.8))*.075 : 0;
    m.rotation.y = dancing ? Math.sin(t*6)*.45 : index===1 ? Math.sin(t)*.9 : 0;
    if (tail.current) tail.current.rotation.y = Math.sin(t*(index===4?12:4))*.63;
    if (wing.current) wing.current.rotation.z = Math.sin(t*13)*.4;
    position.current.x = m.position.x;
    position.current.z = m.position.z;
  });
  return <group ref={model} position={[actor.x,0,actor.z]} onClick={e=>{e.stopPropagation();activate(actor.id);}}>
    <group scale={index===6?.55:index===7?.59:1}>
      <Ball p={[0,.35,-.1]} s={[.36,.31,index===3?.55:.42]} c={animal.fur}/>
      <Ball p={[0,.58,.26]} s={[.32,.29,.29]} c={animal.fur}/>
      {[-1,1].map(i=><group key={i}>
        {index!==6&&index!==7&&<Ball p={[i*.21,index===0?.97:.78,.22]} s={[.11,index===0?.28:index===4?.21:.12,.09]} c={animal.ears}/>}
        {index===2&&<Ball p={[i*.13,.62,.495]} s={[.1,.091,.046]} c={animal.ears}/>}
        <Ball p={[i*.13,.62,.53]} s={[.036,.045,.022]} c={index===2?'#fff4dc':'#352641'}/>
        <Ball p={[i*.26,.12,.1]} s={[.12,.11,.19]} c={index===2?animal.ears:animal.fur}/>
      </group>)}
      {index===7&&<group ref={wing}><Ball p={[-.33,.36,-.08]} s={[.25,.09,.12]} c="#1da3de"/><Ball p={[.33,.36,-.08]} s={[.25,.09,.12]} c="#1da3de"/></group>}
      <Ball p={[0,.49,.53]} s={[index>5?.16:.096,.057,.069]} c={index>5?'#ff943d':'#704253'}/>
      <group ref={tail} position={[0,.39,-.44]}><Ball p={[0,.08,-.13]} s={[.10,index===1?.36:.11,.17]} c={animal.ears}/></group>
    </group>
    <Speech actor={actor} y={index===7?.93:1.35}/>
  </group>;
}

export function Penguin({ index, activate, aroundPlaza=false, midnight=false }: { index: number; activate: (id: string) => void; aroundPlaza?: boolean; midnight?:boolean }) {
  const actor=midnight?{...penguins[index],id:'sky-penguin-'+index,x:index===0?-3.15:3.15,z:1.15}:aroundPlaza?{...penguins[index],id:'plaza-penguin-'+index,x:-2.65+index*2.6,z:3.5}:penguins[index];
  const model = useRef<T.Group>(null);
  const body = useRef<T.Group>(null);
  const flippers = useRef<T.Group[]>([]);
  const feet = useRef<T.Group[]>([]);
  const position = useRef<{x:number;z:number}>({ x: actor.x, z: actor.z });
  useEffect(() => {
    if(aroundPlaza||midnight)return;
    actorPositions.set(actor.id, position.current);
    return () => { actorPositions.delete(actor.id); };
  }, [actor.id,aroundPlaza,midnight]);
  useFrame(({clock}, dt) => {
    const root = model.current;
    const worldX=aroundPlaza?actor.x+surprisePlaza.x:actor.x;
    const worldZ=aroundPlaza?actor.z+surprisePlaza.z:actor.z;
    if(!root||!body.current||!midnight&&(liveView.x-worldX)**2+(liveView.z-worldZ)**2>46**2)return;
    if(useGame.getState().paradeView&&useGame.getState().paradePaused)return;
    const now = performance.now();
    const greeted = (reactions.get(actor.id) ?? 0) > now;
    const { audioOn, reduced, show, surprise, giftShow } = useGame.getState();
    const t = clock.elapsedTime + index * .9;
    const sliding = !greeted && !reduced && index===1 && t % 8.5 > 5.4;
    const parade=aroundPlaza&&giftShow?.kind==='animals'&&now-giftShow.started<11000;
    const party=midnight||aroundPlaza&&surprise&&now-surprise.started>4100;
    const danceAngle=(now-(giftShow?.started??now))*.00076+index*.78;
    const paradeAt=useGame.getState().paradeAt;
    const dancing = party || parade || greeted || nearHorn(actor, now) || paradeAt>0&&now-paradeAt<12000 || !!show && environment.celebration>.04 || audioOn && index!==1 && t%7<1.3;
    const following = greeted && index===0 && Math.hypot(liveView.x-actor.x,liveView.z-actor.z) < 4;
    const goalX = parade?Math.sin(danceAngle)*4.65:following ? T.MathUtils.clamp(liveView.x + .78, 15.8, 20.2) : actor.x + Math.cos(t * 1.27) * (sliding ? 1.05 : .32);
    const goalZ = parade?3.2+Math.cos(danceAngle)*1.92:following ? T.MathUtils.clamp(liveView.z - .9, 3.4, 8.1) : actor.z + Math.sin(t * 1.27) * (sliding ? .71 : .27);
    root.position.x = T.MathUtils.damp(root.position.x, goalX, 3.9, dt);
    root.position.z = T.MathUtils.damp(root.position.z, goalZ, 3.9, dt);
    root.position.y = .09 + (dancing && !reduced ? Math.abs(Math.sin(t*11))*.12 : 0);
    position.current.x = root.position.x;
    position.current.z = root.position.z;
    const angle = parade?danceAngle+1.57:party?Math.sin(t*4)*.48:greeted ? Math.atan2(liveView.x-root.position.x, liveView.z-root.position.z) : sliding ? -t*1.27 : Math.sin(t*1.27)*.65;
    root.rotation.y += Math.atan2(Math.sin(angle-root.rotation.y), Math.cos(angle-root.rotation.y)) * Math.min(1, dt*9);
    body.current.rotation.x = T.MathUtils.damp(body.current.rotation.x, sliding ? .75 : 0, 7, dt);
    body.current.position.y = T.MathUtils.damp(body.current.position.y, sliding ? -.22 : 0, 7, dt);
    body.current.rotation.z = reduced ? 0 : Math.sin(t*(dancing?10:7))*(dancing?.19:.095);
    flippers.current.forEach((flipper,i)=>{
      flipper.rotation.z = (i===0?-1:1) * (dancing ? .74+.48*Math.sin(t*12+i) : .19+.11*Math.sin(t*6));
    });
    feet.current.forEach((foot,i)=>{
      foot.position.y = .045 + (sliding ? .046 : Math.max(0,Math.sin(t*8+i*Math.PI))*.067);
    });
  });

  return <group ref={model} position={[actor.x,.09,actor.z]} onClick={e=>{e.stopPropagation();activate(actor.id);}}>
    <group ref={body}>
      <Ball p={[0,.46,0]} s={[.413,.47,.34]} c="#21354d"/>
      <Ball p={[0,.414,.258]} s={[.311,.342,.144]} c="#fff6de"/>
      <Ball p={[0,.89,.02]} s={[.356,.346,.315]} c="#263950"/>
      <Ring p={[0,.726,.033]} r={.247} w={.065} flat c={actor.color}/>
      <Box p={[.18,.625,.258]} s={[.126,.22,.07]} c={actor.color} r={.027}/>
      {[-1,1].map((side,i)=><group key={side}>
        <Ball p={[side*.113,.902,.283]} s={[.118,.142,.054]} c="#fff6e4"/>
        <Ball p={[side*.109,.928,.33]} s={[.041,.058,.029]} c="#202440"/>
        <Ball p={[side*.108-.013,.95,.356]} s={[.013,.015,.008]} c="#fff5d2"/>
        <Ball p={[side*.235,.823,.268]} s={[.046,.026,.022]} c="#ff8ca8"/>
        <group ref={node=>{if(node)flippers.current[i]=node;}} position={[side*.34,.606,.005]}>
          <Ball p={[side*.062,-.153,0]} s={[.096,.239,.085]} c="#223a57"/>
        </group>
        <group ref={node=>{if(node)feet.current[i]=node;}} position={[side*.163,.045,.12]}><Ball s={[.122,.074,.17]} c="#ff9d36"/></group>
      </group>)}
      <Ball p={[0,.842,.371]} s={[.101,.052,.123]} c="#ff9d36"/>
    </group>
    {!aroundPlaza&&!midnight&&<Speech actor={actor} y={1.45}/>}
  </group>;
}

export function AnimalGarden({activate}:{activate:(id:string)=>void}) {
  return <>
    <group position={[14,0,1.7]}>
      <group scale={[2.05,1,1.55]}><Disc p={[0,.041,0]} top={1} h={.08} c="#ffa65d"/><Disc p={[0,.087,0]} top={.895} h={.06} c="#37c8ec"/></group>
      <Box p={[0,.2,.2]} s={[.61,.16,2.55]} c="#ff943d"/>
      {[-.37,.37].map(x=><Tube key={x} a={[x,.47,-.94]} b={[x,.47,1.31]} r={.041} c="#fff4dc"/>)}
      {Array.from({length:6},(_,i)=><group key={i} position={[-3.5+i*1.1,0,5.7]} scale={.65}><Flower c={['#ff414d','#9365ef','#ff73bb','#ffd632'][i%4]}/></group>)}
    </group>
    <group position={[penguinPark.x,0,penguinPark.z]}>
      <group scale={[1.16,1,1]}><Disc p={[0,.036,0]} top={2.87} h={.10} c="#508ed6"/><Disc p={[0,.082,0]} top={2.71} h={.096} c="#a2f1f6"/></group>
      <Ring p={[0,.134,0]} r={1.81} w={.033} c="#e5ffff" flat/>
      <Ball p={[1.39,.12,-.81]} s={[.47,.27,.5]} c="#fff9f0"/>
      <Ball p={[1.71,.12,-1.1]} s={[.32,.35,.38]} c="#fff9f0"/>
      <Ball p={[-1.3,.12,-1.65]} s={[.41,.25,.54]} c="#fff9f0"/>
      <Balloon p={[2.21,.04,-1]} c="#ff849f" size={.74}/>
      <Balloon p={[-2.26,.05,-1.33]} c="#ffcd57" size={.82}/>
      <Sign text="Penguin Playground" p={[0,1.91,-2.45]} width={2.74} color="#59368d" />
      {[-1.25,1.25].map(x=><Tube key={x} a={[x,.05,-2.45]} b={[x,1.91,-2.45]} r={.06} c="#8e69db"/>)}
    </group>
    {animals.map((animal,i)=><Animal index={i} key={animal.name} activate={activate}/>)}
    {penguins.map((penguin,i)=><Penguin key={penguin.id} index={i} activate={activate}/>)}
  </>;
}
