import { expect, test, type Page } from '@playwright/test';

const button = (page:Page,name:string|RegExp) => page.getByRole('button',{name,exact:typeof name==='string'});
const guide = (page:Page) => page.getByRole('button',{name:/^Journey guide/});
const openSky = async (page:Page) => {
  await button(page,'Open town menu').tap();
  await button(page,'Fireworks & daylight').tap();
};

async function enterTown(page:Page,guided=true) {
  await page.goto('/');
  await button(page,'Tap to open').tap();
  await button(page,guided?'Enter Birthday Wonderland':'Explore freely').tap();
  await expect(page.locator('.world canvas')).toBeVisible({timeout:30000});
  await expect(guide(page)).toBeVisible();
}

async function fastTravel(page:Page,place:string) {
  await button(page,'Map').tap();
  await button(page,'Fast travel to '+place).tap();
  await expect(page.getByRole('dialog',{name:'Town map'})).toHaveCount(0);
}

async function playerMapPosition(page:Page) {
  await button(page,'Map').tap();
  const marker = page.locator('.map-player');
  const position = { x:Number(await marker.getAttribute('cx')), z:Number(await marker.getAttribute('cy')) };
  await button(page,'Close').tap();
  return position;
}

test('portrait envelope, ticket and WebGL fallback', async ({page}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{
      value:function(type:string,options?:unknown) {
        if(type==='webgl2')return null;
        return Reflect.apply(original,this,[type,options]);
      },
    });
  });
  await page.goto('/');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(0);
  await page.screenshot({path:'test-results/envelope-mobile.png'});
  await button(page,'Tap to open').tap();
  await expect(page.getByRole('heading',{name:/Wonderlaand’s Wonderland/})).toBeVisible();
  await expect(button(page,'Tap to open')).toHaveCount(0);
  await page.screenshot({path:'test-results/invitation-mobile.png'});
  await button(page,'Enter Birthday Wonderland').tap();
  await button(page,'Make a birthday wish').tap();
  await expect(page.getByText('Happy Birthday, Wonderlaand! ✦')).toBeVisible();
});

