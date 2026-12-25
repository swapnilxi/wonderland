import {expect,test,type Page} from '@playwright/test';
import {Vector3} from 'three';
import {christmasRailway,railCarOffsets,railTunnel} from '../src/game/christmas-railway';
import {createYardRun,stepYard,yardTrack} from '../src/game/christmas-rail-yard';
import {createSleighRun,sleighCourseMarkers,stepSleigh} from '../src/game/christmas-sleigh-course';
import {clearSegment} from '../src/game/gameplay/navigation';
import {roomNavigation,roomSpawns} from '../src/game/christmas-v6-scenes';

const saveKey='wonderland-christmas-v6';
const privateKey='wonderland-christmas-private-reflection';
const readSave=(page:Page,key=saveKey)=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)??'{}'),key);
const activity=(page:Page,name:string)=>page.getByRole('region',{name,exact:true});
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
const guide=async(page:Page,name:string)=>{
 await button(page,'Village activities').click();
 await button(page,name).click();
};
const enter=async(page:Page)=>{
 await page.goto('/url/id=christmas-village');
 await expect(page).toHaveURL(/\/world\/christmas-village$/);
 await button(page,'Enter this world').click();
 await expect(page.locator('.cv-canvas canvas')).toBeVisible({timeout:30000});
};
const screenshot=async(page:Page,name:string)=>page.screenshot({path:test.info().outputPath(name),scale:'css'});
const panelClose=async(page:Page,name:string)=>button(page,'Close '+name).click();

test('railway keeps time through a complete circuit with consistent carriage spacing',()=>{
 const p=new Vector3(),direction=new Vector3();
 const stops=new Set<string>();
 let throughTunnel=false;
 for(let t=0;t<christmasRailway.period;t+=.1){
  const train=christmasRailway.sample(t);
  if(train.stoppedAt){
   stops.add(train.stoppedAt);
   expect(train.speed).toBe(0);
   expect(christmasRailway.untilStop(train.stoppedAt,t)).toBe(0);
  }
  const positions=railCarOffsets.map(offset=>{
   christmasRailway.pose(train.distance-offset,.9,p,direction);
   return p.clone();
  });
  for(let i=1;i<positions.length;i++){
   expect(positions[i].distanceTo(positions[i-1])).toBeGreaterThan(2);
   expect(positions[i].distanceTo(positions[i-1])).toBeLessThan(5.5);
  }
  const engine=positions[0];
  if(railTunnel(engine.x,engine.z)){
   throughTunnel=true;
   expect(Math.abs(engine.x+20)).toBeLessThan(1);
  }
 }
 expect(stops.size).toBe(8);
 expect(throughTunnel).toBe(true);
 expect(christmasRailway.sample(christmasRailway.period)).toEqual(christmasRailway.sample(0));
 expect(clearSegment(roomNavigation.cabin,{x:0,z:2.8},{x:0,z:-2.8},.27)).toBe(true);
 expect(clearSegment(roomNavigation.underground,{x:roomSpawns.underground[0],z:roomSpawns.underground[1]},{x:0,z:-13},.33)).toBe(true);
});

test('advanced sleigh uses deterministic crystal recovery and checkpoints',()=>{
 const run=createSleighRun();
 const markers=sleighCourseMarkers('advanced');
 let bumped=false;
 for(let i=0;i<240&&!bumped;i++){
  bumped=stepSleigh(run,'advanced',markers,{steering:1,accelerate:false,brake:false,boost:false},1/60)==='hurt';
 }
 expect(bumped).toBe(true);
 expect(run.distance).toBe(0);
 expect(run.bumps).toBe(1);
 for(let i=0;i<3000&&!run.finished;i++){
  const obstacle=markers.find(m=>m.kind==='crystal'&&m.distance>run.distance&&m.distance-run.distance<16);
  const target=obstacle?.lane===1?-4.4:0;
  const steering=Math.abs(run.x-target)<.8?0:Math.sign(target-run.x);
  stepSleigh(run,'advanced',markers,{steering,accelerate:false,brake:false,boost:false},1/60);
 }
 expect(run.finished).toBe(true);
 expect(run.checkpoint).toBeGreaterThan(0);
});

