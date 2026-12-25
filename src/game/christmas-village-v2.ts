import type {WorldEventWindow,WorldInteraction} from './world-activities';

type Point=[number,number];
export const bridges=[-33,21];

export function riverCenter(z:number){
 return 78+Math.sin((z+30)*.057)*5+Math.sin(z*.125)*1.7;
}

export function bridgeAt(z:number){
 return bridges.some(bank=>Math.abs(z-bank)<=2.35);
}

function smooth(from:number,to:number,value:number){
 const t=Math.max(0,Math.min(1,(value-from)/(to-from)));
 return t*t*(3-2*t);
}

export function snowHeight(x:number,z:number){
 const r=Math.hypot(x,z);
 const roll=(1.9+Math.sin(x*.13+z*.037)*1.1+Math.cos(z*.129)*.8)*smooth(78,112,r);
 const east=4.2*smooth(85,101,x)*(1-smooth(39,64,Math.abs(z+36)));
 const forest=1.6*Math.exp(-((x+63)**2+(z-74)**2)/240)*smooth(69,94,r);
 const sledHill=2.45*Math.exp(-((x-10)**2/29+(z-65)**2/73));
 const channel=(1-smooth(1.6,6.1,Math.abs(x-riverCenter(z))))*(1-smooth(64,84,Math.abs(z)));
 return (roll+east+forest+sledHill)*(1-channel)-channel*1.55;
}

export function villageGround(x:number,z:number){
 const riverDistance=Math.abs(x-riverCenter(z));
 const bridge=bridgeAt(z)&&Math.abs(x-riverCenter(bridges.reduce((a,b)=>Math.abs(z-a)<Math.abs(z-b)?a:b)))<6;
 const overlookDistance=Math.max(Math.abs(x-70)/4.8,Math.abs(z-32)/3.8);
 const overlook=overlookDistance<1.25?.84*(1-smooth(.83,1.25,overlookDistance)):-Infinity;
 const islandDistance=Math.hypot(x-84,z-52);
 const island=islandDistance<12.6?.92*(1-smooth(11.4,12.6,islandDistance)):-Infinity;
 return Math.max(island,overlook,bridge?.16:snowHeight(x,z),riverDistance<2.2&&Math.abs(z)<79?-.8:-Infinity);
}

export const lanes:{width:number;points:Point[];trail?:boolean;map?:boolean}[]=[
 {width:4.4,map:true,points:[[0,32],[0,22],[5,15],[4,7],[0,0],[2,-13],[-2,-25],[0,-36],[0,-44]]},
 {width:4.1,map:true,points:[[-4,-6],[-17,-6],[-27,-6],[-36,-8],[-45.5,-6]]},
 {width:3.8,map:true,points:[[8,-9],[17,-10],[24,-10],[29,-10]]},
 {width:3.8,map:true,points:[[-45.5,4],[-46,-16],[-48,-23],[-44,-30],[-44,-43],[-44,-52]]},
 {width:3.5,map:true,points:[[-56,-30],[-44,-30],[-31,-30],[-23,-28],[-16,-20],[-10,-14]]},
 {width:3.7,map:true,points:[[-8,14],[-17,25],[-19,35],[-23,43],[-28,47]]},
 {width:4,map:true,points:[[7,16],[16,25],[18,37],[25,44],[35,48]]},
 {width:2.7,trail:true,points:[[-28,47],[-34,51],[-41,54],[-49,55],[-56.5,58],[-57,64],[-55,69],[-48,69]]},
 {width:2.8,trail:true,points:[[3,-60],[9,-66],[5,-74],[0,-82]]},
 {width:3.6,map:true,points:[[49,38],[58,32],[70,28],[71,24],[riverCenter(21),21],[87,21],[91,14],[93,1],[96,-13],[95,-25],[riverCenter(-33),-33],[69,-34],[59,-30],[51,-26]]},
 {width:2.8,trail:true,points:[[95,-25],[97,-37],[101,-44],[103,-54]]},
 {width:2.6,trail:true,points:[[-45.5,7],[-55,9],[-62,14],[-68,22],[-73,23]]},
];

export const trainStops=[
 {x:17,z:-30,yaw:0,label:'Workshop Halt'},
 {x:31,z:25,yaw:Math.PI/2,label:'Lakeside Halt'},
 {x:-12,z:22,yaw:Math.PI,label:'Lantern Halt'},
] as const;

export const trainRoute:Point[]=[
 [17,-30],[17,-15],[23,1],[27,13],[31,25],[27,33],[14,32],[-1,31],[-12,22],[-20,8],[-20,-12],[-16,-30],[-3,-33],
];
export const paradeRoute:Point[]=[[-28,-6],[-17,-6],[-10,2],[-7,14],[1,21],[12,17],[15,4],[12,-12],[2,-22],[0,-38]];

