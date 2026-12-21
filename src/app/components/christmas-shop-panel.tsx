'use client';

import { useEffect, useState } from 'react';
import {
 bellSongs,
 cocoaBaseMeta,
 scarfPalette,
 type BellState,
 type CocoaState,
 type GingerState,
 type ScarfState,
 type ShopId,
} from '../../game/christmas-shop-worlds';

export function InteractiveShopPanel({
 shopId,
 cocoa,
 ginger,
 scarf,
 bell,
 onCocoaChange,
 onServeCocoa,
 onGingerChange,
 onBoxCookie,
 onScarfChange,
 onWearScarf,
 onBellHit,
 onNextSong,
 onExit,
}: {
 shopId: ShopId;
 cocoa: CocoaState;
 ginger: GingerState;
 scarf: ScarfState;
 bell: BellState;
 onCocoaChange: (fn: (prev: CocoaState) => CocoaState) => void;
 onServeCocoa: (bonus: boolean) => void;
 onGingerChange: (fn: (prev: GingerState) => GingerState) => void;
 onBoxCookie: (golden: boolean) => void;
 onScarfChange: (fn: (prev: ScarfState) => ScarfState) => void;
 onWearScarf: () => void;
 onBellHit: (idx: number) => void;
 onNextSong: () => void;
 onExit: () => void;
}) {
 // Shared timing gauge for Cocoa froth & Bakery oven!
 const [gauge, setGauge] = useState(0);
 useEffect(() => {
  if (shopId !== 'cocoa' && shopId !== 'ginger') return;
  let raf = 0;
  const start = performance.now();
  const loop = (now: number) => {
   setGauge(((now - start) / 1400) % 2 > 1 ? 2 - (((now - start) / 1400) % 2) : ((now - start) / 1400) % 2);
   raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
 }, [shopId]);

 // Keyboard 1-6 shortcuts for Bell Music Studio!
 useEffect(() => {
  if (shopId !== 'bells') return;
  const down = (e: KeyboardEvent) => {
   const n = Number(e.key);
   if (n >= 1 && n <= 6) onBellHit(n - 1);
  };
  window.addEventListener('keydown', down);
  return () => window.removeEventListener('keydown', down);
 }, [shopId, onBellHit]);

 const toggleList = (list: string[], id: string) =>
  list.includes(id) ? list.filter(x => x !== id) : [...list, id];

 const song = bellSongs[bell.songIdx];
 const targetIdx = song.notes[bell.step] ?? -1;

 return <div className="cv-shop-dock" onClick={e => e.stopPropagation()}>
  {shopId === 'cocoa' && <>
   <div className="cv-shop-head">
    <strong>☕ Barista Cocoa Crafter</strong>
    <span>Served: {cocoa.served}</span>
   </div>
   <div className="cv-chip-row">
    {(['dark', 'peppermint', 'chai', 'matcha'] as const).map(b => (
     <button key={b} type="button" className="cv-chip" aria-pressed={cocoa.base === b} onClick={() => onCocoaChange(p => ({ ...p, base: b }))}>
      {cocoaBaseMeta[b].icon} {cocoaBaseMeta[b].label}
     </button>
    ))}
   </div>
   <div className="cv-gauge-row">
    <div className="cv-gauge-track">
     <div className="cv-gauge-zone" style={{ left: '38%', width: '24%' }} />
     <div className="cv-gauge-needle" style={{ left: `${gauge * 100}%` }} />
    </div>
    <button type="button" className="cv-chip" aria-pressed={cocoa.frothed} onClick={() => onCocoaChange(p => ({ ...p, frothed: true, frothBonus: gauge >= 0.36 && gauge <= 0.64 }))}>
     {cocoa.frothed ? (cocoa.frothBonus ? '✨ Perfect Froth!' : '☁ Frothed') : '☁ Steam & Froth!'}
    </button>
   </div>
   <div className="cv-chip-row">
    {([['cream', 'Whipped Cream'], ['marshmallows', 'Marshmallows'], ['cane', 'Candy Cane'], ['cinnamon', 'Cinnamon'], ['stars', 'Star Sprinkles']] as const).map(([id, label]) => (
     <button key={id} type="button" className="cv-chip" aria-pressed={cocoa.toppings.includes(id)} onClick={() => onCocoaChange(p => ({ ...p, toppings: toggleList(p.toppings, id) }))}>
      {label}
     </button>
    ))}
   </div>
   <div className="cv-shop-actions">
    <button type="button" className="cv-btn-primary" onClick={() => onServeCocoa(cocoa.frothBonus)}>
     ☕ Serve Drink {cocoa.frothBonus ? '(+50 🪙)' : '(+35 🪙)'}
    </button>
    <button type="button" className="cv-btn-ghost" onClick={onExit}>Exit Café</button>
   </div>
  </>}

  {shopId === 'ginger' && <>
   <div className="cv-shop-head">
    <strong>🍪 Cookie Decorator &amp; Oven</strong>
    <span>Boxed: {ginger.boxed}</span>
   </div>
   <div className="cv-chip-row">
    {([['man', 'Gingerbread'], ['tree', 'Tree'], ['star', 'Star'], ['bell', 'Bell']] as const).map(([sh, label]) => (
     <button key={sh} type="button" className="cv-chip" aria-pressed={ginger.shape === sh} onClick={() => onGingerChange(p => ({ ...p, shape: sh, baked: 'raw' }))}>
      {label}
     </button>
    ))}
   </div>
   <div className="cv-gauge-row">
    <div className="cv-gauge-track">
     <div className="cv-gauge-zone" style={{ left: '40%', width: '22%' }} />
     <div className="cv-gauge-needle" style={{ left: `${gauge * 100}%` }} />
    </div>
    <button type="button" className="cv-chip" aria-pressed={ginger.baked !== 'raw'} onClick={() => {
     const baked = gauge >= 0.38 && gauge <= 0.64 ? 'golden' : gauge > 0.78 ? 'burnt' : 'crisp';
     onGingerChange(p => ({ ...p, baked }));
    }}>
     {ginger.baked === 'raw' ? '🔥 Pull from Oven!' : ginger.baked === 'golden' ? '✨ Golden Crisp!' : ginger.baked === 'burnt' ? '😅 Toasty!' : '✓ Baked'}
    </button>
   </div>
   <div className="cv-chip-row">
    {([['icing', 'Icing Swirl'], ['buttons', 'Buttons'], ['gumdrops', 'Gumdrops'], ['holly', 'Holly'], ['snow', 'Sugar Snow']] as const).map(([id, label]) => (
     <button key={id} type="button" className="cv-chip" aria-pressed={ginger.toppings.includes(id)} onClick={() => onGingerChange(p => ({ ...p, toppings: toggleList(p.toppings, id) }))}>
      {label}
     </button>
    ))}
   </div>
   <div className="cv-shop-actions">
    <button type="button" className="cv-btn-primary" disabled={ginger.baked === 'raw'} onClick={() => onBoxCookie(ginger.baked === 'golden')}>
     📦 Box Cookie {ginger.baked === 'golden' ? '(+55 🪙)' : '(+40 🪙)'}
    </button>
    <button type="button" className="cv-btn-ghost" onClick={onExit}>Exit Bakery</button>
   </div>
  </>}

  {shopId === 'scarf' && <>
   <div className="cv-shop-head">
    <strong>🧣 Elf Knitwear &amp; Loom Studio</strong>
    <span>Crafted: {scarf.crafted}</span>
   </div>
   <div className="cv-chip-row">
    {(Object.keys(scarfPalette) as ScarfState['color'][]).map(c => (
     <button key={c} type="button" className="cv-chip" aria-pressed={scarf.color === c} onClick={() => onScarfChange(p => ({ ...p, color: c }))}>
      {scarfPalette[c].label}
     </button>
    ))}
   </div>
   <div className="cv-chip-row">
    {([['solid', 'Classic'], ['striped', 'Striped'], ['sparkle', 'Sparkle Trim'], ['pom', 'Pom-Pom Hat']] as const).map(([pat, label]) => (
     <button key={pat} type="button" className="cv-chip" aria-pressed={scarf.pattern === pat} onClick={() => onScarfChange(p => ({ ...p, pattern: pat }))}>
      {label}
     </button>
    ))}
   </div>
   <div className="cv-shop-actions">
    {scarf.rows < 3 ? (
     <button type="button" className="cv-btn-primary" onClick={() => onScarfChange(p => ({ ...p, rows: Math.min(3, p.rows + 1) }))}>
      🧶 Weave Row {scarf.rows + 1}/3
     </button>
    ) : (
     <button type="button" className="cv-btn-primary" onClick={onWearScarf}>
      ✨ Equip Live on Avatar (+35 🪙)
     </button>
    )}
    <button type="button" className="cv-btn-ghost" onClick={onExit}>Exit Boutique</button>
   </div>
  </>}

  {shopId === 'bells' && <>
   <div className="cv-shop-head">
    <strong>🔔 {song.name} · Note {Math.min(bell.step + 1, song.notes.length)}/{song.notes.length}</strong>
    <span>Streak: {bell.streak} · Songs: {bell.completed}</span>
   </div>
   <div className="cv-chip-row">
    {song.noteLabels.map((lbl, i) => (
     <button key={i} type="button" className="cv-chip" aria-pressed={i === targetIdx} onClick={() => onBellHit(i)}>
      {i === targetIdx ? '★ ' : ''}{i + 1}: {lbl}
     </button>
    ))}
   </div>
   <div className="cv-shop-actions">
    <button type="button" className="cv-btn-primary" onClick={onNextSong}>🎶 Switch Song</button>
    <button type="button" className="cv-btn-ghost" onClick={onExit}>Exit Studio</button>
   </div>
  </>}
 </div>;
}