test('public landing and tree edits survive reload and a world switch',async({page,request})=>{
 await enter(page);
 const metadata=await request.get('/world/christmas-village',{headers:{'user-agent':'LinkedInBot/1.0'}});
 const html=await metadata.text();
 expect(html).toContain('property="og:title" content="Christmas Village · Wonderland"');
 expect(html).toContain('https://wonderlaand.vercel.app/christmas-village.jpg');
 await guide(page,'Decorate the grand tree');
 const tree=activity(page,'Grand Christmas tree');
 const point=tree.getByLabel('Attachment point');
 await tree.getByRole('button',{name:'Decoration color mint'}).click();
 await point.selectOption('ornament-2');
 await tree.getByRole('button',{name:'move',exact:true}).click();
 await point.selectOption('ornament-2');
 await point.selectOption('ornament-5');
 await expect.poll(()=>readSave(page)).toMatchObject({tree:{'ornament-2':null,'ornament-5':{kind:'bauble',color:'#3ec7a3'}}});
 await tree.getByRole('button',{name:'Undo',exact:true}).click();
 await tree.getByRole('button',{name:'⭐ star',exact:true}).click();
 await point.selectOption('topper');
 await tree.getByRole('button',{name:'🎁 present',exact:true}).click();
 await point.selectOption('present-1');
 await tree.getByLabel('Fairy light pattern').selectOption('aurora');
 await screenshot(page,'v6-tree-decorating.png');
 await tree.getByRole('button',{name:'Start tree lighting ceremony'}).click();
 await expect(page.locator('.cv-v6-caption')).toContainText('Gather around the tree');
 await expect(page.locator('.cv-v6-caption')).toContainText('Light the Christmas tree',{timeout:12000});
 await page.goto('/world');
 await expect(page.getByRole('button',{name:'Next random →'})).toBeVisible();
 await enter(page);
 await guide(page,'Decorate the grand tree');
 await expect(tree.getByLabel('Fairy light pattern')).toHaveValue('aurora');
 await expect.poll(()=>readSave(page)).toMatchObject({tree:{'ornament-2':{kind:'bauble'},'present-1':{kind:'present'},topper:{kind:'star'}}});
});

test('factory draft resumes and a real train journey delivers Maribel’s parcel',async({page})=>{
 test.setTimeout(135000);
 await page.clock.install();
 await enter(page);
 await guide(page,'Santa’s Toy Factory');
 const factory=activity(page,'Santa’s Toy Factory');
 await factory.getByRole('button',{name:/Wooden train/}).click();
 await button(page,'Collect Chassis').click();
 await enter(page);
 await guide(page,'Santa’s Toy Factory');
 await expect(button(page,'Collect Chassis')).toHaveAttribute('aria-pressed','true');
 await button(page,'Collect Wheelsets').click();
 await button(page,'Collect Boiler').click();
 await expect(button(page,'Fit Boiler')).toBeDisabled();
 for(const part of ['Chassis','Wheelsets','Boiler'])await button(page,'Fit '+part).click();
 await factory.getByRole('button',{name:'Paint blue',exact:true}).click();
 await button(page,'Apply paint').click();
 await button(page,'Check wheel clearance').click();
 await panelClose(page,'Santa’s Toy Factory');
 await button(page,'Resume toy').click();
 await expect(factory.getByText('Passed 0 of 2 checks.')).toBeVisible();
 await button(page,'Check wheel clearance').click();
 await button(page,'Complete a track lap').click({timeout:12000});
 await button(page,'Frost paper').click({timeout:12000});
 await button(page,'Gift ribbon cranberry').click();
 for(const step of ['Fold the paper','Seal the parcel','Tie the ribbon'])await button(page,step).click();
 await screenshot(page,'v6-factory-wrap.png');
 await button(page,'Dispatch to rail depot').click();
 await expect.poll(()=>readSave(page)).toMatchObject({draft:null,gifts:[{state:'queued'}]});
 await factory.getByText('Gift storage').click();
 await button(page,'Go to Workshop Cargo Depot').click();
 const route=activity(page,'North Star Express · Route');
 const advanceTo=async(label:string)=>{
  const status=page.locator('.cv-v6-status');
  for(let i=0;i<12;i++){
   const text=await status.innerText();
   if(text.startsWith('At '+label))return;
   const seconds=Number(text.match(/(\d+)s$/)?.[1]??'1');
   await page.clock.fastForward((seconds+.4)*1000);
   await page.waitForTimeout(230);
  }
  await expect(status).toContainText('At '+label);
 };
 if(await route.getByRole('button',{name:'Wait for North Star Express'}).isVisible()){
  await route.getByRole('button',{name:'Wait for North Star Express'}).click();
  const status=await route.getByText(/boards in \d+s/).innerText();
  await page.clock.fastForward((Number(status.match(/(\d+)s/)?.[1])+1)*1000);
 }else await route.getByRole('button',{name:'Board North Star Express'}).click();
 const cabin=activity(page,'North Star Express · Passenger');
 await expect(cabin).toBeVisible({timeout:15000});
 await expect.poll(()=>readSave(page)).toMatchObject({gifts:[{state:'cargo',paint:'#66bdfa'}]});
 await button(page,'Cocoa lounge').click();
 await button(page,'Hot chocolate').click();
 await expect(page.getByRole('status').filter({hasText:'serves a mug'})).toBeVisible();
 await button(page,'Take a seat').click();
 await button(page,'Stand up').click();
 await panelClose(page,'North Star Express · Passenger');
 await page.keyboard.down('w');
 await page.waitForTimeout(800);
 await page.keyboard.up('w');
 await screenshot(page,'v6-passenger-cabin.png');
 await button(page,'Passenger controls').click();
 await button(page,'Cinematic view').click();
 await advanceTo('Crystal Cavern Platform');
 await advanceTo('Christmas Market Halt');
 await button(page,'Disembark at Christmas Market Halt').click();
 await expect.poll(()=>readSave(page)).toMatchObject({gifts:[{state:'unloaded'}]});
 await button(page,'Visit Maribel to deliver gifts').click();
 await page.locator('.cv-prompt-btn').filter({hasText:'Deliver factory gifts to Maribel'}).click();
 await expect.poll(()=>readSave(page)).toMatchObject({gifts:[{state:'delivered'}]});
});

