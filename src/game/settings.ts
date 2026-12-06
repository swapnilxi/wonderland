import {worldStyles,type WorldStyle} from './explore-worlds';
export type WonderlandSettings = {
  name:string;
  event:string;
  date:string;
  time:string;
  welcomeMessage:string;
  finaleMessage:string;
  musicEnabled:boolean;
  musicVolume:number;
  graphics:'auto'|'low'|'medium'|'high';
  daySeconds:number;
  nightSeconds:number;
  movieTitle:string;
  movieUrl:string;
  worldStyle:WorldStyle;
};
export const defaultSettings:WonderlandSettings = {
  name:'Swapnil',event:'Birthday Dinner',date:'29 November',time:'7 PM Onwards',
  welcomeMessage:'Your golden ticket',finaleMessage:'May your world always be filled with magic.',
  musicEnabled:true,musicVolume:.55,graphics:'auto',daySeconds:300,nightSeconds:300,
  movieTitle:'The Birthday Post',movieUrl:'/videos/birthday-post.mp4',
  worldStyle:'toy',
};

export function validateSettings(input:unknown):WonderlandSettings {
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Settings must be an object.');
  const values=input as Record<string,unknown>;
  const text=(key:keyof WonderlandSettings,max:number)=>{
    const value=values[key];
    if(typeof value!=='string'||!value.trim()||value.trim().length>max)throw new Error(key+' must contain 1–'+max+' characters.');
    return value.trim();
  };
  const number=(key:keyof WonderlandSettings,min:number,max:number)=>{
    const value=values[key];
    if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max)throw new Error(key+' must be between '+min+' and '+max+'.');
    return value;
  };
  if(typeof values.musicEnabled!=='boolean')throw new Error('Choose whether music starts enabled.');
  if(!['auto','low','medium','high'].includes(String(values.graphics)))throw new Error('Choose a graphics preset.');
  const movieUrl=text('movieUrl',2048);
  if(!movieUrl.startsWith('/')||movieUrl.startsWith('//')){
    let url:URL;
    try{url=new URL(movieUrl);}catch{throw new Error('Movie URL must be an HTTPS URL or a local path.');}
    if(url.protocol!=='https:'||url.username||url.password)throw new Error('Movie URL must use HTTPS.');
  }
  return {
    name:text('name',40),event:text('event',80),date:text('date',60),time:text('time',60),
    welcomeMessage:text('welcomeMessage',100),finaleMessage:text('finaleMessage',180),
    musicEnabled:values.musicEnabled,musicVolume:number('musicVolume',0,1),
    graphics:values.graphics as WonderlandSettings['graphics'],
    daySeconds:number('daySeconds',30,3600),nightSeconds:number('nightSeconds',30,3600),
    movieTitle:text('movieTitle',100),movieUrl,
    worldStyle:worldStyles.includes(values.worldStyle as WorldStyle)?values.worldStyle as WorldStyle:'toy',
  };
}
