import { useEffect, useState } from 'react';
import { birthday, discoveries, places, vehicles } from '../../game/config';
import { getVisitorId, useMultiplayer } from '../../game/multiplayer';
import { dinnerMenu } from '../../game/meals';
import { journeyStop, journeyStops, journeyTotal, waypoint } from '../../game/journey';
import { distance, travelTo, visitJourney, type Point } from '../../game/navigation';
import { surpriseGifts,surpriseName } from '../../game/surprise';
import { birthdayFilm, syncFilmSound, film, filmChapters,playFilm,seekFilm,selectFilm } from '../../game/media';
import { car, clearInput, liveView, useGame, type Game } from '../../game/state';
import { Icon, Sheet, TownMap } from './game-ui';

type Props = {
  state:Game; position:Point; seconds:number; volume:number;
  close:()=>void; menu:(name:string)=>void; onVolume:(value:number)=>void;
  pickCar:(index:number)=>void; full:()=>void; returnToInvitation:()=>void; activate:(id:string)=>void;
  resetCar:()=>void; joinParade:()=>void; watchParade:()=>void; cakeCut:()=>void; syncFilm:(fn:()=>void)=>void;
  parkOnly?:boolean;
};

type WishlistItem={id:number;title:string;icon:string;note:string;claimedBy:string;claimedById:string;claimedAt:number};