test('guided birthday journey from the grand gift to the penguins', async ({page,context}) => {
  test.setTimeout(100000);
  const faults:string[]=[];
  page.on('pageerror',error=>faults.push(error.message));
  await page.setViewportSize({width:360,height:780});
  await page.clock.install();
  await enterTown(page);
  await expect(button(page,'Mute town audio')).toBeVisible();
  await expect(guide(page)).toHaveAccessibleName(/Open the grand gift, stop 3/);
  await expect(button(page,'Sit')).toHaveCount(0);
  await expect(page.locator('.guide-icon')).toHaveClass(/pointing/);
  const clearCenter=await page.evaluate(()=>document.elementFromPoint(innerWidth/2,innerHeight/2)?.tagName);
  expect(clearCenter).toBe('CANVAS');
  await page.screenshot({path:'test-results/journey-portrait.png'});

  const position=await playerMapPosition(page);
  const joystick=page.locator('.joystick');
  const bounds=await joystick.boundingBox();
  if(!bounds)throw new Error('Movement joystick is missing');
  const touch=await context.newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:bounds.x+bounds.width/2,y:bounds.y+6,id:1}]});
  await page.clock.runFor(650);
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  expect((await playerMapPosition(page)).z).toBeLessThan(position.z);

  await fastTravel(page,'The Magical Birthday Surprise');
  await button(page,'Open gift').tap();
  await button(page,'Skip The Magical Birthday Surprise').tap();
  await page.clock.fastForward(1400);
  await expect(guide(page)).toHaveAccessibleName(/Midnight fireworks, stop 4/);
  await button(page,'Now Tap the Sky!').tap();
  await expect(guide(page)).toHaveCount(0);
  await expect(button(page,'Map')).toHaveCount(0);
  await page.clock.fastForward(6300);
  await page.screenshot({path:'test-results/sky-portrait.png'});
  await page.clock.fastForward(7200);
  await page.clock.fastForward(1550);
  await expect(guide(page)).toHaveAccessibleName(/Birthday dinner, stop 5/);

  await fastTravel(page,'Birthday Dinner');
  await button(page,'Sit').tap();
  await page.getByRole('button',{name:/Margherita Pizza/}).tap();
  await expect(button(page,'Stand up')).toBeVisible();
  await expect(joystick).toHaveCount(0);
  await expect(guide(page)).toHaveAccessibleName(/Make a wish, stop 6/);
  await button(page,'Toast').tap();
  await expect(page.getByRole('status')).toHaveText('To Wonderlaand!');
  await page.clock.runFor(750);
  await page.screenshot({path:'test-results/dinner-seated.png'});
  await button(page,'Stand up').tap();
  await expect(joystick).toBeVisible();
  await fastTravel(page,'Cake Pavilion');
  await button(page,'Make a wish').tap();
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('wonderlaand-discoveries'))).toContain('souvenir');
  await expect(guide(page)).toHaveAccessibleName(/Movie night, stop 7/);

  await fastTravel(page,'Movie Night');
  await expect(button(page,'Pause')).toBeVisible();
  const playback=page.getByRole('progressbar',{name:'Film progress'});
  await expect.poll(()=>playback.getAttribute('value')).not.toBe('0');
  await page.screenshot({path:'test-results/movie-portrait.png'});
  await expect.poll(()=>page.locator('video').evaluate((video:HTMLVideoElement)=>video.currentTime),{timeout:15000}).toBeGreaterThan(5.3);
  await button(page,'Pause').tap();
  await expect(button(page,'Play')).toBeVisible();
  await button(page,'Leave cinema').tap();
  await expect(guide(page)).toHaveAccessibleName(/Pick a toy car, stop 8/);

  await fastTravel(page,'Toy Car Garage');
  await button(page,'Drive').tap();
  await button(page,'Cherry Convertible').tap();
  await expect(button(page,'Exit car')).toBeVisible();
  await expect(guide(page)).toHaveAccessibleName(/Open the park gate, stop 9/);
  await page.screenshot({path:'test-results/driving-portrait.png'});
  await button(page,'Horn').tap();
  await expect(page.getByRole('status')).toHaveText('Beep beep!');
  const initialCar=await playerMapPosition(page);
  const steer=await joystick.boundingBox();
  const pedal=await button(page,'Accelerate').boundingBox();
  if(!steer||!pedal)throw new Error('Driving controls are missing');
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[
    {x:steer.x+steer.width*.35,y:steer.y+steer.height*.5,id:1},
    {x:pedal.x+pedal.width/2,y:pedal.y+pedal.height/2,id:2},
  ]});
  await expect(button(page,'Accelerate')).toHaveAttribute('data-pressed','true');
  await page.clock.runFor(1450);
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  expect((await playerMapPosition(page)).x).toBeGreaterThan(initialCar.x);
  await button(page,'Exit car').tap();

  await fastTravel(page,'Grand Entrance');
  await button(page,'Enter park').tap();
  await expect(button(page,'Enter park')).toHaveCount(0);
  await expect(guide(page)).toHaveAccessibleName(/Take a ride, stop 10/);
  await page.keyboard.down('w');
  await page.clock.runFor(1150);
  await page.keyboard.up('w');
  expect((await playerMapPosition(page)).z).toBeLessThan(56);
  await fastTravel(page,'Carousel');
  await button(page,'Ride Carousel').tap();
  await expect(button(page,'Exit ride')).toBeVisible();
  await button(page,'Ride options').tap();
  await button(page,'Change horse').tap();
  await button(page,'Exit ride').tap();
  await expect(guide(page)).toHaveAccessibleName(/Grand Birthday Parade, stop 11/);
  await fastTravel(page,'Parade Street');
  await button(page,'Start Parade').tap();
  await button(page,'Skip parade').tap();
  await button(page,'Meet the animal friends').tap();
  await expect(guide(page)).toHaveAccessibleName('Journey guide');
  await page.clock.runFor(250);
  await page.screenshot({path:'test-results/penguins-portrait.png'});
  await button(page,/^Say hi to .*penguin$/).tap();
  await expect(guide(page)).toHaveText(/Explore freely/);
  await page.clock.runFor(450);
  await page.screenshot({path:'test-results/penguins-reaction.png'});

  await guide(page).tap();
  await button(page,'Revisit Open the park gate').tap();
  await fastTravel(page,'Grand Entrance');
  await button(page,'Enter park').tap();
  await expect(guide(page)).toHaveText(/Explore freely/);
  expect(faults).toEqual([]);
});

