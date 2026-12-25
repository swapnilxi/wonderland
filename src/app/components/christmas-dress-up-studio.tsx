'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
 auraIds,
 auraLabels,
 backpackIds,
 backpackLabels,
 bootColorMap,
 bootIds,
 bootLabels,
 capeIds,
 capeLabels,
 characterPresets,
 defaultAvatar,
 expressionIds,
 expressionLabels,
 glassesIds,
 glassesLabels,
 gloveColorMap,
 gloveIds,
 gloveLabels,
 hairColors,
 hairStyleIds,
 hairStyleLabels,
 handheldIds,
 handheldLabels,
 hatIds,
 hatLabels,
 loadAvatarSlots,
 outfitColors,
 outfitStyleIds,
 outfitStyleLabels,
 randomizeAvatar,
 resolveAvatar,
 saveAvatarSlot,
 scarfColorMap,
 scarfIds,
 scarfLabels,
 skinColors,
 type Avatar,
 type CharacterEmote,
 type ResolvedAvatar,
} from '../../game/avatar';
import { christmasAudio } from '../../game/christmas-audio';
import type { VillageProgress } from '../../game/christmas-village-data';
import {
 CharacterPreview3D,
 type PreviewBackdrop,
 type PreviewCameraView,
} from '../../game/wardrobe-avatar';

type StudioTab = 'presets' | 'looks' | 'face' | 'outfit' | 'acc' | 'magic';
type CastFilter = 'all' | 'festive' | 'original' | 'wonderland';

type StyleChallenge = {
 id: string;
 title: string;
 icon: string;
 prompt: string;
 goals: { label: string; test: (a: ResolvedAvatar) => boolean }[];
 celebrateEmote: CharacterEmote;
};

const styleChallenges: StyleChallenge[] = [
 {
  id: 'cocoa-cozy',
  title: 'Cocoa by the Fire',
  icon: '☕',
  prompt: 'Warm knit vibes for a snowy fireside chat!',
  goals: [
   { label: 'Sweater or Scarf', test: a => a.outfitStyle === 'sweater' || a.scarf !== 'none' },
   { label: 'Beanie or Earmuffs', test: a => a.hat === 'beanie' || a.hat === 'earmuffs' },
   { label: 'Hot Cocoa', test: a => a.handheld === 'cocoa' },
  ],
  celebrateEmote: 'sip',
 },
 {
  id: 'santas-shift',
  title: "Santa's Workshop Shift",
  icon: '🎅',
  prompt: 'Suit up to wrap presents & load the sleigh!',
  goals: [
   { label: 'Santa Hat or Elf Cap', test: a => a.hat === 'santa' || a.hat === 'elf' },
   { label: 'Santa Coat or Elf Tunic', test: a => a.outfitStyle === 'santa-suit' || a.outfitStyle === 'elf-coat' },
   { label: 'Gift Sack or Gift Box', test: a => a.backpack === 'gift-sack' || a.handheld === 'gift-box' },
  ],
  celebrateEmote: 'cheer',
 },
 {
  id: 'aurora-ball',
  title: 'Aurora Starlight Ball',
  icon: '🌌',
  prompt: 'Shine bright beneath the northern lights!',
  goals: [
   { label: 'Crown or Gold Frames', test: a => a.hat === 'crown' || a.glasses === 'gold' },
   { label: 'Wings or Cloak', test: a => a.cape !== 'none' },
   { label: 'Magic Aura', test: a => a.aura !== 'none' },
  ],
  celebrateEmote: 'dance',
 },
 {
  id: 'candy-mischief',
  title: 'Candy-Cane Mischief',
  icon: '🍬',
  prompt: 'Playful colors & sweet holiday treats!',
  goals: [
   { label: 'Candy Cane or Snowball', test: a => a.handheld === 'candy-cane' || a.handheld === 'snowball' },
   { label: 'Grin or Wink', test: a => a.expression === 'grin' || a.expression === 'wink' },
   { label: 'Mittens or Antlers', test: a => a.gloves !== 'none' || a.hat === 'antlers' },
  ],
  celebrateEmote: 'laugh',
 },
 {
  id: 'choir-star',
  title: 'Cathedral Choir Star',
  icon: '🔔',
  prompt: 'Warm, glowing & ready to ring the bells!',
  goals: [
   { label: 'Bell or Lantern', test: a => a.handheld === 'bell' || a.handheld === 'lantern' },
   { label: 'Scarf or Winter Cloak', test: a => a.scarf !== 'none' || a.cape === 'winter-cloak' || a.cape === 'santa-cape' },
   { label: 'Gold or Snow Boots', test: a => a.boots === 'gold' || a.boots === 'leather' || a.boots === 'snow-red' },
  ],
  celebrateEmote: 'wave',
 },
 {
  id: 'ice-skater',
  title: 'Frozen Lake Skater',
  icon: '⛸️',
  prompt: 'Bundle up for twirls across the ice!',
  goals: [
   { label: 'Ice Skates', test: a => a.boots === 'frost' },
   { label: 'Ski Goggles or Shades', test: a => a.glasses === 'ski' || a.glasses === 'sunglasses' },
   { label: 'Snowflakes Aura or Gloves', test: a => a.aura === 'snowflakes' || a.gloves !== 'none' },
  ],
  celebrateEmote: 'jump',
 },
];