test('chapel reflection stays local and cathedral events can be joined and left',async({page})=>{
 test.setTimeout(90000);
 await page.clock.install();
 const privateText='A private Christmas intention';
 const requests:string[]=[];
 const errors:string[]=[];
 page.on('request',request=>requests.push(request.url()+' '+(request.postData()??'')));
 page.on('pageerror',error=>errors.push(error.message));
 await enter(page);
 await guide(page,'Visit the Mountain Chapel');
 await button(page,'Chapel candles').click();
 const chapel=activity(page,'Mountain Chapel candles');
 await chapel.getByLabel('Intention category').selectOption('Gratitude');
 await chapel.getByLabel('Private intention').fill(privateText);
 await expect(button(page,'Place in holder 1')).toBeDisabled();
 await button(page,'Light candle').click();
 await button(page,'Place in holder 1').click();
 await panelClose(page,'Mountain Chapel candles');
 await button(page,'Prayer and reflection').click();
 await button(page,'Sit in a pew').click();
 await button(page,'Kneel').click();
 await button(page,'Quiet camera').click();
 await button(page,'Traditional prayer').click();
 await expect(page.getByText(/Our Father in heaven/)).toBeVisible();
 await button(page,'Write privately').click();
 await page.getByLabel('Personal prayer').fill(privateText);
 await button(page,'Save on this browser').click();
 await expect.poll(()=>readSave(page,privateKey)).toMatchObject({prayer:privateText,candles:{chapel:{0:{intention:privateText}}}});
 await screenshot(page,'v6-chapel-reflection.png');
 await enter(page);
 await guide(page,'Visit St. Nicholas Cathedral');
 await button(page,'West candles').click();
 await button(page,'Light candle').click();
 await button(page,'Place in holder 1').click();
 await panelClose(page,'West votive candles');
 await button(page,'Bell tower and organ').click();
 await button(page,'Ring bell 1').click();
 await button(page,'High C').click();
 await panelClose(page,'Cathedral bells and pipe organ');
 await button(page,'Cathedral services').click();
 await button(page,'Start Christmas service').click();
 const captions=page.locator('.cv-v6-caption');
 await expect(captions).toContainText('Opening bells');
 await page.clock.fastForward(7000);
 await expect(captions).toContainText('Luke 2:10');
 await page.clock.fastForward(13000);
 await expect(captions).toContainText('Original reflection');
 await page.clock.fastForward(17000);
 await expect(captions).toContainText('Choir');
 await screenshot(page,'v6-cathedral-choir.png');
 await button(page,'← Back Outside').click();
 await expect(captions).toBeHidden();
 await guide(page,'Christmas events');
 await button(page,'Start candlelight procession').click();
 await button(page,'Join with a lantern').click();
 await page.clock.fastForward(10000);
 await expect(captions).toContainText('Walk to St. Nicholas Cathedral');
 await page.clock.fastForward(25000);
 await expect(button(page,'Enter cathedral for service')).toBeVisible();
 expect(requests.every(request=>!request.includes(privateText)&&!request.includes(encodeURIComponent(privateText)))).toBe(true);
 expect(errors).toEqual([]);
});