export function TownSheets({state,position,seconds,volume,close,menu,onVolume,pickCar,full,returnToInvitation,activate,resetCar,joinParade,watchParade,cakeCut,syncFilm,parkOnly=false}:Props) {
  const panel=state.panel;
  const partySlug=useMultiplayer(s=>s.partySlug);
  const guestName=useMultiplayer(s=>s.guestName);
  const [wishlist,setWishlist]=useState<WishlistItem[]>([]);
  const [wishError,setWishError]=useState('');
  const [wishBusy,setWishBusy]=useState<number|null>(null);
  useEffect(()=>{
    if(panel!=='wishlist'||!partySlug)return;
    let active=true;
    const load=()=>{
      fetch('/api/party/'+encodeURIComponent(partySlug)+'/wishlist',{cache:'no-store'})
        .then(r=>r.ok?r.json():null)
        .then(data=>{if(active&&data&&Array.isArray(data.items)){setWishlist(data.items);setWishError('');}})
        .catch(()=>{});
    };
    load();
    const timer=setInterval(load,2500);
    return ()=>{active=false;clearInterval(timer);};
  },[panel,partySlug]);
  if(!panel||state.show||state.surprise)return null;
  const stop=journeyStop(state.step);
  const phaseLabel=state.phase.toLowerCase()+' '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  const known=discoveries.filter(item=>state.found.includes(item.id));
  const sheet=(title:string,children:React.ReactNode,wide=false)=><Sheet key={panel} kind={panel} title={title} close={close} wide={wide}>{children}</Sheet>;

  if(panel==='journey'){
    const count=Object.keys(state.progress).length;
    return sheet('Birthday journey',<>
      <div className="journey-summary">
        <div><strong>{state.guiding&&stop?stop.label:!state.step?'Explore freely':'Your next stop'}</strong>
          <p>{stop?stop.detail:'The whole town is yours. Pick any stop to visit it again.'}</p></div>
        <span aria-label={count+' stops marked out of '+journeyTotal}>{count}/{journeyTotal}</span>
      </div>
      <div className="journey-meter" aria-hidden="true">{Array.from({length:journeyTotal},(_,index)=><span key={index} data-filled={index<count}/>)}</div>
      <div className="sheet-actions">
        {state.guiding&&stop?<button className="primary" onClick={()=>visitJourney(stop.id)}>{stop.id==='fireworks'?'Look up':'Teleport nearby'} <Icon name={stop.id==='fireworks'?'spark':'arrow'}/></button>:stop&&<button className="primary" onClick={()=>visitJourney()}>Resume journey <Icon name="arrow"/></button>}
        {state.guiding&&<><button onClick={state.skipStop}>Skip this stop</button><button onClick={state.pauseGuide}>Explore freely</button></>}
      </div>
      <ol className="journey-list">
        {journeyStops.map(item=>{
          const status=state.progress[item.id];
          return <li key={item.id}>
            <button type="button" aria-current={item.id===state.step&&state.guiding?'step':undefined} aria-label={(status?'Revisit ':'Guide me to ')+item.label} onClick={()=>visitJourney(item.id)}>
              <span className="stop-symbol"><Icon name={item.icon}/></span>
              <span>{item.label}</span>
              <span className="stop-status">{status==='done'?<Icon name="check"/>:status==='skipped'?'Skipped':<Icon name="arrow"/>}{status==='done'&&<span className="sr-only">Visited</span>}</span>
            </button>
          </li>;
        })}
      </ol>
    </>);
  }
  if(panel==='map'){
    const target=waypoint(state);
    return sheet(parkOnly?'Park map':'Town map',<MapStops state={state} position={position} target={target} close={close} parkOnly={parkOnly}/>,true);
  }
  if(panel==='town'){
    const carNear=distance(car,liveView)<4&&car.parked;
    const commands=[
      [state.driving?'driving':'garage-link',state.driving?'Driving options':'Toy car garage','car'],
      ['sky','Fireworks & daylight','spark'],
      ['treasures','Gems & keepsakes','gift'],
      ['discoveries','Discoveries','star'],
      ['parade','Birthday parade','parade'],
      ['controls','How to play','compass'],
      ['route-plaza','Mystery gift','gift'],
      ['route-dinner','Birthday dinner','dinner'],
      ['route-cinema','Movie night','play'],
      ['route-gate','Amusement park','gate'],
      ['route-animals','Animal garden','heart'],
      ['settings','Settings','gear'],
    ];
    if(state.near==='plaza'&&state.surpriseOpened)commands.unshift(['surprise-gifts','Surprise gifts','gift']);
    if(state.near==='cake')commands.unshift(['cake','Cake options','cake']);
    if(state.ride)commands.unshift(['ride-options','Ride options','ride']);
    if(state.chairs)commands.unshift(['dinner','Dinner table','dinner']);
    if(carNear&&!state.driving)commands.unshift(['parked','Drive parked car','car']);
    const shown=parkOnly?commands.filter(([id])=>!['garage-link','discoveries','route-plaza','route-dinner','route-cinema','route-animals'].includes(id)):commands;
    return sheet(parkOnly?'Amusement park':'Wonderland',<div className="menu-list">{shown.map(([id,text,icon])=><button key={id} onClick={()=>{
      if(id==='garage-link'){
        if(state.near==='garage')menu('garage');
        else {travelTo(places.find(place=>place.id==='garage')!);close();}
      }else if(id.startsWith('route-')){
        const destination=id.slice(6);
        if(destination==='plaza'&&state.near==='plaza'&&state.surpriseOpened)menu('surprise-gifts');
        else {const place=places.find(place=>place.id===destination);if(place)travelTo(place);close();}
      }else if(id==='parked'){close();activate('parked-car');}
      else menu(id);
    }}><Icon name={icon}/><span>{text}</span><Icon name="arrow"/></button>)}</div>);
  }
  if(panel==='surprise-gifts'){
    return sheet(surpriseName,<div className="surprise-gift-menu">
      {surpriseGifts.map(gift=><button key={gift.id} onClick={()=>activate('gift-'+gift.id)}>
        <span aria-hidden="true" style={{backgroundColor:gift.color}}>{gift.icon}</span>{gift.name}
      </button>)}
      <button onClick={()=>activate('surprise-open')}><Icon name="replay"/>Replay reveal</button>
    </div>);
  }
  if(panel==='garage'||panel==='garage-quick'){
    return sheet('Toy car garage',<div className="vehicle-list">
      {vehicles.map((vehicle,index)=><button key={vehicle.name} onClick={()=>pickCar(index)}>
        <span style={{color:vehicle.color}}><Icon name="car"/></span>{vehicle.name}
      </button>)}
    </div>);
  }
  if(panel==='driving'){
    return sheet(vehicles[state.vehicle].name,<>
      <div className="settings">
        <label>Camera <select aria-label="Camera angle" value={state.camera} onChange={event=>useGame.setState({camera:+event.target.value})}><option value="0">Follow</option><option value="1">Dashboard</option><option value="2">Overhead</option></select></label>
      </div>
      <div className="sheet-actions">
        <button onClick={resetCar}>Reset to garage</button>
        <button onClick={()=>menu('garage-quick')}>Switch car</button>
        <button onClick={()=>{useGame.setState({tour:!state.tour});close();}}>{state.tour?'Stop sightseeing':'Start sightseeing'}</button>
        <button onClick={()=>useGame.setState({decorated:!state.decorated})}>{state.decorated?'Remove balloons':'Add birthday balloons'}</button>
      </div>
    </>);
  }
  if(panel==='ride-options'){
    return sheet('Ride options',<div className="sheet-actions">
      <button onClick={()=>{useGame.setState({external:!state.external});close();}}>{state.external?'Ride view':'Cinematic view'}</button>
      {state.ride==='cups'&&<button onClick={()=>{useGame.setState({spin:(state.spin+1)%5});close();}}>Spin teacup</button>}
      {state.ride==='carousel'&&<button onClick={()=>{useGame.setState({horse:(state.horse+1)%5});close();}}>Change horse</button>}
    </div>);
  }
  if(panel==='sky'){
    return sheet('Wonderland sky',<>
      <p className="phase"><Icon name={state.phase==='NIGHT'?'moon':'sun'}/><span>{phaseLabel}</span></p>
      <div className="sheet-actions"><button className="primary" onClick={state.startShow}><Icon name={state.skySeen?'replay':'spark'}/>{state.skySeen?'Replay fireworks':'Watch fireworks'}</button>
        {(state.phase==='NIGHT'||state.phase==='SUNSET')&&<button onClick={()=>{state.setPhase('SUNRISE');close();}}>Bring back daylight</button>}
      </div>
    </>);
  }
  if(panel==='controls'){
    return sheet('How to play',<>
      <p>Push the joystick up or down to walk, left or right to turn. Swipe or drag to look around. Tap nearby things or press E to interact.</p>
      <p>After choosing a car, steer with the joystick or A and D. Use the pedals or W and S to drive. In one-thumb mode, push the joystick up to accelerate or down to brake and reverse.</p>
      <p>Pick a stop on the map or follow the birthday journey. You can pause the guide at any time.</p>
    </>);
  }
  if(panel==='settings'){
    return sheet('Settings',<>
      <div className="settings">
        <label>Town volume <input type="range" min="0" max="1" step=".05" value={volume} onChange={event=>onVolume(+event.target.value)}/></label>
        <label>Graphics <select value={state.quality} onChange={event=>useGame.setState({quality:event.target.value as Game['quality']})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
        <label>Joystick side <select value={state.controlSide} onChange={event=>{
          const controlSide=event.target.value==='right'?'right':'left';
          clearInput();
          useGame.setState({controlSide});
          try{localStorage.setItem('wonderlaand-joystick-side',controlSide);}catch{}
        }}><option value="left">Left</option><option value="right">Right</option></select></label>
        <label>Driving controls <select value={state.oneThumbDrive?'one-thumb':'pedals'} onChange={event=>{
          const oneThumbDrive=event.target.value==='one-thumb';
          clearInput();
          useGame.setState({oneThumbDrive});
          try{localStorage.setItem('wonderlaand-driving-controls',oneThumbDrive?'one-thumb':'pedals');}catch{}
        }}><option value="pedals">Joystick and pedals</option><option value="one-thumb">One-thumb joystick</option></select></label>
        <label>Reduced motion <input type="checkbox" checked={state.reduced} onChange={event=>useGame.setState({reduced:event.target.checked})}/></label>
        <label>Third-person walking <input type="checkbox" checked={state.third} onChange={event=>useGame.setState({third:event.target.checked})}/></label>
      </div>
      <div className="sheet-actions"><a className="primary" href="/config">Configure Wonderland</a><button onClick={full}>Toggle fullscreen</button><button onClick={returnToInvitation}>Return to invitation</button></div>
    </>);
  }
  if(panel==='wishlist'){
    const myId=getVisitorId();
    const toggleGift=async(item:WishlistItem,action:'claim'|'unclaim')=>{
      if(!partySlug)return;
      setWishBusy(item.id);setWishError('');
      try{
        const res=await fetch('/api/party/'+encodeURIComponent(partySlug)+'/wishlist',{
          method:'PATCH',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({id:item.id,action,visitorId:myId,name:(guestName||'').trim()||'Guest'}),
        });
        const data=await res.json().catch(()=>({}));
        if(Array.isArray(data.items))setWishlist(data.items);
        if(!res.ok)setWishError(data.error||'Could not update gift.');
      }catch{setWishError('Could not update gift.');}
      finally{setWishBusy(null);}
    };
    return sheet('Party Wishlist Center',<>
      <p>Choose a gift you want to bring for {birthday.name}. Everyone in the party can see what has been picked!</p>
      <label style={{display:'flex',gap:'8px',alignItems:'center',margin:'8px 0 12px'}}>
        <span>Your name</span>
        <input type="text" maxLength={30} placeholder="Guest" value={guestName} onChange={e=>{
          const v=e.target.value;
          useMultiplayer.setState({guestName:v});
          try{localStorage.setItem('wonderlaand-guest-name',v);}catch{}
        }} style={{flex:1,padding:'6px 10px',borderRadius:'8px',border:'1px solid rgba(135,37,77,.28)'}}/>
      </label>
      {wishError&&<p role="alert" style={{color:'#c81e4a',margin:'0 0 8px'}}>{wishError}</p>}
      {wishlist.length===0?<p>The host has not added any wishlist gifts yet.</p>:<div style={{display:'grid',gap:'8px',maxHeight:'45vh',overflowY:'auto'}}>
        {wishlist.map(item=>{
          const mine=item.claimedById===myId&&!!item.claimedBy;
          const taken=!!item.claimedBy&&!mine;
          return <div key={item.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'10px',padding:'8px 10px',borderRadius:'10px',background:'rgba(255,255,255,.7)',border:'1px solid rgba(135,37,77,.18)'}}>
            <div style={{display:'flex',alignItems:'center',gap:'8px',minWidth:0}}>
              <span style={{fontSize:'1.4rem'}}>{item.icon}</span>
              <div>
                <strong>{item.title}</strong>
                {item.note&&<div style={{fontSize:'.82rem',opacity:.8}}>{item.note}</div>}
                <div style={{fontSize:'.8rem',fontWeight:600,color:item.claimedBy?'#157347':'#6c757d'}}>
                  {mine?`Chosen by you (${item.claimedBy})`:taken?`Chosen by ${item.claimedBy}`:'Available'}
                </div>
              </div>
            </div>
            {mine?<button type="button" disabled={wishBusy===item.id} onClick={()=>void toggleGift(item,'unclaim')}>{wishBusy===item.id?'…':'Unclaim'}</button>
            :taken?<span style={{fontSize:'.82rem',opacity:.7}}>Taken</span>
            :<button type="button" className="primary" disabled={wishBusy===item.id} onClick={()=>void toggleGift(item,'claim')}>{wishBusy===item.id?'…':'Choose'}</button>}
          </div>;
        })}
      </div>}
    </>);
  }
  if(panel==='discoveries'){
    return sheet('Birthday discoveries',<>
      <p>{known.length} of {discoveries.length} found{state.found.includes('souvenir')?' · Birthday wish collected':''}</p>
      <div className="discovery-list">{discoveries.map(item=><span key={item.id}>{state.found.includes(item.id)?'✦ '+item.name:'◇ Undiscovered'}</span>)}</div>
    </>);
  }
  if(panel==='movie-options'){
    return sheet('Movie settings',<div className="settings">
      {birthday.movies.length>0&&<label>Film <select value={film.index} onChange={event=>syncFilm(()=>selectFilm(+event.target.value))}>
        <option value={0}>{birthdayFilm.title}</option>{birthday.movies.map((movie,i)=><option key={movie.url} value={i+1}>{movie.title}</option>)}
      </select></label>}
      {!film.index&&<div className="movie-chapters" aria-label="Movie scenes">
        {filmChapters.map((chapter,index)=><button key={chapter} onClick={()=>{syncFilm(()=>{seekFilm(index*5+.66);playFilm();});close();}}>{chapter}</button>)}
      </div>}
      <label>Mute film<input type="checkbox" checked={film.muted} onChange={event=>syncFilm(()=>{film.muted=event.target.checked;film.autoplayMuted=false;syncFilmSound();})}/></label>
      <label>Film volume<input type="range" min="0" max="1" step=".05" value={film.volume} onChange={event=>syncFilm(()=>{film.volume=+event.target.value;if(film.element)film.element.volume=film.volume;})}/></label>
      <label>Loop<input type="checkbox" checked={film.loop} onChange={event=>syncFilm(()=>{film.loop=event.target.checked;if(film.element)film.element.loop=film.loop;})}/></label>
      <button onClick={full}>Toggle fullscreen</button>
    </div>);
  }
  if(panel==='cake'){
    return sheet('Cake pavilion',<div className="sheet-actions">
      <button onClick={()=>{close();activate('cake');}}>Make a wish</button>
      <button onClick={()=>useGame.setState({candles:!state.candles})}>{state.candles?'Blow out candles':'Relight candles'}</button>
      <button onClick={cakeCut}>Cut the cake</button>
    </div>);
  }
  if(panel==='dinner-menu'){
    return sheet('Birthday Dinner Menu',<>
      <p>Choose a dish and enjoy it at your party table.</p>
      <div className="dinner-menu">{dinnerMenu.map(meal=><button key={meal.id} onClick={()=>activate('meal-'+meal.id)}>
        <span className="meal-icon" aria-hidden="true">{meal.icon}</span>
        <span><strong>{meal.name}</strong><small>{meal.detail}</small></span>
        {state.dinnerDish===meal.id&&<Icon name="check"/>}
      </button>)}</div>
    </>);
  }
  if(panel==='dinner'){
    return sheet('Dinner table',<div className="sheet-actions"><button onClick={()=>menu('dinner-menu')}>Choose food</button><button onClick={()=>{close();activate('dinner-toast');}}>Raise a toast</button></div>);
  }
  if(panel==='parade'){
    return sheet('Birthday parade',<div className="sheet-actions">
      <button className="primary" onClick={watchParade}><Icon name="parade"/>Watch parade</button>
      <button onClick={()=>{travelTo(places.find(place=>place.id==='parade')!);close();}}>Go to parade ground <Icon name="arrow"/></button>
      <button onClick={joinParade}>Join the parade</button>
    </div>);
  }
  if(panel==='castle')return sheet('Fairytale Castle',<p>Walk through the central arch to find the royal ballroom, throne and birthday treasure.</p>);
  const place=places.find(place=>place.id===panel);
  if(place)return sheet(place.name,<div className="sheet-actions"><button onClick={()=>{
    clearInput();close();activate(panel+'-celebrate');
  }}>{panel==='shops'?'Decorate my car':panel==='balloons'?'Release balloons':panel==='lake'?'Make a splash':'Make a rainbow'}</button></div>);
  return null;
}

