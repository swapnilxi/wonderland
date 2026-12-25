import type { VehicleSoundProfile } from './vehicles';

export type ChristmasTrackId='jingle'|'wish'|'deck'|'silent';

export type AudioSettings={
 muted:boolean;
 music:number;
 ambience:number;
 sfx:number;
 dialogue:number;
 spatial:boolean;
 track:ChristmasTrackId;
};

export const defaultAudioSettings:AudioSettings={
 muted:false,
 music:.78,
 ambience:.45,
 sfx:.72,
 dialogue:.65,
 spatial:true,
 track:'jingle',
};

export const christmasTracks:{id:ChristmasTrackId;title:string;tempo:number}[]=[
 {id:'jingle',title:'Jingle Bells',tempo:.34},
 {id:'wish',title:'We Wish You a Merry Christmas',tempo:.38},
 {id:'deck',title:'Deck the Halls',tempo:.33},
 {id:'silent',title:'Silent Night (Music Box)',tempo:.52},
];

// Public-domain traditional melodies: [midi | null, beats, bassMidi]
const melodies:Record<ChristmasTrackId,readonly [number|null,number,number][]>={
 jingle:[
  [64,1,48],[64,1,48],[64,2,48],[64,1,48],[64,1,48],[64,2,48],
  [64,1,48],[67,1,48],[60,1.5,48],[62,.5,48],[64,4,48],
  [65,1,53],[65,1,53],[65,1.5,53],[65,.5,53],[65,1,48],[64,1,48],[64,1,48],[64,.5,48],[64,.5,48],
  [64,1,50],[62,1,50],[62,1,50],[64,1,50],[62,2,55],[67,2,55],
  [64,1,48],[64,1,48],[64,2,48],[64,1,48],[64,1,48],[64,2,48],
  [64,1,48],[67,1,48],[60,1.5,48],[62,.5,48],[64,4,48],
  [65,1,53],[65,1,53],[65,1.5,53],[65,.5,53],[65,1,48],[64,1,48],[64,1,48],[64,.5,48],[64,.5,48],
  [67,1,55],[67,1,55],[65,1,55],[62,1,55],[60,3,48],[null,1,48],
 ],
 wish:[
  [60,1,48],[65,1,53],[65,.5,53],[67,.5,53],[65,.5,53],[64,.5,53],[62,1,50],[62,1,50],
  [62,1,50],[67,1,55],[67,.5,55],[69,.5,55],[67,.5,55],[65,.5,55],[64,1,48],[60,1,48],
  [60,1,48],[69,1,53],[69,.5,53],[70,.5,53],[69,.5,53],[67,.5,53],[65,1,50],[62,1,50],
  [60,.5,55],[60,.5,55],[62,1,55],[67,1,55],[64,1,48],[65,2,53],[null,1,53],
 ],
 deck:[
  [67,1.5,48],[65,.5,48],[64,1,48],[62,1,48],[60,1,48],[62,1,55],[64,1,48],[60,1,48],
  [62,.5,55],[64,.5,55],[65,.5,55],[62,.5,55],[64,1.5,48],[62,.5,48],[60,1,48],[59,1,55],[60,2,48],
  [67,1.5,48],[65,.5,48],[64,1,48],[62,1,48],[60,1,48],[62,1,55],[64,1,48],[60,1,48],
  [62,.5,55],[64,.5,55],[65,.5,55],[62,.5,55],[64,1.5,48],[62,.5,48],[60,1,48],[59,1,55],[60,2,48],
 ],
 silent:[
  [67,1.5,48],[69,.5,48],[67,1,48],[64,3,48],
  [67,1.5,48],[69,.5,48],[67,1,48],[64,3,48],
  [74,2,55],[74,1,55],[71,3,55],
  [72,2,48],[72,1,48],[67,3,48],
  [69,2,53],[69,1,53],[72,1.5,53],[71,.5,53],[69,1,53],
  [67,1.5,48],[69,.5,48],[67,1,48],[64,3,48],
  [74,2,55],[74,1,55],[77,1.5,55],[74,.5,55],[71,1,55],
  [72,3,48],[76,3,48],[72,1.5,48],[67,.5,48],[64,1,48],[67,1.5,55],[65,.5,55],[62,1,55],[60,3,48],[null,1,48],
 ],
};