test('mobile enters the city caverns, pauses a sleigh run and saves its finish',async({page})=>{
 test.setTimeout(80000);
 await page.setViewportSize({width:390,height:844});
 await enter(page);
 await page.getByTitle('World Map & Quick Travel').click();
 await page.getByRole('button',{name:/Polar Express Tunnel/}).click();
 await page.locator('.cv-prompt-btn').filter({hasText:'Explore Crystal Caverns'}).click();
 await expect(page.locator('.cv-zone-badge')).toContainText('Underground Crystal Caverns');
 await screenshot(page,'v6-mobile-cavern.png');
 await button(page,'Magical sleigh course').click();
 await button(page,'Practice').click();
 await button(page,'Pause').click();
 await expect(page.locator('.cv-zone-badge')).toContainText('Paused');
 await screenshot(page,'v6-mobile-sleigh.png');
 await button(page,'Resume').click();
 const boost=button(page,'Boost');
 await expect(boost).toBeVisible();
 const target=await boost.boundingBox();
 expect(target).not.toBeNull();
 const session=await page.context().newCDPSession(page);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:target!.x+target!.width/2,y:target!.y+target!.height/2}]});
 await expect(page.locator('.cv-zone-badge small')).toHaveText(/· (?:[1-8]?\d|9[0-8])% boost/,{timeout:8000});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.detach();
 await expect(button(page,'Take the mountain exit')).toBeVisible({timeout:42000});
 await button(page,'Take the mountain exit').click();
 await expect(page.locator('.cv-zone-badge')).not.toContainText('Practice');
 await expect.poll(()=>readSave(page)).toMatchObject({records:{practice:{seconds:expect.any(Number)}}});
});

test('Christmas postcard remains available on browsers without WebGL 2',async({page,request})=>{
 await page.addInitScript(()=>{
  const getContext=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type:string,...args:unknown[]){
   return type==='webgl2'?null:Reflect.apply(getContext,this,[type,...args]);
  } as typeof getContext;
 });
 await page.goto('/world/christmas-village');
 await button(page,'Enter this world').click();
 await expect(page.getByRole('status')).toHaveText('The 3D village needs WebGL 2. You can still enjoy this view of the plaza.');
 await expect(page.locator('canvas')).toHaveCount(0);
 const postcard=await request.get('/christmas-village.jpg');
 expect(postcard.ok()).toBe(true);
 expect(postcard.headers()['content-type']).toContain('image/jpeg');
});

test('yard driver rewards a controlled stop and recovers after an overshoot',()=>{
 const dt=1/60;
 const run=createYardRun();
 while(run.distance<49)stepYard(run,true,false,dt);
 for(let i=0;i<180&&!run.finished;i++)stepYard(run,false,true,dt);
 expect(run.finished).toBe(true);
 expect(run.distance).toBeGreaterThanOrEqual(yardTrack.stopStart);
 expect(run.distance).toBeLessThanOrEqual(yardTrack.stopEnd);

 const overshoot=createYardRun();
 for(let i=0;i<600&&!overshoot.recovered;i++)stepYard(overshoot,true,false,dt);
 expect(overshoot).toMatchObject({recovered:true,distance:yardTrack.recoveryPoint,finished:false,speed:0});
});

test('yard engine can park at the loading bay and return to the regular railway',async({page})=>{
 await enter(page);
 await guide(page,'Santa’s Toy Factory');
 await panelClose(page,'Santa’s Toy Factory');
 await button(page,'Drive the yard engine').click();
 await expect(page.locator('.cv-zone-badge')).toContainText('Workshop yard practice');
 await page.keyboard.down('w');
 try{
  await expect(page.getByRole('complementary',{name:'Workshop yard practice'}).locator('strong')).toHaveText(/^[3-6] m to the gold band$/,{timeout:20000});
 }finally{await page.keyboard.up('w');}
 await page.keyboard.down('s');
 try{
  await expect(page.getByRole('heading',{name:'Parked at the loading bay'})).toBeVisible({timeout:16000});
 }finally{await page.keyboard.up('s');}
 await screenshot(page,'v6-yard-parked.png');
 await button(page,'Back to Village').click();
 await guide(page,'North Star railway');
 await expect(activity(page,'North Star Express · Route')).toBeVisible();
});
