import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {ExploreWorlds} from '../../components/explore-worlds';
import {loadWorldById} from '../load-world';

export const dynamic='force-dynamic';

function decodeWorldId(raw:string){
 try{return decodeURIComponent(raw).trim();}catch{return raw.trim();}
}

export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{
 const {id}=await params;
 const result=await loadWorldById(decodeWorldId(id));
 if(result.state==='public'||result.state==='published')return {title:result.world.name+' · Wonderland',description:result.world.description};
 return {title:'Explore Worlds · Wonderland',description:'A shared scene from Explore Worlds.'};
}

export default async function WorldByIdPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const worldId=decodeWorldId(id);
 const result=await loadWorldById(worldId);
 if(result.state==='missing')notFound();
 if(result.state==='published'){
  return <ExploreWorlds initialWorld={result.world} initialStyle={result.world.style} initialPublishedId={result.id}/>;
 }
 if(result.state==='public'){
  return <ExploreWorlds initialWorld={result.world} initialStyle={result.world.style} initialSavedId={result.id}/>;
 }
 return <ExploreWorlds initialLookupId={worldId}/>;
}