test('free exploration, skip, revisit, and landscape sky restoration', async ({page}) => {
  test.setTimeout(75000);
  const faults:string[]=[];
  page.on('pageerror',error=>faults.push(error.message));
  await page.setViewportSize({width:844,height:390});
  await page.clock.install();
  await enterTown(page,false);
  await expect(guide(page)).toHaveText(/Journey guide/);
  await expect(page.locator('.guide-icon')).not.toHaveClass(/pointing/);
  await button(page,'Journey options').tap();
  await button(page,'Resume journey').tap();
  await expect(guide(page)).toHaveAccessibleName(/Open the grand gift/);
  await button(page,'Journey options').tap();
  await button(page,'Skip this stop').tap();
  await expect(page.getByText('Skipped',{exact:true})).toBeVisible();
  await button(page,'Revisit Open the grand gift').tap();
  await expect(guide(page)).toHaveAccessibleName(/Open the grand gift/);
  await button(page,'Journey options').tap();
  await button(page,'Explore freely').tap();

  await button(page,'Journey options').tap();
  await button(page,'Resume journey').tap();
  await page.keyboard.down('s');
  await page.clock.runFor(1400);
  await page.keyboard.up('s');
  await page.clock.runFor(450);
  const compass=page.locator('.compass-angle');
  await expect(page.locator('.guide-icon')).toHaveClass(/pointing/);
  const original=await compass.getAttribute('style');
  await page.mouse.move(518,175);
  await page.mouse.down();
  await page.mouse.move(428,209,{steps:8});
  await page.mouse.up();
  await expect.poll(()=>compass.getAttribute('style')).not.toBe(original);
  await page.clock.runFor(450);
  const before=await compass.getAttribute('style');
  const mapBefore=await playerMapPosition(page);

  await page.locator('.world canvas').tap({position:{x:425,y:32}});
  await expect(button(page,'Skip sky show')).toBeVisible();
  await page.clock.fastForward(8400);
  await page.screenshot({path:'test-results/sky-landscape.png'});
  await page.setViewportSize({width:740,height:360});
  await page.clock.runFor(400);
  await expect(button(page,'Skip sky show')).toBeInViewport();
  await page.screenshot({path:'test-results/sky-small-landscape.png'});
  await page.setViewportSize({width:844,height:390});
  await button(page,'Skip sky show').tap();
  await page.clock.fastForward(1700);
  await expect(guide(page)).toBeVisible();
  await expect.poll(()=>compass.getAttribute('style')).toBe(before);
  const mapAfter=await playerMapPosition(page);
  expect(mapAfter.x).toBeCloseTo(mapBefore.x,3);
  expect(mapAfter.z).toBeCloseTo(mapBefore.z,3);
  await page.screenshot({path:'test-results/journey-landscape.png'});
  await openSky(page);
  await button(page,'Replay fireworks').tap();
  await expect(button(page,'Skip sky show')).toBeVisible();
  await button(page,'Skip sky show').tap();
  await page.clock.fastForward(1700);

  await openSky(page);
  await button(page,'Bring back daylight').tap();
  await page.clock.fastForward(16000);
  await openSky(page);
  await expect(page.locator('.phase')).toContainText('day');
  await page.clock.fastForward(301000);
  await expect(page.locator('.phase')).toContainText('sunset');
  await page.clock.fastForward(16000);
  await expect(page.locator('.phase')).toContainText('night');
  await expect(button(page,'Skip sky show')).toHaveCount(0);
  await page.clock.fastForward(301000);
  await expect(page.locator('.phase')).toContainText('sunrise');
  await button(page,'Close').tap();
  await button(page,'Mute town audio').tap();
  await expect(button(page,'Enable town audio')).toBeVisible();
  expect(faults).toEqual([]);
});