export const villageEvents={
 sleigh:{start:11,duration:21,period:150},
 gathering:{start:32,duration:26,period:150},
 bells:{start:37,duration:3,period:75},
 parade:{start:51,duration:31,period:175},
 aurora:{start:7,duration:55,period:155},
 fireworks:{start:86,duration:10,period:175},
 storm:{start:102,duration:25,period:190},
 gift:{start:42,duration:75,period:150},
} satisfies Record<string,WorldEventWindow>;

export type DiscoveryId='factory'|'crystals'|'gingerbread'|'rooftop'|'snowglobe';
export const discoveries:Record<DiscoveryId,{name:string;hint:string;reward:string;color:string}> = {
 factory:{name:'Midnight Toyworks',hint:'Follow the brass gears behind the workshop.',reward:'Clockwork Star',color:'#ffc47b'},
 crystals:{name:'The Lantern Grotto',hint:'Three teal lamps lead up from the north bridge.',reward:'Glacier Pendant',color:'#86e0e7'},
 gingerbread:{name:'Gingerbread Hollow',hint:'Follow the peppermint posts past the bakery.',reward:'Sugarplum Button',color:'#f0a67b'},
 rooftop:{name:'Bellkeeper’s Roof',hint:'The clock tower has a side stair with a brass latch.',reward:'Silver Bell',color:'#bfcfff'},
 snowglobe:{name:'Inside the Snow Globe',hint:'The souvenir at the overlook hums when the aurora rises.',reward:'Aurora Weave Scarf',color:'#e0aef4'},
};

export const villageActivities=[
 {id:'bench',x:7.8,z:18,reach:2.8,label:'Sit by the fountain',icon:'🪑'},
 {id:'tree-switch',x:6.3,z:-8.6,reach:2.65,label:'Switch the tree lights',icon:'✨'},
 {id:'factory',x:12.7,z:-63,reach:3.4,label:'Descend into the Toyworks',icon:'⚙️'},
 {id:'crystals',x:101,z:-44,reach:3.8,label:'Enter the Lantern Grotto',icon:'💎'},
 {id:'gingerbread',x:-73,z:23,reach:3.6,label:'Follow the peppermint passage',icon:'🍪'},
 {id:'rooftop',x:14.3,z:-9,reach:2.8,label:'Climb the bellkeeper’s stair',icon:'🔔'},
 {id:'snowglobe',x:70,z:32,reach:3.3,label:'Shake the snow globe',icon:'🔮'},
 {id:'carousel',x:40,z:54,reach:3.8,label:'Ride the carousel',icon:'🎠'},
 {id:'wheel',x:53,z:57,reach:3.4,label:'Ride the lantern wheel',icon:'🎡'},
 {id:'reindeer',x:-28,z:49,reach:3.3,label:'Feed Juniper the reindeer',icon:'🦌'},
 {id:'fox',x:-36,z:52,reach:3.5,label:'Invite Pip the snow fox',icon:'🦊'},
 {id:'cocoa-sip',x:-45.5,z:-13,reach:2.9,label:'Sip hot cocoa by the fire',icon:'☕'},
 {id:'piano',x:-48.8,z:7,reach:3,label:'Play the market chimes',icon:'🎵'},
 {id:'train',...trainStops[0],reach:3.8,label:'Board the Polar Express',icon:'🚂'},
 {id:'train-lake',...trainStops[1],reach:3.8,label:'Board the Polar Express',icon:'🚂'},
 {id:'train-plaza',...trainStops[2],reach:3.8,label:'Board the Polar Express',icon:'🚂'},
 {id:'tunnel-portal',x:-25.6,z:11.9,reach:4.8,label:'Fly the magical sleigh course',icon:'🚇'},
 {id:'sightseeing',x:12,z:-39,reach:3.7,label:'Take a sleigh tour to the falls',icon:'🛷'},
 {id:'event-gift',x:-5.8,z:22.8,reach:3,label:'Open the courier’s parcel',icon:'🎁'},
 {id:'chat-market',x:-45,z:4,reach:3.3,label:'Talk to Maribel',icon:'💬'},
 {id:'chat-workshop',x:10.5,z:-44,reach:3,label:'Talk to Spruce',icon:'💬'},
 {id:'chat-plaza',x:-6,z:-13.5,reach:3,label:'Talk to Elsie',icon:'💬'},
] as const satisfies readonly WorldInteraction[];

export const activityById=new Map<string,WorldInteraction>(villageActivities.map(item=>[item.id,item]));

export function crossesRiver(x:number,z:number){
 return Math.abs(z)<78&&Math.abs(x-riverCenter(z))<2.55&&
  !bridges.some(bank=>Math.abs(z-bank)<2.1&&Math.abs(x-riverCenter(bank))<5.8);
}