type LookbookItem = {
 id: string;
 name: string;
 sub: string;
 icon: string;
 accent: string;
 patch: Partial<Avatar>;
};

const holidayLookbooks: LookbookItem[] = [
 {
  id: 'santas-helper',
  name: "Santa's Helper",
  sub: 'Elf tunic · Gift sack',
  icon: '🎄',
  accent: '#1e6f5c',
  patch: { outfit: '#1e6f5c', outfitStyle: 'elf-coat', hat: 'elf', scarf: 'peppermint', gloves: 'red', boots: 'snow-red', backpack: 'gift-sack', handheld: 'candy-cane', aura: 'stars', cape: 'none' },
 },
 {
  id: 'cocoa-cozy',
  name: 'Cocoa Cozy',
  sub: 'Knit · Beanie · Cocoa',
  icon: '☕',
  accent: '#9e2a2b',
  patch: { outfit: '#be123c', outfitStyle: 'sweater', hat: 'beanie', scarf: 'gold', gloves: 'cream', boots: 'leather', backpack: 'candy-pack', handheld: 'cocoa', expression: 'blush', aura: 'hearts' },
 },
 {
  id: 'ice-royalty',
  name: 'Ice Royalty',
  sub: 'Crown · Ice skates',
  icon: '👑',
  accent: '#39bdf8',
  patch: { outfit: '#39bdf8', outfitStyle: 'jacket', hat: 'crown', scarf: 'aurora', gloves: 'cream', boots: 'frost', cape: 'frost-wings', aura: 'snowflakes', handheld: 'bell' },
 },
 {
  id: 'aurora-starlight',
  name: 'Aurora Dream',
  sub: 'Wings · Aurora halo',
  icon: '🌌',
  accent: '#9365ef',
  patch: { outfit: '#6d28d9', outfitStyle: 'jacket', hat: 'earmuffs', scarf: 'gold', gloves: 'navy', boots: 'gold', cape: 'angel-wings', aura: 'aurora', handheld: 'lantern', glasses: 'gold' },
 },
 {
  id: 'north-pole-classic',
  name: 'Santa Classic',
  sub: 'Santa coat · Bell',
  icon: '🎅',
  accent: '#c82333',
  patch: { outfit: '#c82333', outfitStyle: 'santa-suit', hat: 'santa', scarf: 'none', gloves: 'cream', boots: 'leather', backpack: 'gift-sack', handheld: 'bell', cape: 'santa-cape', aura: 'snowflakes' },
 },
 {
  id: 'express-captain',
  name: 'Polar Captain',
  sub: 'Top hat · Lantern',
  icon: '🚂',
  accent: '#2d3b59',
  patch: { outfit: '#2d3b59', outfitStyle: 'jacket', hat: 'top-hat', scarf: 'red', gloves: 'navy', boots: 'gold', backpack: 'lantern-pack', handheld: 'lantern', glasses: 'round', cape: 'winter-cloak' },
 },
];

