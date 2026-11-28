import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useMemo, useEffect, useRef, type ReactNode } from 'react';
import * as T from 'three';
import { birthday, vehicles } from './config';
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
    <Sign text={actor.phrase} p={[0,0,0]} width={actor.phrase.length > 16 ? 1.9 : 1.5} color="#fff1de" ink="#683255" font="bold 50px system-ui"/>
  </group>;
}

export function Glow({p,c='#ffe1a0',r=0.13}:{p:P;c?:string;r?:number}) {
  const light=useRef<T.MeshBasicMaterial>(null);
  useFrame(()=>{if(light.current) light.current.opacity=0.32+0.68*environment.darkness;});
  return <mesh position={p} scale={r} geometry={lightGeometry}><meshBasicMaterial ref={light} color={c} transparent/></mesh>;
}

export function Character({rabbit=false,c='#ff4865',skin='#ae6643',mode='idle',p=[0,0,0], actor, faced=0, celebrationGesture='dance'}:{rabbit?:boolean;c?:string;skin?:string;mode?:string;p?:P;actor?:Actor;faced?:number;celebrationGesture?:'dance'|'clap'}) {
  const body = useRef<T.Group>(null);
  const arms = useRef<T.Group[]>([]);
  const legs = useRef<T.Group>(null);
  const faceGroup = useRef<T.Group>(null);
  const offer = useRef<T.Group>(null);
  const isSeated = mode === 'seated';
  const notNearby = (x:number,z:number) => (liveView.x-x)**2 + (liveView.z-z)**2 > 55**2;
  useFrame(({clock}) => {
    if (!body.current || !legs.current) return;
    const state = useGame.getState();
    const local = actor ?? { x: p[0], z: p[2] };
    if (actor && notNearby(local.x, local.z)) return;
    const now = performance.now();
    const t = clock.elapsedTime + local.x * .3;
    const celebrating = environment.celebration > .03 || !!state.surprise && now-state.surprise.started>4600;
    const waveFromHorn = now - state.horn < 1400 && state.horn > 0 && Math.hypot(local.x-state.hornX,local.z-state.hornZ) < 10;
    const active = actor && (reactions.get(actor.id) ?? 0) > now;
    const gesture = active ? actor.gesture : waveFromHorn ? 'wave' : celebrating ? celebrationGesture : null;
    const dance = gesture === 'dance';
    const clap = gesture === 'clap' || (celebrating && isSeated);
    const chat = isSeated && !gesture;
    const bob = dance ? Math.abs(Math.sin(t*8))*.16 : .024*Math.sin(t*3);
    body.current.position.y = bob;
    body.current.rotation.y = dance ? .38*Math.sin(t*5) : chat ? .13*Math.sin(t*2) : 0;
    if (faceGroup.current) faceGroup.current.rotation.x = chat ? .125*Math.sin(t*2.8) : .05*Math.sin(t*3);
    if (offer.current) offer.current.visible = gesture === 'gift';
    const left = arms.current[0], right = arms.current[1];
    if (!left || !right) return;
    left.rotation.set(clap ? -1.15 : dance ? -.8 : 0, clap ? -.63 : 0, clap ? -.76+.42*Math.sin(t*13) : dance ? -.55+.5*Math.sin(t*11) : -.13);
    right.rotation.set(clap ? -1.15 : chat ? -.83-.58*Math.max(0,Math.sin(t*2.5)) : gesture === 'gift' ? -.93 : 0,
      clap ? .63 : 0,
      clap ? .76-.42*Math.sin(t*13) : gesture === 'point' ? 1.48 : gesture === 'wave' ? 2+.42*Math.sin(t*13) : dance ? .77+.57*Math.sin(t*11) : .15*Math.sin(t*3));
    legs.current.rotation.x = mode === 'walk' ? .45*Math.sin(t*7) : 0;
  });
  const face = rabbit ? '#fff4dc' : skin;
  const shift = isSeated ? -.16 : 0;
  return <group position={p} rotation={[0,faced,0]}>
    <group ref={body}>
      <group ref={legs}>{[-.2,.2].map(x=><group key={x}>
        <Ball p={[x,isSeated?.34:.24,isSeated?.18:0]} s={[.15,isSeated?.15:.26,isSeated?.26:.14]} c={c}/>
        <Ball p={[x,.1,isSeated?.4:.1]} s={[.17,.11,.23]} c="#513969"/>
      </group>)}</group>
      <Ball p={[0,.67+shift,0]} s={[.34,.43,.24]} c={c}/>
      <group ref={faceGroup} position={[0,shift,0]}>
        <Ball p={[0,1.27,.015]} s={[.34,.35,.29]} c={face}/>
        {!rabbit&&<><Ball p={[0,1.48,-.035]} s={[.35,.19,.29]} c="#4c273a"/><Ball p={[-.16,1.47,.16]} s={[.22,.17,.15]} c="#4c273a"/></>}
        {[-1,1].map(i=><group key={i}>
          <Ball p={[i*.15,1.29,.278]} s={[.044,.057,.028]} c="#342446"/>
          <Ball p={[i*.15-.014,1.31,.299]} s={[.012,.017,.009]} c="#fff3df"/>
          <Ball p={[i*.22,1.19,.245]} s={[.056,.032,.02]} c="#ff8ea6"/>
          {rabbit&&<><Ball p={[i*.16,1.71,0]} s={[.105,.31,.09]} c={face}/><Ball p={[i*.16,1.73,.072]} s={[.053,.22,.025]} c="#ff8ea6"/></>}
        </group>)}
        <Ball p={[0,1.168,.284]} s={[.068,.036,.023]} c="#7b3a4b"/>
      </group>
      {[-1,1].map((side,index)=><group key={side} ref={node=>{if(node)arms.current[index]=node;}} position={[side*.32,.89+shift,0]}>
        <Ball p={[side*.09,-.17,.03]} s={[.117,.26,.12]} c={face}/>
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
  return <group position={p} scale={size}><Disc p={[0,1.02,0]} top={0.13} base={0.24} h={2.05} c="#986147"/>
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
    wheels.current.forEach((w,i)=>{w.rotation.x+=dt*speed*2.7;w.rotation.y=i<2&&active?car.steer*.32:0;});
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
