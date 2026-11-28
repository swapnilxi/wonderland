import { birthday } from './config';

export const film = {
  playing: false, time: 0, watched: 0, loop: true, muted: false, volume: .55, index: 0,
  element: null as HTMLVideoElement | null,
};
export const filmDuration = 30;

export const filmTitle = () => film.index ? birthday.movies[film.index - 1]?.title : birthday.name + '’s Magical Birthday Adventure';

export function selectFilm(index: number) {
  film.element?.pause();
  film.element = null;
  film.index = index;
  film.playing = false;
  film.time = 0;
  film.watched = 0;
  if (!index || !birthday.movies[index - 1]) return;

  const video = document.createElement('video');
  video.crossOrigin = 'anonymous';
  video.playsInline = true;
  video.src = birthday.movies[index - 1].url;
  video.loop = film.loop;
  video.muted = film.muted;
  video.volume = film.volume;
  video.onerror = () => {
    if (film.element !== video) return;
    const playing = film.playing;
    selectFilm(0);
    if (playing) playFilm();
  };
  video.onended = () => { if (film.element === video) film.playing = false; };
  film.element = video;
}

export function playFilm() {
  if (!film.element && film.time >= filmDuration) film.time = 0;
  film.playing = true;
  const video = film.element;
  void video?.play().catch(() => {
    if (film.element !== video || !film.playing) return;
    selectFilm(0);
    film.playing = true;
  });
}

export function pauseFilm() {
  film.playing = false;
  film.element?.pause();
}

export function replayFilm() {
  film.time = 0;
  if (film.element) film.element.currentTime = 0;
  playFilm();
}

export const filmChapters=['The castle','Balloon journey','Dancing rabbits','Make a wish','Birthday cake','The finale'] as const;

export function seekFilm(seconds:number) {
  const duration=film.element?.duration??filmDuration;
  if(!Number.isFinite(duration)||duration<=0)return;
  const time=Math.max(0,Math.min(duration-.01,seconds));
  if(film.element)film.element.currentTime=time;
  else film.time=time;
}
