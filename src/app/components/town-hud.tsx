import { contextualAction } from '../../game/actions';
import { journeyStop, journeyStops, journeyTotal } from '../../game/journey';
import { placeById, type Point } from '../../game/navigation';
import type { Game } from '../../game/state';
import { RidePanel } from './ride-panel';
import { Icon, IconButton, Joystick, LookPad, Pedal, TapCue } from './game-ui';

export type Compass = { active: boolean; place: string; angle: number; remaining: number };
export type HudSnapshot = { position: Point; heading: number; compass: Compass };

type Props = {
  state: Game; location: string; compass: Compass;
  activate: (id:string)=>void; audio: ()=>void; menu: (id:string)=>void;
  openCars: ()=>void; leaveCar: ()=>void; horn: ()=>void; stand: ()=>void; leaveRide: ()=>void;
};

export function TownHud({state,location,compass,activate,audio,menu,openCars,leaveCar,horn,stand,leaveRide}:Props) {
  if(state.show||state.surprise||state.giftView||state.watching)return null;
  const stop=journeyStop(state.step);
  const progress=Object.keys(state.progress).length;
  const showStep=state.guiding&&!!stop;
  const label=showStep?(compass.place&&state.destination?placeById.get(compass.place)?.name:stop.label) : state.destination&&compass.place?placeById.get(compass.place)?.name:state.step?'Journey guide':'Explore freely';
  const ordinal=stop?journeyStops.indexOf(stop)+3:journeyTotal;
  const action=contextualAction(state);
  const modal=!!state.panel;
  const cueAction=!!action&&(state.near===stop?.place||action.id==='fireworks'||action.id==='plaza'||
    action.id==='dinner-toast'&&!state.dinnerToasted||state.guiding&&state.step==='animals'&&action.icon==='heart');
  const cueCars=state.guiding&&state.step==='garage'&&!state.driving&&!state.ride;
  const cueMovement=!cueAction&&!cueCars&&!state.chairs&&(!state.driving&&!state.walked||state.driving&&state.oneThumbDrive&&!state.drove);
  const cueGuide=compass.active&&!cueAction&&!cueCars&&!cueMovement&&!state.ride;

  return <div className="town-hud" inert={modal} data-control-side={state.controlSide} data-reduced={state.reduced}>
    <header className="hud-top">
      <div className="location" title={location}><Icon name="pin"/><span><small>Wonderland</small>{location}</span></div>
      <nav className="top-tools" aria-label="Town controls">
        <IconButton name="map" className="tool-map" label="Map" onClick={()=>menu('map')}/>
        <IconButton name={state.audioOn?'sound':'mute'} className="tool-music" label={state.audioOn?'Mute town audio':'Enable town audio'} onClick={audio}/>
        <IconButton name="menu" className="tool-menu" label="Open town menu" onClick={()=>menu('town')}/>
      </nav>
    </header>
    <div className="hud-tools">
      {!state.driving&&!modal&&<button className="drive-shortcut" aria-label="Toy cars" onClick={openCars} data-cue={cueCars||undefined}>
        <Icon name="car"/><span>Drive</span>{cueCars&&<TapCue/>}
      </button>}
      <div className="guide-corner">
      <button type="button" className="guide-chip" aria-label={showStep?'Journey guide: '+label+', stop '+ordinal+' of '+journeyTotal:state.destination?'Journey guide: '+label:'Journey guide'} onClick={()=>menu('journey')}>
        <span className={'guide-icon'+(compass.active?' pointing':'')+(cueGuide?' guide-animate':'')} aria-hidden="true">
          <span className="compass-angle" style={compass.active?{transform:'rotate('+compass.angle+'rad)'}:undefined}><Icon name={compass.active?'up':showStep?stop.icon:'compass'}/></span>
        </span>
        <span className="guide-content">
          <span className="guide-label">{label}</span>
          <span className="guide-progress" aria-hidden="true"><span>{progress}/{journeyTotal}</span>{compass.active&&<span>{compass.remaining} m</span>}</span>
        </span>
      </button>
      {state.guiding&&stop&&<IconButton className="guide-skip" name="skip" label="Skip activity" onClick={state.skipStop}/>}
      </div>
    </div>
    {!modal&&state.ride&&<RidePanel state={state} options={()=>menu('ride-options')} exit={leaveRide}/>}
    {!modal&&!state.ride&&<div className="controls">
      {!state.chairs&&!state.ride&&<Joystick key={state.driving?'drive':'walk'} driving={state.driving} oneThumb={state.oneThumbDrive} cue={cueMovement}/>}
      <div className="control-right">
        {action&&<button type="button" className="context" aria-label={action.name??action.label} onClick={()=>activate(action.id)} data-cue={cueAction||undefined}><Icon name={action.icon}/>{action.label}{cueAction&&<TapCue/>}</button>}
        {state.driving&&!state.oneThumbDrive&&<div className="drive-pedals">
          <Pedal reverse/><Pedal cue={!state.drove&&!cueAction}/>
        </div>}
        {state.driving&&<div className="control-tools">
          <IconButton name="horn" label="Horn" onClick={horn}/>
          <IconButton name="gear" label="Driving options" onClick={openCars}/><IconButton name="exit" label="Exit car" onClick={leaveCar}/>
        </div>}
        {state.chairs&&<div className="control-tools"><IconButton name="exit" label="Stand up" onClick={stand} cue={state.dinnerToasted}/></div>}
        <LookPad/>
      </div>
    </div>}
    {!modal&&state.notice&&<div className="notice" role="status">{state.notice}</div>}
  </div>;
}
