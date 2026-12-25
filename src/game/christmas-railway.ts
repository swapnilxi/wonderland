import {CatmullRomCurve3, Vector3} from 'three';
import {createRailway} from './gameplay/railway';
import {v5CarriageSpecs, v5GrandRailPoints, v5MountainSpurPoints, v5RailwayStations} from './christmas-v5-registry';
import {villageGround} from './christmas-village-v2';

const route=[
 v5GrandRailPoints[0],[-17,28],[-25,25],[-31,19],
 v5GrandRailPoints[2],[-40,8],[-42,15],[-39,23],
 ...v5GrandRailPoints.slice(3,8),
 ...v5MountainSpurPoints.slice(0,-1).reverse(),
 ...v5GrandRailPoints.slice(11,17),
 [-20,-15],[-20,-9],[-20,3],[-20,11],
 [-19,15],[-14,17],[-11,20],
] as const;
export const christmasRailHeight=(x:number,z:number)=>villageGround(x,z);
export const christmasRailCurve=new CatmullRomCurve3(route.map(([x,z])=>new Vector3(x,christmasRailHeight(x,z),z)),true);
christmasRailCurve.arcLengthDivisions=2400;
const length=christmasRailCurve.getLength();
const samples=Array.from({length:1500},(_,i)=>christmasRailCurve.getPointAt(i/1500));
export const railCarOffsets=v5CarriageSpecs.map((spec,i,specs)=>specs.slice(0,i).reduce((distance,car)=>distance+car.length+.42,0)+(spec.length-specs[0].length)*.5);

export const christmasRailway=createRailway(christmasRailCurve,v5RailwayStations.map(station=>{
 const [x,z]=station.position;
 let best=Infinity,index=0;
 for(let i=0;i<samples.length;i++){
  const d=(samples[i].x-x)**2+(samples[i].z-z)**2;
  if(d<best){best=d;index=i;}
 }
 return {...station,id:station.stopId,distance:(index/samples.length*length+railCarOffsets[2])%length,dwell:12};
}),12,4);

export const railStation=(id:string|null)=>christmasRailway.stops.find(stop=>stop.id===id);
export const railTunnel=(x:number,z:number)=>Math.abs(x+20)<2.8&&z>-13.2&&z<9.1;
export const trainSeconds=(epoch:number)=>Math.max(0,performance.now()-epoch)/1000;
