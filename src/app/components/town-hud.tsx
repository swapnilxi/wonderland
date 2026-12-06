import { AdventurePocket } from './adventure-ui';
import { birthdayText } from '../../game/config';
import { useMultiplayer } from '../../game/multiplayer';
import { contextualAction, secondaryAction } from '../../game/actions';
import { journeyStop, journeyStops, journeyTotal } from '../../game/journey';
import { houseDoor, placeById, travelTo, visitJourney, type Point } from '../../game/navigation';
import type { Game } from '../../game/state';
import { RidePanel } from './ride-panel';
import { HousePanel } from './house-panel';
import { Icon, IconButton, Joystick, LookPad, Pedal, SteerArrow, TapCue } from './game-ui';

export type Compass = { active: boolean; place: string; angle: number; remaining: number };
export type HudSnapshot = { position: Point; heading: number; compass: Compass };

type Props = {
  state: Game; location: string; compass: Compass;
  activate: (id:string)=>void; audio: ()=>void; menu: (id:string)=>void;
  openCars: ()=>void; leaveCar: ()=>void; horn: ()=>void; stand: ()=>void; leaveRide: ()=>void; watchParade: ()=>void;
  exploreWorlds:()=>void;
  parkOnly?:boolean;
};

export function TownHud({state,location,compass,activate,audio,menu,openCars,leaveCar,horn,stand,leaveRide,watchParade,exploreWorlds,parkOnly}:Props) {
  if(state.show||state.surprise||state.giftView||state.watching||state.paradeView)return null;
  const stop=journeyStop(state.step);
  const progress=Object.keys(state.progress).length;
  const showStep=state.guiding&&!!stop;
  const label=showStep?(compass.place&&state.destination?placeById.get(compass.place)?.name:stop.label) : state.destination&&compass.place?placeById.get(compass.place)?.name:state.step?'Journey guide':'Explore freely';
  const ordinal=stop?journeyStops.indexOf(stop)+3:journeyTotal;
  const action=contextualAction(state);
  const altAction=secondaryAction(state);
  const modal=!!state.panel;
  const cueMovement=!state.chairs&&((!state.driving&&!state.walked)||(state.driving&&state.oneThumbDrive&&!state.drove));
  const cueGuide=false;
  const partySlug=useMultiplayer(s=>s.partySlug);
  const partyCount=useMultiplayer(s=>s.players.length);

  return <div className="town-hud" data-activity={state.activity?.kind} inert={modal} data-control-side={state.controlSide} data-reduced={state.reduced}>
    <header className="hud-top">
      <div className="location" title={location}><Icon name="pin"/><span><small>{partySlug?`Party · ${Math.max(1,partyCount)} online`:'Wonderland'}</small>{location}</span></div>
      <nav className="top-tools" aria-label="Town controls">
        {parkOnly&&<a className="world-gate-shortcut" href="/birthday">Birthday world</a>}
        <button type="button" className="world-gate-shortcut" aria-label="Explore worlds" onClick={exploreWorlds}><Icon name="gate"/><span>Explore worlds</span></button>
        <IconButton name="map" className="tool-map" label="Map" onClick={()=>menu('map')}/>
        <IconButton name={state.audioOn?'sound':'mute'} className="tool-music" label={state.audioOn?'Mute town audio':'Enable town audio'} onClick={audio}/>
        <IconButton name="menu" className="tool-menu" label="Open town menu" onClick={()=>menu('town')}/>
      </nav>
    </header>
    <AdventurePocket/>
    <div className="hud-tools">
      {partySlug&&!modal&&<button type="button" className="drive-shortcut" aria-label="Open party wishlist" onClick={()=>menu('wishlist')}>
        <span aria-hidden="true">🎁</span><span>Wishlist</span>
      </button>}
      {!state.driving&&!state.ride&&state.house===null&&!modal&&state.near!=='parade'&&<button type="button" className="parade-watch-btn" aria-label="Start Parade" onClick={watchParade}>
        <Icon name="parade"/><span>Start Parade</span>
      </button>}
      {!state.driving&&state.house===null&&!modal&&<button className="drive-shortcut" aria-label="Toy cars" onClick={openCars}>
        <Icon name="car"/><span>Drive</span>
      </button>}
      {!parkOnly&&<div className="guide-corner" data-driving={state.driving||undefined}>
      <button type="button" className="guide-chip" aria-label={showStep?'Journey guide: '+label+', stop '+ordinal+' of '+journeyTotal:state.destination?'Journey guide: '+label:'Journey guide'} onClick={()=>{
        if(state.destination){const place=placeById.get(state.destination);if(place)travelTo(place);}
        else if(showStep)visitJourney(stop.id);
        else menu('journey');
      }}>
        <span className={'guide-icon'+(compass.active?' pointing':'')+(cueGuide?' guide-animate':'')} aria-hidden="true">
          <span className="compass-angle" style={compass.active?{transform:'rotate('+compass.angle+'rad)'}:undefined}><Icon name={compass.active?'up':showStep?stop.icon:'compass'}/></span>
        </span>
        <span className="guide-content">
          <span className="guide-label">{showStep?'Suggested: '+label:label}</span>
          <span className="guide-progress" aria-hidden="true"><span>{progress}/{journeyTotal}</span>{compass.active&&<span>{compass.remaining} m</span>}</span>
        </span>
      </button>
      <IconButton name="compass" label="Journey options" onClick={()=>menu('journey')}/>
      {state.guiding&&stop&&<IconButton className="guide-skip" name="skip" label="Skip activity" onClick={state.skipStop}/>}
      </div>}
    </div>
    {!modal&&state.ride&&<RidePanel state={state} options={()=>menu('ride-options')} exit={leaveRide}/>}
    {!modal&&state.house!==null&&<HousePanel state={state} activate={activate} exit={()=>{const door=houseDoor(state.house!);state.exitActivity('house',{x:door.x,z:door.z+1.15,yaw:Math.PI,pitch:-.08});}}/>}
    {!modal&&!state.ride&&state.house===null&&<div className="controls">
      {!state.chairs&&!state.ride&&<Joystick key={state.driving?'drive':'walk'} driving={state.driving} oneThumb={state.oneThumbDrive} cue={cueMovement}/>}
      <div className="control-right">
        <div className="control-actions">
          {altAction&&<button type="button" className="context context-alt" aria-label={altAction.name??altAction.label} onClick={()=>activate(altAction.id)}><Icon name={altAction.icon}/>{altAction.label}</button>}
          {action&&<button type="button" className="context" aria-label={action.name??action.label} onClick={()=>activate(action.id)}><Icon name={action.icon}/>{action.label}</button>}
        </div>
        {state.driving&&!state.oneThumbDrive&&<div className="drive-pedals" aria-label="Driving arrow keys">
          <Pedal cue={!state.drove}/><SteerArrow direction="left"/><Pedal reverse/><SteerArrow direction="right"/>
        </div>}
        {state.driving&&<div className="control-tools">
          <IconButton name="horn" className="horn-btn" label="Horn" onClick={horn}/>
          <IconButton name="gear" label="Driving options" onClick={openCars}/><IconButton name="exit" label="Exit car" onClick={leaveCar}/>
        </div>}
        {state.chairs&&<div className="control-tools">
          <button className="context" onClick={()=>menu('dinner-menu')}>Food menu</button>
          {state.dinnerDish&&<button className="context" disabled={!!state.dinnerEatingAt} onClick={()=>activate('eat-selected')}>{state.dinnerEatingAt?'Eating…':'Eat again'}</button>}
          <IconButton name="exit" label="Stand up" onClick={stand} cue={state.dinnerToasted}/></div>}
        <LookPad/>
      </div>
    </div>}
    {!modal&&state.notice&&<div className="notice" role="status">{birthdayText(state.notice)}</div>}
    <PartyBadge/>
  </div>;
}

function PartyBadge(){
  const partySlug=useMultiplayer(s=>s.partySlug);
  const count=useMultiplayer(s=>s.players.length);
  if(!partySlug)return null;
  return <div style={{position:'fixed',top:'12px',left:'50%',transform:'translateX(-50%)',zIndex:20,background:'rgba(255,244,220,.92)',color:'#683255',padding:'4px 12px',borderRadius:'999px',fontSize:'.8rem',fontWeight:600,boxShadow:'0 2px 10px rgba(0,0,0,.15)',pointerEvents:'none'}}>
    👥 {count||1} in party
  </div>;
}
