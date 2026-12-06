import {notFound} from 'next/navigation';
import Home from '../page';
import {ExploreWorlds} from '../components/explore-worlds';
import {createWorld} from '../../game/explore-worlds';
import type {Metadata} from 'next';

export async function generateMetadata({params}:{params:Promise<{world:string}>}):Promise<Metadata>{
 const {world}=await params;
 const title=world==='park'?'Amusement Park':world==='christmas'?'Christmas World':world==='cyberpunk'?'Cyberpunk World':'Birthday Wonderland';
 return {title:title+' · Wonderland',description:'Explore the '+title.toLowerCase()+' in Wonderland.'};
}

export default async function WorldRoute({params,searchParams}:{params:Promise<{world:string}>;searchParams:Promise<{party?:string}>}){
 const {world}=await params;
 const {party}=await searchParams;
 if(world==='birthday')return <Home entryWorld="birthday"/>;
 if(world==='park')return <Home entryWorld="park"/>;
 if(world==='christmas'||world==='cyberpunk')return <ExploreWorlds initialStyle={world} initialWorld={createWorld(1,'',world)} partySlug={typeof party==='string'?party:''}/>;
 notFound();
}
