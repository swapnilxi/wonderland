import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as T from 'three';
import { birthday } from './config';
import { Box, Glow, Sign, Vehicle } from './models';
import { film, filmDuration, filmTitle } from './media';
import { useGame } from './state';

function paintScene(ctx:CanvasRenderingContext2D,t:number,chapter=Math.min(5,Math.floor(t/5)),scene=t%5) {
  const W=720,H=405;
  const night=chapter>=4;
  const bg=ctx.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,night?'#20174f':'#70cbff');bg.addColorStop(1,night?'#8e427e':'#ffe6af');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  function oval(x:number,y:number,a:number,b:number,c:string){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();}
  function txt(line:string,x:number,y:number,size:number,c='#fff6d7'){ctx.font='bold '+size+'px Georgia';ctx.textAlign='center';ctx.fillStyle=c;ctx.fillText(line,x,y);}
  for(let i=0;i<36;i++){
    const x=(i*131)%W,y=15+(i*47)%200;
    if(night)oval(x,y,1.4+Math.sin(t*2+i),1.4+Math.sin(t*2+i),'#ffeab3');
    else if(i%7===0){const a=(x+t*18)%W;oval(a,y,43,13,'#fff5dd');oval(a-16,y-6,20,13,'#fff5dd');}
  }
  oval(106,92,32,32,night?'#fff0ba':'#ffe776');
  oval(125,455,350,188,night?'#393777':'#53b883');oval(597,473,390,206,night?'#3b5086':'#78c795');
  if(chapter===0 || chapter===5){
    [0,1,2,3,4].forEach(i=>{
      const x=235+i*51,top=173-60*Math.sin(i*Math.PI/4);
      ctx.fillStyle=i%2?'#ff83ad':'#ffd1bd';ctx.fillRect(x,top,48,338-top);
      ctx.beginPath();ctx.moveTo(x-8,top);ctx.lineTo(x+23,top-54);ctx.lineTo(x+56,top);ctx.fillStyle=i%2?'#765ab8':'#428d9f';ctx.fill();
      ctx.fillStyle='#ffe077';ctx.fillRect(x+17,top+30,13,24);
      ctx.fillStyle='#fff3a5';ctx.fillRect(x+17,top+63,13,24);
      ctx.strokeStyle='#fff6d4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+23,top-54);ctx.lineTo(x+23,top-77);ctx.stroke();
      ctx.fillStyle=i%2?'#ffd04a':'#ff5f83';ctx.beginPath();ctx.moveTo(x+23,top-76);ctx.lineTo(x+53+Math.sin(t*4+i)*7,top-68);ctx.lineTo(x+23,top-61);ctx.fill();
    });
    for(let i=0;i<14;i++){
      const px=(i*89+Math.sin(t*1.7+i)*19)%W;
      const py=(i*67+t*(18+i%3*9))%H;
      oval(px,py,3,5,birthday.colors[i%birthday.colors.length]);
    }
  }
  if(chapter===1){
    const x=105+scene*99,y=150+Math.sin(t*2)*25;
    oval(x,y,61,73,'#ff597e');oval(x,y-2,33,69,'#ffd632');oval(x,y-2,14,68,'#ff94bb');
    ctx.strokeStyle='#fff0d2';ctx.beginPath();ctx.moveTo(x-25,y+55);ctx.lineTo(x-15,y+101);ctx.lineTo(x+15,y+101);ctx.lineTo(x+25,y+55);ctx.stroke();
    ctx.fillStyle='#a6644f';ctx.fillRect(x-22,y+93,44,24);
  }
  if(chapter===2){
    for(let i=0;i<5;i++){
      const x=153+i*104,y=292+Math.sin(t*6+i)*15;
      oval(x-15,y-59,10,28,'#fff2cc');oval(x+15,y-59,10,28,'#fff2cc');
      oval(x,y+12,27,33,birthday.colors[i]);oval(x,y-22,26,26,'#fff2cc');
      oval(x-9,y-23,3,4,'#3b2254');oval(x+9,y-23,3,4,'#3b2254');oval(x,y-13,5,3,'#ef779a');
    }
  }
  if(chapter===3){
    birthday.colors.slice(0,7).forEach((c,i)=>{ctx.strokeStyle=c;ctx.lineWidth=9;ctx.beginPath();ctx.arc(360,310,94+i*9,Math.PI,Math.PI*2);ctx.stroke();});
    txt('Make a wish…',360,355,42,'#803057');
  }
  if(chapter>=4){
    if(chapter===4){
      [0,1,2].forEach(i=>{ctx.fillStyle=birthday.colors[i===2?5:i];ctx.fillRect(229+i*38,297-i*39,262-i*76,37);ctx.fillStyle='#fff4dc';ctx.fillRect(229+i*38,292-i*39,262-i*76,11);});
      for(let j=0;j<5;j++){const x=312+j*24;ctx.fillStyle='#fff4dc';ctx.fillRect(x-3,191,6,25);oval(x+Math.sin(t*20+j)*2,186,4,7,'#ffd632');}
    }
    for(let i=0;i<7;i++){
      const cx=83+i*92,cy=70+(i%3)*47, phase=(t*.63+i*.17)%1;
      for(let j=0;j<20;j++){const a=j*Math.PI/10;oval(cx+Math.cos(a)*phase*76,cy+Math.sin(a)*phase*76,3*(1-phase)+.7,3*(1-phase)+.7,birthday.colors[(i+j)%8]);}
    }
    if(chapter===5)txt('Happy Birthday '+birthday.name+'!',360,95,49);
  }
  if(chapter===0)txt(filmTitle()||'',360,79,31,'#90305a');
}

