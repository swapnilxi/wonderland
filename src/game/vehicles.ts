import type { WorldStyle } from './explore-worlds';

export type VehicleType='scooter'|'bicycle'|'car'|'christmas-car'|'snowmobile'|'sleigh'|'carriage';

export type VehicleSoundProfile='electric'|'pedal'|'engine'|'rumble'|'sleigh'|'carriage';

export type VehicleDefinition={
 id:VehicleType;
 name:string;
 tagline:string;
 icon:string;
 primary:string;
 accent:string;
 trim:string;
 maxSpeed:number;
 reverseSpeed:number;
 accel:number;
 brake:number;
 turnRate:number;
 radius:number;
 seatHeight:number;
 hoverHeight:number;
 iceGrip:number;
 soundProfile:VehicleSoundProfile;
 compatibleStyles:WorldStyle[];
 stats:{speed:number;handling:number;magic:number};
};

export const vehicleColors=[
 '#c82333','#1e6f5c','#39bdf8','#f4c95d','#9365ef','#ef4983','#f4f1ea','#2d3b59',
] as const;

/**
 * Modular Wonderland-wide vehicle registry.
 * Any world can call `getVehiclesForWorld(style)` to enable compatible rides
 * without duplicating physics, controls, or models.
 */
export const vehicleRegistry:VehicleDefinition[]=[
 {
  id:'scooter',name:'Candy Scooter',tagline:'Nimble glide for snowy lanes',icon:'🛵',
  primary:'#e63946',accent:'#f4f1ea',trim:'#f4c95d',
  maxSpeed:14.5,reverseSpeed:5,accel:20,brake:26,turnRate:2.65,radius:1.1,seatHeight:.55,hoverHeight:0,iceGrip:.65,
  soundProfile:'electric',compatibleStyles:['toy','christmas','cyberpunk'],
  stats:{speed:65,handling:95,magic:45},
 },
 {
  id:'bicycle',name:'Holiday Bike',tagline:'Classic cruiser & brass bell',icon:'🚴',
  primary:'#2a9d8f',accent:'#f4c95d',trim:'#7f5539',
  maxSpeed:12.5,reverseSpeed:4,accel:16,brake:22,turnRate:2.45,radius:1.15,seatHeight:.72,hoverHeight:0,iceGrip:.6,
  soundProfile:'pedal',compatibleStyles:['toy','christmas'],
  stats:{speed:52,handling:90,magic:40},
 },
 {
  id:'car',name:'Toy Roadster',tagline:'Classic Wonderland convertible',icon:'🚗',
  primary:'#ff414d',accent:'#ffd632',trim:'#fff4dc',
  maxSpeed:17.5,reverseSpeed:7,accel:17,brake:24,turnRate:1.95,radius:1.65,seatHeight:.55,hoverHeight:0,iceGrip:.55,
  soundProfile:'engine',compatibleStyles:['toy','christmas','cyberpunk'],
  stats:{speed:78,handling:72,magic:50},
 },
 {
  id:'christmas-car',name:'Mistletoe Car',tagline:'Festive coupe & mini tree',icon:'🎄',
  primary:'#b52332',accent:'#1e6f5c',trim:'#f4c95d',
  maxSpeed:18.5,reverseSpeed:7.5,accel:18.5,brake:25,turnRate:1.95,radius:1.7,seatHeight:.58,hoverHeight:0,iceGrip:.62,
  soundProfile:'engine',compatibleStyles:['christmas'],
  stats:{speed:82,handling:76,magic:74},
 },
 {
  id:'snowmobile',name:'Snowmobile',tagline:'Carves powder & frozen ice',icon:'❄️',
  primary:'#39bdf8',accent:'#1d3557',trim:'#f4f1ea',
  maxSpeed:22.5,reverseSpeed:7,accel:26,brake:28,turnRate:2.25,radius:1.4,seatHeight:.64,hoverHeight:0,iceGrip:.9,
  soundProfile:'rumble',compatibleStyles:['christmas'],
  stats:{speed:96,handling:82,magic:62},
 },
 {
  id:'sleigh',name:"Santa's Flying Sleigh",tagline:'Soaring reindeer & golden bells',icon:'🛷',
  primary:'#b91c1c',accent:'#f5d07a',trim:'#fffaf7',
  maxSpeed:28,reverseSpeed:8,accel:26,brake:22,turnRate:2.25,radius:1.9,seatHeight:.75,hoverHeight:5.2,iceGrip:1,
  soundProfile:'sleigh',compatibleStyles:['christmas','toy'],
  stats:{speed:100,handling:90,magic:100},
 },
 {
  id:'carriage',name:'Flying Reindeer Coach',tagline:'Sky carriage pulled by reindeer',icon:'🦌',
  primary:'#8f1526',accent:'#f5d07a',trim:'#fffaf7',
  maxSpeed:24,reverseSpeed:7,accel:20,brake:20,turnRate:1.95,radius:2.2,seatHeight:.88,hoverHeight:5.0,iceGrip:1,
  soundProfile:'carriage',compatibleStyles:['christmas','toy'],
  stats:{speed:92,handling:82,magic:100},
 },
];

export function getVehiclesForWorld(style:WorldStyle):VehicleDefinition[]{
 return vehicleRegistry.filter(v=>v.compatibleStyles.includes(style));
}

export function getVehicleById(id:VehicleType):VehicleDefinition{
 return vehicleRegistry.find(v=>v.id===id)??vehicleRegistry[0];
}

export type VehicleMotion={speed:number;steer:number;yaw:number};

export function advanceVehicle(motion:VehicleMotion,def:VehicleDefinition,throttle:number,steering:number,ice:boolean,dt:number){
 const damp=(from:number,to:number,lambda:number)=>to+(from-to)*Math.exp(-lambda*dt);
 const input=Math.max(-1,Math.min(1,throttle));
 const steer=Math.max(-1,Math.min(1,steering));
 const grip=ice?def.iceGrip:1;
 motion.steer=damp(motion.steer,-steer,10);
 const reversing=Math.sign(motion.speed)!==Math.sign(input)&&Math.abs(motion.speed)>.1;
 const acceleration=(reversing?def.brake:def.accel)*grip;
 motion.speed=input===0?damp(motion.speed,0,ice?1.8:4.8):motion.speed+input*acceleration*dt;
 motion.speed=Math.max(-def.reverseSpeed,Math.min(def.maxSpeed,motion.speed));
 const forward=motion.speed>=0?1:-1;
 const turnScale=Math.min(1,Math.abs(motion.speed)/3+.2);
 motion.yaw+=motion.steer*def.turnRate*forward*turnScale*dt*grip;
}
