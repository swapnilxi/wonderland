import {expect,test} from '@playwright/test';

test('explore gate asks consent and opens unlimited code-made worlds',async({page,context})=>{
 const faults:string[]=[];
 page.on('pageerror',error=>faults.push(error.message));
 await page.goto('/');
 await page.getByRole('button',{name:'Tap to open'}).tap();
 await page.getByRole('button',{name:'Explore freely'}).tap();
 await expect(page.locator('.world canvas')).toBeVisible({timeout:30000});
 await page.getByRole('button',{name:'Explore worlds',exact:true}).tap();
 const dialog=page.getByRole('dialog',{name:'Explore worlds'});
 await expect(dialog).toContainText('indefinitely');
 await expect(dialog).toContainText('Experimental');
 await dialog.getByRole('button',{name:'Not now'}).tap();
 await expect(dialog).toHaveCount(0);
 await page.getByRole('button',{name:'Explore worlds',exact:true}).tap();
 await dialog.getByRole('button',{name:'Yes, explore worlds'}).tap();
 await expect(page.locator('.explore-canvas canvas')).toBeVisible({timeout:30000});
 await page.waitForTimeout(900);
 await page.screenshot({path:'test-results/explore-worlds-mobile.png'});
 await expect(page.getByText('WORLD 1', {exact:false})).toBeVisible();
 for(let i=2;i<=5;i++){
  await page.getByRole('button',{name:'Next random →',exact:true}).tap();
  await expect(page.getByText('WORLD '+i,{exact:false})).toBeVisible();
 }
 await page.getByRole('button',{name:'Describe',exact:true}).tap();
 await page.getByLabel('What world would you like to see?').fill('A quiet snow forest');
 await page.getByRole('button',{name:'Create world'}).tap();
 await expect(page.getByRole('heading',{name:'A Quiet Snow Forest'})).toBeVisible();
 await expect(page.getByText('WORLD 6',{exact:false})).toBeVisible();
 const link=await page.getByRole('textbox',{name:'World link'}).inputValue();
 expect(link).toContain('/world?scene=');
 const shared=await context.newPage();
 await shared.goto(link);
 await expect(shared.getByRole('heading',{name:'A Quiet Snow Forest'})).toBeVisible();
 await shared.close();
 await page.getByRole('button',{name:'Back to Wonderland'}).tap();
 await expect(page.locator('.world canvas')).toBeVisible({timeout:30000});
 expect(faults).toEqual([]);
});

test('direct world links open the chosen view',async({page})=>{
 await page.goto('/christmas');
 await expect(page.getByRole('heading',{name:'Christmas Village'})).toBeVisible();
 await expect(page.locator('.explore-canvas canvas')).toBeVisible();
 await page.goto('/cyberpunk');
 await expect(page.getByRole('heading',{name:'Neon City'})).toBeVisible();
 const scene={name:'Northern Lights',description:'A quiet winter place.',biome:'snow',feature:'trees',style:'christmas',sky:'#9cc5dc',ground:'#dcecec',accent:'#d74051',seed:12345};
 await page.goto('/world?scene='+encodeURIComponent(JSON.stringify(scene)));
 await expect(page.getByRole('heading',{name:'Northern Lights'})).toBeVisible();
 await page.goto('/park');
 await expect(page.locator('.world canvas')).toBeVisible({timeout:30000});
 await page.waitForTimeout(900);
 await page.screenshot({path:'test-results/park-world-mobile.png'});
 await expect(page.getByRole('link',{name:'Birthday world'})).toBeVisible();
 await page.goto('/birthday');
 await expect(page.getByRole('button',{name:'Tap to open'})).toBeVisible();
});

test('world API keeps host keys behind owner sign-in',async({request,baseURL})=>{
 const origin=baseURL!;
 const save=await request.put('/api/worlds/key',{headers:{Origin:origin},data:{key:'sk-test'}});
 expect(save.status()).toBe(401);
 const generate=await request.post('/api/worlds/generate',{headers:{Origin:origin},data:{prompt:'A snowy forest',style:'christmas',guestKey:''}});
 expect(generate.status()).toBe(400);
});
