export type WorldBiome='forest'|'desert'|'ocean'|'snow'|'space'|'garden';
export type WorldFeature='towers'|'arches'|'crystals'|'islands'|'trees'|'lanterns';
export type WorldStyle='toy'|'christmas'|'cyberpunk';
export type WorldAtmosphere='day'|'sunset'|'night'|'aurora';
export type WorldDensity='calm'|'lively'|'dense';
export const worldStyles:WorldStyle[]=['toy','christmas','cyberpunk'];
export const atmospheres:WorldAtmosphere[]=['day','sunset','night','aurora'];
export const densities:WorldDensity[]=['calm','lively','dense'];
export type ExploreWorld={name:string;description:string;biome:WorldBiome;feature:WorldFeature;style:WorldStyle;atmosphere:WorldAtmosphere;density:WorldDensity;sky:string;ground:string;accent:string;seed:number};

export const biomes:WorldBiome[]=['forest','desert','ocean','snow','space','garden'];
export const features:WorldFeature[]=['towers','arches','crystals','islands','trees','lanterns'];
const palettes:Record<WorldBiome,{sky:string;ground:string;accent:string;name:string}>={
 forest:{sky:'#82c9bf',ground:'#4b8e69',accent:'#f5ce70',name:'Whispering Woods'},
 desert:{sky:'#f4b780',ground:'#d99765',accent:'#744e82',name:'Amber Dunes'},
 ocean:{sky:'#8ad2da',ground:'#428f9b',accent:'#f8c788',name:'Tide Islands'},
 snow:{sky:'#9fc6e0',ground:'#d3e9ed',accent:'#e48b9b',name:'Frost Valley'},
 space:{sky:'#202840',ground:'#455073',accent:'#f9ce83',name:'Moonlit Orbit'},
 garden:{sky:'#f5b9b2',ground:'#7bad79',accent:'#efdf8d',name:'Bloom Garden'},
};
const words:Record<WorldBiome,string[]>={
 forest:['forest','wood','jungle','tree','moss'],desert:['desert','dune','sand','canyon'],
 ocean:['ocean','sea','water','island','reef'],snow:['snow','ice','winter','frost'],
 space:['space','moon','star','planet','cosmic'],garden:['garden','flower','bloom','meadow'],
};
const title=(value:string)=>value.trim().split(/\s+/).slice(0,6).map(word=>word[0]?.toUpperCase()+word.slice(1)).join(' ');
export function createWorld(index:number,prompt='',style:WorldStyle='toy'):ExploreWorld{
 const lower=prompt.toLowerCase();
 const detected=biomes.find(biome=>words[biome].some(word=>lower.includes(word)));
 const biome=style==='christmas'?'snow':style==='cyberpunk'?'space':detected??biomes[Math.floor(Math.random()*biomes.length)];
 const palette=style==='christmas'?{sky:'#122443',ground:'#e6f1f8',accent:'#d74051',name:'Christmas Village'}:style==='cyberpunk'?{sky:'#172238',ground:'#2d3b52',accent:'#52f0df',name:'Neon City'}:palettes[biome];
 const feature=style==='christmas'?(Math.random()>.5?'trees':'lanterns'):style==='cyberpunk'?(Math.random()>.5?'towers':'crystals'):features[Math.floor(Math.random()*features.length)];
 const seed=Math.floor(Math.random()*0x7fffffff);
 const atmosphere:WorldAtmosphere=style==='christmas'?'aurora':style==='cyberpunk'||biome==='space'?'night':biome==='desert'?'sunset':'day';
 return {...palette,name:prompt?title(prompt):palette.name,description:prompt||'A new place beyond the gate.',biome,feature,style,atmosphere,density:'lively',seed};
}
export const worldPresets:{label:string;world:Omit<ExploreWorld,'seed'>}[]=[
 {label:'Enchanted Forest',world:{name:'Enchanted Forest',description:'Glowing lanterns beneath tall emerald pines.',biome:'forest',feature:'lanterns',style:'toy',atmosphere:'aurora',density:'lively',sky:'#1d3557',ground:'#2d6a4f',accent:'#ffd166'}},
 {label:'Cyber Tokyo',world:{name:'Cyber Tokyo',description:'Neon towers humming under a midnight sky.',biome:'space',feature:'towers',style:'cyberpunk',atmosphere:'night',density:'dense',sky:'#111827',ground:'#1f2937',accent:'#22d3ee'}},
 {label:'Cozy Snow Village',world:{name:'Cozy Snow Village',description:'Warm festive trees and crisp winter air.',biome:'snow',feature:'trees',style:'christmas',atmosphere:'sunset',density:'lively',sky:'#8ecae6',ground:'#e0fbfc',accent:'#e63946'}},
 {label:'Sunset Oasis',world:{name:'Sunset Oasis',description:'Golden arches across warm desert dunes.',biome:'desert',feature:'arches',style:'toy',atmosphere:'sunset',density:'calm',sky:'#f4a261',ground:'#e9c46a',accent:'#7209b7'}},
 {label:'Starlight Reef',world:{name:'Starlight Reef',description:'Crystal islands floating over calm waters.',biome:'ocean',feature:'crystals',style:'toy',atmosphere:'aurora',density:'lively',sky:'#0f172a',ground:'#0e7490',accent:'#f472b6'}},
];
export function toWorldSlug(name:string,fallback='world'){
 const normalize=(value:string)=>value
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g,'')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g,'-')
  .replace(/^-+|-+$/g,'')
  .slice(0,48)
  .replace(/-+$/g,'');
 return normalize(name)||normalize(fallback)||'world';
}
export function normalizeWorld(value:unknown,index:number,prompt:string,selectedStyle:WorldStyle='toy'):ExploreWorld{
 const fallback=createWorld(index,prompt,selectedStyle);
 if(!value||typeof value!=='object')return fallback;
 const raw=value as Record<string,unknown>;
 const biome=biomes.includes(raw.biome as WorldBiome)?raw.biome as WorldBiome:fallback.biome;
 const feature=features.includes(raw.feature as WorldFeature)?raw.feature as WorldFeature:fallback.feature;
 const atmosphere=atmospheres.includes(raw.atmosphere as WorldAtmosphere)?raw.atmosphere as WorldAtmosphere:fallback.atmosphere;
 const density=densities.includes(raw.density as WorldDensity)?raw.density as WorldDensity:fallback.density;
 const color=(key:string,otherwise:string)=>typeof raw[key]==='string'&&/^#[0-9a-fA-F]{6}$/.test(raw[key])?raw[key] as string:otherwise;
 const string=(key:string,otherwise:string,max:number)=>typeof raw[key]==='string'&&raw[key].trim()?raw[key].trim().slice(0,max):otherwise;
 return {name:string('name',fallback.name,54),description:string('description',fallback.description,180),biome,feature,style:selectedStyle,atmosphere,density,
  sky:color('sky',fallback.sky),ground:color('ground',fallback.ground),accent:color('accent',fallback.accent),seed:typeof raw.seed==='number'&&Number.isSafeInteger(raw.seed)&&raw.seed>=0&&raw.seed<=0x7fffffff?raw.seed:fallback.seed};
}