const iconMap: Record<string, string> = {
 none: '✕',
 santa: '🎅', beanie: '🧶', elf: '🧝', antlers: '🦌', earmuffs: '🎧', 'top-hat': '🎩', cap: '🧢', crown: '👑',
 classic: '👕', sweater: '🧶', jacket: '🧥', 'santa-suit': '🎅', 'elf-coat': '🎄',
 red: '🔴', gold: '⭐', teal: '🌲', peppermint: '🍬', pink: '🌸', aurora: '🌌', cream: '🤍', mint: '🌿', navy: '🌙',
 'gift-sack': '🎒', 'candy-pack': '🍭', 'star-pack': '🌟', 'lantern-pack': '🏮',
 'snow-red': '🥾', leather: '👢', frost: '⛸️',
 round: '🤓', sunglasses: '😎', ski: '🥽',
 lantern: '🏮', 'candy-cane': '🍬', 'gift-box': '🎁', cocoa: '☕', bell: '🔔', snowball: '❄️',
 bob: '💇', spiky: '⚡', ponytail: '🎀', pigtails: '🌸', curly: '☁️', braids: '🧵', 'side-part': '✨',
 happy: '😊', wink: '😉', grin: '😁', sleepy: '😴', surprised: '😮', blush: '🥰',
 'winter-cloak': '🧣', 'santa-cape': '🎅', 'angel-wings': '🪽', 'frost-wings': '❄️',
 snowflakes: '❄️', stars: '✨', hearts: '💖',
};

const emotes: { id: CharacterEmote; icon: string; label: string }[] = [
 { id: 'none', icon: '🧍', label: 'Idle' },
 { id: 'wave', icon: '👋', label: 'Wave' },
 { id: 'dance', icon: '💃', label: 'Dance' },
 { id: 'cheer', icon: '🙌', label: 'Cheer' },
 { id: 'jump', icon: '🦘', label: 'Jump' },
 { id: 'sit', icon: '🪑', label: 'Sit' },
 { id: 'sip', icon: '☕', label: 'Sip' },
 { id: 'laugh', icon: '😂', label: 'Laugh' },
];

const featuredIds = new Set(['sinchinu', 'mizuka', 'santa', 'elf']);
const DONE_KEY = 'wonderlaand-style-challenges-v1';

function loadDoneChallenges(): string[] {
 if (typeof window === 'undefined') return [];
 try {
  const raw = JSON.parse(localStorage.getItem(DONE_KEY) || '[]');
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
 } catch { return []; }
}

function computeFestiveScore(a: ResolvedAvatar): number {
 let s = 18;
 if (a.outfitStyle === 'santa-suit' || a.outfitStyle === 'elf-coat') s += 20;
 else if (a.outfitStyle === 'sweater' || a.outfitStyle === 'jacket') s += 12;
 if (['santa', 'elf', 'antlers', 'beanie', 'earmuffs', 'crown'].includes(a.hat)) s += 16;
 if (a.scarf !== 'none') s += 10;
 if (a.gloves !== 'none') s += 8;
 if (a.backpack !== 'none') s += 8;
 if (a.handheld !== 'none') s += 10;
 if (a.boots !== 'default') s += 6;
 if (a.cape !== 'none') s += 6;
 if (a.aura !== 'none') s += 6;
 return Math.min(100, s);
}

function SwatchRow({ label, colors, value, onChange }: { label: string; colors: readonly string[]; value: string; onChange: (c: string) => void }) {
 return <div className="cv-option-row">
  <span className="cv-option-label">{label}</span>
  <div className="cv-swatch-row">
   {colors.map(c => (
    <button key={c} type="button" className="cv-swatch" style={{ background: c }} aria-label={label + ' ' + c} aria-pressed={value === c} onClick={() => onChange(c)} />
   ))}
  </div>
 </div>;
}

function RichOptionRow<T extends string>({
 label, items, labels, value, colorMap, onChange,
}: {
 label: string;
 items: readonly T[];
 labels: Record<T, string>;
 value: T;
 colorMap?: Record<T, string>;
 onChange: (v: T) => void;
}) {
 return <div className="cv-option-row">
  <span className="cv-option-label">{label}</span>
  <div className="cv-chip-row">
   {items.map(item => (
    <button key={item} type="button" className="cv-chip cv-chip-icon" aria-pressed={value === item} onClick={() => onChange(item)}>
     {colorMap && item !== 'none' ? (
      <span className="cv-chip-dot" style={{ background: colorMap[item] }} aria-hidden="true" />
     ) : (
      <span className="cv-chip-emoji" aria-hidden="true">{iconMap[item] ?? '•'}</span>
     )}
     {labels[item]}
    </button>
   ))}
  </div>
 </div>;
}

