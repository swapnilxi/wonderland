'use client';

import {useFrame} from '@react-three/fiber';
import {useEffect,useLayoutEffect,useMemo,useRef,type ReactNode,type RefObject} from 'react';
import * as T from 'three';
import {bridges,lanes,riverCenter,snowHeight,villageEvents,villageGround} from './christmas-village-v2';
import {worldEventProgress} from './world-activities';

export const villageCurve=(points:readonly (readonly [number,number])[],closed=false)=>
 new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),closed,'centripetal');

export function useGeometry(build:()=>T.BufferGeometry){
 const geometry=useMemo(build,[build]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return geometry;
}

function surface(positions:number[],indices:number[],colors?:number[],uv?:number[]){
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 if(colors)geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 if(uv)geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 return geometry;
}

function gridIndices(columns:number,rows:number){
 const indices:number[]=[];
 for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
  const a=j*(columns+1)+i;
  indices.push(a,a+columns+1,a+1,a+1,a+columns+1,a+columns+2);
 }
 return indices;
}

function buildTerrain(segments:number){
 const positions:number[]=[],colors:number[]=[];
 const half=171;
 const blue=new T.Color('#a6bdd9'),white=new T.Color('#e0edf6'),river=new T.Color('#455865'),color=new T.Color();
 for(let j=0;j<=segments;j++)for(let i=0;i<=segments;i++){
  const x=i/segments*half*2-half,z=j/segments*half*2-half;
  const y=snowHeight(x,z);
  const drift=.63+.14*Math.sin(x*.43+z*.18)+.13*Math.cos(z*.39-x*.1)+.08*Math.sin(x*1.1-z*.9);
  const c=color.copy(blue).lerp(white,drift).lerp(river,T.MathUtils.smoothstep(-y,.2,1.55));
  positions.push(x,y-.07,z);colors.push(c.r,c.g,c.b);
 }
 return surface(positions,gridIndices(segments,segments),colors);
}

type Curve=T.CatmullRomCurve3;
export function buildRibbon(curve:Curve,width:number,base:number,steps:number,ground=(x:number,z:number)=>snowHeight(x,z)){
 const positions:number[]=[],uv:number[]=[];
 for(let i=0;i<=steps;i++){
  const time=i/steps;
  const p=curve.getPointAt(time),t=curve.getTangentAt(time);
  for(const side of [-1,1]){
   const x=p.x+t.z*side*width*.5,z=p.z-t.x*side*width*.5;
   positions.push(x,ground(x,z)+base,z);
   uv.push((side+1)/2,time*curve.getLength()/width);
  }
 }
 return surface(positions,gridIndices(1,steps),undefined,uv);
}

