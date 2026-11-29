import { useEffect, useState } from 'react';
import * as T from 'three';
import { birthday } from './config';
import { Box, Glow, Sign, Vehicle } from './models';
import { film } from './media';

export function Cinema({open}:{open:()=>void}) {
  const [screen, setScreen] = useState<T.VideoTexture | null>(null);
  useEffect(() => {
    if (!film.element) return;
    const texture = new T.VideoTexture(film.element);
    texture.colorSpace = T.SRGBColorSpace;
    setScreen(texture);
    return () => texture.dispose();
  }, []);
  return <group position={[0,0,-31]}>
    <Box p={[0,4,-1.2]} s={[14.9,8.48,.42]} c="#362653" r={.24}/>
    <mesh position={[0,4,-.96]} onClick={e=>{e.stopPropagation();open();}}><planeGeometry args={[14.1,7.93125]}/><meshBasicMaterial map={screen} color={screen ? 'white' : '#231e38'} toneMapped={false}/></mesh>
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
