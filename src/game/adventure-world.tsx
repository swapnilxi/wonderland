import { Billboard } from '@react-three/drei';
import { nameLetters } from './name-hunt';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { adventureScope, explorationAvailable, gemSpots, secretSpots, useAdventure } from './adventure';
import { blocked, distance } from './navigation';
import { liveView, useGame } from './state';

export function AdventureWorld({parkOnly=false}:{parkOnly?:boolean}){
  const mesh=useRef<T.InstancedMesh>(null),gifts=useRef<(T.Group|null)[]>([]),halo=useRef<T.Group>(null),reveal=useRef<T.Group>(null);
  const scan=useRef(0);
  const rare=useAdventure(s=>s.reveal?.rare);
  const letters=useAdventure(s=>s.letters);
  const tokens=nameLetters().filter(l=>l.source==='world'&&(!parkOnly||l.x>34)&&!letters.includes(l.id));
  const secrets=useAdventure(s=>s.secrets);
  const wear=useAdventure(s=>s.wear);
  const spots=useMemo(()=>gemSpots.filter(s=>(!parkOnly||s.park)&&!blocked(s.x,s.z,.5,true)),[parkOnly]);
  const selected=secretSpots.filter(s=>secrets.includes(s.id)&&(!parkOnly||s.park));
  const resources=useMemo(()=>({gem:new T.OctahedronGeometry(.3),material:new T.MeshStandardMaterial({color:'#56e7ff',emissive:'#128499',emissiveIntensity:.65,metalness:.3,roughness:.23}),pose:new T.Object3D()}),[]);
  useEffect(()=>{
    useAdventure.getState().load(adventureScope());
    if(useAdventure.getState().wear==='ribbons')useGame.setState({decorated:true});
    return ()=>{resources.gem.dispose();resources.material.dispose();};
  },[resources]);
  useFrame(({clock})=>{
    const s=useAdventure.getState(),g=useGame.getState();
    const visible=s.ready&&explorationAvailable();
    const t=g.reduced?0:clock.elapsedTime;
    const pose=resources.pose;
    spots.forEach((p,i)=>{
      const shown=s.ready&&!s.gems.includes(p.id)&&distance(p,liveView)<48&&g.house===null;
      pose.position.set(p.x,.85+Math.sin(t*2+i)*.14,p.z);pose.rotation.set(.15,t+i*.7,.2);
      pose.scale.setScalar(shown?1:0);pose.updateMatrix();mesh.current?.setMatrixAt(i,pose.matrix);
    });
    if(mesh.current)mesh.current.instanceMatrix.needsUpdate=true;
    selected.forEach((p,i)=>{
      const gift=gifts.current[i];if(!gift)return;
      gift.visible=s.ready&&!s.opened.includes(p.id)&&g.house===null&&distance(p,liveView)<48;
      gift.position.y=.12+Math.sin(t*1.6+i)*.08;gift.rotation.y=Math.sin(t+i)*.12;
    });
    if(halo.current){
      halo.current.visible=s.ready&&!!s.wear&&s.wear!=='ribbons'&&g.house===null&&!g.show&&!g.surprise&&!g.paradeView&&!g.watching&&!g.ride;
      halo.current.position.set(liveView.x,g.driving?1.8:1,liveView.z);
      halo.current.rotation.y=t*.75;
    }
    if(reveal.current){
      const event=s.reveal,age=event?(performance.now()-event.at)/1000:10;
      reveal.current.visible=!!event&&age<3.4&&g.house===null;
      if(event){
        reveal.current.position.set(event.x,1+age*.8,event.z);
        reveal.current.rotation.y=t*1.8;
        reveal.current.scale.setScalar(Math.max(.01,Math.sin(Math.min(1,age/3.4)*Math.PI)));
        reveal.current.children.forEach((child,i)=>{child.position.y=Math.sin(t*4+i)*.2;});
      }
    }
    if(performance.now()-scan.current<150)return;
    scan.current=performance.now();
    s.refreshDay();
    if(!visible){if(s.nearby)useAdventure.setState({nearby:''});return;}
    let nearest='',best=4.3;
    for(const p of [...spots.filter(p=>!s.gems.includes(p.id)),...selected.filter(p=>!s.opened.includes(p.id)),...tokens]){
      const d=distance(p,liveView);
      if(p.id.startsWith('gem')&&d<(g.driving?1.7:1.25)){s.collect(p.id);return;}
      if(p.id.startsWith('letter-')&&d<(g.driving?1.9:1.45)){s.claimLetter(p.id);return;}
      if(d<best){nearest=p.id;best=d;}
    }
    if(nearest!==s.nearby)useAdventure.setState({nearby:nearest});
  });
  return <>
    {tokens.map((token,i)=><group key={token.id} visible={useGame.getState().house===null} position={[token.x,0,token.z]} onClick={e=>{e.stopPropagation();useAdventure.getState().claimLetter(token.id);}}>
      <Billboard position={[0,1.65,0]}><LetterGlyph letter={token.letter}/></Billboard>
      <mesh position={[0,.65,0]} rotation={[.2,i*.8,.2]}><octahedronGeometry args={[.3]}/><meshStandardMaterial color="#ffe697" emissive="#ffb82c" emissiveIntensity={.85} metalness={.25} roughness={.2}/></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,.04,0]}><ringGeometry args={[.46,.66,24]}/><meshBasicMaterial color="#ffe697" transparent opacity={.65}/></mesh>
    </group>)}
    <instancedMesh ref={mesh} args={[resources.gem,resources.material,spots.length]} frustumCulled={false}
      onClick={event=>{event.stopPropagation();const spot=spots[event.instanceId!];if(spot)useAdventure.getState().collect(spot.id);}}/>
    {selected.map((p,i)=><group key={p.id} ref={el=>{gifts.current[i]=el;}} position={[p.x,0,p.z]}
      onClick={event=>{event.stopPropagation();useAdventure.getState().collect(p.id);}}>
      <mesh position={[0,.32,0]}><boxGeometry args={[.7,.6,.65]}/><meshStandardMaterial color={i%2?'#ff789e':'#36bfd0'}/></mesh>
      <mesh position={[0,.65,0]}><boxGeometry args={[.78,.14,.73]}/><meshStandardMaterial color="#ffdb63"/></mesh>
      <mesh position={[0,.34,.334]}><boxGeometry args={[.12,.61,.025]}/><meshStandardMaterial color="#fff0ab"/></mesh>
      <mesh position={[0,1.05,0]}><octahedronGeometry args={[.14]}/><meshStandardMaterial color="#ffe594" emissive="#ffb82c" emissiveIntensity={1}/></mesh>
    </group>)}
    <group ref={reveal} visible={false}>{Array.from({length:7},(_,i)=>{
      const a=i/7*Math.PI*2;
      return <group key={i} position={[Math.cos(a)*1.1,0,Math.sin(a)*1.1]}>
        <mesh rotation={[0,0,.6]}><octahedronGeometry args={[rare?.25:.1]}/><meshBasicMaterial color={i%2?'#ffb2cc':'#fff3a1'}/></mesh>
        {!rare&&[-1,1].map(side=><mesh key={side} position={[side*.16,.02,0]} scale={[1,.65,.2]} rotation={[0,side*.4,side*.35]}><sphereGeometry args={[.14,6,4]}/><meshBasicMaterial color={i%2?'#ff92bb':'#83eddd'}/></mesh>)}
      </group>;
    })}</group>
    <group ref={halo}>{Array.from({length:8},(_,i)=>{
      const a=i/8*Math.PI*2;
      return <mesh key={i} position={[Math.cos(a)*.85,Math.sin(a*2)*.24,Math.sin(a)*.85]} rotation={[0,0,a]}>
        <octahedronGeometry args={[wear==='petals'?.1:.075]}/><meshBasicMaterial color={wear==='petals'?'#ff9ec4':'#ffe481'}/>
      </mesh>;
    })}</group>
  </>;
}

function LetterGlyph({letter}:{letter:string}){
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=288;
  const ctx=canvas.getContext('2d')!;
  const grad=ctx.createLinearGradient(0,0,256,288);
  grad.addColorStop(0,'#fff3a8');grad.addColorStop(1,'#ffb838');
  ctx.fillStyle=grad;ctx.beginPath();ctx.roundRect(10,10,236,268,40);ctx.fill();
  ctx.strokeStyle='#ffffff';ctx.lineWidth=12;ctx.stroke();
  ctx.strokeStyle='#b86b15';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(24,24,208,240,28);ctx.stroke();
  ctx.fillStyle='#4a2511';ctx.font='900 188px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(letter,128,150,202);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
 },[letter]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <mesh><planeGeometry args={[1.32,1.48]}/><meshBasicMaterial map={texture} transparent side={T.DoubleSide} toneMapped={false}/></mesh>;
}
