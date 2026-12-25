export type TimeOfDayMode='auto'|'morning'|'afternoon'|'evening'|'night';
export type WeatherMode='auto'|'clear'|'snow'|'fog'|'storm';

export type AtmospherePreset={
 skyTop:string;
 skyHorizon:string;
 fogColor:string;
 fogNear:number;
 fogFar:number;
 hemiSky:string;
 hemiGround:string;
 hemiIntensity:number;
 keyColor:string;
 keyIntensity:number;
 fillColor:string;
 fillIntensity:number;
 sunElevation:number; // 0..1
 starOpacity:number;
 auroraStrength:number;
 snowRate:number;
 snowSpeed:number;
 snowDrift:number;
 snowOpacity:number;
 label:string;
 icon:string;
};

export const timePresets:Record<Exclude<TimeOfDayMode,'auto'>,AtmospherePreset>={
 morning:{
  skyTop:'#355c8a',
  skyHorizon:'#f3c9b4',
  fogColor:'#d7bfd0',
  fogNear:64,
  fogFar:235,
  hemiSky:'#ffe8d6',
  hemiGround:'#8b7b99',
  hemiIntensity:1.25,
  keyColor:'#ffd6ad',
  keyIntensity:1.75,
  fillColor:'#9ec5f8',
  fillIntensity:.55,
  sunElevation:.28,
  starOpacity:.14,
  auroraStrength:.08,
  snowRate:.75,
  snowSpeed:1.75,
  snowDrift:.35,
  snowOpacity:.72,
  label:'Morning',
  icon:'🌅',
 },
 afternoon:{
  skyTop:'#3a82d6',
  skyHorizon:'#e2f2ff',
  fogColor:'#cfe5f7',
  fogNear:92,
  fogFar:275,
  hemiSky:'#ffffff',
  hemiGround:'#9cb5cc',
  hemiIntensity:1.85,
  keyColor:'#fff7e0',
  keyIntensity:2.55,
  fillColor:'#9fd0ff',
  fillIntensity:.75,
  sunElevation:.78,
  starOpacity:0,
  auroraStrength:0,
  snowRate:.35,
  snowSpeed:1.35,
  snowDrift:.2,
  snowOpacity:.42,
  label:'Afternoon',
  icon:'☀️',
 },
 evening:{
  skyTop:'#213059',
  skyHorizon:'#ec986b',
  fogColor:'#88687e',
  fogNear:58,
  fogFar:230,
  hemiSky:'#f7b892',
  hemiGround:'#4f4463',
  hemiIntensity:1.1,
  keyColor:'#ffb070',
  keyIntensity:1.65,
  fillColor:'#88a8e8',
  fillIntensity:.48,
  sunElevation:.14,
  starOpacity:.48,
  auroraStrength:.32,
  snowRate:.9,
  snowSpeed:2.0,
  snowDrift:.45,
  snowOpacity:.82,
  label:'Evening',
  icon:'🌇',
 },
 night:{
  skyTop:'#081228',
  skyHorizon:'#1c3658',
  fogColor:'#405975',
  fogNear:50,
  fogFar:225,
  hemiSky:'#a2c8ff',
  hemiGround:'#534f70',
  hemiIntensity:1.12,
  keyColor:'#b9d1fb',
  keyIntensity:1.52,
  fillColor:'#f7cfb2',
  fillIntensity:.38,
  sunElevation:.45,
  starOpacity:1,
  auroraStrength:.88,
  snowRate:1,
  snowSpeed:2.1,
  snowDrift:.48,
  snowOpacity:.86,
  label:'Night',
  icon:'🌙',
 },
};

const cycleOrder:(Exclude<TimeOfDayMode,'auto'>)[]=['morning','afternoon','evening','night'];

export function resolveTimeOfDay(mode:TimeOfDayMode,elapsedSeconds:number):{
 current:Exclude<TimeOfDayMode,'auto'>;
 next:Exclude<TimeOfDayMode,'auto'>;
 blend:number;
}{
 if(mode!=='auto')return {current:mode,next:mode,blend:0};
 // Full scenic day-night cycle every 240 seconds (60s per season of light)
 const phase=(elapsedSeconds%240)/60;
 const idx=Math.floor(phase)%4;
 const frac=phase-Math.floor(phase);
 // Smooth transition in final 28% of each phase so each mood lingers peacefully
 const blend=frac>.72?(frac-.72)/.28:0;
 const smooth=blend*blend*(3-2*blend);
 return {current:cycleOrder[idx],next:cycleOrder[(idx+1)%4],blend:smooth};
}

