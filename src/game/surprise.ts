export const surprisePlaza = { x: 32, z: -10.8 };
export const surpriseTiming = { focus: 1450, hold: 11700, restore: 1200, gift: 4150 };
export const surpriseName = 'The Magical Birthday Surprise';

export const surpriseGifts = [
  { id:'rainbow', name:'Rainbow Gift', color:'#a454e8', icon:'🌈', x:-2.7, z:4.1 },
  { id:'animals', name:'Animal Gift', color:'#2ba8c3', icon:'🐧', x:0, z:4.65 },
  { id:'gold', name:'Golden Gift', color:'#f69b39', icon:'✨', x:2.7, z:4.1 },
] as const;

export type GiftKind = typeof surpriseGifts[number]['id'];
export type SurpriseShow = { started: number; restoring: number };
export type GiftShow = { kind: GiftKind; started: number };