const roadMaterial=(trail:boolean)=>new T.ShaderMaterial({
 side:T.DoubleSide,
 uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{trail:{value:trail?1:0}}]),
 fog:true,transparent:true,depthWrite:false,
 vertexShader:`
 varying vec2 vUv;
 #include <fog_pars_vertex>
 void main(){
  vUv=uv;
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,
 fragmentShader:`
 varying vec2 vUv;
 uniform float trail;
 #include <fog_pars_fragment>
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){
  vec2 p=vUv*vec2(9.,12.);
  p.x+=mod(floor(p.y),2.)*.5;
  vec2 cell=fract(p);
  float grout=smoothstep(.017,.09,min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y)));
  float flake=hash(floor(vUv*vec2(270.,334.)));
  float stone=hash(floor(p));
  float edge=1.-smoothstep(.34,.499,abs(vUv.x-.5)+(flake-.5)*.075);
  float powder=smoothstep(.22,.49,abs(vUv.x-.5))*.8;
  vec3 rock=mix(vec3(.16,.23,.31),vec3(.38,.46,.55),stone*.72+grout*.28);
  vec3 frost=vec3(.35,.47,.56)+(flake-.5)*.10;
  gl_FragColor=vec4(mix(rock,frost,max(trail*.66,powder)),edge*.90);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`,
});

function Lane({entry}:{entry:(typeof lanes)[number]}){
 const geometry=useGeometry(useMemo(()=>()=>buildRibbon(villageCurve(entry.points),entry.width,.035,Math.ceil(entry.points.length*12)),[entry]));
 const material=useMemo(()=>roadMaterial(!!entry.trail),[entry.trail]);
 useEffect(()=>()=>material.dispose(),[material]);
 return <mesh geometry={geometry} material={material} renderOrder={1}/>;
}

const moonDirection=new T.Vector3(-.42,.275,-.86).normalize();
const skyVertex=`
 varying vec3 vDir;
 void main(){
  vDir=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const skyFragment=`
 varying vec3 vDir;
 uniform vec3 moon;
 float hash(vec2 p){return fract(sin(dot(p,vec2(41.7,93.1)))*43758.5453);}
 void main(){
  vec3 d=normalize(vDir);
  float height=max(0.,d.y);
  vec3 col=mix(vec3(.105,.190,.286),vec3(.008,.016,.055),smoothstep(0.,.72,height));
  float a=length(d-moon);
  col+=vec3(.32,.44,.67)*exp(-a*10.)*.7;
  col+=vec3(.23,.35,.59)*exp(-a*24.)*.6;
  float disc=1.-smoothstep(.024,.026,a);
  vec2 cr=d.xy*760.;
  float grain=hash(floor(cr))*.11 + sin(cr.x*.19+sin(cr.y*.23)*2.)*sin(cr.y*.31)*.09;
  col=mix(col,vec3(.94,.91,.81)+grain,disc);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;

function buildRidge(){
 const pos:number[]=[],colors:number[]=[],indices:number[]=[];
 const shades=[new T.Color('#354760'),new T.Color('#566f92'),new T.Color('#becfe3')];
 for(let layer=0;layer<3;layer++){
  const segments=184,offset=pos.length/3;
  for(let i=0;i<=segments;i++){
   const a=i/segments*Math.PI*2;
   const ridge=10*Math.sin(a*7+layer)+7*Math.cos(a*11-layer)+4*Math.sin(a*21+layer*2)+2*Math.cos(a*49);
   const peak=20+layer*8+ridge*.83;
   for(let j=0;j<=5;j++){
    const t=j/5;
    const rad=126+layer*17+(1-t)*17+Math.sin(a*17+j*.9+layer)*4;
    const h=t*peak+Math.sin(a*29+j*3)*2*t;
    const slope=.5+.34*Math.sin(a*38+j*1.4)+.16*Math.cos(a*21+j*4);
    const c=shades[0].clone().lerp(shades[1],slope).lerp(shades[2],T.MathUtils.smoothstep(h,16+layer*7+slope*11,31+layer*9+slope*8));
    pos.push(Math.sin(a)*rad,h,Math.cos(a)*rad);colors.push(c.r,c.g,c.b);
   }
  }
  for(const index of gridIndices(5,segments))indices.push(offset+index);
 }
 return surface(pos,indices,colors);
}

const curtainVertex=`
 varying vec2 vUv;
 uniform float time;
 void main(){
  vUv=uv;
  vec3 p=position;
  p.z+=sin(uv.x*21.+time*.25)*4.;
  p.y+=sin(uv.x*13.+time*.31)*3.;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const curtainFragment=`
 varying vec2 vUv;
 uniform float time;
 uniform float alpha;
 void main(){
  float x=vUv.x,y=vUv.y;
  float fold=.57+.24*sin(x*80.+sin(x*18.)*4.+time*.33)+.15*sin(x*177.+time*.55);
  float bottom=.21+.1*sin(x*13.)+.045*cos(x*31.+time*.2);
  float ribbon=smoothstep(bottom-.055,bottom,y)*(1.-smoothstep(bottom,bottom+.61,y));
  float fade=sin(x*3.14159);
  vec3 c=mix(vec3(.09,.62,.42),vec3(.16,.19,.58),smoothstep(.28,.76,y));
  gl_FragColor=vec4(c,alpha*fade*ribbon*fold);
  #include <colorspace_fragment>
 }`;

export function VillageSky({time,boosted,hideDome=false,showAurora=true}:{time:RefObject<number>;boosted:boolean;hideDome?:boolean;showAurora?:boolean}){
 const ridge=useGeometry(buildRidge);
 const curtain=useRef<T.ShaderMaterial>(null);
 const uniforms=useMemo(()=>({time:{value:0},alpha:{value:0}}),[]);
 const skyUniforms=useMemo(()=>({moon:{value:moonDirection}}),[]);
 useFrame(()=>{
  if(!curtain.current)return;
  const t=time.current;
  const phase=worldEventProgress(t,villageEvents.aurora);
  curtain.current.uniforms.time.value=t;
  curtain.current.uniforms.alpha.value=.16+(phase===null?0:Math.sin(phase*Math.PI)*.65)+(boosted?.15:0);
 });
 return <>
  {!hideDome&&<mesh renderOrder={-10}>
   <sphereGeometry args={[242,36,18]}/>
   <shaderMaterial uniforms={skyUniforms} vertexShader={skyVertex} fragmentShader={skyFragment} side={T.BackSide} depthWrite={false}/>
  </mesh>}
  <mesh geometry={ridge}>
   <meshStandardMaterial vertexColors roughness={.95} side={T.DoubleSide}/>
  </mesh>
  {showAurora&&<mesh position={[1,39,-110]} rotation={[-.09,.06,-.05]}>
   <planeGeometry args={[176,38,52,9]}/>
   <shaderMaterial ref={curtain} uniforms={uniforms} vertexShader={curtainVertex} fragmentShader={curtainFragment} transparent depthWrite={false} side={T.DoubleSide} blending={T.AdditiveBlending}/>
  </mesh>}
 </>;
}

const iceVertex=`
 varying vec2 vUv;
 #include <fog_pars_vertex>
 void main(){
  vUv=uv;
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`;
const iceFragment=`
 varying vec2 vUv;
 uniform float time;
 uniform float river;
 #include <fog_pars_fragment>
 float hash(vec2 p){return fract(sin(dot(p,vec2(68.37,19.4)))*43758.5453);}
 float crack(vec2 p){
  vec2 ip=floor(p), fp=fract(p);
  float a=32.,b=32.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   vec2 n=vec2(float(x),float(y));
   vec2 jitter=vec2(hash(ip+n),hash(ip+n+21.));
   float d=length(n+jitter-fp);
   if(d<a){b=a;a=d;}else{b=min(b,d);}
  }
  return 1.-smoothstep(.004,.036,b-a);
 }
 void main(){
  vec2 p=vUv;
  vec3 color;
  if(river>.5){
   float ripple=sin(p.y*24.-time*2.2+sin(p.x*9.)*2.1)*.5+.5;
   float bank=smoothstep(.20,.5,abs(p.x-.5));
   color=mix(vec3(.032,.095,.15)+ripple*.046,vec3(.33,.51,.62),bank*.89);
  }else{
   float edge=smoothstep(.30,.51,length(p-.5));
   float bands=sin(p.x*36.+p.y*11.)*.5+.5;
   float sheen=exp(-abs(p.y-.56+.12*sin(p.x*13.))*22.)*.095;
   color=mix(vec3(.092,.22,.34)+bands*.022,vec3(.36,.51,.64),edge);
   color+=crack(p*vec2(13.,8.)+vec2(.04*sin(p.y*71.),0.))*.085+sheen;
  }
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`;

function IceMaterial({river=false}:{river?:boolean}){
 const uniforms=useMemo(()=>T.UniformsUtils.merge([T.UniformsLib.fog,{time:{value:0},river:{value:river?1:0}}]),[river]);
 useFrame(({clock})=>{uniforms.time.value=clock.elapsedTime;});
 return <shaderMaterial uniforms={uniforms} vertexShader={iceVertex} fragmentShader={iceFragment} fog side={T.DoubleSide}/>;
}

function buildRiver(){
 const points=Array.from({length:37},(_,i):[number,number]=>{
  const z=-81+i*4.5;
  return [riverCenter(z),z];
 });
 return buildRibbon(villageCurve(points),6.1,-.73,146,()=>0);
}

export function Timber({position,size,color='#513d3a',rotation,snow=false}:{position:[number,number,number];size:[number,number,number];color?:string;rotation?:[number,number,number];snow?:boolean}){
 return <group position={position} rotation={rotation}>
  <mesh><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.79}/></mesh>
  {snow&&<mesh position={[0,size[1]/2+.035,0]}><boxGeometry args={[size[0]+.025,.08,size[2]+.03]}/><meshStandardMaterial color="#d6e6f2" roughness={.93}/></mesh>}
 </group>;
}

function Bridge({z}:{z:number}){
 return <group position={[riverCenter(z),0,z]}>
  {Array.from({length:18},(_,i)=><Timber key={i} position={[(i-8.5)*.6,.08,0]} size={[.57,.24,4.8]} color={i%3===0?'#806457':'#6a5146'}/>)}
  {[-2.28,2.28].map(side=><group key={side}>
   <Timber position={[0,1.21,side]} size={[11.6,.16,.18]} snow/>
   <Timber position={[0,.58,side]} size={[11.4,.12,.12]}/>
   {[-5.4,-2.7,0,2.7,5.4].map(x=><Timber key={x} position={[x,.63,side]} size={[.2,1.4,.23]} snow/>)}
  </group>)}
  <Lantern x={-5.5} z={2.55} y={0}/>
  <Lantern x={5.5} z={-2.55} y={0}/>
 </group>;
}

export function Lantern({x,z,y=villageGround(x,z),short=false,color='#ffd79c'}:{x:number;z:number;y?:number;short?:boolean;color?:string}){
 const h=short?1.55:3.25;
 return <group position={[x,y,z]}>
  <Timber position={[0,h/2,0]} size={[.14,h,.14]} color="#343344"/>
  <mesh position={[0,h,.0]}><boxGeometry args={[.35,.48,.35]}/><meshBasicMaterial color={color} toneMapped={false}/></mesh>
  <Timber position={[0,h+.27,0]} size={[.54,.09,.54]} color="#2e3140" snow/>
  <Timber position={[0,h-.26,0]} size={[.46,.10,.46]} color="#2e3140"/>
  {[-1,1].flatMap(i=>[-1,1].map(j=><Timber key={i+':'+j} position={[i*.175,h,j*.175]} size={[.035,.5,.035]} color="#383244"/>))}
  <mesh position={[0,h,0]} renderOrder={2}>
   <sphereGeometry args={[.7,12,8]}/><meshBasicMaterial color={color} transparent opacity={.065} depthWrite={false} blending={T.AdditiveBlending}/>
  </mesh>
 </group>;
}

export function WindowPane({position,width=1.78,height=1.78}:{position:[number,number,number];width?:number;height?:number}){
 return <group position={position}>
  <Timber position={[0,0,0]} size={[width+.19,height+.19,.13]} color="#4a393e"/>
  <mesh position={[0,0,.075]}><boxGeometry args={[width,height,.07]}/><meshStandardMaterial color="#ffdda0" emissive="#ff9c49" emissiveIntensity={.92} roughness={.43}/></mesh>
  <Timber position={[0,0,.13]} size={[width,.06,.08]} color="#705044"/>
  <Timber position={[0,0,.13]} size={[.07,height,.08]} color="#705044"/>
  <Timber position={[0,-height*.49,.17]} size={[width+.31,.13,.35]} snow/>
  {[-.39,.39].map(side=><mesh key={side} position={[side*width,0,.123]} rotation={[0,0,side*.06]}>
   <planeGeometry args={[width*.21,height*.91]}/><meshStandardMaterial color="#dbb08c" emissive="#c38557" emissiveIntensity={.5} transparent opacity={.69}/>
  </mesh>)}
 </group>;
}

export function Garland({points,color='#ffe1ad'}:{points:[number,number,number][];color?:string}){
 const curve=useMemo(()=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),[points]);
 const material=useMemo(()=>new T.MeshBasicMaterial({color,toneMapped:false}),[color]);
 const lights=useRef<T.InstancedMesh>(null);
 const length=Math.ceil(curve.getLength()*2.3);
 useLayoutEffect(()=>{
  const tmp=new T.Object3D();
  curve.getSpacedPoints(length-1).forEach((p,i)=>{tmp.position.copy(p);tmp.position.y-=.08;tmp.updateMatrix();lights.current?.setMatrixAt(i,tmp.matrix);});
  if(lights.current){lights.current.instanceMatrix.needsUpdate=true;lights.current.computeBoundingSphere();}
 },[curve,length]);
 useEffect(()=>()=>material.dispose(),[material]);
 return <>
  <mesh><tubeGeometry args={[curve,26,.025,4,false]}/><meshStandardMaterial color="#4b4e3a"/></mesh>
  <instancedMesh ref={lights} args={[undefined,material,length]}><sphereGeometry args={[.068,7,5]}/></instancedMesh>
 </>;
}

