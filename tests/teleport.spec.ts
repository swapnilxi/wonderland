import {test,expect} from '@playwright/test';
for(const viewport of [{width:390,height:844},{width:844,height:390}]){
 test('map and journey teleport near attractions and parade has a start button '+viewport.width,async({page})=>{
  await page.setViewportSize(viewport);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'});
  await page.goto('/');
  await button('Tap to open').tap();
  await button('Enter Birthday Wonderland').tap();
  await button(/^Journey guide/).tap();
  await expect(button('Open gift')).toBeVisible();
  await button('Map').tap();
  await button('Route to Birthday Dinner').tap();
  await expect(page.getByRole('dialog',{name:'Town map'})).toHaveCount(0);
  await expect(button('Sit')).toBeVisible();
  await button('Journey options').tap();
  await button('Guide me to Make a wish').tap();
  await expect(button('Make a wish')).toBeVisible();
  await button('Map').tap();
  await page.getByRole('button',{name:'Map pin: Toy Car Garage',exact:true}).press('Enter');
  await expect(button('Drive')).toBeVisible();
  await button('Map').tap();
  await button('Route to Parade Street').tap();
  await expect(button('Start Parade')).toBeVisible();
  await button('Start Parade').tap();
  await expect(page.getByRole('region',{name:'Grand Birthday Parade'})).toBeVisible();
  await button('Stop watching parade').tap();
  await expect(button('Map')).toBeVisible();
  await page.screenshot({path:'test-results/teleport-parade-'+viewport.width+'.png'});
  expect(errors).toEqual([]);
 });
}
