import { surpriseName, surprisePlaza } from './surprise';

export const birthday = {
  name: 'Swapnil',
  event: 'Birthday Dinner',
  welcomeMessage:'Your golden ticket',
  finaleMessage:'May your world always be filled with magic.',
  date: '29 November',
  time: '7 PM Onwards',
  duration: { day: 300, night: 300, transition: 15, celebration: 6 },
  radius: 5,
  colors: ['#FF414D', '#FFD632', '#58CD45', '#9365EF', '#39BDF8', '#FF73BB', '#FF943D', '#FFF4DC'],
  movies: [] as { title: string; url: string }[],
  music: [261.63, 329.63, 392, 440, 523.25, 440, 392, 329.63],
  graphics: { low: 1, medium: 1.35, high: 1.75 },
};
export type World = 'garden' | 'park';
export type Place = { id: string; name: string; world: World; x: number; z: number; r: number; icon: string };
export const worlds = { garden: 'Birthday Wonderland', park: 'Amusement Birthday Park' };
export const places: Place[] = [
  { id:'candy',name:'Candy Garden',world:'garden',x:0,z:0,r:0,icon:'✿' },
  { id:'dinner',name:'Birthday Dinner',world:'garden',x:-15,z:-16,r:4.5,icon:'♨' },
  { id:'cake',name:'Cake Pavilion',world:'garden',x:15,z:-16,r:3.6,icon:'♔' },
  { id:'cinema',name:'Movie Night',world:'garden',x:0,z:-31,r:4,icon:'▶' },
  { id:'gate',name:'Grand Entrance',world:'park',x:0,z:0,r:0,icon:'✦' },
  { id:'castle',name:'Fairytale Castle',world:'park',x:0,z:-30,r:6,icon:'♜' },
  { id:'wheel',name:'Ferris Wheel',world:'park',x:16,z:-21,r:4,icon:'☸' },
  { id:'coaster',name:'Roller Coaster',world:'park',x:18,z:-39,r:5,icon:'⌁' },
  { id:'carousel',name:'Carousel',world:'park',x:-15,z:-15,r:4,icon:'♞' },
  { id:'cups',name:'Spinning Teacups',world:'park',x:-17,z:-34,r:4,icon:'♨' },
];
export const rides = ['wheel','coaster','carousel','cups'];
export type Discovery = { id: string; name: string; x: number; z: number; world: World; type: string; message: string; color: string };
const garden = [
 ['Rainbow','rainbow',0,-5,'A rainbow for the birthday girl!'],['Sugar Swirl','candy',-5,1,'A raspberry sugar swirl.'],['Lemon Drop','candy',5,1,'A little sunshine on a stick.'],
 ['Painted Lady','butterfly',-4,-5,'Give her room to fly!'],['Peony','flower',4,-5,'The garden is in bloom.'],['Party Balloon','balloon',5,-9,'Up, up and away!'],
 ['Rabbit','rabbit',-6,-9,'Happy birthday from Clover!'],['Candy Tree','tree',7,-2,'A star was hiding in the branches.'],['Chocolate Fountain','fountain',-8,-3,'One extra swirl of chocolate.'],
 ['Dinner Guest','guest',-12,-11,'Happy birthday, {{name}}! Here’s to a year of good stories.'],['Birthday Toast','cup',-15,-10,'To {{name}}!'],['Dinner Candles','candle',-18,-11,'A little more candlelight.'],
 ['Strawberry Tart','cake',-17,-20,'Save room for a second slice.'],['Birthday Present','gift',13,-11,'You found a keepsake.'],['Cinema Popcorn','cup',6,-25,'A fresh batch for movie night.'],
] as const;
const park = [
 ['Welcome Balloon','balloon',5,-2,'Send a balloon over the gates.'],['Welcome Fountain','fountain',-5,-4,'Make a splash!'],['Ticket Booth','gift',6,-6,'One golden ticket, just for you.'],
 ['Parade Drummer','guest',-4,-8,'March with us!'],['Cotton Candy','candy',6,-12,'The pink one is raspberry.'],['Lucky Star','star',-7,-17,'A star for your collection.'],
 ['Lantern','balloon',8,-19,'Send a lantern into the sky.'],['Carousel Flower','flower',-11,-9,'A flower from the carousel.'],['Teacup Rabbit','rabbit',-12,-29,'Clover found the park, too!'],
 ['Royal Treasure','gift',-2,-31,'A gift from the castle treasury.'],['Birthday Portrait','star',2,-31,'Happy birthday, {{name}}!'],['Royal Dancer','guest',-3,-27,'The ballroom is open!'],
 ['Castle Rose','flower',7,-29,'A rose from the royal garden.'],['Treasure Chest','gift',9,-35,'A little gold for the road.'],['Coaster Star','star',14,-32,'A star from the top of the track.'],
] as const;
function discoveriesFor(world: World, rows: readonly (readonly [string,string,number,number,string])[]): Discovery[] {
  return rows.map(([name,type,x,z,message], index) => ({ id: world+'-'+index, name,type,x,z,message,world,color:birthday.colors[index % birthday.colors.length] }));
}
export const discoveries = [...discoveriesFor('garden', garden), ...discoveriesFor('park', park)];

export const vehicles = [
  { name:'Cherry Convertible', color:'#FF414D', trim:'#FFD632', body:0 },
  { name:'Birthday Roadster', color:'#FF73BB', trim:'#FFF4DC', body:0 },
  { name:'Blue Mini', color:'#39BDF8', trim:'#FF943D', body:1 },
  { name:'Sunshine Bus', color:'#FFD632', trim:'#FF414D', body:2 },
  { name:'Rainbow Cart', color:'#58CD45', trim:'#9365EF', body:3 },
  { name:'Birthday Carriage', color:'#9365EF', trim:'#FFD632', body:4 },
];
export const extraPlaces: Place[] = [
  {id:'animals',name:'Animal Friends Garden',world:'garden',x:16,z:5,r:0,icon:'🐧'},
  {id:'garage',name:'Toy Car Garage',world:'garden',x:10,z:12,r:0,icon:'▰'},
  {id:'boulevard',name:'Rainbow Boulevard',world:'garden',x:0,z:20,r:0,icon:'⌁'},
  {id:'shops',name:'Shopping & Food Street',world:'garden',x:-24,z:2,r:0,icon:'✿'},
  {id:'lake',name:'Magical Lake',world:'garden',x:23,z:-3,r:0,icon:'≈'},
  {id:'balloons',name:'Balloon Village',world:'park',x:-24,z:10,r:0,icon:'◉'},
  {id:'parade',name:'Parade Street',world:'park',x:0,z:-10,r:0,icon:'✦'},
  {id:'plaza',name:surpriseName,world:'garden',...surprisePlaza,r:2.65,icon:'🎁'},
];
places.push(...extraPlaces);
places.filter(p=>p.world==='park').forEach(p=>{p.x+=62});
discoveries.filter(p=>p.world==='park').forEach(p=>{p.x+=62});

export const birthdayText=(text:string)=>text.replaceAll('{{name}}',()=>birthday.name);