test('compact phone keeps navigation reachable and supports one-thumb driving',async({page,context})=>{
  await page.setViewportSize({width:320,height:568});
  await page.goto('/');
  await button(page,'Tap to open').tap();
  await expect(button(page,'Enter Birthday Wonderland')).toBeInViewport({ratio:1});
  await expect(button(page,'Explore freely')).toBeInViewport({ratio:1});
  await page.screenshot({path:'test-results/ticket-small-phone.png'});
  await button(page,'Enter Birthday Wonderland').tap();
  await expect(page.locator('.world canvas')).toBeVisible({timeout:30000});
  const map=button(page,'Map');
  const dock=await map.boundingBox();
  expect(dock.y).toBeLessThan(32);
  const drive=await button(page,'Toy cars').boundingBox();
  expect(drive.y+drive.height).toBeGreaterThan(490);
  expect(dock.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:'test-results/game-small-phone.png'});

  await map.tap();
  const search=page.getByRole('searchbox',{name:'Find a stop'});
  await search.fill('Penguin');
  await expect(button(page,'Route to Animal Friends Garden')).toBeVisible();
  await search.fill('Zzz');
  await expect(page.getByRole('status').filter({hasText:'No matching stops.'})).toBeVisible();
  await search.fill('Garage');
  await expect(button(page,'Route to Toy Car Garage')).toBeVisible();
  await expect(button(page,'Route to Fairytale Castle')).toHaveCount(0);
  await expect(button(page,'Close')).toBeInViewport({ratio:1});
  await button(page,'Close').tap();

  await button(page,'Open town menu').tap();
  await button(page,'Settings').tap();
  await page.getByLabel('Joystick side').selectOption('right');
  await page.getByLabel('Driving controls').selectOption('one-thumb');
  await button(page,'Close').tap();
  await fastTravel(page,'Toy Car Garage');
  await button(page,'Drive').tap();
  await button(page,'Cherry Convertible').tap();
  const joystick=page.getByLabel('One-thumb driving joystick');
  await expect(joystick).toBeVisible();
  await expect(button(page,'Accelerate')).toHaveCount(0);
  const before=await playerMapPosition(page);
  const pad=await joystick.boundingBox();
  expect(pad.x).toBeGreaterThan(160);
  const touch=await context.newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pad.x+pad.width/2,y:pad.y+6,id:1}]});
  await expect.poll(()=>joystick.locator('span').getAttribute('style')).not.toContain('translate(0px, 0px)');
  await page.waitForTimeout(1400);
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  expect((await playerMapPosition(page)).x).toBeGreaterThan(before.x+1);
  await page.screenshot({path:'test-results/one-thumb-driving.png'});

  await page.reload();
  await button(page,'Tap to open').tap();
  await button(page,'Explore freely').tap();
  await expect(page.locator('.town-hud')).toHaveAttribute('data-control-side','right');
  expect(await page.evaluate(()=>localStorage.getItem('wonderlaand-driving-controls'))).toBe('one-thumb');

  await page.setViewportSize({width:640,height:360});
  await page.reload();
  await button(page,'Tap to open').tap();
  await expect(button(page,'Enter Birthday Wonderland')).toBeInViewport({ratio:1});
  await expect(button(page,'Explore freely')).toBeInViewport({ratio:1});
  await page.screenshot({path:'test-results/ticket-short-landscape.png'});
});

