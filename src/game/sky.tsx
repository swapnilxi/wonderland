import { paradeClock } from './parade';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as T from 'three';
import { chime } from './audio';
import { birthday } from './config';
import { Ball, Balloon } from './models';
import { environment, showTiming, tickPhase, tickShow, useGame } from './state';

const palette = ['#61caff','#ffac83','#191b50'].map(color=>new T.Color(color));
const tone = new T.Color();
const paradeNight = new T.Color('#090e30');
const sparkleColors = ['#ffe1a0','#fff0be','#ffa5cb','#96ecff','#faba74','#c8a7ff'].map(color=>new T.Color(color));
const gold = new T.Color('#ffd586');
const bursts = [
  { at:.17, x:-.67, y:.51, color:0 }, { at:.72, x:.72, y:.52, color:2 },
  { at:1.48, x:-.58, y:-.49, color:3 }, { at:2.24, x:.62, y:-.49, color:5 },
  { at:3.24, x:-.12, y:.77, color:0 }, { at:4.25, x:.75, y:.43, color:4 },
  { at:5.14, x:-.75, y:.39, color:2 }, { at:6.28, x:.04, y:-.68, color:3 },
  { at:7.34, x:.58, y:.64, color:5 }, { at:8.2, x:-.53, y:.64, color:4 },
  { at:9.05, x:.71, y:-.50, color:0 },
];

const artWidth = 1536;
const artHeight = 600;

function greetingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = artWidth;
  canvas.height = artHeight;
  const ctx = canvas.getContext('2d')!;
  const fill = ctx.createLinearGradient(0,95,0,483);
  fill.addColorStop(0,'#ffeed1');
  fill.addColorStop(.53,'#fff9e5');
  fill.addColorStop(1,'#ffcb72');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  function line(text:string,y:number,font:string,max:number,strength:number) {
    ctx.font = font;
    ctx.lineWidth = strength + 9;
    ctx.strokeStyle = '#35234d';
    ctx.strokeText(text,artWidth/2,y,max);
    ctx.shadowColor = 'rgba(252,171,84,.95)';
    ctx.shadowBlur = 29;
    ctx.strokeStyle = '#f1ae58';
    ctx.lineWidth = strength;
    ctx.strokeText(text,artWidth/2,y,max);
    ctx.shadowBlur = 0;
    ctx.fillStyle = fill;
    ctx.fillText(text,artWidth/2,y,max);
  }

  line('HAPPY BIRTHDAY',195,'bold 132px Georgia',1336,5);
  line(birthday.name.toUpperCase(),385,'bold 252px Georgia',1360,7);
  ctx.fillStyle = '#ffdc97';
  ctx.shadowColor = '#ffbe6a';
  ctx.shadowBlur = 22;
  for (const [x,y,r] of [[109,375,16],[1426,375,16],[769,72,12],[710,535,7],[769,535,14],[828,535,7]]) {
    ctx.beginPath();
    ctx.moveTo(x,y-r);
    ctx.quadraticCurveTo(x+r*.22,y-r*.2,x+r,y);
    ctx.quadraticCurveTo(x+r*.22,y+r*.2,x,y+r);
    ctx.quadraticCurveTo(x-r*.22,y+r*.2,x-r,y);
    ctx.quadraticCurveTo(x-r*.22,y-r*.2,x,y-r);
    ctx.fill();
  }

  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function SkyGreeting() {
  const letters = useRef<T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>>(null);
  const glyphs=useRef<T.Points<T.BufferGeometry,T.PointsMaterial>>(null);
  const particles = useRef<T.InstancedMesh>(null);
  const art = useMemo(greetingTexture,[]);
  const lettering=useMemo(()=>{
    const canvas=art.image as HTMLCanvasElement;
    const pixels=canvas.getContext('2d')!.getImageData(0,0,artWidth,artHeight).data;
    const positions:number[]=[];
    for(let y=5;y<artHeight;y+=8)for(let x=5;x<artWidth;x+=8){
      const i=(y*artWidth+x)*4;
      if(pixels[i+3]>214&&pixels[i]>238&&pixels[i+1]>168)positions.push(x/artWidth-.5,.5-y/artHeight,0);
    }
    return {target:new Float32Array(positions),animated:new Float32Array(positions.length)};
  },[art]);
  const helper = useMemo(()=>new T.Object3D(),[]);
  const local = useMemo(()=>new T.Vector3(),[]);
  const last = useRef({ show: -1, at: -1 });
  useEffect(()=>()=>art.dispose(),[art]);

  useFrame(({camera})=>{
    const mesh = letters.current;
    const sparks = particles.current;
    const points=glyphs.current;
    if(!mesh||!sparks||!points||!(camera instanceof T.PerspectiveCamera))return;
    const { show, reduced } = useGame.getState();
    const elapsed = show ? (performance.now()-show.reveal)/1000 : -1;
    const hold = showTiming.hold/1000;
    const dissolve = showTiming.dissolve/1000;
    const fading = Math.max(0,(elapsed-hold)/dissolve);
    const visible = show && !show.restore && elapsed>=0 && fading<1;
    const forming=T.MathUtils.smoothstep(elapsed,0,reduced?.16:1.32);
    const opacity = visible ? T.MathUtils.smoothstep(forming,.61,.96)*(1-fading) : 0;
    environment.celebration = opacity;
    mesh.visible = !!visible;
    sparks.visible = !!visible;
    points.visible=!!visible&&(forming<1||fading>0)&&!reduced;
    if (!visible) {
      sparks.count=0;
      return;
    }

    const depth = 37;
    const halfHeight = Math.tan(T.MathUtils.degToRad(camera.getEffectiveFOV()/2))*depth;
    const halfWidth = halfHeight*camera.aspect;
    const width = Math.min(halfWidth*1.84,halfHeight*2.19);
    const height = width*artHeight/artWidth;
    const centerY = halfHeight*.43;
    mesh.scale.set(width,height,1);
    mesh.quaternion.copy(camera.quaternion);
    mesh.position.copy(local.set(0,centerY,-depth).applyQuaternion(camera.quaternion).add(camera.position));
    mesh.material.opacity = opacity;
    if(points.visible){
      const scatter=1-forming+fading*.95;
      points.position.copy(mesh.position).add(local.set(0,0,.25).applyQuaternion(camera.quaternion));
      points.quaternion.copy(camera.quaternion);
      points.scale.set(width,height,1);
      points.material.opacity=fading>0?Math.max(0,1-fading):Math.min(1,(elapsed+.05)*3)*(1-.65*opacity);
      for(let i=0;i<lettering.target.length;i+=3){
        const a=i*2.399963;
        const spread=.3+((i*7)%29)/46;
        lettering.animated[i]=lettering.target[i]+Math.cos(a)*scatter*spread;
        lettering.animated[i+1]=lettering.target[i+1]+Math.sin(a)*scatter*(spread+.1);
        lettering.animated[i+2]=Math.sin(i*.54)*scatter*.7;
      }
      points.geometry.attributes.position.needsUpdate=true;
    }

    const clipX = width/(2*halfWidth);
    const clipY = height/(2*halfHeight);
    let count=0;
    if (last.current.show !== show.started) last.current = { show: show.started, at: -1 };
    for (const [index, firework] of bursts.entries()) {
      const age=elapsed-firework.at;
      if (age<0 || age>2.1) continue;
      if (index>last.current.at) {
        last.current.at=index;
        chime('firework');
      }
      const particlesPerBurst = reduced ? 20 : 43;
      for (let j=0;j<particlesPerBurst;j++) {
        const angle=j*2.399963+index*.36;
        const radius = (1-Math.exp(-age*3.6))*(.66+(j%9)*.064);
        const extent = Math.min(halfWidth*.42,halfHeight*.34);
        const x=firework.x*halfWidth+Math.cos(angle)*radius*extent;
        const y=(firework.y*.44+.55)*halfHeight+Math.sin(angle)*radius*extent-age*age*extent*.075;
        if (Math.abs(x/halfWidth)<clipX+.055 && Math.abs(y/halfHeight-.43)<clipY+.055) continue;
        if (Math.abs(x/halfWidth)>1.01 || Math.abs(y/halfHeight)>1.01) continue;
        const size=extent*(.017+.018*(1-(j%7)/7))*(1-age/2.12);
        helper.position.copy(local.set(x,y,-depth+.13).applyQuaternion(camera.quaternion).add(camera.position));
        helper.quaternion.copy(camera.quaternion);
        helper.rotateZ(age*1.3+angle);
        helper.scale.set(size,size*(j%3===0?2.65:1.43),size);
        helper.updateMatrix();
        sparks.setMatrixAt(count,helper.matrix);
        sparks.setColorAt(count,sparkleColors[(firework.color+(j%5===0?1:0))%sparkleColors.length]);
        count++;
      }
    }
    if (fading>0 && !reduced) {
      for (let j=0;j<66;j++) {
        const x=width*(.76*((j*13%71)/71-.5)+(j%2?1:-1)*fading*.11);
        const y=centerY+height*((j*19%67)/67-.47+fading*.39);
        const size=halfHeight*.009*(1-fading)*(1+(j%7)*.1);
        helper.position.copy(local.set(x,y,-depth+.16).applyQuaternion(camera.quaternion).add(camera.position));
        helper.quaternion.copy(camera.quaternion);
        helper.rotateZ(j+fading*2.9);
        helper.scale.set(size,size*1.8,size);
        helper.updateMatrix();
        sparks.setMatrixAt(count,helper.matrix);
        sparks.setColorAt(count++,gold);
      }
    }
    sparks.count=count;
    sparks.instanceMatrix.needsUpdate=true;
    if (sparks.instanceColor) sparks.instanceColor.needsUpdate=true;
  },1.5);

  return <>
    <instancedMesh ref={particles} args={[undefined,undefined,320]} count={0} frustumCulled={false} renderOrder={19}>
      <octahedronGeometry args={[1,0]}/><meshBasicMaterial depthTest={false} depthWrite={false} fog={false} toneMapped={false} transparent/>
    </instancedMesh>
    <points ref={glyphs} visible={false} frustumCulled={false} renderOrder={21}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[lettering.animated,3]}/></bufferGeometry>
      <pointsMaterial color="#ffe3a2" size={.13} transparent depthTest={false} depthWrite={false} fog={false} toneMapped={false}/>
    </points>
    <mesh ref={letters} visible={false} frustumCulled={false} renderOrder={20}>
      <planeGeometry args={[1,1]}/>
      <meshBasicMaterial map={art} depthTest={false} depthWrite={false} fog={false} toneMapped={false} transparent/>
    </mesh>
  </>;
}