export function resolveWeather(mode:WeatherMode,elapsedSeconds:number):Exclude<WeatherMode,'auto'>{
 if(mode!=='auto')return mode;
 const step=Math.floor((elapsedSeconds%180)/45);
 return (['snow','clear','fog','storm'] as const)[step]??'snow';
}

export const weatherMeta:Record<WeatherMode,{label:string;icon:string}>={
 auto:{label:'Auto',icon:'🔄'},
 clear:{label:'Clear',icon:'✨'},
 snow:{label:'Snowfall',icon:'🌨️'},
 fog:{label:'Misty',icon:'🌫️'},
 storm:{label:'Blizzard',icon:'🌬️'},
};

export type CinematicId='merry-christmas-sky'|'sleigh-flight'|'tree-lighting'|'observatory-aurora'|'festival-fireworks'|'ski-run'|'cathedral-candlelight'|'choir-procession'|'workshop-dispatch'|'express-journey'|'mountain-chapel'|'bell-tower-view'|'underground-sleigh';

export const cinematicMeta:Record<CinematicId,{title:string;subtitle:string;icon:string;duration:number}>={
 'merry-christmas-sky':{title:'Merry Christmas Sky',subtitle:'Tilt up to watch glowing wishes & fireworks above the plaza',icon:'🌠',duration:9.2},
 'sleigh-flight':{title:"Santa's Sleigh Flight",subtitle:'Soar across the snowy valley & castle spires',icon:'🛷',duration:18},
 'tree-lighting':{title:'Tree Lighting Ceremony',subtitle:'Watch the plaza lights ignite tier by tier',icon:'🎄',duration:12},
 'observatory-aurora':{title:'Northern Lights Vista',subtitle:'Panoramic aurora gaze from the East Observatory',icon:'🔭',duration:14},
 'festival-fireworks':{title:'Festival Fireworks',subtitle:'Sky lanterns & bursting shells over the island',icon:'🎆',duration:14},
 'ski-run':{title:'Winter Resort Sled Run',subtitle:'Sweep downhill through the slalom gates',icon:'🎿',duration:11},
 'cathedral-candlelight':{title:'Candlelight Cathedral',subtitle:'Frame St. Nicholas spires & luminous rose window',icon:'🕯️',duration:14},
 'choir-procession':{title:'Christmas Choir Procession',subtitle:'Sweep from the Grand Plaza through the Gardens',icon:'🎶',duration:15},
 'workshop-dispatch':{title:"Santa's Gift Dispatch",subtitle:'Follow cargo from Workshop to Polar Express depot',icon:'🎁',duration:12},
 'express-journey':{title:'Polar Express Grand Tour',subtitle:'Track the locomotive across village & bridges',icon:'🚂',duration:18},
 'mountain-chapel':{title:'Mountain Chapel Vista',subtitle:'Twilight reflection overlooking the valley lights',icon:'⛰️',duration:13},
 'bell-tower-view':{title:'Bell Tower Observation',subtitle:'Circle high above the Cathedral spires & aurora',icon:'🔔',duration:14},
 'underground-sleigh':{title:'Crystal Cavern Gate',subtitle:'Sweep toward the triple-arch alpine tunnel portal',icon:'💎',duration:12},
};

export const v3PreferenceKey='wonderlaand-christmas-v3-env';
export function loadV3Env():{timeMode:TimeOfDayMode;weatherMode:WeatherMode}{
 if(typeof window==='undefined')return {timeMode:'auto',weatherMode:'auto'};
 try{
  const raw=JSON.parse(localStorage.getItem(v3PreferenceKey)||'{}');
  const timeMode=(['auto','morning','afternoon','evening','night'] as TimeOfDayMode[]).includes(raw.timeMode)?raw.timeMode:'night';
  const weatherMode=(['auto','clear','snow','fog','storm'] as WeatherMode[]).includes(raw.weatherMode)?raw.weatherMode:'auto';
  return {timeMode,weatherMode};
 }catch{return {timeMode:'night',weatherMode:'auto'};}
}
export function saveV3Env(timeMode:TimeOfDayMode,weatherMode:WeatherMode){
 if(typeof window==='undefined')return;
 try{localStorage.setItem(v3PreferenceKey,JSON.stringify({timeMode,weatherMode}));}catch{}
}
