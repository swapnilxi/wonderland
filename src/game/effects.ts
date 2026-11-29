export type BurstKind = 'spark' | 'confetti' | 'heart';
export const bursts: { x: number; y: number; z: number; at: number; kind: BurstKind }[] = [];

export function burst(x: number, y: number, z: number, kind: BurstKind = 'spark') {
  if(typeof navigator!=='undefined')navigator.vibrate?.(12);
  bursts.push({ x, y, z, at: performance.now(), kind });
  if (bursts.length > 16) bursts.shift();
}

export const lastToast = { at: -Infinity };