test('all four rides react to gameplay controls on a compact phone',async({page,context})=>{
  test.setTimeout(75000);
  await page.setViewportSize({width:320,height:568});
  await page.clock.install();
  await enterTown(page,false);
  const touch=await context.newCDPSession(page);
  const panel=page.getByRole('region',{name:'Ride controls'});
  const progress=panel.getByRole('progressbar');
  const board=async(name:string)=>{
    await fastTravel(page,name);
    await button(page,'Ride '+name).tap();
    await expect(button(page,'Start ride')).toBeInViewport({ratio:1});
    await expect(progress).toHaveAttribute('value','0');
  };
  const hold=async(name:string,milliseconds:number)=>{
    const control=button(page,name);
    const target=await control.boundingBox();
    if(!target)throw new Error('Missing ride control: '+name);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:target.x+target.width/2,y:target.y+target.height/2,id:1}]});
    await expect(control).toHaveAttribute('data-held','true');
    await page.clock.runFor(milliseconds);
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await expect(control).toHaveAttribute('data-held','false');
  };

  await board('Ferris Wheel');
  await expect(panel.getByText('Cabin 6')).toBeVisible();
  await button(page,'View right').tap();
  await expect(panel.getByText('Right view')).toBeVisible();
  await expect(button(page,'View right')).toHaveAttribute('aria-pressed','true');
  await button(page,'View left').tap();
  await expect(panel.getByText('Left view')).toBeVisible();
  await button(page,'View left').tap();
  await expect(panel.getByText('Cabin 6')).toBeVisible();
  await button(page,'Start ride').tap();
  await hold('Faster',850);
  await expect(progress).not.toHaveAttribute('value','0');
  await button(page,'Pause ride').tap();
  await page.clock.runFor(180);
  const stopped=await progress.getAttribute('value');
  await page.clock.runFor(550);
  await expect(progress).toHaveAttribute('value',stopped);
  await button(page,'Resume ride').tap();
  await expect(progress).not.toHaveAttribute('value',stopped);
  await button(page,'Switch to outside view').tap();
  await expect(button(page,'Switch to rider view')).toBeVisible();
  await page.screenshot({path:'test-results/playable-ferris-wheel.png'});
  await button(page,'Exit ride').tap();

  await board('Roller Coaster');
  await button(page,'Start ride').tap();
  await page.clock.runFor(1050);
  const speed=async()=>parseInt(await panel.getByText(/km\/h/).innerText(),10);
  const cruise=await speed();
  expect(cruise).toBeGreaterThan(0);
  await hold('Boost',1050);
  const boosted=await speed();
  expect(boosted).toBeGreaterThan(cruise+3);
  await hold('Brake',950);
  expect(await speed()).toBeLessThan(cruise);
  await page.screenshot({path:'test-results/playable-coaster.png'});
  await button(page,'Exit ride').tap();

  await board('Carousel');
  await button(page,'Next horse').tap();
  await expect(panel.getByText('Horse 2')).toBeVisible();
  await button(page,'Start ride').tap();
  await hold('Hop',750);
  await expect(progress).not.toHaveAttribute('value','0');
  await button(page,'Exit ride').tap();

  await board('Spinning Teacups');
  await button(page,'Start ride').tap();
  const rotation=async()=>parseInt(await page.getByLabel('Cup rotation').innerText(),10);
  await hold('Turn left',900);
  const left=await rotation();
  expect(left).toBeLessThan(-30);
  await hold('Turn right',1100);
  expect(await rotation()).toBeGreaterThan(left+45);
  await page.screenshot({path:'test-results/playable-teacups.png'});
  await button(page,'Exit ride').tap();
  await expect(panel).toHaveCount(0);
});

test('universal opening letter and 360 finger navigation via screen or trackpad', async ({page,context}) => {
  await page.goto('/');
  await expect(page.getByText('A Magical Experience')).toBeVisible();
  await expect(page.getByText(/For Wonderlaand/i)).toHaveCount(0);
  await button(page,'Tap to open').tap();
  await button(page,'Enter Birthday Wonderland').tap();
  await expect(page.locator('.world canvas')).toBeVisible({timeout:30000});

  const guideBox = await page.locator('.guide-corner').boundingBox();
  const joyBox = await page.locator('.joystick').boundingBox();
  const driveBox = await page.locator('.drive-shortcut').boundingBox();
  const lookBox = await page.getByLabel('360 degree look trackpad').boundingBox();
  if(!guideBox||!joyBox||!driveBox||!lookBox)throw new Error('HUD controls missing');
  const overlaps=(a:{x:number;y:number;width:number;height:number},b:{x:number;y:number;width:number;height:number})=>
    a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  expect(overlaps(guideBox,joyBox)).toBe(false);
  expect(overlaps(guideBox,driveBox)).toBe(false);
  expect(overlaps(guideBox,lookBox)).toBe(false);
  expect(overlaps(joyBox,lookBox)).toBe(false);
  expect(overlaps(driveBox,lookBox)).toBe(false);

  const compass = page.locator('.compass-angle');
  const touch = await context.newCDPSession(page);
  const swipe = async (x0:number,y0:number,x1:number,y1:number) => {
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0,id:1}]});
    for(let i=1;i<=5;i++){
      await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/5,y:y0+(y1-y0)*i/5,id:1}]});
      await page.waitForTimeout(30);
    }
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };

  const initialAngle = await compass.getAttribute('style');
  await swipe(180,320,320,320);
  await expect.poll(()=>compass.getAttribute('style')).not.toBe(initialAngle);

  const pad = await page.getByLabel('360 degree look trackpad').boundingBox();
  if(!pad)throw new Error('360 look trackpad is missing');
  const afterScreenSwipe = await compass.getAttribute('style');
  await swipe(pad.x+pad.width*.8,pad.y+pad.height/2,pad.x+pad.width*.2,pad.y+pad.height/2);
  await expect.poll(()=>compass.getAttribute('style')).not.toBe(afterScreenSwipe);

  await expect(button(page,'Sit and drive a toy car')).toBeVisible();
  await fastTravel(page,'Movie Night');
  await expect(button(page,'Pause')).toBeVisible();
  await button(page,'Leave cinema').tap();
  await expect(button(page,'Sit and drive a toy car')).toBeVisible();
  await button(page,'Sit and drive a toy car').tap();
  await expect(button(page,'Exit car')).toBeVisible();
  await button(page,'Horn').tap();
  await expect(page.getByRole('status')).toHaveText('Beep beep!');
  await button(page,'Exit car').tap();
  await expect(button(page,'Exit car')).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('Next:');

  // Tap anywhere on map to teleport near the Grand Entrance and verify auto-opening gate when walking
  await button(page,'Map').tap();
  const mapSvg = page.locator('.town-map');
  const mapBox = await mapSvg.boundingBox();
  if(!mapBox)throw new Error('Map SVG missing');
  const beforeTp = {
    cx: Number(await page.locator('.map-player').getAttribute('cx')),
    cy: Number(await page.locator('.map-player').getAttribute('cy')),
  };
  await page.mouse.click(mapBox.x + mapBox.width * 0.74, mapBox.y + mapBox.height * 0.38);
  await expect(page.getByRole('dialog',{name:'Town map'})).toHaveCount(0);
  const afterTp = await playerMapPosition(page);
  expect(Math.hypot(afterTp.x - beforeTp.cx, afterTp.z - beforeTp.cy)).toBeGreaterThan(10);

  await fastTravel(page,'Grand Entrance');
  await expect(button(page,'Enter park')).toBeVisible();
  await page.keyboard.down('w');
  await page.waitForTimeout(450);
  await page.keyboard.up('w');
  await expect(button(page,'Enter park')).toHaveCount(0);
});