export function ChristmasDressUpStudio({
 avatar,
 emote,
 progress,
 onUpdateAvatar,
 onEmote,
 onClose,
}: {
 avatar: Avatar;
 emote: CharacterEmote;
 progress: VillageProgress;
 onUpdateAvatar: (next: Avatar) => void;
 onEmote: (emote: CharacterEmote) => void;
 onClose: () => void;
}) {
 const resolved = useMemo(() => resolveAvatar(avatar), [avatar]);
 const [tab, setTab] = useState<StudioTab>('presets');
 const [castFilter, setCastFilter] = useState<CastFilter>('all');
 const [studioBg, setStudioBg] = useState<PreviewBackdrop>('gold');
 const [camView, setCamView] = useState<PreviewCameraView>('body');
 const [autoSpin, setAutoSpin] = useState(true);
 const [burstKey, setBurstKey] = useState(0);
 const [celebrateKey, setCelebrateKey] = useState(0);
 const [savedSlots, setSavedSlots] = useState<(Avatar | null)[]>(() => loadAvatarSlots());
 const [history, setHistory] = useState<Avatar[]>([]);
 const [future, setFuture] = useState<Avatar[]>([]);
 const [noteIdx, setNoteIdx] = useState(0);
 const [flash, setFlash] = useState(false);
 const [studioToast, setStudioToast] = useState('');
 const [doneChallenges, setDoneChallenges] = useState<string[]>(() => loadDoneChallenges());
 const [challengeIdx, setChallengeIdx] = useState(() => {
  const done = loadDoneChallenges();
  const next = styleChallenges.findIndex(c => !done.includes(c.id));
  return next >= 0 ? next : 0;
 });

 const captureFnRef = useRef<(() => string | null) | null>(null);
 const toastTimer = useRef<number | null>(null);

 useEffect(() => () => { if (toastTimer.current) window.clearTimeout(toastTimer.current); }, []);

 const showToast = useCallback((msg: string) => {
  setStudioToast(msg);
  if (toastTimer.current) window.clearTimeout(toastTimer.current);
  toastTimer.current = window.setTimeout(() => setStudioToast(''), 2400);
 }, []);

 const playSparkleChime = useCallback(() => {
  setNoteIdx(n => {
   try { christmasAudio.playBell(n % 6); } catch {}
   return n + 1;
  });
 }, []);

 const applyChange = useCallback((next: Avatar, kind: 'item' | 'preset' | 'look' | 'undo' = 'item') => {
  if (kind !== 'undo') {
   setHistory(h => [...h.slice(-14), avatar]);
   setFuture([]);
  }
  onUpdateAvatar(next);
  setBurstKey(k => k + 1);
  try {
   if (kind === 'preset') christmasAudio.playGreeting();
   else if (kind === 'look') christmasAudio.playGiftOpen();
   else if (kind === 'item') playSparkleChime();
  } catch {}
 }, [avatar, onUpdateAvatar, playSparkleChime]);

 const handleUndo = () => {
  if (history.length === 0) return;
  const prev = history[history.length - 1];
  setHistory(h => h.slice(0, -1));
  setFuture(f => [avatar, ...f.slice(0, 14)]);
  applyChange(prev, 'undo');
 };

 const handleRedo = () => {
  if (future.length === 0) return;
  const next = future[0];
  setFuture(f => f.slice(1));
  setHistory(h => [...h.slice(-14), avatar]);
  applyChange(next, 'undo');
 };

 const handleSnapPostcard = () => {
  try { christmasAudio.playShutter(); } catch {}
  setFlash(true);
  window.setTimeout(() => setFlash(false), 260);
  const url = captureFnRef.current?.();
  if (!url) { showToast('📸 Snapshot ready!'); return; }
  const a = document.createElement('a');
  a.href = url;
  a.download = `wonderland-${resolved.preset}-look.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('📸 Postcard saved!');
 };

 const activeChallenge = styleChallenges[challengeIdx % styleChallenges.length];
 const challengeHits = activeChallenge.goals.filter(g => g.test(resolved)).length;
 const challengeComplete = challengeHits === activeChallenge.goals.length;
 const festiveScore = computeFestiveScore(resolved);
 const festiveTier = festiveScore >= 86 ? 'Holiday Icon' : festiveScore >= 64 ? 'Festive Ready' : festiveScore >= 42 ? 'Cozy Explorer' : 'Classic Look';

 const handleShowOff = () => {
  setCelebrateKey(k => k + 1);
  onEmote(activeChallenge.celebrateEmote);
  setAutoSpin(true);
  try { christmasAudio.playCelebrate(); } catch {}
  if (challengeComplete && !doneChallenges.includes(activeChallenge.id)) {
   const updated = [...doneChallenges, activeChallenge.id];
   setDoneChallenges(updated);
   try { localStorage.setItem(DONE_KEY, JSON.stringify(updated)); } catch {}
   showToast(`🏆 Cleared "${activeChallenge.title}"! (${updated.length}/${styleChallenges.length})`);
  } else if (challengeComplete) {
   showToast(`✨ Runway sparkle! "${activeChallenge.title}" complete!`);
  } else {
   showToast(`🎉 Strike a pose! ${challengeHits}/3 challenge goals matched`);
  }
 };

 const filteredCast = useMemo(
  () => castFilter === 'all' ? characterPresets : characterPresets.filter(p => p.category === castFilter),
  [castFilter],
 );
 const currentPreset = characterPresets.find(p => p.id === resolved.preset);

 return <div className="cv-modal-backdrop" onClick={onClose}>
  <div className="cv-modal cv-modal-wide cv-studio-modal" onClick={e => e.stopPropagation()}>
   {/* Festive Studio Header */}
   <div className="cv-modal-head cv-studio-head">
    <div className="cv-studio-title">
     <h2>🎄 Global Character Wardrobe</h2>
     <span className="cv-studio-badge">✨ Dress-Up Studio</span>
    </div>
    <div className="cv-studio-head-tools">
     <div className="cv-festive-meter" title="How festive is your current outfit?">
      <span>{festiveScore >= 80 ? '🎅' : '⭐'} {festiveScore}%</span>
      <i><b style={{ width: festiveScore + '%' }} /></i>
      <small>{festiveTier}</small>
     </div>
     <button type="button" className="cv-icon-btn" title="Undo" aria-label="Undo change" disabled={history.length === 0} onClick={handleUndo}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 14 4 9l5-5" /><path d="M20 20v-7a4 4 0 0 0-4-4H4" /></svg>
     </button>
     <button type="button" className="cv-icon-btn" title="Redo" aria-label="Redo change" disabled={future.length === 0} onClick={handleRedo}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m15 14 5-5-5-5" /><path d="M4 20v-7a4 4 0 0 1 4-4h12" /></svg>
     </button>
     <button type="button" className="cv-close" aria-label="Close wardrobe" onClick={onClose}>✕</button>
    </div>
   </div>

   <div className="cv-wardrobe-layout cv-studio-layout">
    {/* LEFT: Interactive 3D Boutique Dressing Mirror */}
    <div className="cv-wardrobe-preview cv-studio-stage">
     <div className="cv-stage-wrap">
      <CharacterPreview3D
       avatar={avatar}
       emote={emote}
       backdrop={studioBg}
       camView={camView}
       burstKey={burstKey}
       celebrateKey={celebrateKey}
       autoSpin={autoSpin}
       onAutoSpinChange={setAutoSpin}
       onCaptureReady={fn => { captureFnRef.current = fn; }}
      />
      <div className="cv-stage-cam-bar" role="group" aria-label="Studio camera angle">
       {([['face', 'Face'], ['body', 'Body'], ['back', 'Back']] as const).map(([v, lbl]) => (
        <button key={v} type="button" className="cv-cam-pill" aria-pressed={camView === v} onClick={() => { setAutoSpin(false); setCamView(v); }}>{lbl}</button>
       ))}
       <button type="button" className="cv-cam-pill" aria-pressed={autoSpin} title="Toggle auto-spin" onClick={() => setAutoSpin(s => !s)}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
       </button>
       <button type="button" className="cv-cam-pill" title="Save PNG postcard" aria-label="Save PNG postcard" onClick={handleSnapPostcard}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></svg>
       </button>
      </div>
      {flash && <div className="cv-stage-flash" aria-hidden="true" />}
      {studioToast && <div className="cv-stage-toast" role="status">{studioToast}</div>}
     </div>

     {/* Studio Backdrops */}
     <div className="cv-chip-row" style={{ justifyContent: 'center' }}>
      {([['cozy', '🔴 Hearth'], ['aurora', '🌌 Aurora'], ['frost', '❄️ Frost'], ['gold', '✨ Gold']] as const).map(([id, lbl]) => (
       <button key={id} type="button" className="cv-chip" aria-pressed={studioBg === id} onClick={() => { setStudioBg(id); playSparkleChime(); }}>{lbl}</button>
      ))}
     </div>

     {/* Character Nameplate + Quick Signature Outfits */}
     <div className="cv-stage-nameplate">
      <strong>{currentPreset?.icon} {currentPreset?.name ?? 'Custom'}</strong>
      <small>{currentPreset?.tagline}</small>
      {resolved.preset === 'mizuka' && <div className="cv-chip-row" style={{ justifyContent: 'center', marginTop: 4 }}>
       <button type="button" className="cv-chip" aria-pressed={resolved.outfitStyle !== 'santa-suit'} onClick={() => applyChange({ ...resolved, outfit: '#ef4983', outfitStyle: 'sweater', hat: 'none', scarf: 'none', boots: 'leather' }, 'look')}>👕 Classic</button>
       <button type="button" className="cv-chip" aria-pressed={resolved.outfitStyle === 'santa-suit'} onClick={() => applyChange({ ...resolved, outfit: '#c82333', outfitStyle: 'santa-suit', hat: 'none', scarf: 'none', boots: 'leather' }, 'look')}>🎄 Xmas Coat</button>
      </div>}
      {resolved.preset === 'sinchinu' && <div className="cv-chip-row" style={{ justifyContent: 'center', marginTop: 4 }}>
       <button type="button" className="cv-chip" aria-pressed={resolved.outfitStyle !== 'santa-suit' && resolved.outfit !== '#ff943d'} onClick={() => applyChange({ ...resolved, outfit: '#c82333', outfitStyle: 'classic', hat: 'none', scarf: 'none', boots: 'default' }, 'look')}>👕 Classic</button>
       <button type="button" className="cv-chip" aria-pressed={resolved.outfit === '#ff943d' && resolved.outfitStyle !== 'santa-suit'} onClick={() => applyChange({ ...resolved, outfit: '#ff943d', outfitStyle: 'classic', hat: 'none', scarf: 'none', boots: 'default' }, 'look')}>🧡 Orange Hoodie</button>
       <button type="button" className="cv-chip" aria-pressed={resolved.outfitStyle === 'santa-suit'} onClick={() => applyChange({ ...resolved, outfit: '#c82333', outfitStyle: 'santa-suit', hat: 'santa', scarf: 'none', boots: 'default' }, 'look')}>🎅 Xmas Outfit</button>
      </div>}
     </div>

     {/* Emote Playground Bar */}
     <div className="cv-emote-strip" role="group" aria-label="Character emotes">
      {emotes.map(e => (
       <button key={e.id} type="button" className="cv-emote-pill" aria-pressed={emote === e.id} onClick={() => { onEmote(e.id); if (e.id === 'dance' || e.id === 'cheer' || e.id === 'laugh') setBurstKey(k => k + 1); }}>
        <span>{e.icon}</span>
        <b>{e.label}</b>
       </button>
      ))}
     </div>

     {/* 3 Closet Save Slots (grouped crisp bordered pairs on 1 row!) */}
     <div className="cv-slot-row">
      {[0, 1, 2].map(i => (
       <div key={i} className="cv-slot-pair">
        <button type="button" className="cv-slot-load" disabled={!savedSlots[i]} onClick={() => { if (savedSlots[i]) { applyChange({ ...savedSlots[i]! }, 'look'); showToast(`👗 Loaded Slot ${i + 1}!`); } }}>
         {savedSlots[i] && <span className="cv-chip-dot" style={{ background: savedSlots[i]!.outfit }} aria-hidden="true" />}
         {savedSlots[i] ? `Look ${i + 1}` : `Slot ${i + 1}`}
        </button>
        <button type="button" className="cv-slot-save" title={`Save look to slot ${i + 1}`} aria-label={`Save look to slot ${i + 1}`} onClick={() => { saveAvatarSlot(i, resolved); setSavedSlots(loadAvatarSlots()); showToast(`💾 Saved to Look ${i + 1}!`); playSparkleChime(); }}>
         <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>
        </button>
       </div>
      ))}
     </div>

     <div style={{ display: 'flex', gap: 6 }}>
      <button type="button" className="cv-btn-ghost" style={{ flex: 1 }} onClick={() => { applyChange(randomizeAvatar(resolved), 'look'); showToast('🎲 New festive mashup!'); }}>🎲 Surprise Me</button>
      <button type="button" className="cv-btn-primary" style={{ flex: 1.15 }} onClick={onClose}>✓ Apply &amp; Play</button>
     </div>
     <p className="cv-hint-note">Drag to spin · Scroll to zoom · Saves across Wonderland.</p>
    </div>

    {/* RIGHT: Playable Challenge Bar + Tabs + Rich Dressing Controls */}
    <div className="cv-wardrobe-controls-wrap">
     {/* Compact Interactive Holiday Style Challenge Strip */}
     <div className={'cv-challenge-bar' + (challengeComplete ? ' is-done' : '')}>
      <div className="cv-challenge-info">
       <div className="cv-challenge-title">
        <span>{activeChallenge.icon}</span>
        <strong>{activeChallenge.title}</strong>
        <span className="cv-star-pips" aria-label={`${challengeHits} of 3 goals met`}>
         {[0, 1, 2].map(i => <em key={i} className={i < challengeHits ? 'lit' : ''}>★</em>)}
        </span>
       </div>
       <div className="cv-challenge-goals">
        {activeChallenge.goals.map(g => {
         const met = g.test(resolved);
         return <span key={g.label} className={'cv-goal-chip' + (met ? ' met' : '')}>{met ? '✓ ' : '○ '}{g.label}</span>;
        })}
       </div>
      </div>
      <div className="cv-challenge-actions">
       <button type="button" className={challengeComplete ? 'cv-btn-celebrate' : 'cv-chip'} onClick={handleShowOff}>
        {challengeComplete ? '🎉 Show Off!' : '✨ Pose'}
       </button>
       <button type="button" className="cv-chip" title="Next Style Challenge" onClick={() => setChallengeIdx(i => (i + 1) % styleChallenges.length)}>Next ›</button>
      </div>
     </div>

     {/* Category Tabs */}
     <div className="cv-wardrobe-tabs" role="tablist" aria-label="Wardrobe categories">
      {([
       ['presets', '🎭 Cast'],
       ['looks', '🎁 Lookbook'],
       ['face', '😊 Face'],
       ['outfit', '🧥 Outfit'],
       ['acc', '🎒 Extras'],
       ['magic', '✨ Magic'],
      ] as const).map(([id, label]) => (
       <button key={id} type="button" role="tab" aria-selected={tab === id} className="cv-chip" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
      ))}
     </div>

     <div className="cv-wardrobe-controls">
      {tab === 'presets' && <div className="cv-option-row">
       <div className="cv-cast-bar">
        <span className="cv-option-label">Choose Your Character ({filteredCast.length}) <em className="cv-featured-legend">· ★ Featured</em></span>
        <div className="cv-chip-row">
         {([['all', 'All'], ['festive', 'Festive'], ['original', 'Original'], ['wonderland', 'Classic']] as const).map(([id, lbl]) => (
          <button key={id} type="button" className="cv-chip" aria-pressed={castFilter === id} onClick={() => setCastFilter(id)}>{lbl}</button>
         ))}
        </div>
       </div>
       <div className="cv-preset-grid cv-studio-cast-grid">
        {filteredCast.map(p => (
         <button
          key={p.id}
          type="button"
          className={'cv-preset-card' + (featuredIds.has(p.id) ? ' is-featured' : '')}
          style={{ ['--card-accent' as string]: p.defaults.outfit }}
          aria-pressed={resolved.preset === p.id}
          onClick={() => applyChange({ ...p.defaults }, 'preset')}
         >
          {featuredIds.has(p.id) && <i className="cv-card-star" aria-hidden="true">★</i>}
          <span>{p.icon}</span>
          <strong>{p.name}</strong>
         </button>
        ))}
       </div>
      </div>}

      {tab === 'looks' && <>
       <div className="cv-option-row">
        <span className="cv-option-label">One-Tap Holiday Lookbook (Keep Current Character)</span>
        <div className="cv-lookbook-grid">
         {holidayLookbooks.map(lk => (
          <button key={lk.id} type="button" className="cv-lookbook-card" style={{ ['--look-accent' as string]: lk.accent }} onClick={() => { applyChange({ ...resolved, ...lk.patch }, 'look'); showToast(`${lk.icon} Equipped ${lk.name}!`); }}>
           <span className="cv-look-icon">{lk.icon}</span>
           <strong>{lk.name}</strong>
           <small>{lk.sub}</small>
          </button>
         ))}
        </div>
       </div>
       <div className="cv-option-row">
        <span className="cv-option-label">Style Challenges ({doneChallenges.length}/{styleChallenges.length} Badged)</span>
        <div className="cv-challenge-list">
         {styleChallenges.map((ch, idx) => {
          const cleared = doneChallenges.includes(ch.id);
          return <button key={ch.id} type="button" className={'cv-challenge-card' + (idx === challengeIdx ? ' active' : '') + (cleared ? ' cleared' : '')} onClick={() => setChallengeIdx(idx)}>
           <span>{cleared ? '🏆' : ch.icon}</span>
           <div><strong>{ch.title}</strong><small>{ch.prompt}</small></div>
          </button>;
         })}
        </div>
       </div>
      </>}

      {tab === 'face' && <>
       <SwatchRow label="Skin Tone" colors={skinColors} value={resolved.skin} onChange={skin => applyChange({ ...resolved, skin })} />
       <SwatchRow label="Hair Color" colors={hairColors} value={resolved.hair} onChange={hair => applyChange({ ...resolved, hair })} />
       <RichOptionRow label="Hair Style" items={hairStyleIds} labels={hairStyleLabels} value={resolved.hairStyle} onChange={hairStyle => applyChange({ ...resolved, hairStyle })} />
       <RichOptionRow label="Expression" items={expressionIds} labels={expressionLabels} value={resolved.expression} onChange={expression => applyChange({ ...resolved, expression })} />
       <RichOptionRow label="Glasses" items={glassesIds} labels={glassesLabels} value={resolved.glasses} onChange={glasses => applyChange({ ...resolved, glasses })} />
      </>}

      {tab === 'outfit' && <>
       <SwatchRow label="Outfit Color" colors={outfitColors} value={resolved.outfit} onChange={outfit => applyChange({ ...resolved, outfit })} />
       <RichOptionRow label="Outfit Style" items={outfitStyleIds} labels={outfitStyleLabels} value={resolved.outfitStyle} onChange={outfitStyle => applyChange({ ...resolved, outfitStyle })} />
       <RichOptionRow label="Scarf" items={scarfIds.filter(id => id !== 'aurora' || progress.keepsakes.includes('snowglobe') || resolved.scarf === id)} labels={scarfLabels} colorMap={scarfColorMap} value={resolved.scarf} onChange={scarf => applyChange({ ...resolved, scarf })} />
       <RichOptionRow label="Boots" items={bootIds} labels={bootLabels} colorMap={bootColorMap} value={resolved.boots} onChange={boots => applyChange({ ...resolved, boots })} />
      </>}

      {tab === 'acc' && <>
       <RichOptionRow label="Hat / Headwear" items={hatIds} labels={hatLabels} value={resolved.hat} onChange={hat => applyChange({ ...resolved, hat, accessory: hat === 'cap' ? 'cap' : hat === 'crown' ? 'crown' : 'none' })} />
       <RichOptionRow label="Gloves" items={gloveIds} labels={gloveLabels} colorMap={gloveColorMap} value={resolved.gloves} onChange={gloves => applyChange({ ...resolved, gloves })} />
       <RichOptionRow label="Backpack" items={backpackIds} labels={backpackLabels} value={resolved.backpack} onChange={backpack => applyChange({ ...resolved, backpack })} />
       <RichOptionRow label="Handheld Prop" items={handheldIds} labels={handheldLabels} value={resolved.handheld} onChange={handheld => applyChange({ ...resolved, handheld })} />
      </>}

      {tab === 'magic' && <>
       <RichOptionRow label="Cape / Wings" items={capeIds} labels={capeLabels} value={resolved.cape} onChange={cape => applyChange({ ...resolved, cape })} />
       <RichOptionRow label="Magic Aura" items={auraIds} labels={auraLabels} value={resolved.aura} onChange={aura => applyChange({ ...resolved, aura })} />
      </>}

      <div className="cv-controls-footer">
       <button type="button" className="cv-reset-btn" onClick={() => { applyChange({ ...defaultAvatar }, 'undo'); showToast('↺ Reset to Classic Explorer'); }}>↺ Reset Look</button>
      </div>
     </div>
     <div className="cv-scroll-fade" aria-hidden="true" />
    </div>
   </div>
  </div>
 </div>;
}
