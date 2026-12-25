import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {ChristmasVillageEntry} from '../../components/christmas-village-entry';
import {ExploreWorlds} from '../../components/explore-worlds';
import {loadWorldById} from '../load-world';

export const dynamic='force-dynamic';

function decodeWorldId(raw:string){
 try{return decodeURIComponent(raw).trim();}catch{return raw.trim();}
}

export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{
 const {id}=await params;
 const result=await loadWorldById(decodeWorldId(id));
 if(result.state==='published'){
  const title='Christmas Village · Wonderland';
  const description=result.world.description;
  const url='https://wonderlaand.vercel.app/world/christmas-village';
  const image='https://wonderlaand.vercel.app/christmas-village.jpg';
  return {title,description,alternates:{canonical:url},openGraph:{type:'website',title,description,url,
   images:[{url:image,width:1200,height:630,alt:'The grand Christmas tree in Wonderland’s snowy plaza'}]},
   twitter:{card:'summary_large_image',title,description,images:[image]}};
 }
 if(result.state==='public')return {title:result.world.name+' · Wonderland',description:result.world.description};
 return {title:'Explore Worlds · Wonderland',description:'A shared scene from Explore Worlds.'};
}

export default async function WorldByIdPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const worldId=decodeWorldId(id);
 const result=await loadWorldById(worldId);
 if(result.state==='missing')notFound();
 if(result.state==='published'){
  return <ChristmasVillageEntry description={result.world.description}/>;
 }
 if(result.state==='public'){
  return <ExploreWorlds initialWorld={result.world} initialStyle={result.world.style} initialSavedId={result.id}/>;
 }
 return <ExploreWorlds initialLookupId={worldId}/>;
}