function Falls(){
 const shimmer=useRef<T.MeshBasicMaterial>(null);
 useFrame(({clock})=>{if(shimmer.current)shimmer.current.opacity=.26+Math.sin(clock.elapsedTime*1.1)*.065;});
 return <group position={[riverCenter(-78),0,-78]}>
  {Array.from({length:11},(_,i)=>{
   const x=(i-5)*2.6,h=6+Math.cos(i*.52)*2.3+(i%3)*1.1;
   return <group key={i} position={[x,h*.38,-.7*(i%3)]} rotation={[.1*(i%3),i*.19,-.11+(i%4)*.07]}>
    <mesh><dodecahedronGeometry args={[h*.66,0]}/><meshStandardMaterial color={i%2?'#54627b':'#44526c'} roughness={.85} flatShading/></mesh>
    <mesh position={[.2,h*.47,.1]} scale={[1,.28,.9]}><icosahedronGeometry args={[h*.51,0]}/><meshStandardMaterial color="#d4e5f0" roughness={.87}/></mesh>
   </group>;
  })}
  {Array.from({length:14},(_,i)=>{
   const h=6.1+Math.sin(i*.37)*1.7;
   return <mesh key={i} position={[(i-6.5)*.37,h*.5-.5,3.2+Math.sin(i*.8)*.56]} rotation={[.19,0,Math.sin(i)*.052]}>
    <cylinderGeometry args={[.21,.47,h,5]}/><meshStandardMaterial color={i%3?'#9fc5d8':'#d2eff2'} emissive="#3a7590" emissiveIntensity={.4} roughness={.34}/>
   </mesh>;
  })}
  <mesh position={[0,3.1,3.8]} rotation={[.18,0,0]}>
   <planeGeometry args={[4.1,6.8]}/><meshBasicMaterial ref={shimmer} transparent color="#c0eeff" side={T.DoubleSide} depthWrite={false}/>
  </mesh>
 </group>;
}

