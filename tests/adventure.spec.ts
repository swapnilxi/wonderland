import {test,expect,type Page} from '@playwright/test';
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
async function enter(page:Page){
 page.setDefaultTimeout(12000);
 await page.route('**/api/config',async route=>{const response=await route.fetch();const data=await response.json();await route.fulfill({json:{...data,settings:{...data.settings,name:'Bhavna'}}});});
 await page.goto('/');
 await button(page,'Tap to open').tap();
 await button(page,'Explore freely').tap();
 await expect(page.locator('.world canvas')).toBeVisible({timeout:30000});
 await expect(button(page,'Gem pouch')).toBeVisible();
}
async function journal(page:Page){return page.evaluate(()=>{
 const key=Object.keys(localStorage).find(k=>k.startsWith('wonderlaand-treasures-v1:'));
 return JSON.parse(localStorage.getItem(key!)!);
});}
async function visitShop(page:Page,name:string){
 await button(page,'Gem pouch').tap();
 await button(page,'Visit '+name).tap();
 await button(page,'Enter '+name).tap();
 await expect(page.getByRole('region',{name:name+' interior'})).toBeVisible();
 await page.locator('.house-play').tap();
 await expect(page.locator('[data-sheet="shop-game"]')).toBeVisible();
}
async function recipe(page:Page){for(let i=0;i<3;i++)await page.locator('.shop-game-choices button[data-lit]').tap();}
for(const viewport of [{width:390,height:844},{width:844,height:390}]){
 test('treasure adventure gems, random gifts, shops and saved rewards '+viewport.width,async({page})=>{
  test.setTimeout(140000);
  const faults:string[]=[];page.on('pageerror',e=>faults.push(e.message));
  await page.setViewportSize(viewport);
  await enter(page);
  await button(page,'Gem pouch').tap();
  await button(page,'Find a gem nearby').tap();
  await button(page,'Collect gem').tap();
  expect((await journal(page)).balance).toBe(1);
  // A collected world object disappears and cannot be collected twice.
  await expect(button(page,'Collect gem')).toHaveCount(0);
  const plan=(await journal(page)).secrets;
  expect(plan).toHaveLength(5);expect(new Set(plan).size).toBe(5);
  // Use the actual rendered map to walk up to one of today's random gifts.
  const locations=[[-12,5],[-30,-15],[-19,-25],[8,-38],[20,16],[30,-12],[32,27],[52,18],[70,17],[83,-15],[87,-38],[50,-43],[72,-8],[40,-29]];
  const id=plan.find((id:string)=>!['secret-9','secret-10','secret-13'].includes(id)),point=locations[Number(id.split('-')[1])];
  await button(page,'Map').tap();
  await page.waitForTimeout(400);
  const screen=await page.locator('.town-map').evaluate((el,[x,z])=>{
   const svg=el as SVGSVGElement,p=svg.createSVGPoint();p.x=x+34;p.y=z+53;
   const screen=p.matrixTransform(svg.getScreenCTM()!);return {x:screen.x,y:screen.y};
  },point);
  await page.touchscreen.tap(screen.x,screen.y);
  await button(page,'Open hidden gift').tap();
  const afterGift=await journal(page);expect(afterGift.opened).toContain(id);expect(afterGift.balance).toBeGreaterThanOrEqual(4);expect(afterGift.balance).toBeLessThanOrEqual(8);
  await expect(button(page,'Open hidden gift')).toHaveCount(0);
  await page.screenshot({path:'/tmp/adventure-world-'+viewport.width+'.png'});
  await visitShop(page,'Sweet Shop');
  await recipe(page);
  await expect(page.getByText('Wonderful! +5 gems',{exact:true})).toBeVisible();
  const rewarded=(await journal(page)).balance;
  await button(page,'Play again').tap();await recipe(page);
  await expect(page.getByText('Beautiful! You already earned today’s gems.',{exact:true})).toBeVisible();
  expect((await journal(page)).balance).toBe(rewarded);
  await page.waitForTimeout(350);
  await page.screenshot({path:'/tmp/adventure-shop-'+viewport.width+'.png'});
  await button(page,'Back to the shop').tap();
  await button(page,'Step outside Sweet Shop').tap();
  await expect(page.locator('.joystick')).toBeVisible();
  await button(page,'Gem pouch').tap();
  await button(page,'Unlock Starlight trail for 8 gems').tap();
  await expect(button(page,'Remove Starlight trail')).toHaveAttribute('aria-pressed','true');
  const saved=await journal(page);expect(saved.balance).toBe(rewarded-8);expect(saved.owned).toContain('starlight');
  await page.screenshot({path:'/tmp/adventure-pouch-'+viewport.width+'.png'});
  await button(page,'Close').tap();
  await page.reload();await button(page,'Tap to open').tap();await button(page,'Explore freely').tap();
  await expect(button(page,'Gem pouch')).toBeVisible();
  expect(await journal(page)).toEqual(saved);
  const center=await page.evaluate(()=>document.elementFromPoint(innerWidth/2,innerHeight/2)?.tagName);
  expect(center).toBe('CANVAS');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  expect(faults).toEqual([]);
 });
}