const hz=(midi:number)=>440*2**((midi-69)/12);

export type SpatialSource={id:string;x:number;z:number;kind:'tree'|'workshop'|'market'|'lake'|'forest'|'houses';radius:number};

const spatialSources:SpatialSource[]=[
 {id:'tree',x:0,z:0,kind:'tree',radius:34},
 {id:'workshop',x:0,z:-48,kind:'workshop',radius:30},
 {id:'market',x:-44,z:-6,kind:'market',radius:28},
 {id:'lake',x:46,z:-10,kind:'lake',radius:30},
 {id:'forest',x:-26,z:46,kind:'forest',radius:36},
 {id:'houses',x:-46,z:-42,kind:'houses',radius:28},
];

export function loadAudioSettings():AudioSettings{
 if(typeof window==='undefined')return defaultAudioSettings;
 try{
  const raw=JSON.parse(localStorage.getItem('wonderlaand-christmas-audio')||'{}');
  const clamp=(v:unknown,d:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):d;
  const track=christmasTracks.some(t=>t.id===raw.track)?raw.track as ChristmasTrackId:'jingle';
  return {
   muted:!!raw.muted,
   music:clamp(raw.music,defaultAudioSettings.music),
   ambience:clamp(raw.ambience,defaultAudioSettings.ambience),
   sfx:clamp(raw.sfx,defaultAudioSettings.sfx),
   dialogue:clamp(raw.dialogue,defaultAudioSettings.dialogue),
   spatial:raw.spatial!==false,
   track,
  };
 }catch{return defaultAudioSettings;}
}

export function saveAudioSettings(settings:AudioSettings){
 if(typeof window==='undefined')return;
 try{localStorage.setItem('wonderlaand-christmas-audio',JSON.stringify(settings));}catch{}
}

class ChristmasAudioEngine{
 private ctx:AudioContext|null=null;
 private master:GainNode|null=null;
 private musicBus:GainNode|null=null;
 private ceremonyBus:GainNode|null=null;
 private recordings=new Map<string,AudioBuffer>();
 private ambienceBus:GainNode|null=null;
 private sfxBus:GainNode|null=null;
 private dialogueBus:GainNode|null=null;
 private musicPan:StereoPannerNode|null=null;
 private lastMixAt=-1;
 private lastVehicleAt=-1;
 private pulseAt=-1;
 private noiseBuffer:AudioBuffer|null=null;
 private windGain:GainNode|null=null;
 private fireGain:GainNode|null=null;
 private marketGain:GainNode|null=null;
 private treeChimeGain:GainNode|null=null;
 private vehicleOsc:OscillatorNode|null=null;
 private vehicleGain:GainNode|null=null;
 private timer=0;
 private ambienceTimer=0;
 private nextNoteAt=0;
 private noteIdx=0;
 private started=false;
 private currentTrack:ChristmasTrackId='jingle';
 private settings:AudioSettings={...defaultAudioSettings};
 private lastListener={x:0,z:14,yaw:0,inInterior:false};

 get beat(){
  if(!this.active||!this.ctx||this.settings.music===0)return 0;
  const age=this.ctx.currentTime-this.pulseAt;
  return age>=0&&age<.45?Math.exp(-age*13):0;
 }

 get active(){return this.started&&!this.settings.muted;}