const fineTerrain=()=>buildTerrain(228);
const compactTerrain=()=>buildTerrain(152);

export function VillageLandscape({children,compact=false}:{children?:ReactNode;compact?:boolean}){
 const terrain=useGeometry(compact?compactTerrain:fineTerrain),river=useGeometry(buildRiver);
 return <>
  <mesh geometry={terrain} receiveShadow><meshStandardMaterial vertexColors roughness={.94}/></mesh>
  {lanes.map((entry,i)=><Lane key={i} entry={entry}/>)}
  <mesh geometry={river}><IceMaterial river/></mesh>
  {bridges.map(z=><Bridge key={z} z={z}/>)}
  <Falls/>
  <Snowbanks/>
  <mesh position={[48,.033,-10]} rotation={[-Math.PI/2,0,0]} scale={[22,16,1]}><circleGeometry args={[1,80]}/><IceMaterial/></mesh>
  {children}
 </>;
}

export function firGeometry(segments:number,height:number,radius:number,snow=false){
 const positions:number[]=[],colors:number[]=[];
 const bands=snow?[[.34,.9],[.12,.97],[-.14,.74],[-.45,.36],[-.51,.24]]:
  [[-.14,.03],[.46,1.02],[.36,.96],[.02,.67],[-.27,.39],[-.51,.135],[-.58,.007]];
 const dark=new T.Color(snow?'#bacfe2':'#193d43'),lit=new T.Color(snow?'#f2f5f8':'#3a6b64');
 for(let i=0;i<bands.length;i++)for(let j=0;j<=segments;j++){
  const angle=j/segments*Math.PI*2;
  const [level,size]=bands[i];
  const whisker=Math.cos(angle*8+i*.27)*.115+Math.sin(angle*3+i*.68)*.065+Math.sin(angle*17+i*1.1)*.039;
  const r=radius*size*(1+whisker);
  const y=-height*level+(Math.sin(angle*8+.6)+Math.cos(angle*3))*(i<2?.085:.025)*height;
  const tone=dark.clone().lerp(lit,.31+i/(bands.length*2)+Math.sin(angle*6)*.12);
  positions.push(Math.cos(angle)*r,y,Math.sin(angle)*r);
  colors.push(tone.r,tone.g,tone.b);
 }
 return surface(positions,gridIndices(segments,bands.length-1),colors);
}

