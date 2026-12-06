import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as T from 'three';
import { birthday } from './config';
import { Box, Glow, Sign, Vehicle } from './models';
import { birthdayFilm, film } from './media';

function createPosterTexture(title:string,name:string){
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=576;
  const ctx=canvas.getContext('2d');
  if(ctx){
    const grad=ctx.createLinearGradient(0,0,1024,576);
    grad.addColorStop(0,'#2a1545');
    grad.addColorStop(0.5,'#5a2569');
    grad.addColorStop(1,'#87254d');
    ctx.fillStyle=grad;
    ctx.fillRect(0,0,1024,576);
    ctx.strokeStyle='#ffd666';
    ctx.lineWidth=10;
    ctx.strokeRect(24,24,976,528);
    ctx.fillStyle='rgba(255,214,102,0.18)';
    for(let i=0;i<18;i++){
      ctx.beginPath();
      ctx.arc(((i*173)%920)+52,((i*97)%470)+52,4+(i%3)*3,0,Math.PI*2);
      ctx.fill();
    }
    ctx.textAlign='center';
    ctx.fillStyle='#ffd666';
    ctx.font='bold 30px Georgia, serif';
    ctx.fillText('✦  NOW SHOWING  ✦',512,155);
    ctx.fillStyle='#fff6e6';
    ctx.font='bold 64px Georgia, serif';
    ctx.fillText(title,512,250);
    ctx.fillStyle='#ffd2e2';
    ctx.font='32px system-ui, sans-serif';
    ctx.fillText(`For ${name} · Tap Screen to Watch`,512,325);
    ctx.fillStyle='#ffd666';
    ctx.beginPath();
    ctx.arc(512,425,52,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle='#2a1545';
    ctx.beginPath();
    ctx.moveTo(496,399);
    ctx.lineTo(496,451);
    ctx.lineTo(540,425);
    ctx.closePath();
    ctx.fill();
  }
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

export function Cinema({open}:{open:()=>void}) {
  const [videoTex, setVideoTex] = useState<T.VideoTexture | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const boundEl = useRef<HTMLVideoElement | null>(null);
  const poster = useMemo(() => createPosterTexture(birthdayFilm.title, birthday.name), []);
  useEffect(() => () => poster.dispose(), [poster]);
  useFrame(() => {
    const el = film.element;
    if (!el) return;
    if (boundEl.current !== el) {
      boundEl.current = el;
      const texture = new T.VideoTexture(el);
      texture.colorSpace = T.SRGBColorSpace;
      setVideoTex(prev => { prev?.dispose(); return texture; });
      setVideoReady(el.readyState >= 2);
    } else if (!videoReady && el.readyState >= 2) {
      setVideoReady(true);
    }
  });
  useEffect(() => () => { setVideoTex(prev => { prev?.dispose(); return null; }); }, []);
  const activeMap = videoReady && videoTex ? videoTex : poster;
  return <group position={[0,0,-31]}>
    <Box p={[0,4,-1.2]} s={[14.9,8.48,.42]} c="#362653" r={.24}/>
    <mesh position={[0,4,-.96]} onClick={e=>{e.stopPropagation();open();}}><planeGeometry args={[14.1,7.93125]}/><meshBasicMaterial map={activeMap} color="white" toneMapped={false}/></mesh>
    <Sign p={[0,8.53,-.92]} width={6.2} text="Movie Night"/>
    {[-6.5,6.5].map(x=><group key={x}>{Array.from({length:7},(_,i)=><Glow key={i} p={[x,0.22,1.7+i*1.5]}/>)}</group>)}
    {[-4.1,0,4.1].map((x,i)=><group key={x}>
      <Box p={[x,.29,3.7]} s={[2.8,.56,1.27]} c={birthday.colors[i]} r={.23}/>
      <Box p={[x,.61,4.18]} s={[2.8,.68,.38]} c={birthday.colors[i]} r={.18}/>
      <Box p={[x,.026,8.4]} s={[3.4,.03,4.6]} c="#c8a2ad"/>
      {i!==1&&<group position={[x,.04,8.3]}><Vehicle index={i+1}/></group>}
    </group>)}
  </group>;
}