 async init(settings?:AudioSettings){
  if(settings)this.settings={...settings};
  this.currentTrack=this.settings.track;
  try{
   if(!this.ctx){
    const Ctor=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;
    if(!Ctor)return false;
    this.ctx=new Ctor();
    const limiter=this.ctx.createDynamicsCompressor();
    limiter.threshold.value=-12;
    limiter.ratio.value=6;
    this.master=this.ctx.createGain();
    this.musicBus=this.ctx.createGain();
    this.ceremonyBus=this.ctx.createGain();
    this.ceremonyBus.connect(this.master);
    this.ambienceBus=this.ctx.createGain();
    this.sfxBus=this.ctx.createGain();
    this.dialogueBus=this.ctx.createGain();
    this.dialogueBus.connect(this.master);
    this.musicPan=this.ctx.createStereoPanner();
    this.musicBus.connect(this.musicPan).connect(this.master);
    this.ambienceBus.connect(this.master);
    this.sfxBus.connect(this.master);
    this.master.connect(limiter).connect(this.ctx.destination);

    // Reusable soft white-noise buffer for snow, wind, fire crackle & sleigh bells
    const len=Math.ceil(this.ctx.sampleRate*2);
    this.noiseBuffer=this.ctx.createBuffer(1,len,this.ctx.sampleRate);
    const data=this.noiseBuffer.getChannelData(0);
    for(let i=0;i<len;i++)data[i]=Math.random()*2-1;

    this.setupAmbienceLoops();
   }
   if(this.ctx.state!=='running')await this.ctx.resume();
   this.started=this.ctx.state==='running'||!this.settings.muted;
   this.applyVolumes();
   this.nextNoteAt=this.ctx.currentTime+.04;
   if(!this.timer)this.timer=window.setInterval(()=>this.tickMusic(),55);
   if(!this.ambienceTimer)this.ambienceTimer=window.setInterval(()=>this.tickAmbience(),420);
   return this.ctx.state==='running';
  }catch{
   return false;
  }
 }

 private setupAmbienceLoops(){
  if(!this.ctx||!this.noiseBuffer||!this.ambienceBus)return;
  // Gentle winter wind bed
  const windSrc=this.ctx.createBufferSource();
  windSrc.buffer=this.noiseBuffer;windSrc.loop=true;
  const windFilter=this.ctx.createBiquadFilter();
  windFilter.type='bandpass';windFilter.frequency.value=320;windFilter.Q.value=.8;
  this.windGain=this.ctx.createGain();this.windGain.gain.value=.035;
  windSrc.connect(windFilter).connect(this.windGain).connect(this.ambienceBus);
  windSrc.start();

  // Warm hearth rumble bed (peaks near Workshop, Cabin, and inside Houses)
  const fireSrc=this.ctx.createBufferSource();
  fireSrc.buffer=this.noiseBuffer;fireSrc.loop=true;
  const fireFilter=this.ctx.createBiquadFilter();
  fireFilter.type='lowpass';fireFilter.frequency.value=210;
  this.fireGain=this.ctx.createGain();this.fireGain.gain.value=0;
  fireSrc.connect(fireFilter).connect(this.fireGain).connect(this.ambienceBus);
  fireSrc.start();

  // Market warm shimmer bed
  const marketSrc=this.ctx.createBufferSource();
  marketSrc.buffer=this.noiseBuffer;marketSrc.loop=true;
  const marketFilter=this.ctx.createBiquadFilter();
  marketFilter.type='bandpass';marketFilter.frequency.value=780;marketFilter.Q.value=1.2;
  this.marketGain=this.ctx.createGain();this.marketGain.gain.value=0;
  marketSrc.connect(marketFilter).connect(this.marketGain).connect(this.ambienceBus);
  marketSrc.start();

  // Subtle Plaza tree harmonic shimmer gain
  this.treeChimeGain=this.ctx.createGain();
  this.treeChimeGain.gain.value=.08;
  this.treeChimeGain.connect(this.ambienceBus);

  // Continuous vehicle motor tone (updated smoothly per frame)
  this.vehicleOsc=this.ctx.createOscillator();
  this.vehicleOsc.type='triangle';
  this.vehicleOsc.frequency.value=72;
  const vFilter=this.ctx.createBiquadFilter();
  vFilter.type='lowpass';vFilter.frequency.value=260;
  this.vehicleGain=this.ctx.createGain();
  this.vehicleGain.gain.value=0;
  this.vehicleOsc.connect(vFilter).connect(this.vehicleGain).connect(this.sfxBus!);
  this.vehicleOsc.start();
 }

