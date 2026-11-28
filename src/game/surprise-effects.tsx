import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as T from 'three';
import { birthday } from './config';
import { Ring } from './models';
import { useGame } from './state';

const colors=birthday.colors.map(color=>new T.Color(color));
const gold=[new T.Color('#ffd36a'),new T.Color('#ff9d3e'),new T.Color('#fff4bf')];
const heart=new T.Shape();
heart.moveTo(0,-.9);
heart.bezierCurveTo(-.65,-.48,-1,-.02,-1,.44);
heart.bezierCurveTo(-1,1.04,-.3,1.12,0,.55);
heart.bezierCurveTo(.3,1.12,1,1.04,1,.44);
heart.bezierCurveTo(1,-.02,.65,-.48,0,-.9);

export function SurpriseEffects() {
  const arcs=useRef<T.Group>(null);
  const balloons=useRef<T.InstancedMesh>(null);
  const lanternMesh=useRef<T.InstancedMesh>(null);
  const wings=useRef<T.InstancedMesh>(null);
  const hearts=useRef<T.InstancedMesh>(null);
  const sparks=useRef<T.InstancedMesh>(null);
  const helper=useMemo(()=>new T.Object3D(),[]);
  useFrame(({camera})=>{
    const state=useGame.getState();
    const now=performance.now();
    const t=state.surprise&&!state.surprise.restoring?(now-state.surprise.started)/1000-3.45:-1;
    const mini=state.giftShow?(now-state.giftShow.started)/1000:-1;
    const rainbow=state.giftShow?.kind==='rainbow'&&mini<10;
    const lanterns=state.giftShow?.kind==='gold'&&mini<11;
    const dancing=state.giftShow?.kind==='animals'&&mini<11;
    if(arcs.current){
      arcs.current.visible=rainbow;
      if(rainbow){
        arcs.current.scale.setScalar(T.MathUtils.smootherstep(Math.min(mini,1.65),0,1.65)*(mini<8.4?1:Math.max(.001,(10-mini)/1.6)));
        arcs.current.position.y=.7+Math.min(mini,2)*.45;
      }
    }
    if(!balloons.current||!lanternMesh.current||!wings.current||!hearts.current||!sparks.current)return;
    const flying=Math.max(0,t);
    const bright=t>=0&&t<7.7;
    const low=state.reduced?.45:1;
    const list=[
      {mesh:balloons.current,count:bright?56:0,kind:'balloons'},
      {mesh:lanternMesh.current,count:lanterns?67:0,kind:'lanterns'},
      {mesh:wings.current,count:bright?132:0,kind:'wings'},
      {mesh:hearts.current,count:bright?34:dancing?44:0,kind:'hearts'},
      {mesh:sparks.current,count:bright?100:rainbow?75:lanterns?46:0,kind:'sparks'},
    ];
    for(const {mesh,count,kind} of list){
      if(!count&&!mesh.count)continue;
      let visible=0;
      for(let i=0;i<Math.floor(count*low);i++){
        const wing=kind==='wings';
        const j=wing?Math.floor(i/2):i;
        const random=(j*37%109)/109;
        const phase=bright?flying:mini;
        const age=phase-random*(bright?1.45:2.3);
        if(age<0)continue;
        const angle=j*2.399963+(wing?Math.sin(age*1.7+j)*.28:0);
        const distance=Math.min(bright?8:10,age*(1.35+random*.85))*(.55+random*.55);
        const height=bright?3.1+Math.min(9,age*(kind==='balloons'?1.6:.83)+Math.sin(age*3.5+j)*.35):
          lanterns?(kind==='lanterns'?3.42:2.2)+age*1.7:kind==='hearts'?1+age*.58:1+distance*.51+Math.sin(age*3+j)*.3;
        const fade=Math.min(1,age*4,Math.max(.01,(bright?7.7-flying:11-mini)*.72));
        const s=(kind==='lanterns'?.27+random*.17:kind==='balloons'?.19+random*.18:kind==='hearts'?.15+random*.10:wing?.16+random*.13:.075+random*.115)*fade;
        helper.position.set(Math.cos(angle)*distance,height,Math.sin(angle)*distance*.55);
        helper.rotation.set(0,0,0);
        if(wing){
          const side=i%2?1:-1;
          helper.position.x+=side*.23;
          helper.rotateZ(side*(.6+.78*Math.sin(age*14+j)));
          helper.scale.set(s*.7,s*1.28,s*.22);
        }else if(kind==='hearts'){
          helper.quaternion.copy(camera.quaternion);
          helper.rotateZ(Math.sin(j)*.35);
          helper.scale.setScalar(s);
        }else{
          helper.rotation.set(.17,angle,Math.sin(j)*.18);
          helper.scale.set(s,kind==='balloons'?s*1.22:s,s);
        }
        helper.updateMatrix();
        mesh.setMatrixAt(visible,helper.matrix);
        mesh.setColorAt(visible++,lanterns?gold[j%gold.length]:colors[(j+(kind==='hearts'?5:0))%colors.length]);
      }
      mesh.count=visible;
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  });
  return <>
    <group ref={arcs} visible={false}>
      <group position={[0,-1.4,-10]}>
        {birthday.colors.slice(0,7).map((color,i)=><Ring key={color} p={[0,0,-i*.07]} r={17+i*.56} w={.26} c={color} half/>)}
      </group>
      <group position={[0,.35,-2.8]}>
        {birthday.colors.slice(0,7).map((color,i)=><Ring key={color} r={5.2+i*.26} w={.115} c={color} half/>)}
      </group>
    </group>
    <instancedMesh ref={balloons} args={[undefined,undefined,67]} count={0} frustumCulled={false}><sphereGeometry args={[1,10,7]}/><meshBasicMaterial toneMapped={false}/></instancedMesh>
    <instancedMesh ref={lanternMesh} args={[undefined,undefined,67]} count={0} frustumCulled={false}>
      <cylinderGeometry args={[.94,.69,1.96,8]}/><meshBasicMaterial toneMapped={false}/>
    </instancedMesh>
    <instancedMesh ref={wings} args={[undefined,undefined,132]} count={0} frustumCulled={false}><sphereGeometry args={[1,8,5]}/><meshBasicMaterial toneMapped={false}/></instancedMesh>
    <instancedMesh ref={hearts} args={[undefined,undefined,44]} count={0} frustumCulled={false}><shapeGeometry args={[heart,8]}/><meshBasicMaterial toneMapped={false} side={T.DoubleSide}/></instancedMesh>
    <instancedMesh ref={sparks} args={[undefined,undefined,108]} count={0} frustumCulled={false}><octahedronGeometry/><meshBasicMaterial toneMapped={false}/></instancedMesh>
  </>;
}