export function Sky() {
  const dome = useRef<T.MeshBasicMaterial>(null);
  const sun = useRef<T.DirectionalLight>(null);
  const ambient = useRef<T.HemisphereLight>(null);
  const stars = useRef<T.PointsMaterial>(null);
  const moon = useRef<T.Group>(null);
  const clouds = useRef<T.Group>(null);
  const lanterns = useRef<T.Group>(null);
  const dots = useMemo(()=>{
    const points = new Float32Array(600);
    for (let i=0;i<points.length/3;i++) {
      const y=.07+.9*(i/200);
      const ring=Math.sqrt(1-y*y);
      const angle=i*2.399963;
      const radius=81+i%17*1.85;
      points[i*3]=30+Math.cos(angle)*ring*radius;
      points[i*3+1]=y*radius;
      points[i*3+2]=-11+Math.sin(angle)*ring*radius;
    }
    return points;
  },[]);
  useFrame(({clock,scene})=>{
    const now=performance.now();
    tickPhase(now);
    tickShow(now);
    const parade=useGame.getState().paradeView;
    const n=parade ? .50+.50*T.MathUtils.smoothstep(paradeClock.time,0,48) : environment.darkness;
    if(parade)environment.darkness=n;
    tone.copy(n<.46?palette[0]:palette[1]).lerp(n<.46?palette[1]:palette[2],n<.46?n/.46:(n-.46)/.54);
    if(parade){
      tone.set('#755595').lerp(paradeNight,T.MathUtils.smoothstep(paradeClock.time,0,48));
    }
    dome.current?.color.copy(tone);
    if(scene.fog instanceof T.Fog){
      scene.fog.color.copy(tone);
      scene.fog.near=34-6*n;
      scene.fog.far=109-12*n;
    }
    if(sun.current){
      sun.current.intensity=2.45-1.6*n;
      sun.current.color.set(n>.55?'#d4ccff':'#fff1cb');
      sun.current.position.set(-18+28*n,27-14*n,13);
    }
    if(ambient.current)ambient.current.intensity=parade?1.65:1.7-.46*n;
    if(stars.current)stars.current.opacity=Math.max(0,(n-.42)/.58);
    if(moon.current)moon.current.visible=!parade&&n>.59;
    if(clouds.current){
      clouds.current.position.x=Math.sin(clock.elapsedTime*.062)*13;
      clouds.current.visible=!parade&&n<.75;
    }
    if(lanterns.current){
      lanterns.current.visible=!parade&&n>.63;
      lanterns.current.position.y=4+Math.sin(clock.elapsedTime*.26)*1.3;
    }
  });
  return <>
    <fog attach="fog" args={['#61caff',34,109]}/>
    <hemisphereLight ref={ambient} args={['#fff3dc','#8ab5df',1.7]}/>
    <directionalLight ref={sun} position={[-18,27,13]} intensity={2.45} color="#fff1cb"/>
    <mesh position={[31,0,-10]} onClick={event=>{
      const state=useGame.getState();
      if(state.panel || event.ray.direction.y <= .015) return;
      event.stopPropagation();
      state.startShow();
    }}>
      <sphereGeometry args={[145,20,14]}/><meshBasicMaterial ref={dome} side={T.DoubleSide} fog={false} color="#61caff"/>
    </mesh>
    <group ref={moon} visible={false}><Ball p={[-17,28,-53]} s={[3.1,3.1,3.1]} c="#ffedbf" lit/></group>
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[dots,3]}/></bufferGeometry>
      <pointsMaterial ref={stars} color="#fff1b6" size={.46} transparent opacity={0} depthWrite={false} fog={false} toneMapped={false}/>
    </points>
    <group ref={clouds} onClick={e => { if(!useGame.getState().panel){ e.stopPropagation(); useGame.getState().startShow(); } }}>{Array.from({length:12},(_,i)=><group key={i} position={[-40+i*13,14+(i%3)*4,-36-(i%4)*9]}>
      {[-1,0,1].map(j=><Ball key={j} p={[j*1.55,-Math.abs(j)*.56,j*.48]} s={[2.3,1.55,.95]} c="#fff6eb"/>)}
    </group>)}</group>
    <group ref={lanterns} visible={false}>{Array.from({length:11},(_,i)=><Balloon key={i} p={[-19+i*9,i%4,-13-(i%3)*12]} c={birthday.colors[i%8]} size={.68}/>)}</group>
    <SkyGreeting/>
  </>;
}