 updateSettings(next:AudioSettings){
  const trackChanged=next.track!==this.settings.track;
  this.settings={...next};
  if(trackChanged){
   this.currentTrack=next.track;
   this.noteIdx=0;
   if(this.ctx)this.nextNoteAt=this.ctx.currentTime+.04;
  }
  if(this.ctx&&this.ctx.state==='suspended'&&!next.muted){void this.ctx.resume();}
  this.applyVolumes();
 }

 private musicDuck=1;

 duckMusic(gain:number){
  this.musicDuck=gain;
  this.applyVolumes();
 }

 private applyVolumes(){
  if(!this.ctx||!this.master||!this.musicBus||!this.ambienceBus||!this.sfxBus)return;
  const t=this.ctx.currentTime;
  this.master.gain.setTargetAtTime(this.settings.muted?0:.95,t,.06);
  if(this.dialogueBus)this.dialogueBus.gain.setTargetAtTime(this.settings.dialogue*.78,t,.08);
  this.musicBus.gain.setTargetAtTime(this.settings.music*.85*this.musicDuck,t,.08);
  this.ceremonyBus?.gain.setTargetAtTime(this.settings.music,t,.08);
  this.ambienceBus.gain.setTargetAtTime(this.settings.ambience*.65,t,.12);
  this.sfxBus.gain.setTargetAtTime(this.settings.sfx*.82,t,.06);
 }

 updateListener(x:number,z:number,yaw:number,inInterior=false){
  this.lastListener={x,z,yaw,inInterior};
  if(!this.ctx||!this.started||!this.windGain||!this.fireGain||!this.marketGain)return;
  const t=this.ctx.currentTime;
  if(t-this.lastMixAt<.10)return;
  this.lastMixAt=t;
  const best=spatialSources.reduce((a,b)=>Math.hypot(x-a.x,z-a.z)/a.radius<=Math.hypot(x-b.x,z-b.z)/b.radius?a:b);
  const blend=Math.max(0,1-Math.hypot(x-best.x,z-best.z)/best.radius);
  const pan=((best.x-x)*Math.cos(yaw)-(best.z-z)*Math.sin(yaw))/15;
  this.musicPan?.pan.setTargetAtTime(this.settings.spatial&&!inInterior?Math.max(-.45,Math.min(.45,pan)):0,t,.3);
  this.musicBus?.gain.setTargetAtTime(this.musicDuck*this.settings.music*(inInterior?.58:this.settings.spatial?.68+blend*.27:.9),t,.2);
  if(!this.settings.spatial){
   this.windGain.gain.setTargetAtTime(inInterior?.008:.03,t,.25);
   this.fireGain.gain.setTargetAtTime(inInterior?.08:.01,t,.25);
   this.marketGain.gain.setTargetAtTime(.01,t,.25);
   return;
  }
  const att=(sx:number,sz:number,r:number)=>Math.max(0,1-Math.hypot(x-sx,z-sz)/r);
  const forestAmt=att(-26,46,38);
  const lakeAmt=att(46,-10,32);
  const workshopAmt=att(0,-48,28);
  const marketAmt=att(-44,-6,28);
  const houseAmt=att(-46,-42,26);
  const cabinAmt=att(-36,56,20);
  this.windGain.gain.setTargetAtTime(inInterior?.006:.022+forestAmt*.04+lakeAmt*.035,t,.3);
  this.fireGain.gain.setTargetAtTime(inInterior?.11:Math.max(workshopAmt,houseAmt,cabinAmt)*.075,t,.3);
  this.marketGain.gain.setTargetAtTime(inInterior?0:marketAmt*.032,t,.3);
 }