export function FirTier({height,radius,snow=false}:{height:number;radius:number;snow?:boolean}){
 const geometry=useGeometry(useMemo(()=>()=>firGeometry(36,height,radius,snow),[height,radius,snow]));
 return <mesh geometry={geometry}><meshStandardMaterial vertexColors side={T.DoubleSide} roughness={.84}/></mesh>;
}

export function Finial({position,size=.82}:{position:[number,number,number];size?:number}){
 const shape=useMemo(()=>{
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
   const a=Math.PI/2+i*Math.PI/5,r=i%2?.45*size:size;
   if(i===0)shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);
   else shape.lineTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  shape.closePath();
  return shape;
 },[size]);
 return <mesh position={position} rotation={[0,.14,0]}>
  <extrudeGeometry args={[shape,{depth:.12,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2,steps:1}]}/>
  <meshStandardMaterial color="#ffe2a1" emissive="#f6b767" emissiveIntensity={.88} roughness={.28} metalness={.35}/>
 </mesh>;
}

function glowTexture(){
 const texture=new T.DataTexture(new Uint8Array(32*32*4),32,32);
 const data=texture.image.data as Uint8Array;
 for(let i=0;i<1024;i++){
  const r=Math.hypot((i%32-15.5)/15.5,(Math.floor(i/32)-15.5)/15.5);
  data.set([255,196,137,Math.round(91*Math.max(0,1-r)**2)],i*4);
 }
 texture.needsUpdate=true;
 texture.magFilter=T.LinearFilter;
 texture.colorSpace=T.SRGBColorSpace;
 return texture;
}

