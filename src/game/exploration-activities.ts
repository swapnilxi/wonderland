import type { ExploreWorld } from './explore-worlds';

export type WorldActivityKind='collect'|'beacon'|'vista';
export type WorldActivity={id:string;kind:WorldActivityKind;x:number;z:number;label:string;action:string;icon:string};
type Theme={collect:string;beacon:string;vista:string;collectIcon:string;beaconIcon:string;vistaIcon:string;beaconVerb:string};
const themes:Record<ExploreWorld['biome'],Theme>={
 forest:{collect:'Firefly',beacon:'Ancient tree',vista:'Forest lookout',collectIcon:'✦',beaconIcon:'♣',vistaIcon:'◈',beaconVerb:'Awaken'},
 desert:{collect:'Sun gem',beacon:'Oasis marker',vista:'Dune lookout',collectIcon:'◆',beaconIcon:'✺',vistaIcon:'◈',beaconVerb:'Light'},
 ocean:{collect:'Sea pearl',beacon:'Tide beacon',vista:'Reef lookout',collectIcon:'●',beaconIcon:'◉',vistaIcon:'◈',beaconVerb:'Light'},
 snow:{collect:'Snow crystal',beacon:'Winter lantern',vista:'Snowy lookout',collectIcon:'❄',beaconIcon:'✺',vistaIcon:'◈',beaconVerb:'Light'},
 space:{collect:'Star shard',beacon:'Orbit relay',vista:'Cosmic lookout',collectIcon:'✧',beaconIcon:'◇',vistaIcon:'◈',beaconVerb:'Activate'},
 garden:{collect:'Wildflower',beacon:'Bloom lantern',vista:'Garden lookout',collectIcon:'✿',beaconIcon:'✺',vistaIcon:'◈',beaconVerb:'Awaken'},
};
export function worldActivityTheme(world:ExploreWorld):Theme{
 if(world.style==='christmas')return {collect:'Hidden snowflake',beacon:'Village lantern',vista:'Holiday lookout',collectIcon:'❄',beaconIcon:'✺',vistaIcon:'◈',beaconVerb:'Light'};
 if(world.style==='cyberpunk')return {collect:'Data shard',beacon:'Neon relay',vista:'Skyline scanner',collectIcon:'◆',beaconIcon:'◇',vistaIcon:'◈',beaconVerb:'Activate'};
 return themes[world.biome];
}

// Shared activity layout, rotated by each world's seed so every new world feels different.
export function worldActivities(world:ExploreWorld):WorldActivity[]{
 const theme=worldActivityTheme(world);
 const turn=((world.seed%997)/997-.5)*.72;
 const layout:[WorldActivityKind,number,number][]=[
  ['collect',17,.2],['beacon',37,1.17],['collect',55,2.22],
  ['vista',76,3.23],['beacon',67,4.27],['collect',89,5.35],
 ];
 let collected=0,lit=0;
 return layout.map(([kind,radius,angle],index)=>{
  const a=angle+turn;
  const label=kind==='collect'?theme.collect+' '+(++collected):kind==='beacon'?theme.beacon+' '+(++lit):theme.vista;
  const action=kind==='collect'?'Collect '+theme.collect.toLowerCase():kind==='beacon'?theme.beaconVerb+' '+theme.beacon.toLowerCase():'Capture the view';
  const icon=kind==='collect'?theme.collectIcon:kind==='beacon'?theme.beaconIcon:theme.vistaIcon;
  return {id:kind+'-'+index,kind,x:Math.sin(a)*radius,z:Math.cos(a)*radius,label,action,icon};
 });
}
