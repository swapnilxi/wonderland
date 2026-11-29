import { birthday } from './config';
import { useGame } from './state';

export const birthdayFilm = { title: 'The Birthday Post', url: '/videos/birthday-post.mp4' };
export const filmDuration = 30;
export const filmChapters = ['The castle', 'Balloon journey', 'Garden dance', 'Make a wish', 'Birthday cake', 'The finale'];

export const film = {
  element: null as HTMLVideoElement | null,
  playing: false, watched: 0, loop: true, muted: false, volume: .55, index: 0,
  autoplayMuted: false, message: '',
};
let playbackRequest = 0;
const movie = () => birthday.movies[film.index - 1] ?? birthdayFilm;
export const filmTitle = () => movie().title;

export function syncFilmSound() {
  if (film.element) film.element.muted = film.muted || film.autoplayMuted || !useGame.getState().audioOn;
}

export function attachFilm(video: HTMLVideoElement | null) {
  if (film.element === video) return;
  pauseFilm();
  film.element = video;
  if (video) {
    video.volume = film.volume;
    video.loop = film.loop;
    syncFilmSound();
  }
}

export function selectFilm(index: number) {
  const video = film.element;
  if (!video) return;
  pauseFilm();
  film.index = index;
  film.watched = 0;
  film.message = '';
  video.src = movie().url;
  video.load();
  if (useGame.getState().watching) void playFilm();
}

export async function playFilm() {
  const video = film.element;
  if (!video || !useGame.getState().watching) return;
  const request = ++playbackRequest;
  film.message = '';
  if (video.error) video.load();
  syncFilmSound();
  try {
    await video.play();
  } catch (error) {
    if (request !== playbackRequest) return;
    if (error instanceof DOMException && error.name === 'NotAllowedError') {
      if (!video.muted) {
        film.autoplayMuted = true;
        video.muted = true;
        try {
          await video.play();
          return;
        } catch {
          if (request !== playbackRequest) return;
        }
      }
      film.message = 'Tap Play to start the film.';
    } else if (!video.error) {
      film.message = 'Playback stopped. Tap Play to retry.';
    }
  }
}

export function enableFilmSound() {
  film.autoplayMuted = false;
  film.muted = false;
  syncFilmSound();
  void playFilm();
}

export function pauseFilm() {
  playbackRequest++;
  film.playing = false;
  film.element?.pause();
}

export function replayFilm() {
  seekFilm(0);
  void playFilm();
}

export function seekFilm(seconds: number) {
  const video = film.element;
  if (video && Number.isFinite(video.duration)) {
    video.currentTime = Math.max(0, Math.min(video.duration - .01, seconds));
  }
}

export function updateFilmProgress(video: HTMLVideoElement) {
  if (!useGame.getState().watching) return;
  let seconds = 0;
  for (let i = 0; i < video.played.length; i++) seconds += video.played.end(i) - video.played.start(i);
  film.watched = seconds;
  if (seconds >= 5 && useGame.getState().progress.cinema !== 'done') useGame.getState().record('cinema');
}