export function LanternPools({points}:{points:[number,number,number][]}){
 const light=useMemo(glowTexture,[]);
 const group=useRef<T.InstancedMesh>(null);
 useEffect(()=>()=>light.dispose(),[light]);
 useLayoutEffect(()=>{
  const temp=new T.Object3D();temp.rotation.x=-Math.PI/2;
  points.forEach(([x,z,r],i)=>{
   temp.position.set(x,villageGround(x,z)+.057,z);
   temp.scale.set(r,r,1);temp.updateMatrix();group.current?.setMatrixAt(i,temp.matrix);
  });
  if(group.current){group.current.instanceMatrix.needsUpdate=true;group.current.computeBoundingSphere();}
 },[points]);
 return <instancedMesh ref={group} args={[undefined,undefined,points.length]} renderOrder={2}>
  <planeGeometry args={[1,1]}/><meshBasicMaterial map={light} transparent depthWrite={false} blending={T.AdditiveBlending} toneMapped={false}/>
 </instancedMesh>;
}

export function Snowbanks(){
 const props=useMemo(()=>{
  const entries:{position:Vec3;scale:Vec3;rotation:number;shade:T.Color}[]=[];
  for(let i=0;i<112;i++){
   const t=i*2.39996323,k=.17+i%13/16;
   let x:number,z:number;
   if(i<43){
    const a=i*2.399,chill=1.04+((i%4)*.033);
    x=48+Math.cos(a)*22*chill;z=-10+Math.sin(a)*16*chill;
   }else if(i<76){x=riverCenter(i*4.7-270)+(i%2?1:-1)*(5.1+k);z=i*4.7-270;}
   else{x=Math.sin(t)*89*k;z=40+Math.cos(t)*29;}
   if(lanes.some(l=>l.points.some(([px,pz])=>Math.hypot(x-px,z-pz)<2.3)))continue;
   if(x>22&&x<66&&z>-44&&z<-16)continue; // Keep Cathedral/Gardens & east train curve clear of snowbanks
   entries.push({position:[x,villageGround(x,z)-.29,z],scale:[1+k*2,.45+k*.71,.6+k*1.32],
    rotation:t,shade:new T.Color(i%4===0?'#c4d4e4':'#d9e6f0')});
  }
  return entries;
 },[]);
 const group=useRef<T.InstancedMesh>(null);
 useLayoutEffect(()=>{
  const tmp=new T.Object3D();
  props.forEach((mark,i)=>{
   tmp.position.set(...mark.position);tmp.scale.set(...mark.scale);tmp.rotation.y=mark.rotation;
   tmp.updateMatrix();group.current?.setMatrixAt(i,tmp.matrix);group.current?.setColorAt(i,mark.shade);
  });
  if(group.current){
   group.current.instanceMatrix.needsUpdate=true;group.current.computeBoundingSphere();
   if(group.current.instanceColor)group.current.instanceColor.needsUpdate=true;
  }
 },[props]);
 return <instancedMesh ref={group} args={[undefined,undefined,props.length]}>
  <icosahedronGeometry args={[1,1]}/><meshStandardMaterial roughness={.95}/>
 </instancedMesh>;
}
type Vec3=[number,number,number];
