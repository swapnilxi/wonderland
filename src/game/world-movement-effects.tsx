'use client';

import {useFrame} from '@react-three/fiber';
import {useEffect,useLayoutEffect,useMemo,useRef,type RefObject} from 'react';
import * as T from 'three';

export type SurfaceMark={x:number;y:number;z:number;yaw:number;time:number;wheel:boolean};
const limit=112;

export function addSurfaceMark(marks:SurfaceMark[],mark:SurfaceMark){
 if(marks.length>=limit)marks.shift();
 marks.push(mark);
}

const vertex=`
 varying vec2 vUv;
 varying float age;
 attribute float fade;
 void main(){
  vUv=uv;
  age=fade;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`;
const fragment=`
 varying vec2 vUv;
 varying float age;
 void main(){
  vec2 p=vUv-.5;
  float alpha=1.-smoothstep(.03,.48,length(p));
  gl_FragColor=vec4(.11,.19,.28,alpha*age*.39);
  #include <colorspace_fragment>
 }`;

export function SurfaceMarks({marks,time}:{marks:RefObject<SurfaceMark[]>;time:RefObject<number>}){
 const ref=useRef<T.InstancedMesh>(null),dummy=useMemo(()=>new T.Object3D(),[]);
 const fade=useMemo(()=>new T.InstancedBufferAttribute(new Float32Array(limit),1).setUsage(T.DynamicDrawUsage),[]);
 useLayoutEffect(()=>{ref.current?.instanceMatrix.setUsage(T.DynamicDrawUsage);},[]);
 useFrame(()=>{
  const mesh=ref.current;
  if(!mesh)return;
  const entries=marks.current;
  while(entries.length&&time.current-entries[0].time>34)entries.shift();
  entries.forEach((mark,i)=>{
   dummy.position.set(mark.x,mark.y+.061,mark.z);
   dummy.rotation.set(-Math.PI/2,0,mark.yaw);
   dummy.scale.set(mark.wheel?.29:.33,mark.wheel?1.6:.59,1);
   dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   fade.setX(i,1-T.MathUtils.smoothstep(time.current-mark.time,13,34));
  });
  mesh.count=entries.length;
  mesh.instanceMatrix.needsUpdate=true;fade.needsUpdate=true;
 });
 return <instancedMesh ref={ref} args={[undefined,undefined,limit]} frustumCulled={false} renderOrder={2}>
  <planeGeometry args={[1,1]}><primitive object={fade} attach="attributes-fade"/></planeGeometry>
  <shaderMaterial vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false}/>
 </instancedMesh>;
}

function shadowTexture(){
 const side=32,bytes=new Uint8Array(side*side*4);
 for(let i=0;i<side*side;i++){
  const r=Math.hypot(i%side/31-.5,Math.floor(i/side)/31-.5);
  bytes.set([35,51,76,Math.round((1-T.MathUtils.smoothstep(r,.06,.5))*105)],i*4);
 }
 const map=new T.DataTexture(bytes,side,side);map.needsUpdate=true;map.magFilter=T.LinearFilter;
 return map;
}

export function ContactShadow({position,width,depth}:{position:[number,number,number];width:number;depth:number}){
 const map=useMemo(shadowTexture,[]);
 useEffect(()=>()=>map.dispose(),[map]);
 return <mesh position={position} rotation={[-Math.PI/2,0,0]} renderOrder={1}>
  <planeGeometry args={[width,depth]}/><meshBasicMaterial map={map} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2}/>
 </mesh>;
}

export function ParticleBurst({effect,compact=false}:{effect:{color:string;age:number};compact?:boolean}){
 const group=useRef<T.Points>(null);
 const count=compact?10:26;
 const positions=useMemo(()=>new Float32Array(count*3),[count]);
 useFrame(()=>{
  const points=group.current;
  if(!points)return;
  const t=effect.age;
  const data=points.geometry.getAttribute('position');
  for(let i=0;i<count;i++){
   const angle=i*2.39996323,r=(1.12+i%6*.235)*t;
   data.setXYZ(i,Math.cos(angle)*r,Math.sin(i*1.2)*.11+(1+i%4*.43)*t-2.2*t*t,Math.sin(angle)*r);
  }
  data.needsUpdate=true;
  (points.material as T.PointsMaterial).opacity=Math.max(0,1-t*1.33);
 });
 return <points ref={group} frustumCulled={false}>
  <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry>
  <pointsMaterial color={effect.color} size={compact?.11:.16} transparent depthWrite={false} blending={T.AdditiveBlending}/>
 </points>;
}
