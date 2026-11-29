import {test,expect} from '@playwright/test';
for(const viewport of [{width:390,height:844},{width:844,height:390}]){
 test('grand parade acts, pause, finale and replay '+viewport.width,async({page})=>{
  test.setTimeout(120000);
  const faults:string[]=[];
  page.on('pageerror',e=>faults.push(e.message));
  await page.setViewportSize(viewport);
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button',{name:'Tap to open',exact:true}).tap();
  await page.getByRole('button',{name:'Enter Birthday Wonderland'}).tap();
  await page.getByRole('button',{name:'Open town menu'}).tap();
  await page.getByRole('button',{name:'Birthday parade',exact:true}).tap();
  await page.getByRole('button',{name:'Watch parade',exact:true}).tap();
  const parade=page.getByRole('region',{name:'Grand Birthday Parade'});
  await expect(parade).toBeVisible();
  await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));
  const advance=async(ms:number)=>{await page.clock.fastForward(ms);await page.clock.runFor(180);};
  await expect(page.locator('.joystick')).toHaveCount(0);
  await advance(5000);
  await expect(parade).toContainText('Royal Birthday Float');
  await page.screenshot({path:'/tmp/bw-parade-qa-evening-'+viewport.width+'.png'});
  await page.getByRole('button',{name:'Pause parade',exact:true}).tap();
  await advance(16000);
  await expect(parade).toContainText('Royal Birthday Float');
  await page.getByRole('button',{name:'Resume parade',exact:true}).tap();
  for(const act of ['Penguin Marching Band','Toy Soldiers','Magical Creatures','Animal Carnival','Toy Vehicle Parade','Birthday Dancers','Grand Birthday Cake']){
   await advance(8000);
   await expect(parade).toContainText(act);
   if(act==='Magical Creatures'){await advance(1800);await page.screenshot({path:'/tmp/bw-parade-qa-creatures-'+viewport.width+'.png'});}
  }
  await page.getByRole('button',{name:'Cheer parade',exact:true}).tap();
  await page.getByRole('button',{name:'Release parade balloons',exact:true}).tap();
  await advance(12000);
  await expect(parade).toContainText('May your world always be filled with magic.');
  await page.screenshot({path:'/tmp/bw-parade-qa-finale-'+viewport.width+'.png'});
  await page.getByRole('button',{name:'Replay parade',exact:true}).tap();
  await expect(parade).toContainText('The magic begins');
  await page.getByRole('button',{name:'Join & Walk',exact:true}).tap();
  await expect(page.locator('.joystick')).toBeVisible();
  await expect(page.getByRole('button',{name:'Leave parade',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Cheer while walking',exact:true}).tap();
  await page.getByRole('button',{name:'Map',exact:true}).tap();
  const before=await page.locator('.map-player').getAttribute('cy');
  await page.getByRole('button',{name:'Close',exact:true}).tap();
  await page.keyboard.down('w');await page.clock.runFor(650);await page.keyboard.up('w');
  await page.getByRole('button',{name:'Map',exact:true}).tap();
  await expect(page.locator('.map-player')).not.toHaveAttribute('cy',before!);
  await page.getByRole('button',{name:'Close',exact:true}).tap();
  await page.screenshot({path:'/tmp/bw-parade-qa-walking-'+viewport.width+'.png'});
  await page.getByRole('button',{name:'Leave parade',exact:true}).tap();
  await page.getByRole('button',{name:'Start Parade',exact:true}).tap();
  await page.getByRole('button',{name:'Skip parade',exact:true}).tap();
  await page.getByRole('button',{name:'Meet the animal friends',exact:true}).tap();
  await expect(parade).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Map',exact:true})).toBeVisible();
  expect(faults).toEqual([]);
 });
}
