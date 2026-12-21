import {createWorld,normalizeWorld,worldStyles,type ExploreWorld,type WorldStyle} from '../../game/explore-worlds';
import {configDatabase,storageReady} from '../../server/config-db';

export type LoadedWorldResult=
 |{state:'public'|'published';id:string;world:ExploreWorld}
 |{state:'party';id:string}
 |{state:'missing';id:string}
 |{state:'unavailable';id:string};

function publishedFallback(id:string):LoadedWorldResult|null{
 if(id!=='christmas-village')return null;
 const world:ExploreWorld={
  ...createWorld(1,'','christmas'),
  description:'Catch the North Star Express, follow lantern trails, and discover a Christmas village after dark.',
  feature:'lanterns',
  atmosphere:'night',
  seed:20261225,
 };
 return {state:'published',id,world};
}

export async function loadWorldById(rawId?:string):Promise<LoadedWorldResult>{
 const id=typeof rawId==='string'?rawId.trim():'';
 if(!id)return {state:'missing',id:''};
 if(!storageReady())return publishedFallback(id)??{state:'unavailable',id};
 try{
  const db=await configDatabase();
  const res=await db.execute({sql:'SELECT party_slug, world_json FROM wonderlaand_worlds WHERE id = ?',args:[id]});
  if(!res.rows.length)return publishedFallback(id)??{state:'missing',id};
  const row=res.rows[0];
  if(String(row.party_slug||''))return {state:'party',id};
  const raw=JSON.parse(String(row.world_json));
  const style=worldStyles.includes(raw?.style)?raw.style as WorldStyle:'toy';
  return {state:'public',id,world:normalizeWorld(raw,1,'',style)};
 }catch{
  return publishedFallback(id)??{state:'unavailable',id};
 }
}
