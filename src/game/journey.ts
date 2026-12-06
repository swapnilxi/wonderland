export const journeyStops = [
  { id: 'surprise', label: 'Open the grand gift', icon: 'gift', place: 'plaza', detail: 'Follow the trail to the giant red welcome gift.' },
  { id: 'fireworks', label: 'Midnight fireworks', icon: 'spark', place: '', detail: 'Look up from wherever you are.' },
  { id: 'dinner', label: 'Birthday dinner', icon: 'dinner', place: 'dinner', detail: 'Follow the trail to an open chair.' },
  { id: 'cake', label: 'Make a wish', icon: 'cake', place: 'cake', detail: 'Find the birthday cake and make a birthday wish.' },
  { id: 'cinema', label: 'Movie night', icon: 'play', place: 'cinema', detail: 'Head to the outdoor cinema for the birthday short film.' },
  { id: 'garage', label: 'Pick a toy car', icon: 'car', place: 'garage', detail: 'Stop at the garage and take a car for a spin.' },
  { id: 'gate', label: 'Open the park gate', icon: 'gate', place: 'gate', detail: 'Drive or walk to the golden gate and open it.' },
  { id: 'rides', label: 'Take a ride', icon: 'ride', place: 'carousel', detail: 'Try the carousel or any other amusement park ride.' },
  { id: 'parade', label: 'Grand Birthday Parade', icon: 'parade', place: 'parade', detail: 'Watch the grand birthday finale, then relax with the animal friends.' },
  { id: 'animals', label: 'Meet the penguins', icon: 'heart', place: 'animals', detail: 'Say hi to a penguin or another animal friend in the garden.' },
] as const;

export type JourneyStop = typeof journeyStops[number]['id'];
export type Milestone = JourneyStop | 'invitation' | 'entrance';
export type Progress = Partial<Record<Milestone, 'done' | 'skipped'>>;
export const journeyTotal = journeyStops.length + 2;
export const journeyStop = (id: JourneyStop | null) => journeyStops.find(stop => stop.id === id);
export const nextStop = (progress: Progress) => journeyStops.find(stop => !progress[stop.id])?.id ?? null;

export function waypoint(state: { destination: string; guiding: boolean; step: JourneyStop | null }) {
  return state.destination || (state.guiding ? journeyStop(state.step)?.place ?? '' : '');
}
