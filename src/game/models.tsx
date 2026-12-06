import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useMemo, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import * as T from 'three';
import { dinnerMenu, eatingDuration } from './meals';
import { birthday, birthdayText, vehicles } from './config';
import { reactions, type Actor } from './actors';
import { car, environment, liveView, useGame } from './state';

type P = [number,number,number];
const ballGeometry = new T.SphereGeometry(1, 14, 10);
const lightGeometry = new T.SphereGeometry(1, 8, 6);
export function Ball({p=[0,0,0],s=[1,1,1],c,lit=false}:{p?:P;s?:P;c:string;lit?:boolean}) {
  return <mesh position={p} scale={s} geometry={ballGeometry}>{lit?<meshBasicMaterial color={c}/>:<meshStandardMaterial color={c} roughness={0.65}/>}</mesh>;
}
export function Box({p=[0,0,0],s,c,r=0.12}:{p?:P;s:P;c:string;r?:number}) {
  return <RoundedBox position={p} args={s} radius={r} smoothness={1} steps={1}><meshStandardMaterial color={c} roughness={0.53}/></RoundedBox>;
}
export function Tube({a,b,r,c}:{a:P;b:P;r:number;c:string}) {
  const direction=new T.Vector3(...b).sub(new T.Vector3(...a));
  const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.clone().normalize());
  return <mesh position={a.map((v,i)=>(v+b[i])/2) as P} quaternion={rotation}><cylinderGeometry args={[r,r,direction.length(),8]}/><meshStandardMaterial color={c}/></mesh>;
}
export function Disc({p=[0,0,0],top,base=top,h,c,n=24}:{p?:P;top:number;base?:number;h:number;c:string;n?:number}) {
  return <mesh position={p}><cylinderGeometry args={[top,base,h,n]}/><meshStandardMaterial color={c}/></mesh>;
}
export function Ring({p=[0,0,0],r,w,c,flat=false,half=false}:{p?:P;r:number;w:number;c:string;flat?:boolean;half?:boolean}) {
  return <mesh position={p} rotation={[flat?Math.PI/2:0,0,0]}><torusGeometry args={[r,w,8,48,half?Math.PI:Math.PI*2]}/><meshStandardMaterial color={c}/></mesh>;
}
export function Sign({text,p,width=5,color='#a52c63', ink='#fff4dc', font='bold 46px Georgia',fadeNear=0,overlay=false,navigation=false}:{text:string;p:P;width?:number;color?:string;ink?:string;font?:string;fadeNear?:number;overlay?:boolean;navigation?:boolean}) {
  const group=useRef<T.Group>(null);
  const panels=useRef<T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]>([]);
  const location=useRef<T.Vector3|null>(null);
  useFrame(({camera},dt)=>{
    if((!fadeNear&&!navigation)||!group.current)return;
    location.current??=new T.Vector3();
    const distance=group.current.getWorldPosition(location.current).distanceTo(camera.position);
    const nearFade=fadeNear?.14+.86*T.MathUtils.smoothstep(distance,fadeNear*.37,fadeNear):1;
    const farFade=navigation?1-T.MathUtils.smoothstep(distance,31,47):1;
    if(navigation)group.current.scale.setScalar(1+T.MathUtils.smoothstep(distance,10,26)*.23);
    for(const panel of panels.current){
      if(!panel)continue;
      panel.material.depthTest=!(overlay||navigation&&distance<13);
      panel.renderOrder=panel.material.depthTest?0:22;
      panel.material.opacity=T.MathUtils.damp(panel.material.opacity,nearFade*farFade,14,dt);
    }
  });
  const words = text.split('|');
  const height = words.length * 74 + 20;
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    if (color !== 'transparent') {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(4, 4, 760, height - 8, 23);
      ctx.fill();
      ctx.strokeStyle = '#ffda81';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(12, 12, 744, height - 24, 17);
      ctx.stroke();
    }
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font;
    text.split('|').forEach((word, i) => ctx.fillText(word, 384, 48 + i * 74, 710));
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    return texture;
  }, [text, height, color, ink, font]);
  useEffect(() => () => map.dispose(), [map]);
  return <group ref={group} position={p}>{[0,Math.PI].map((angle,index)=><mesh key={angle} ref={node=>{if(node)panels.current[index]=node as T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>;}}
    rotation={[0,angle,0]} renderOrder={overlay?22:0}>
    <planeGeometry args={[width,width*height/768]}/><meshBasicMaterial map={map} transparent depthTest={!overlay} depthWrite={false} fog={!overlay} toneMapped={false}/>
  </mesh>)}</group>;
}