function MapStops({state,position,target,close,parkOnly=false}:{state:Game;position:Point;target:string;close:()=>void;parkOnly?:boolean}) {
  const [query,setQuery]=useState('');
  const term=query.trim().toLowerCase();
  const matches=places.filter(place=>{
    if(parkOnly&&place.world!=='park')return false;
    const name=place.name.toLowerCase();
    return name.includes(term)||place.id==='animals'&&'penguin playground'.includes(term);
  });
  return <>
    <TownMap current={position} destination={target} driving={state.driving}/>
    <label className="map-search">
      <span className="sr-only">Find a stop</span>
      <input type="search" placeholder="Find a stop" value={query} onChange={event=>setQuery(event.target.value)}/>
    </label>
    {state.destination&&<button type="button" className="clear-route" onClick={()=>useGame.setState({destination:''})}>Clear waypoint</button>}
    {matches.length===0&&<p role="status">No matching stops.</p>}
    <ul className="map-list">{matches.map(place=><li key={place.id}>
      <button type="button" onClick={()=>{travelTo(place);close();}} aria-label={'Route to '+place.name}><span aria-hidden="true">{place.icon}</span>{place.name}</button>
      <button type="button" aria-label={'Fast travel to '+place.name} onClick={()=>{travelTo(place);close();}}>Go</button>
    </li>)}</ul>
  </>;
}
