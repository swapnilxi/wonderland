import type {Ceremony} from './gameplay/ceremony';

export type CeremonyKind='gather'|'procession'|'bells'|'choir'|'reading'|'sermon'|'quiet'|'lighting';
export type CeremonyId=keyof typeof christmasCeremonies;
export const christmasCeremonies={
 tree:{title:'Tree lighting',cues:[
  {duration:5,kind:'gather',title:'Gather around the tree',text:'The lanterns are dimming. The village is gathering for the lighting.'},
  {duration:10,kind:'lighting',title:'Light the Christmas tree',text:'The star and fairy lights are shining.'},
 ]},
 service:{title:'Christmas service',cues:[
  {duration:5,kind:'bells',title:'Opening bells',text:'St. Nicholas Cathedral welcomes you.'},
  {duration:13,kind:'reading',title:'Christmas reading · Luke 2:10',text:'“Don’t be afraid, for behold, I bring you good news of great joy which will be to all the people.” — World English Bible'},
  {duration:17,kind:'sermon',title:'A Place at the Table · Original reflection',text:'Christmas asks us to make room. A chair pulled closer, a patient conversation, or a visit to someone who is alone can make that welcome real.'},
  {duration:16,kind:'choir',title:'Choir · Silent Night',text:'The choir offers the first phrase of Silent Night.'},
  {duration:12,kind:'quiet',title:'Quiet prayer',text:'Take a moment for quiet prayer or reflection.'},
 ]},
 choir:{title:'Choir performance',cues:[
  {duration:16,kind:'choir',title:'Choir · Silent Night',text:'Listen to the first phrase of Silent Night.'},
  {duration:8,kind:'quiet',title:'Quiet reflection',text:'Stay for a moment of quiet if you wish.'},
 ]},
 vigil:{title:'Christmas Eve candlelight vigil',cues:[
  {duration:6,kind:'bells',title:'Christmas Eve bells',text:'The cathedral bells announce the vigil.'},
  {duration:17,kind:'quiet',title:'Candlelight and silence',text:'You may light a candle or sit in silence.'},
  {duration:16,kind:'choir',title:'Choir · Silent Night',text:'Listen to the first phrase of Silent Night.'},
 ]},
 procession:{title:'Candlelight procession',cues:[
  {duration:8,kind:'gather',title:'Gather at the plaza',text:'Take a lantern if you would like to join the procession.'},
  {duration:25,kind:'procession',title:'Walk to St. Nicholas Cathedral',text:'Follow the lantern bearers through Christmas Gardens.'},
  {duration:10,kind:'bells',title:'Procession arrival',text:'The cathedral bells welcome the procession. A service is available inside.'},
 ]},
} satisfies Record<string,Ceremony<CeremonyKind>>;

export const processionRoute=[[0,-10],[6,-17],[15,-22],[22,-29],[32,-34],[39,-36],[44,-38.5]] as const;
export const processionSchedule={period:240,offset:180};

export function processionPosition(progress:number){
 const path=Math.max(0,Math.min(processionRoute.length-1,progress*(processionRoute.length-1)));
 const [x,z]=processionRoute[Math.floor(path)];
 const [nextX,nextZ]=processionRoute[Math.min(processionRoute.length-1,Math.floor(path)+1)];
 const fraction=path%1;
 return {x:x+(nextX-x)*fraction,z:z+(nextZ-z)*fraction,yaw:Math.atan2(x-nextX,z-nextZ)};
}

export const silentNight=[67,69,67,64,67,69,67,64,74,74,71,72,72,67] as const;