export function Speech({actor, y=1.98}:{actor:Actor;y?:number}) {
  const bubble = useRef<T.Group>(null);
  const parentRotation = useMemo(() => new T.Quaternion(), []);
  const position = useMemo(() => new T.Vector3(), []);
  useFrame(({camera}) => {
    if (!bubble.current) return;
    const active = (reactions.get(actor.id) ?? 0) > performance.now();
    bubble.current.visible = active;
    if (!active) return;
    bubble.current.parent!.getWorldQuaternion(parentRotation).invert();
    bubble.current.quaternion.multiplyQuaternions(parentRotation, camera.quaternion);
    const distance = bubble.current.getWorldPosition(position).distanceTo(camera.position);
    bubble.current.scale.setScalar(Math.min(1,distance/3.85));
  }, 1.25);
  return <group ref={bubble} position={[0,y,0]} visible={false}>
    <Sign text={birthdayText(actor.phrase)} p={[0,0,0]} width={actor.phrase.length > 16 ? 1.9 : 1.5} color="#fff1de" ink="#683255" font="bold 50px system-ui"/>
  </group>;
}

export function Glow({p,c='#ffe1a0',r=0.13}:{p:P;c?:string;r?:number}) {
  const light=useRef<T.MeshBasicMaterial>(null);
  useFrame(()=>{if(light.current) light.current.opacity=0.32+0.68*environment.darkness;});
  return <mesh position={p} scale={r} geometry={lightGeometry}><meshBasicMaterial ref={light} color={c} transparent/></mesh>;
}

