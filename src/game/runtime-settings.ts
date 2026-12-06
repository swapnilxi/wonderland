import { birthday } from './config';
import { type WonderlandSettings } from './settings';

export function applySettings(settings:WonderlandSettings){
  birthday.name=settings.name;
  birthday.event=settings.event;
  birthday.date=settings.date;
  birthday.time=settings.time;
  birthday.welcomeMessage=settings.welcomeMessage;
  birthday.finaleMessage=settings.finaleMessage;
  birthday.duration.day=settings.daySeconds;
  birthday.duration.night=settings.nightSeconds;
}