for (const viewport of [{width:390,height:844},{width:844,height:390}]) {
  test('cinema decodes, pauses and resumes on approach at '+viewport.width+'px', async ({page},info)=>{
    const faults:string[]=[];
    page.on('pageerror',error=>faults.push(error.message));
    await page.setViewportSize(viewport);
    await enterTown(page,false);
    const video=page.locator('video');
    await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.readyState)).toBeGreaterThanOrEqual(2);
    expect(await video.evaluate((v:HTMLVideoElement)=>({inline:v.playsInline, width:v.videoWidth, paused:v.paused})))
      .toEqual({inline:true,width:960,paused:true});
    await fastTravel(page,'Movie Night');
    await expect(button(page,'Pause')).toBeVisible();
    const sample=()=>video.evaluate((v:HTMLVideoElement)=>({time:v.currentTime,frames:v.getVideoPlaybackQuality().totalVideoFrames}));
    const first=await sample();
    await expect.poll(async()=>(await sample()).frames-first.frames).toBeGreaterThan(18);
    await expect.poll(async()=>(await sample()).time-first.time).toBeGreaterThan(1);
    await page.screenshot({path:'test-results/'+info.project.name.split(' ')[1]+'-cinema-'+viewport.width+'.png'});
    await button(page,'Pause').tap();
    const paused=await sample();
    await page.waitForTimeout(250);
    expect((await sample()).time).toBe(paused.time);
    await button(page,'Replay movie').tap();
    await expect(button(page,'Pause')).toBeVisible();
    await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.currentTime)).toBeLessThan(paused.time);
    await button(page,'Leave cinema').tap();
    const exit=await sample();
    await expect(guide(page)).toBeVisible();
    await page.waitForTimeout(350);
    expect(await video.evaluate((v:HTMLVideoElement)=>v.paused)).toBe(true);
    // Leave the seating area on foot, then walk back into it without a menu or a Play tap.
    await page.keyboard.down('s');
    await page.waitForTimeout(1900);
    await page.keyboard.up('s');
    const road=await playerMapPosition(page);
    expect(road.z).toBeGreaterThan(37.2);
    await page.keyboard.down('w');
    try {await expect(button(page,'Pause')).toBeVisible({timeout:10000});}
    finally {await page.keyboard.up('w');}
    await expect(button(page,'Pause')).toBeVisible();
    await expect.poll(async()=>(await sample()).time).toBeGreaterThan(exit.time+.2);
    await button(page,'Leave cinema').tap();
    expect(faults).toEqual([]);
  });
}