 updateVehicle(profile:VehicleSoundProfile|null,speedAbs:number){
  if(!this.ctx||!this.vehicleGain||!this.vehicleOsc||!this.started)return;
  const t=this.ctx.currentTime;
  if(t-this.lastVehicleAt<.09)return;
  this.lastVehicleAt=t;
  if(!profile||speedAbs<.25||this.settings.muted){
   this.vehicleGain.gain.setTargetAtTime(0,t,.09);
   return;
  }
  const norm=Math.min(1,speedAbs/22);
  if(profile==='sleigh'||profile==='carriage'){
   this.vehicleGain.gain.setTargetAtTime(.018+norm*.02,t,.12);
   this.vehicleOsc.type='sine';
   this.vehicleOsc.frequency.setTargetAtTime(160+norm*90,t,.12);
   if(Math.random()<.16+norm*.24)this.sleighBellTick(norm);
  }else if(profile==='pedal'){
   this.vehicleGain.gain.setTargetAtTime(0,t,.08);
  }else if(profile==='electric'){
   this.vehicleOsc.type='sine';
   this.vehicleOsc.frequency.setTargetAtTime(110+norm*180,t,.08);
   this.vehicleGain.gain.setTargetAtTime(.025+norm*.025,t,.1);
  }else if(profile==='rumble'){
   this.vehicleOsc.type='sawtooth';
   this.vehicleOsc.frequency.setTargetAtTime(48+norm*95,t,.07);
   this.vehicleGain.gain.setTargetAtTime(.035+norm*.035,t,.08);
  }else{
   this.vehicleOsc.type='triangle';
   this.vehicleOsc.frequency.setTargetAtTime(64+norm*112,t,.08);
   this.vehicleGain.gain.setTargetAtTime(.038+norm*.03,t,.08);
  }
 }