test('treasure adventure memory, gift search and daily rollover',async({page})=>{
 test.setTimeout(140000);
 await enter(page);
 await visitShop(page,'Music & Record House');
 const pattern:number[]=[];
 for(let i=0;i<3;i++){
  await expect(page.getByText('Watch note '+(i+1)+' of 3',{exact:true})).toBeVisible();
  await expect(page.locator('.shop-game-choices button[data-lit]')).toHaveCount(1);
  pattern.push(await page.locator('.shop-game-choices button[data-lit]').evaluate(el=>Array.from(el.parentElement!.children).indexOf(el)));
  if(i<2)await expect(page.getByText('Watch note '+(i+2)+' of 3',{exact:true})).toBeVisible();
 }
 await expect(page.locator('.shop-game-choices button').first()).toBeEnabled();
 for(const i of pattern)await page.locator('.shop-game-choices button').nth(i).tap();
 await expect(page.getByText('Wonderful! +5 gems',{exact:true})).toBeVisible();
 await button(page,'Back to the shop').tap();await button(page,'Step outside Music & Record House').tap();
 await visitShop(page,'Gift Shop');
 for(let i=1;i<=3;i++){
  if(await page.getByText('Wonderful! +5 gems',{exact:true}).count())break;
  await button(page,'Open gift '+i).tap();
 }
 await expect(page.getByText('Wonderful! +5 gems',{exact:true})).toBeVisible();
 const old=await journal(page);expect(old.balance).toBe(10);
 await page.evaluate(()=>{const key=Object.keys(localStorage).find(k=>k.startsWith('wonderlaand-treasures-v1:'))!;const j=JSON.parse(localStorage.getItem(key)!);j.day='2000-01-01';j.gems=['gem-0'];j.opened=[j.secrets[0]];localStorage.setItem(key,JSON.stringify(j));});
 await page.reload();await button(page,'Tap to open').tap();await button(page,'Explore freely').tap();await expect(button(page,'Gem pouch')).toBeVisible();
 const fresh=await journal(page);expect(fresh.balance).toBe(old.balance);expect(fresh.day).not.toBe('2000-01-01');expect(fresh.gems).toEqual([]);expect(fresh.opened).toEqual([]);expect(fresh.shops).toEqual([]);
});

test('treasure adventure complete birthday name and moving rider cameras',async({page})=>{
 test.setTimeout(200000);
 const faults:string[]=[];page.on('pageerror',e=>faults.push(e.message));
 // Observe the static ground’s first model-view transform each WebGL frame, without app debug hooks.
 await page.addInitScript(()=>{
  const names=new WeakMap<object,string>();let captured=false;
  for(const Constructor of [WebGLRenderingContext,WebGL2RenderingContext]){
   const p=Constructor.prototype,get=p.getUniformLocation,set=p.uniformMatrix4fv,clear=p.clear;
   p.clear=function(mask:number){captured=false;return clear.call(this,mask);};
   p.getUniformLocation=function(program:WebGLProgram,name:string){const result=get.call(this,program,name);if(result)names.set(result,name);return result;};
   p.uniformMatrix4fv=function(location:WebGLUniformLocation,transpose:boolean,value:Float32List){if(names.get(location)==='modelViewMatrix'&&!captured){captured=true;(window as any).__rideCamera=Array.from(value);}return set.call(this,location,transpose,value);};
  }
 });
 await page.clock.install();
 await enter(page);
 await button(page,'Collect letter B').tap();
 expect((await journal(page)).letters).toContain('letter-0');
 await button(page,'Gem pouch').tap();
 await page.locator('.letter-clues button').filter({hasText:/^V/}).tap();
 await button(page,'Collect letter V').tap();
 await visitShop(page,'Sweet Shop');await recipe(page);await button(page,'Back to the shop').tap();await button(page,'Step outside Sweet Shop').tap();
 await visitShop(page,'Flower Shop');await recipe(page);await button(page,'Back to the shop').tap();await button(page,'Step outside Flower Shop').tap();
 expect((await journal(page)).letters.sort()).toEqual(['letter-0','letter-1','letter-3','letter-4']);
 for(const [name,duration] of [['Ferris Wheel',9200],['Roller Coaster',5000]] as const){
  if(name==='Roller Coaster')await page.setViewportSize({width:844,height:390});
  await button(page,'Map').tap();await button(page,'Fast travel to '+name).tap();await button(page,'Ride '+name).tap();
  await expect(button(page,'Switch to outside view')).toBeVisible();
  await expect(page.locator('.ride-letter')).toBeDisabled();
  await page.clock.runFor(1300);
  await button(page,'Start ride').tap();
  const before=await page.evaluate(()=>(window as any).__rideCamera);
  await page.clock.runFor(duration);
  const after=await page.evaluate(()=>(window as any).__rideCamera);
  expect(before).toHaveLength(16);expect(after).not.toEqual(before);
  await page.locator('.ride-letter').tap();
  await button(page,'Pause ride').tap();await page.clock.runFor(1100);
  const progress=page.getByRole('progressbar',{name:'Ride progress'});
  const pausedProgress=await progress.getAttribute('value');
  await page.clock.runFor(700);
  await expect(progress).toHaveAttribute('value',pausedProgress);
  await page.screenshot({path:'/tmp/adventure-rider-'+name.replaceAll(' ','-')+'.png'});
  await button(page,'Switch to outside view').tap();await expect(button(page,'Switch to rider view')).toBeVisible();
  await button(page,'Exit ride').tap();await expect(page.locator('.joystick')).toBeVisible();
 }
 const result=await journal(page);expect(result.letters).toHaveLength(6);expect(result.nameComplete).toBe(true);expect(result.balance).toBe(25);
 await button(page,'Gem pouch').tap();await expect(page.getByText('Birthday name complete!',{exact:false})).toBeVisible();
 await page.screenshot({path:'/tmp/adventure-name-complete.png'});
 expect(faults).toEqual([]);
});
