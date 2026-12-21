import {redirect} from 'next/navigation';
import {ExploreWorlds} from '../components/explore-worlds';
import {normalizeWorld,worldStyles,type WorldStyle} from '../../game/explore-worlds';
import {loadWorldById} from './load-world';
import type {Metadata} from 'next';

export async function generateMetadata({searchParams}:{searchParams:Promise<{scene?:string;id?:string}>}):Promise<Metadata>{
 const {scene,id}=await searchParams;
 const saved=await loadWorldById(id);
 if(saved.state==='public'||saved.state==='published')return {title:saved.world.name+' · Wonderland',description:saved.world.description};
 let name='Explore Worlds';
 if(typeof scene==='string'&&scene.length<=2500){try{const value=JSON.parse(scene);if(typeof value.name==='string')name=value.name.trim().slice(0,54)||name;}catch{}}
 return {title:name+' · Wonderland',description:'A shared scene from Explore Worlds.'};
}

export default async function SharedWorld({searchParams}:{searchParams:Promise<{scene?:string;id?:string}>}){
 const {scene,id}=await searchParams;
 if(typeof id==='string'&&id.trim())redirect('/world/'+encodeURIComponent(id.trim()));
 let raw:unknown=null;
 if(typeof scene==='string'&&scene.length<=2500){try{raw=JSON.parse(scene);}catch{}}
 const style=raw&&typeof raw==='object'&&worldStyles.includes((raw as {style?:WorldStyle}).style as WorldStyle)?(raw as {style:WorldStyle}).style:'toy';
 const world=normalizeWorld(raw,1,'',style);
 return <ExploreWorlds initialWorld={world} initialStyle={style}/>;
}