 private sleighBellTick(intensity=.5){
  if(!this.ctx||!this.sfxBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  const freq=2100+Math.random()*950;
  this.tone(freq,.09,'sine',.022+intensity*.02,now,this.sfxBus);
  this.tone(freq*1.49,.07,'sine',.012+intensity*.012,now+.015,this.sfxBus);
 }

 private tickMusic(){
  if(!this.started||!this.ctx||!this.musicBus||this.settings.muted||document.hidden)return;
  const track=christmasTracks.find(t=>t.id===this.currentTrack)??christmasTracks[0];
  const notes=melodies[this.currentTrack];
  const now=this.ctx.currentTime;
  if(this.nextNoteAt<now)this.nextNoteAt=now+.04;
  while(this.nextNoteAt<now+.18){
   const [midi,beats,bass]=notes[this.noteIdx%notes.length];
   const dur=track.tempo*beats;
   if(midi!==null){
    const scheduled=this.nextNoteAt;
    window.setTimeout(()=>{if(this.ctx&&this.started)this.pulseAt=this.ctx.currentTime;},Math.max(0,(scheduled-now)*1000));
    // Music-box celesta + warm triangle pad
    const isSilent=this.currentTrack==='silent'||this.lastListener.inInterior;
    this.tone(hz(midi),dur*.95,isSilent?'sine':'triangle',isSilent?.24:.21,this.nextNoteAt,this.musicBus);
    this.tone(hz(midi+12),Math.min(.48,dur*.72),'sine',.095,this.nextNoteAt+.005,this.musicBus);
    if(beats>=1.5){
     this.tone(hz(midi+24),.32,'sine',.045,this.nextNoteAt+.012,this.musicBus);
    }
   }
   if(this.noteIdx%2===0){
    this.tone(hz(bass),Math.min(.62,dur*1.15),'sine',.17,this.nextNoteAt,this.musicBus);
   }
   this.nextNoteAt+=dur;
   this.noteIdx++;
   if(this.noteIdx>=notes.length){
    this.noteIdx=0;
    // Gently cycle holiday tracks after finishing a chorus
    const idx=christmasTracks.findIndex(t=>t.id===this.currentTrack);
    if(!this.lastListener.inInterior)this.currentTrack=christmasTracks[(idx+1)%christmasTracks.length].id;
   }
  }
 }

 private tickAmbience(){
  if(!this.started||!this.ctx||!this.ambienceBus||this.settings.muted||document.hidden)return;
  const {x,z,inInterior}=this.lastListener;
  // Occasional warm hearth crackle when near a fire
  const nearFire=inInterior||Math.hypot(x-0,z+48)<22||Math.hypot(x+46,z+42)<20||Math.hypot(x+36,z-56)<16;
  if(nearFire&&Math.random()<.65&&this.noiseBuffer){
   const src=this.ctx.createBufferSource();
   src.buffer=this.noiseBuffer;
   const filter=this.ctx.createBiquadFilter();
   filter.type='highpass';filter.frequency.value=1800+Math.random()*2200;
   const g=this.ctx.createGain();
   const now=this.ctx.currentTime;
   g.gain.setValueAtTime(.0001,now);
   g.gain.exponentialRampToValueAtTime(.035,now+.008);
   g.gain.exponentialRampToValueAtTime(.0001,now+.055);
   src.connect(filter).connect(g).connect(this.ambienceBus);
   src.start(now,Math.random()*.8,.06);
  }
  // Distant magical plaza / forest chime sparkles
  const treeDist=Math.hypot(x,z);
  if(!inInterior&&treeDist<32&&Math.random()<.45&&this.treeChimeGain){
   const sparkle=[79,84,88,91,96][Math.floor(Math.random()*5)];
   const vol=(1-treeDist/32)*.25;
   this.tone(hz(sparkle),.6,'sine',vol,this.ctx.currentTime,this.treeChimeGain);
  }
 }

 private tone(freq:number,length:number,type:OscillatorType,volume:number,at:number,target:AudioNode,endFreq=freq){
  if(!this.ctx)return;
  const osc=this.ctx.createOscillator();
  const gain=this.ctx.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(freq,at);
  if(endFreq!==freq)osc.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq),at+length*.92);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),at+.018);
  gain.gain.exponentialRampToValueAtTime(.0001,at+Math.max(.03,length));
  osc.connect(gain).connect(target);
  osc.start(at);
  osc.stop(at+length+.02);
  osc.onended=()=>{osc.disconnect();gain.disconnect();};
 }

 private panFor(sx?:number,sz?:number):AudioNode|null{
  if(!this.ctx||!this.sfxBus)return null;
  if(!this.settings.spatial||sx===undefined||sz===undefined)return this.sfxBus;
  const dx=sx-this.lastListener.x,dz=sz-this.lastListener.z;
  const dist=Math.hypot(dx,dz);
  const att=Math.max(.18,1-dist/65);
  const panner=this.ctx.createStereoPanner();
  const cos=Math.cos(this.lastListener.yaw),sin=Math.sin(this.lastListener.yaw);
  const localX=dx*cos-dz*sin;
  panner.pan.value=Math.max(-1,Math.min(1,localX/18));
  const g=this.ctx.createGain();
  g.gain.value=att;
  panner.connect(g).connect(this.sfxBus);
  return panner;
 }

 playFootstep(onIce=false){
  if(!this.started||!this.ctx||!this.noiseBuffer||!this.sfxBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  const src=this.ctx.createBufferSource();
  src.buffer=this.noiseBuffer;
  const filter=this.ctx.createBiquadFilter();
  filter.type=onIce?'highpass':'bandpass';
  filter.frequency.value=onIce?2400+Math.random()*500:780+Math.random()*280;
  filter.Q.value=onIce?1.4:1.1;
  const g=this.ctx.createGain();
  g.gain.setValueAtTime(.0001,now);
  g.gain.exponentialRampToValueAtTime(onIce?.045:.07,now+.01);
  g.gain.exponentialRampToValueAtTime(.0001,now+(onIce?.12:.09));
  src.connect(filter).connect(g).connect(this.sfxBus);
  src.start(now,Math.random()*.7,.14);
 }

 playRecording(track:'reading'|'reflection'|'procession'|'express-departure',started:number,position?:readonly [number,number]){
  if(position&&Math.hypot(this.lastListener.x-position[0],this.lastListener.z-position[1])>32)return;
  const context=this.ctx;
  const bus=track==='express-departure'?this.panFor(position?.[0],position?.[1]):track==='procession'?this.ceremonyBus:this.dialogueBus;
  if(!context||!bus||!this.active)return;
  const controller=new AbortController();
  let source:AudioBufferSourceNode|null=null;
  const halt=()=>{
   if(!source)return;
   source.stop();
   source.disconnect();
   source=null;
  };
  const sync=async()=>{
   if(document.hidden){halt();return;}
   if(controller.signal.aborted||source)return;
   try{
    let buffer=this.recordings.get(track);
    if(!buffer){
     const response=await fetch('/christmas-audio/'+track+'.mp3',{signal:controller.signal});
     if(!response.ok)return;
     buffer=await context.decodeAudioData(await response.arrayBuffer());
     if(controller.signal.aborted)return;
     this.recordings.set(track,buffer);
    }
    const offset=(performance.now()-started)/1000;
    if(document.hidden||offset>=buffer.duration||controller.signal.aborted||source)return;
    source=context.createBufferSource();
    source.buffer=buffer;
    source.connect(bus);
    source.start(0,Math.max(0,offset));
   }catch{/* A failed sound asset cannot interrupt play. */}
  };
  void sync();
  document.addEventListener('visibilitychange',sync);
  return ()=>{
   controller.abort();
   document.removeEventListener('visibilitychange',sync);
   halt();
  };
 }

 private organAt=-Infinity;
 playOrgan(midi:number,choir=false){
  if(!this.started||!this.ctx||!this.sfxBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  if(now-this.organAt<.13)return;
  this.organAt=now;
  const bus=choir?this.ceremonyBus:this.sfxBus;
  if(!bus)return;
  this.tone(hz(midi),choir?.8:.42,choir?'sine':'triangle',.12,now,bus);
  this.tone(hz(midi+12),.36,'sine',.04,now,bus);
  if(choir)this.tone(hz(midi-12),.82,'triangle',.04,now,bus);
 }

 playBell(noteIndex=0,sx?:number,sz?:number){
  if(!this.started||!this.ctx||this.settings.muted)return;
  const target=this.panFor(sx,sz);if(!target)return;
  const notes=[76,79,84,88,74,72,77,81];
  const midi=notes[noteIndex%notes.length];
  const now=this.ctx.currentTime;
  this.tone(hz(midi),1.15,'sine',.24,now,target);
  this.tone(hz(midi+12),.72,'sine',.09,now,target);
  this.tone(hz(midi*0+midi+19),.38,'triangle',.045,now,target);
 }

 playDoorbell(variant=0,sx?:number,sz?:number){
  if(!this.started||!this.ctx||this.settings.muted)return;
  const target=this.panFor(sx,sz);if(!target)return;
  const phrases=[
   [64,64,64,64,67,60,62,64],
   [67,64,60,64,67,72],
   [72,71,69,67,64,67,72],
   [60,65,67,69,72],
  ];
  const phrase=phrases[variant%phrases.length];
  const now=this.ctx.currentTime;
  phrase.forEach((n,i)=>this.tone(hz(n),.38,'sine',.18,now+i*.15,target));
 }

 playGiftOpen(){
  if(!this.started||!this.ctx||!this.sfxBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  this.tone(360,.14,'triangle',.22,now,this.sfxBus,720);
  [72,76,79,84,88,91].forEach((n,i)=>this.tone(hz(n),.45,'sine',.15,now+.07+i*.065,this.sfxBus));
 }

 playStarCollect(){
  if(!this.started||!this.ctx||!this.sfxBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  [79,83,86,91].forEach((n,i)=>this.tone(hz(n),.42,'sine',.16,now+i*.06,this.sfxBus));
 }

 playSnowball(hit=false){
  if(!this.started||!this.ctx||!this.noiseBuffer||!this.sfxBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  const src=this.ctx.createBufferSource();
  src.buffer=this.noiseBuffer;
  const filter=this.ctx.createBiquadFilter();
  filter.type='bandpass';filter.frequency.value=hit?420:1400;
  const g=this.ctx.createGain();
  g.gain.setValueAtTime(.0001,now);
  g.gain.exponentialRampToValueAtTime(hit?.22:.11,now+.02);
  g.gain.exponentialRampToValueAtTime(.0001,now+(hit?.18:.14));
  src.connect(filter).connect(g).connect(this.sfxBus);
  src.start(now,0,.22);
  if(hit)this.tone(hz(76),.3,'sine',.14,now+.02,this.sfxBus);
 }

 playHorn(profile:VehicleSoundProfile='engine'){
  if(!this.started||!this.ctx||!this.sfxBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  if(profile==='sleigh'||profile==='carriage'){
   [84,88,91,96,91,96].forEach((n,i)=>this.tone(hz(n),.24,'sine',.14,now+i*.05,this.sfxBus));
  }else if(profile==='pedal'){
   this.tone(1560,.32,'sine',.18,now,this.sfxBus);
   this.tone(1560,.32,'sine',.16,now+.16,this.sfxBus);
  }else if(profile==='electric'){
   this.tone(920,.14,'triangle',.16,now,this.sfxBus,1120);
   this.tone(1080,.18,'triangle',.16,now+.15,this.sfxBus,1280);
  }else{
   this.tone(520,.12,'triangle',.2,now,this.sfxBus,580);
   this.tone(660,.2,'triangle',.22,now+.14,this.sfxBus,710);
  }
 }

 playShutter(){
  if(!this.started||!this.ctx||!this.noiseBuffer||!this.sfxBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  const src=this.ctx.createBufferSource();
  src.buffer=this.noiseBuffer;
  const filter=this.ctx.createBiquadFilter();
  filter.type='highpass';filter.frequency.value=2200;
  const g=this.ctx.createGain();
  g.gain.setValueAtTime(.22,now);
  g.gain.exponentialRampToValueAtTime(.0001,now+.09);
  src.connect(filter).connect(g).connect(this.sfxBus);
  src.start(now,0,.1);
 }

 playNearbyChime(x:number,z:number){
  if(Math.hypot(x-this.lastListener.x,z-this.lastListener.z)>36)return;
  this.playBell(2,x,z);
  this.playBell(3,x,z);
 }

 playGreeting(){
  if(!this.started||!this.ctx||!this.dialogueBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  [60,65,69].forEach((note,i)=>this.tone(hz(note),.22,'sine',.19,now+i*.095,this.dialogueBus!));
 }

 playCelebrate(){
  if(!this.started||!this.ctx||!this.sfxBus||this.settings.muted)return;
  const now=this.ctx.currentTime;
  [60,64,67,72,76,79,84].forEach((n,i)=>this.tone(hz(n),.62,'triangle',.14,now+i*.07,this.sfxBus));
 }

 stop(){
  this.organAt=-Infinity;
  window.clearInterval(this.timer);
  window.clearInterval(this.ambienceTimer);
  this.timer=0;this.ambienceTimer=0;
  if(this.vehicleGain&&this.ctx)this.vehicleGain.gain.setTargetAtTime(0,this.ctx.currentTime,.05);
  if(this.master&&this.ctx)this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.08);
  this.started=false;
 }
}

export const christmasAudio=new ChristmasAudioEngine();
