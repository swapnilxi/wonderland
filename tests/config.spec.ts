import {test,expect} from '@playwright/test';
import {defaultSettings} from '../src/game/settings';
for(const viewport of [{width:390,height:844},{width:844,height:390}]){
 test('shared configuration persists, personalizes new visits, and protects edits '+viewport.width,async({page,browser,baseURL})=>{
  test.setTimeout(120000);
  const origin=baseURL!;
  const faults:string[]=[];page.on('pageerror',error=>faults.push(error.message));
  await page.setViewportSize(viewport);
  const denied=await page.request.put('/api/config',{headers:{Origin:origin},data:{settings:defaultSettings,revision:0}});
  expect(denied.status()).toBe(401);
  const status=await (await page.request.get('/api/config/session')).json();
  await page.goto('/config'+(!status.initialized?'#setup='+process.env.CONFIG_SETUP_KEY:''));
  if(status.initialized){
    await page.getByLabel('Password',{exact:true}).fill('Wonderland-test-1234');
    await page.getByRole('button',{name:'Sign in',exact:true}).click();
  }else{
    await page.getByLabel('Choose a password',{exact:true}).fill('Wonderland-test-1234');
    await page.getByLabel('Confirm password',{exact:true}).fill('Wonderland-test-1234');
    await page.getByRole('button',{name:'Create owner password',exact:true}).click();
  }
  await expect(page.getByRole('button',{name:'Save for all visitors',exact:true})).toBeVisible();
  const original=await (await page.request.get('/api/config')).json();
  await page.getByLabel('Birthday person’s name',{exact:true}).fill('Anaya');
  await page.getByLabel('Event name',{exact:true}).fill('Starlight Birthday');
  await page.getByLabel('Date shown on ticket',{exact:true}).fill('14 December');
  await page.getByLabel('Ticket welcome line',{exact:true}).fill('A golden invitation for you');
  await page.getByRole('button',{name:'Save for all visitors',exact:true}).click();
  await expect(page.getByRole('status')).toContainText('Saved for all visitors');
  const saved=await (await page.request.get('/api/config')).json();
  expect(saved.settings.name).toBe('Anaya');
  const stale=await page.request.put('/api/config',{headers:{Origin:origin},data:{settings:defaultSettings,revision:original.revision}});
  expect(stale.status()).toBe(409);
  const invalid=await page.request.put('/api/config',{headers:{Origin:origin},data:{settings:{...saved.settings,movieUrl:'javascript:alert(1)'},revision:saved.revision}});
  expect(invalid.status()).toBe(400);
  await page.screenshot({path:'/tmp/bw-config-'+viewport.width+'.png',fullPage:true});
  const visitor=await browser.newContext({viewport,hasTouch:true,isMobile:true});
  try{
    const fresh=await visitor.newPage();
    await fresh.goto(origin);
    await fresh.getByRole('button',{name:'Tap to open',exact:true}).tap();
    await expect(fresh.getByRole('heading',{name:'Anaya’s Wonderland'})).toBeVisible();
    await expect(fresh.getByText('14 December',{exact:true})).toBeVisible();
    await expect(fresh.getByText('A golden invitation for you',{exact:true})).toBeVisible();
    const forbidden=await fresh.request.put(origin+'/api/config',{headers:{Origin:origin},data:{settings:defaultSettings,revision:saved.revision}});
    expect(forbidden.status()).toBe(401);
  }finally{await visitor.close();}
  const restored=await page.request.put('/api/config',{headers:{Origin:origin},data:{settings:defaultSettings,revision:saved.revision}});
  expect(restored.ok()).toBe(true);
  await page.getByRole('button',{name:'Sign out',exact:true}).click();
  await expect(page.getByRole('button',{name:'Sign in',exact:true})).toBeVisible();
  expect(faults).toEqual([]);
 });
}
