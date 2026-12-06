import {ExploreWorlds} from '../components/explore-worlds';
import {normalizeWorld,worldStyles,type WorldStyle} from '../../game/explore-worlds';
import {configDatabase,storageReady} from '../../server/config-db';
import type {Metadata} from 'next';

async function loadSavedWorld(id?:string){
 if(!id||!storageReady())return null;
 try{
  const db=await configDatabase();
  const res=await db.execute({sql:'SELECT party_slug, world_json FROM wonderlaand_worlds WHERE id = ?',args:[id.trim()]});
  if(!res.rows.length)return null;
  const row=res.rows[0];
  if(String(row.party_slug||''))return null;
  const raw=JSON.parse(String(row.world_json));
  const style=worldStyles.includes(raw?.style)?raw.style as WorldStyle:'toy';
  return normalizeWorld(raw,1,'',style);
 }catch{return null;}
}

export async function generateMetadata({searchParams}:{searchParams:Promise<{scene?:string;id?:string}>}):Promise<Metadata>{
 const {scene,id}=await searchParams;
 const saved=await loadSavedWorld(id);
 if(saved)return {title:saved.name+' · Wonderland',description:saved.description};
 let name='Explore Worlds';
 if(typeof scene==='string'&&scene.length<=2500){try{const value=JSON.parse(scene);if(typeof value.name==='string')name=value.name.trim().slice(0,54)||name;}catch{}}
 return {title:name+' · Wonderland',description:'A shared scene from Explore Worlds.'};
}

export default async function SharedWorld({searchParams}:{searchParams:Promise<{scene?:string;id?:string}>}){
 const {scene,id}=await searchParams;
 const saved=await loadSavedWorld(id);
 if(saved)return <ExploreWorlds initialWorld={saved} initialStyle={saved.style}/>;
 let raw:unknown=null;
 if(typeof scene==='string'&&scene.length<=2500){try{raw=JSON.parse(scene);}catch{}}
 const style=raw&&typeof raw==='object'&&worldStyles.includes((raw as {style?:WorldStyle}).style as WorldStyle)?(raw as {style:WorldStyle}).style:'toy';
 const world=normalizeWorld(raw,1,'',style);
 return <ExploreWorlds initialWorld={world} initialStyle={style}/>;
}
