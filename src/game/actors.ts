export const dinnerTable = { x: -15, z: -15.2 };
export const dinnerSeat = { x: dinnerTable.x, z: dinnerTable.z + 2.1 };
export const parkGate = { x: 62, z: 3 };
export const penguinPark = { x: 17.8, z: 4.8 };

type Gesture = 'wave' | 'dance' | 'clap' | 'point' | 'gift';
export type Actor = {
  id: string; name: string; x: number; z: number; phrase: string;
  kind: 'person' | 'animal' | 'penguin'; gesture?: Gesture;
  color?: string; skin?: string;
};

export const people: Actor[] = [
  { id: 'host', name: 'Dinner host', x: -4.1, z: 2.7, phrase: 'Dinner’s this way!', kind: 'person', gesture: 'point', color: '#ff586e', skin: '#ad6143' },
  { id: 'vendor', name: 'Balloon maker', x: -7.1, z: 8.3, phrase: 'A balloon for you!', kind: 'person', gesture: 'gift', color: '#39bdf8', skin: '#e09b75' },
  { id: 'greeter', name: 'Park greeter', x: 65.7, z: 6, phrase: 'Come on in!', kind: 'person', gesture: 'wave', color: '#9365ef', skin: '#a86c51' },
  { id: 'dancer', name: 'Parade dancer', x: 65.5, z: -6.7, phrase: 'Let’s dance!', kind: 'person', gesture: 'dance', color: '#ff943d', skin: '#855041' },
  { id: 'dinner-left', name: 'Dinner guest', x: dinnerTable.x - .89, z: dinnerTable.z - 1.18, phrase: 'Happy birthday, {{name}}!', kind: 'person', gesture: 'wave', color: '#ef4983', skin: '#b87452' },
  { id: 'dinner-right', name: 'Dinner guest', x: dinnerTable.x + .89, z: dinnerTable.z - 1.18, phrase: 'Here’s to {{name}}!', kind: 'person', gesture: 'clap', color: '#438fe4', skin: '#db9872' },
];

export const animals = [
  { name: 'Bunny', fur: '#fff4dc', ears: '#ff73bb', x: 11.4, z: 5.7, phrase: 'Hop with me!' },
  { name: 'Squirrel', fur: '#c8673c', ears: '#ffd2a1', x: 10.9, z: 1.7, phrase: 'Hello, friend!' },
  { name: 'Panda', fur: '#fff5dd', ears: '#3f3052', x: 14.6, z: 5.6, phrase: 'High five!' },
  { name: 'Capybara', fur: '#c98144', ears: '#986044', x: 15.9, z: .3, phrase: 'Room for one more.' },
  { name: 'Puppy', fur: '#f5c381', ears: '#875438', x: 13, z: 6.8, phrase: 'Woof!' },
  { name: 'Kitten', fur: '#e88d9c', ears: '#fbc99d', x: 13.3, z: -.55, phrase: 'Mew!' },
  { name: 'Duckling', fur: '#ffd632', ears: '#ff943d', x: 14.8, z: 1.5, phrase: 'Quack!' },
  { name: 'Bird', fur: '#39bdf8', ears: '#ffd632', x: 13.1, z: 2, phrase: 'Tweet tweet!' },
  { name: 'Lamb', fur: '#fff7e8', ears: '#efb8d4', x: 11.1, z: -2.15, phrase: 'Bounce with me!' },
  { name: 'Fox', fur: '#ed9855', ears: '#fff0c9', x: 17.1, z: -2.1, phrase: 'Let’s play!' },
] as const satisfies readonly (Omit<Actor, 'id' | 'kind'> & { fur: string; ears: string })[];

export const penguins = [
  { id: 'penguin-0', name: 'Pip the penguin', x: 17.1, z: 6.7, phrase: 'Waddle with me!', kind: 'penguin', color: '#ff5b88' },
  { id: 'penguin-1', name: 'Poppy the penguin', x: 18.9, z: 5.15, phrase: 'Watch me slide!', kind: 'penguin', color: '#ffaa37' },
  { id: 'penguin-2', name: 'Pebble the penguin', x: 17.1, z: 3.7, phrase: 'Happy feet!', kind: 'penguin', color: '#9a6df2' },
] as const satisfies readonly Actor[];

export const animalActor = (index: number): Actor => ({ ...animals[index], id: 'animal-' + index, kind: 'animal' });
export const actors: Actor[] = [...people, ...penguins, ...animals.map((_, index) => animalActor(index))];
export const actorsById = new Map(actors.map(actor => [actor.id, actor]));
export const actorPositions = new Map<string, { x: number; z: number }>();
export const reactions = new Map<string, number>();