test('a walking visitor can turn and pinch without activating scenery', async ({page,context})=>{
  await page.setViewportSize({width:390,height:844});
  await enterTown(page);
  const before=await playerMapPosition(page);
  const compass=page.locator('.compass-angle');
  await expect(page.locator('.guide-icon')).toHaveClass(/pointing/);
  await expect.poll(()=>compass.getAttribute('style')).not.toBeNull();
  const originalAngle=await compass.getAttribute('style');
  const stick=await page.locator('.joystick').boundingBox();
  const finger={id:1,x:stick.x+stick.width/2,y:stick.y+8};
  const touch=await context.newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,{id:2,x:115,y:272}]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[finger,{id:2,x:180,y:268}]});
  await expect.poll(()=>compass.getAttribute('style')).not.toBe(originalAngle);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,{id:2,x:180,y:268},{id:3,x:242,y:268}]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[finger,{id:2,x:145,y:268},{id:3,x:282,y:268}]});
  await expect.poll(()=>page.locator('.world').getAttribute('data-zoom')).toBe('0.630');
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[finger,{id:2,x:189,y:268},{id:3,x:232,y:268}]});
  await expect.poll(()=>page.locator('.world').getAttribute('data-zoom')).toBe('1.260');
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const after=await playerMapPosition(page);
  expect(Math.hypot(after.x-before.x,after.z-before.z)).toBeGreaterThan(.15);
  await expect(button(page,'Skip sky show')).toHaveCount(0);
});

test('sound-restricted proximity playback offers inline unmute',async({page})=>{
  await page.addInitScript(()=>{
    const play=HTMLMediaElement.prototype.play;
    let refused=false;
    HTMLMediaElement.prototype.play=function(){
      if(!this.muted&&!refused){
        refused=true;
        return Promise.reject(new DOMException('User gesture required','NotAllowedError'));
      }
      return play.call(this);
    };
  });
  await enterTown(page,false);
  await fastTravel(page,'Movie Night');
  await expect(button(page,'Pause')).toBeVisible();
  await expect(button(page,'Enable movie sound')).toBeVisible();
  await button(page,'Enable movie sound').tap();
  await expect(button(page,'Enable movie sound')).toHaveCount(0);
  await expect.poll(()=>page.locator('video').evaluate((v:HTMLVideoElement)=>!v.muted&&!v.paused)).toBe(true);
  await button(page,'Leave cinema').tap();
});

test('table collision and repeated activities return the visitor to the path', async ({page})=>{
  const faults:string[]=[];
  page.on('pageerror',error=>faults.push(error.message));
  await page.setViewportSize({width:844,height:390});
  await enterTown(page,false);
  await fastTravel(page,'Birthday Dinner');
  const approach=await playerMapPosition(page);
  await page.keyboard.down('w');
  await page.waitForTimeout(950);
  await page.keyboard.up('w');
  const stopped=await playerMapPosition(page);
  expect(approach.z-stopped.z).toBeGreaterThan(.15);
  expect(approach.z-stopped.z).toBeLessThan(.95);
  for(let visit=0;visit<2;visit++){
    await button(page,'Sit').tap();
    await page.getByRole('button',{name:/Margherita Pizza/}).tap();
    await expect(page.locator('.joystick')).toHaveCount(0);
    await button(page,'Toast').tap();
    await button(page,'Stand up').tap();
    await expect(page.locator('.joystick')).toBeVisible();
    const restored=await playerMapPosition(page);
    expect(Math.hypot(restored.x-stopped.x,restored.z-stopped.z)).toBeLessThan(.05);
  }
  await fastTravel(page,'Toy Car Garage');
  await button(page,'Drive').tap();
  await button(page,'Birthday Roadster').tap();
  await openSky(page);
  await button(page,'Watch fireworks').tap();
  await expect(button(page,'Accelerate')).toHaveCount(0);
  await button(page,'Skip sky show').tap();
  await expect(button(page,'Exit car')).toBeVisible();
  await button(page,'Exit car').tap();
  await expect(button(page,'Toy cars')).toBeVisible();
  expect(faults).toEqual([]);
});