function paintFilm(ctx:CanvasRenderingContext2D,blend:CanvasRenderingContext2D,t:number){
  const chapter=Math.min(5,Math.floor(t/5));
  const local=t>=filmDuration?4.999:t%5;
  paintScene(ctx,t,chapter,local);
  if(local<.64&&(chapter>0||film.loop&&film.watched>=5)){
    const previous=(chapter+5)%6;
    paintScene(blend,previous*5+4.98,previous,4.98);
    ctx.globalAlpha=1-T.MathUtils.smoothstep(local,0,.64);
    ctx.drawImage(blend.canvas,0,0);
    ctx.globalAlpha=1;
  }
}

export function Cinema({open}:{open:()=>void}) {
  const [canvas]=useState(()=>{const c=document.createElement('canvas');c.width=720;c.height=405;return c;});
  const [blend]=useState(()=>{const c=document.createElement('canvas');c.width=720;c.height=405;return c.getContext('2d')!;});
  const [texture]=useState(()=>{const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;});
  const [videoTexture,setVideoTexture]=useState<T.VideoTexture|null>(null);
  useEffect(()=>{paintFilm(canvas.getContext('2d')!,blend,0);texture.needsUpdate=true;return()=>texture.dispose();},[canvas,blend,texture]);
  useEffect(()=>()=>videoTexture?.dispose(),[videoTexture]);
  const rendered=useRef(-1);
  useFrame((_,dt)=>{
    if(videoTexture?.image!==film.element && (film.element || videoTexture)){
      const tex=film.element?new T.VideoTexture(film.element):null;
      if(tex)tex.colorSpace=T.SRGBColorSpace;
      setVideoTexture(tex);
    }
    const state = useGame.getState();
    const elapsed = Math.min(dt, .18);
    if (!film.element && film.playing) {
      film.time += elapsed;
      if (film.time >= filmDuration) {
        if (film.loop) film.time %= filmDuration;
        else { film.time = filmDuration; film.playing = false; }
      }
    }
    if (state.watching && !state.show && film.playing && (!film.element || film.element.readyState >= 2 && !film.element.paused) && film.watched < 5) {
      film.watched += elapsed;
      if (film.watched >= 5) state.record('cinema');
    }
    const frameRate=state.watching?60:24;
    const frame=Math.floor(film.time*frameRate);
    if(!film.element&&rendered.current!==frame){
      rendered.current=frame;
      paintFilm(canvas.getContext('2d')!,blend,film.time);
      texture.needsUpdate=true;
    }
  });
  return <group position={[0,0,-31]}>
    <Box p={[0,4,-1.2]} s={[14.9,8.48,.42]} c="#362653" r={.24}/>
    <mesh position={[0,4,-.96]} onClick={e=>{e.stopPropagation();open();}}><planeGeometry args={[14.1,7.93125]}/><meshBasicMaterial map={videoTexture||texture} toneMapped={false}/></mesh>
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