export function Character({rabbit=false,c='#ff4865',skin='#ae6643',hairColor,accessory='none',mode='idle',p=[0,0,0], actor, faced=0, celebrationGesture='dance', player=false,walkSpeed}:{rabbit?:boolean;c?:string;skin?:string;hairColor?:string;accessory?:'none'|'cap'|'crown';mode?:string;p?:P;actor?:Actor;faced?:number;celebrationGesture?:'dance'|'clap';player?:boolean;walkSpeed?:RefObject<number>}) {
  const body = useRef<T.Group>(null);
  const arms = useRef<T.Group[]>([]);
  const legs = useRef<T.Group[]>([]);
  const faceGroup = useRef<T.Group>(null);
  const offer = useRef<T.Group>(null);
  const walkPhase = useRef(0);
  const smoothSpeed = useRef(0);
  const prevHeading = useRef(faced);
  const bankRoll = useRef(0);
  const isSeated = mode === 'seated';
  const selectedDish=useGame(s=>player&&isSeated?s.dinnerDish:null);
  const bite=useRef<T.Group>(null);
  const worldPosition=useMemo(()=>new T.Vector3(),[]);
  const notNearby = (x:number,z:number) => (liveView.x-x)**2 + (liveView.z-z)**2 > 55**2;
  useFrame(({clock,camera}, dt) => {
    if (!body.current || !legs.current[0] || !legs.current[1]) return;
    const state = useGame.getState();
    if(state.paradeView&&state.paradePaused)return;
    body.current.visible=player||!state.joined||body.current.getWorldPosition(worldPosition).distanceTo(camera.position)>1.8;
    if(!body.current.visible)return;
    const local = actor ?? { x: p[0], z: p[2] };
    if (actor && notNearby(local.x, local.z)) return;
    const now = performance.now();
    const t = clock.elapsedTime + local.x * .3;
    const celebrating = state.paradeView || environment.celebration > .03 || !!state.surprise && now-state.surprise.started>4600;
    const waveFromHorn = now - state.horn < 1400 && state.horn > 0 && Math.hypot(local.x-state.hornX,local.z-state.hornZ) < 10;
    const active = actor && (reactions.get(actor.id) ?? 0) > now;
    const gesture = active ? actor.gesture : waveFromHorn ? 'wave' : celebrating ? celebrationGesture : null;
    const dance = gesture === 'dance';
    const clap = gesture === 'clap' || (celebrating && isSeated);
    const chat = isSeated && !gesture;

    const isDrum = mode === 'drum';
    const rawSpeed = player ? (walkSpeed?.current ?? liveView.speed ?? 0) : (mode === 'walk' || isDrum) ? 2.8 : 0;
    smoothSpeed.current = T.MathUtils.damp(smoothSpeed.current, rawSpeed, 12, dt);
    const walkAmt = Math.min(1, smoothSpeed.current / 4.4);

    if (walkAmt > 0.04) {
      const stepFreq = T.MathUtils.lerp(8.2, 12.2, walkAmt);
      walkPhase.current += dt * stepFreq;
    } else {
      walkPhase.current = T.MathUtils.damp(walkPhase.current, Math.round(walkPhase.current / Math.PI) * Math.PI, 10, dt);
    }
    const phase = walkPhase.current;
    const sinStride = Math.sin(phase);
    const stride = walkAmt > 0.04 ? sinStride * walkAmt : 0;

    // True step dynamics: foot lift on swing-forward phase so feet step over ground
    const leftLift = walkAmt > 0.04 ? Math.max(0, -sinStride) * 0.08 * walkAmt : 0;
    const rightLift = walkAmt > 0.04 ? Math.max(0, sinStride) * 0.08 * walkAmt : 0;
    legs.current[0].position.y = (isSeated ? 0.34 : 0.42) + leftLift;
    legs.current[1].position.y = (isSeated ? 0.34 : 0.42) + rightLift;
    legs.current[0].rotation.x = -stride * 0.74;
    legs.current[1].rotation.x = stride * 0.74;
    legs.current[0].rotation.z = -0.04 * (1 - walkAmt);
    legs.current[1].rotation.z = 0.04 * (1 - walkAmt);

    // Torso double-bounce per stride cycle + hip sway weight transfer
    const stepBounce = walkAmt > 0.04 ? (Math.abs(Math.sin(phase)) * 0.055 - 0.02) * walkAmt : 0;
    const idleBob = 0.016 * Math.sin(t * 2.8);
    const bob = dance ? Math.abs(Math.sin(t*8))*.16 : stepBounce + (1 - walkAmt) * idleBob;
    body.current.position.y = bob;

    // Dynamic forward lean into movement
    body.current.rotation.x = walkAmt * 0.12;

    // Banking into turns (lean into curve like modern 3D games)
    const currentHeading = body.current.parent?.rotation.y ?? 0;
    const turnDelta = Math.atan2(Math.sin(currentHeading - prevHeading.current), Math.cos(currentHeading - prevHeading.current));
    prevHeading.current = currentHeading;
    const targetBank = T.MathUtils.clamp(-turnDelta / Math.max(dt, 0.008) * 0.038, -0.16, 0.16);
    bankRoll.current = T.MathUtils.damp(bankRoll.current, targetBank, 11, dt);

    const hipSway = walkAmt > 0.04 ? Math.sin(phase) * 0.042 * walkAmt : 0.012 * Math.sin(t * 1.5);
    body.current.rotation.z = hipSway + bankRoll.current;

    // Torso counter-twist
    const torsoTwist = dance ? .38*Math.sin(t*5) : chat ? .13*Math.sin(t*2) : (walkAmt > 0.04 ? -sinStride * 0.07 * walkAmt : 0);
    body.current.rotation.y = torsoTwist;

    if (faceGroup.current) faceGroup.current.rotation.x = chat ? .125*Math.sin(t*2.8) : (walkAmt > 0.04 ? 0.04 * Math.cos(phase * 2) : .04*Math.sin(t*2.8));
    if (offer.current) offer.current.visible = gesture === 'gift';

    const left = arms.current[0], right = arms.current[1];
    if (!left || !right) return;
    const armSwing = stride * 0.65;
    const drumL = isDrum ? -1.1 + Math.sin(t * 14) * .35 : 0;
    const drumR = isDrum ? -1.1 - Math.sin(t * 14) * .35 : 0;
    left.rotation.set(
      clap ? -1.15 : isDrum ? drumL : dance ? -.8 : armSwing,
      clap ? -.63 : isDrum ? .28 : 0,
      clap ? -.76+.42*Math.sin(t*13) : isDrum ? -.18 : dance ? -.55+.5*Math.sin(t*11) : (-0.12 - walkAmt * 0.08)
    );
    right.rotation.set(
      clap ? -1.15 : isDrum ? drumR : chat ? -.83-.58*Math.max(0,Math.sin(t*2.5)) : gesture === 'gift' ? -.93 : -armSwing,
      clap ? .63 : isDrum ? -.28 : 0,
      clap ? .76-.42*Math.sin(t*13) : isDrum ? .18 : gesture === 'point' ? 1.48 : gesture === 'wave' ? 2+.42*Math.sin(t*13) : dance ? .77+.57*Math.sin(t*11) : (0.12 + walkAmt * 0.08 + (walkAmt < 0.05 ? .035*Math.sin(t*2.8) : 0))
    );
    const eating=player&&isSeated&&state.dinnerEatingAt>0&&now-state.dinnerEatingAt<eatingDuration;
    if(bite.current)bite.current.visible=eating;
    right.position.y=left.position.y=.79+(isSeated?-.16:0);
    if(eating){
      const elapsed=(now-state.dinnerEatingAt)/1000;
      const lift=state.reduced?.8:(1-Math.cos(elapsed*Math.PI*1.15))*.5;
      left.rotation.set(-.55-lift*2.2,0,-.1+lift*.75);
      left.position.y+=lift*.1;
      right.rotation.set(-.45,0,.2);
      body.current.rotation.x=.04*lift;
      if(faceGroup.current)faceGroup.current.rotation.x=.08*lift;
    }
  });
  const face = rabbit ? '#fff4dc' : skin;
  const shift = isSeated ? -.16 : 0;
  const hair = hairColor || (player ? '#4f2839' : '#4c273a');
  const pants = player ? '#3b325e' : c;
  return <group position={p} rotation={[0,faced,0]}>
    <group ref={body}>
      {/* Legs & stylized sneakers */}
      <group>{[-.14,.14].map((x,i)=><group key={x} ref={node=>{if(node)legs.current[i]=node;}} position={[x,isSeated?.34:.42,isSeated?.18:0]}>
        <Ball p={[0,isSeated?0:-.14,0]} s={[.105,isSeated?.14:.21,isSeated?.21:.11]} c={pants}/>
        <Ball p={[0,isSeated?-.18:-.32,isSeated?.22:.035]} s={[.11,.085,.17]} c={player?'#f46094':'#513969'}/>
        <Ball p={[0,isSeated?-.23:-.36,isSeated?.22:.04]} s={[.115,.038,.178]} c="#fff6e6"/>
      </group>)}</group>
      {/* Torso, collar, tunic hem & belt */}
      <Disc p={[0,.63+shift,0]} top={.21} base={.27} h={.4} c={c} n={16}/>
      <Disc p={[0,.51+shift,0]} top={.245} base={.245} h={.06} c="#ffd56b" n={16}/>
      <Box p={[0,.51+shift,.235]} s={[.07,.065,.04]} c="#fff3c4" r={0.015}/>
      <Disc p={[0,.83+shift,0]} top={.16} base={.2} h={.06} c="#fff6e6" n={16}/>
      {/* Snug chibi neck base and rounded collar rim */}
      <Ring p={[0,.845+shift,.01]} r={.165} w={.038} c="#fff6e6" flat/>
      <Ball p={[0,.885+shift,.01]} s={[.11,.095,.10]} c={face}/>
      {/* Cute little neck bow / collar tie */}
      <Ball p={[0,.83+shift,.19]} s={[.032,.032,.026]} c={player?'#ff5983':'#ffd56b'}/>
      <Box p={[-.042,.83+shift,.185]} s={[.052,.034,.022]} c={player?'#ff7599':'#ffe082'} r={0.01}/>
      <Box p={[.042,.83+shift,.185]} s={[.052,.034,.022]} c={player?'#ff7599':'#ffe082'} r={0.01}/>
      {player&&<group position={[0,.66+shift,-.23]}>
        <Box p={[0,0,0]} s={[.26,.28,.12]} c="#f289b5" r={0.05}/>
        <Box p={[0,.09,.02]} s={[.24,.08,.11]} c="#ffd56b" r={0.03}/>
      </group>}
      {/* Head, expressive eyes, nose & styled hair */}
      <group ref={faceGroup} position={[0,shift,0]}>
        {/* Upper neck bridging directly into the head with zero gap */}
        <Ball p={[0,.96,.015]} s={[.11,.11,.10]} c={face}/>
        <Ball p={[0,1.25,.015]} s={[.32,.31,.29]} c={face}/>
        {!rabbit&&<>
          <Ball p={[0,1.33,-.05]} s={[.34,.28,.31]} c={hair}/>
          <Ball p={[-.16,1.38,.15]} s={[.17,.14,.14]} c={hair}/>
          <Ball p={[.14,1.40,.16]} s={[.15,.12,.13]} c={hair}/>
          {[-1,1].map(s=><Ball key={s} p={[s*.24,1.23,-.03]} s={[.11,.19,.14]} c={hair}/>)}
          {[-1,1].map(s=><Ball key={'ear-'+s} p={[s*.27,1.23,.01]} s={[.042,.058,.035]} c={face}/>)}
          {player&&<group position={[0,1.48,-.2]}>
            <Ball p={[0,0,0]} s={[.13,.13,.13]} c={hair}/>
            <Disc p={[0,.04,.07]} top={.085} base={.085} h={.04} c="#ffd56b" n={12}/>
          </group>}
          {accessory==='cap'&&<><Disc p={[0,1.59,.01]} top={.29} base={.31} h={.14} c={c} n={14}/><Box p={[0,1.52,.25]} s={[.35,.035,.16]} c={c} r={.02}/></>}
          {accessory==='crown'&&<><Disc p={[0,1.61,.01]} top={.25} base={.25} h={.16} c="#ffd56b" n={12}/><Ball p={[0,1.73,.01]} s={[.065,.07,.065]} c="#ff739a"/></>}
        </>}
        {[-1,1].map(i=><group key={i}>
          <Ball p={[i*.115,1.25,.275]} s={[.046,.058,.026]} c="#2f2042"/>
          <Ball p={[i*.115-.013,1.27,.295]} s={[.016,.02,.01]} c="#ffffff"/>
          <Ball p={[i*.115+.013,1.235,.292]} s={[.009,.011,.008]} c="#ffffff"/>
          <Ball p={[i*.185,1.17,.24]} s={[.054,.03,.02]} c="#ff8ea6"/>
          {rabbit&&<><Ball p={[i*.13,1.65,0]} s={[.095,.29,.08]} c={face}/><Ball p={[i*.13,1.67,.065]} s={[.048,.2,.024]} c="#ff8ea6"/></>}
        </group>)}
        <Ball p={[0,1.185,.288]} s={[.03,.022,.024]} c={rabbit?'#ff8ea6':'#e09172'}/>
        <Ball p={[0,1.125,.278]} s={[.058,.025,.02]} c="#8a384e"/>
        {rabbit&&<Ball p={[0,.52,-.26]} s={[.09,.09,.09]} c="#fff8ec"/>}
      </group>
      {/* Articulated sleeves & hands */}
      {[-1,1].map((side,index)=><group key={side} ref={node=>{if(node)arms.current[index]=node;}} position={[side*.26,.79+shift,0]}>
        <Ball p={[side*.035,-.1,.01]} s={[.09,.15,.09]} c={c}/>
        <Ball p={[side*.055,-.23,.03]} s={[.078,.09,.08]} c={face}/>
        {side===-1&&player&&isSeated&&<group ref={bite} visible={false}>
          <Tube a={[-.055,-.23,.04]} b={[-.055,-.38,.04]} r={.014} c="#e0cba5"/>
          <Ball p={[-.055,-.4,.04]} s={[.055,.03,.065]} c="#fff4dc"/>
          <Ball p={[-.055,-.4,.07]} s={[.045,.03,.045]} c={dinnerMenu.find(meal=>meal.id===selectedDish)?.color??'#f7bf55'}/>
        </group>}
        {side===1 && actor?.gesture==='gift'&&<group ref={offer} position={[.1,-.42,.08]} scale={.45} visible={false}><Balloon p={[0,-.58,0]} c="#ffd632"/></group>}
      </group>)}
    </group>
    {actor&&<Speech actor={actor} y={isSeated?1.58:1.96}/>}
  </group>;
}
export function Cake({large=false,candles=true,c='#ff73bb',topper=true}:{large?:boolean;candles?:boolean;c?:string;topper?:boolean}) {
  const scale=large?1:0.29;
  return <group scale={scale}>
    {[0,1,2].map(i=>{
      const r=2.15-i*0.53;
      return <group position={[0,0.35+i*0.66,0]} key={i}>
        <Disc top={r} h={0.65} c={i===1?'#ffbb72':c}/>
        <Disc p={[0,0.29,0]} top={r+0.05} h={0.12} c="#fff1ce"/>
        {Array.from({length:12},(_,j)=><Ball key={j} p={[Math.sin(j*Math.PI/6)*r,0.22,Math.cos(j*Math.PI/6)*r]} s={[0.14,0.18+0.06*(j%2),0.14]} c="#fff1ce"/>)}
      </group>;
    })}
    {Array.from({length:5},(_,i)=><group key={i} position={[Math.sin(i*1.26)*0.75,2.15,Math.cos(i*1.26)*0.75]}><Disc top={0.07} h={0.5} c={birthday.colors[i]}/>{candles&&<Glow p={[0,0.36,0]} c="#ffb528" r={0.105}/>}</group>)}
    {large&&topper&&<Sign text={'Happy Birthday '+birthday.name} p={[0,2.95,0.15]} width={4.5}/>}
  </group>;
}
export function Tree({c='#58cd45',p=[0,0,0],size=1}:{c?:string;p?:P;size?:number}) {
  const tree=useRef<T.Group>(null);
  const center=useMemo(()=>new T.Vector3(),[]);
  const leaves=useRef<T.MeshStandardMaterial[]>([]);
  useEffect(()=>{
    tree.current?.traverse(object=>{
      if(object instanceof T.Mesh && object.material instanceof T.MeshStandardMaterial){
        object.material.transparent=true;
        leaves.current.push(object.material);
      }
    });
    return ()=>{leaves.current=[];};
  },[]);
  useFrame(({camera},dt)=>{
    if(!tree.current)return;
    for(let ancestor:T.Object3D=tree.current;ancestor;ancestor=ancestor.parent){if(!ancestor.visible)return;}
    tree.current.getWorldPosition(center);
    center.y+=size*1.8;
    const distance=center.distanceTo(camera.position);
    if(distance>5 && leaves.current[0]?.opacity===1)return;
    const opacity=T.MathUtils.smoothstep(distance,.7,2.7)*.84+.16;
    leaves.current.forEach(material=>{material.opacity=T.MathUtils.damp(material.opacity,opacity,10,dt);});
  });
  return <group ref={tree} position={p} scale={size}><Disc p={[0,1.02,0]} top={0.13} base={0.24} h={2.05} c="#986147"/>
    <Ball p={[0,2.35,0]} s={[0.91,1.06,0.82]} c={c}/><Ball p={[-0.59,2.1,0.17]} s={[0.58,0.65,0.53]} c={c}/><Ball p={[0.57,2.2,0.03]} s={[0.61,0.69,0.58]} c={c}/>
    {[-1,0,1].map(i=><Ball key={i} p={[i*0.43,2.55-0.3*Math.abs(i),0.66]} s={[0.12,0.14,0.11]} c="#ffd632"/>)}
  </group>;
}
export function Balloon({p=[0,0,0],c='#ff73bb',size=1}:{p?:P;c?:string;size?:number}) {
  return <group position={p} scale={size}><Ball p={[0,2.28,0]} s={[0.46,0.59,0.44]} c={c}/><Tube a={[0,0.6,0]} b={[0,1.8,0]} r={0.017} c="#fff4dc"/><Disc p={[0,1.71,0]} top={0.04} base={0.1} h={0.12} c={c}/></group>;
}
export function Flower({c='#ff73bb'}:{c?:string}) {
  return <group><Disc p={[0,0.43,0]} top={0.053} h={0.86} c="#288750"/>
  {Array.from({length:6},(_,i)=><Ball key={i} p={[Math.sin(i*Math.PI/3)*0.22,0.88+Math.cos(i*Math.PI/3)*0.22,0]} s={[0.16,0.16,0.105]} c={c}/>)}
  <Ball p={[0,0.88,0.08]} s={[0.17,0.17,0.12]} c="#ffd632"/></group>;
}
export function Arch({children}:{children?:ReactNode}) {
  return <group><Disc p={[-2.95,0.15,0]} top={0.86} h={0.3} c="#fff4dc"/><Disc p={[2.95,0.15,0]} top={0.86} h={0.3} c="#fff4dc"/>
  {birthday.colors.slice(0,6).map((c,i)=><Ring key={c} r={2.35+i*.22} w={0.125} c={c} half p={[0,0.28,0]}/>)}
  {children}</group>;
}
export function Vehicle({index=0,active=false,npc=false}:{index?:number;active?:boolean;npc?:boolean}) {
  const def=vehicles[index], length=def.body===2?3.65:2.7;
  const wheels=useRef<T.Group[]>([]), door=useRef<T.Group>(null), etc=useRef<T.Group>(null);
  const decorated=useGame(s=>s.decorated);
  useFrame((_,dt)=>{
    const speed=active?car.speed:npc?5:0;
    wheels.current.forEach((w,i)=>{w.rotation.x-=dt*speed*2.7;w.rotation.y=i<2&&active?car.steer*.32:0;});
    if(door.current) door.current.rotation.y=active?car.door:0;
    if(etc.current) {etc.current.position.y=Math.min(Math.abs(speed)*0.005,0.06)*Math.sin(performance.now()/75);etc.current.rotation.z=active?car.steer*speed*0.004:0;}
  });
  return <group><group ref={etc}>
    <Box p={[0,0.56,0]} s={[1.68,0.56,length]} c={def.color} r={0.25}/>
    <Box p={[0,0.37,-length/2+0.04]} s={[1.6,0.15,0.18]} c={def.trim}/><Box p={[0,0.37,length/2-0.04]} s={[1.6,0.15,0.18]} c={def.trim}/>
    <Box p={[0,0.91,0.41]} s={[1.25,0.59,0.24]} c={def.trim}/>
    <Box p={[0,1,-0.42]} s={[1.35,0.37,0.1]} c="#bbeaff" r={0.06}/>
    {def.body>0&&<><Box p={[0,1.49,0.2]} s={[1.55,0.19,def.body===2?2.65:1.52]} c={def.trim}/>
    {[-0.65,0.65].map(x=><group key={x}>{[-0.44,0.72].map(z=><Tube key={z} a={[x,0.71,z]} b={[x,1.48,z]} r={0.065} c={def.trim}/>)}</group>)}</>}
    <group ref={door} position={[0.82,0.63,-0.48]}><Box p={[0,0,0.42]} s={[0.13,0.35,0.92]} c={def.color}/><Box p={[0.072,0.11,0.57]} s={[0.04,0.052,0.22]} c={def.trim}/></group>
    {[-0.59,0.59].map(x=><group key={x}><Glow p={[x,0.69,-length/2-0.02]} c="#fff1a4" r={0.15}/><Ball p={[x,0.63,length/2]} s={[0.14,0.1,0.05]} c={active&&car.speed<0?'#ffb581':'#f02454'} lit/></group>)}
    {active&&decorated&&<><Balloon p={[-0.62,0.15,0.74]} size={0.75} c="#ff73bb"/><Balloon p={[0.62,0.12,0.61]} size={0.65} c="#ffd632"/></>}
  </group>
  {[-1,1].flatMap((z,j)=>[-1,1].map((x,i)=><group key={x+':'+z} position={[x*0.82,0.34,z*(length/2-0.48)]} ref={e=>{if(e) wheels.current[j*2+i]=e;}}>
    <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.33,0.33,0.22,16]}/><meshStandardMaterial color="#322945"/></mesh>
    <Ball p={[x*0.12,0,0]} s={[0.064,0.2,0.2]} c={def.trim}/><Ball p={[x*0.17,0.1,0]} s={[0.04,0.046,0.046]} c="#fff4dc"/>
  </group>))}
  </group>;
}
