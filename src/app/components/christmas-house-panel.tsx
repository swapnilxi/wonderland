'use client';

import { useEffect, useRef, useState } from 'react';
import {
 houseMetaMap,
 villaSongs,
 type HouseProgress,
} from '../../game/christmas-interiors';

const tileEmoji = ['🎄', '⭐', '🎅', '🎁', '🔔', '☃️', '🦌', '🍪', '🕯️'];
const tileBg = ['#1e6f5c', '#4f46e5', '#b91c28', '#d97706', '#0f766e', '#2563eb', '#7c3aed', '#9a3412', '#9d174d'];
const brushColors = ['#e63946', '#1e6f5c', '#f4c95d', '#38bdf8', '#f472b6', '#ffffff', '#1e293b'];
const stamps = ['★', '❄', '🎄', '❤'];

export function UniqueHousePanel({
 houseId,
 houseName,
 tiles,
 puzzleMoves,
 puzzleSolved,
 selectedTile,
 gearSteps,
 gearsSolved,
 songIdx,
 songStep,
 songsWon,
 freePlay,
 secretFound,
 artDataUrl,
 progress,
 onSelectTile,
 onShufflePuzzle,
 onRotateGear,
 onResetGears,
 onPressKey,
 onNextSong,
 onToggleFreePlay,
 onSaveArt,
 onFindSecret,
 onExit,
}: {
 houseId: string;
 houseName: string;
 tiles: number[];
 puzzleMoves: number;
 puzzleSolved: boolean;
 selectedTile: number | null;
 gearSteps: number[];
 gearsSolved: boolean;
 songIdx: number;
 songStep: number;
 songsWon: number;
 freePlay: boolean;
 secretFound: boolean;
 artDataUrl: string | null;
 progress: HouseProgress;
 onSelectTile: (idx: number) => void;
 onShufflePuzzle: () => void;
 onRotateGear: (idx: number) => void;
 onResetGears: () => void;
 onPressKey: (idx: number) => void;
 onNextSong: () => void;
 onToggleFreePlay: () => void;
 onSaveArt: (dataUrl: string) => void;
 onFindSecret: () => void;
 onExit: () => void;
}) {
 const meta = houseMetaMap[houseId] ?? houseMetaMap.mint;
 const canvasRef = useRef<HTMLCanvasElement>(null);
 const drawingRef = useRef(false);
 const [brushColor, setBrushColor] = useState('#e63946');
 const [brushSize, setBrushSize] = useState(8);
 const [stampMode, setStampMode] = useState<string | null>(null);

 // Load initial canvas artwork inside Snowbell Chalet
 useEffect(() => {
  if (houseId !== 'cream' || !canvasRef.current) return;
  const ctx = canvasRef.current.getContext('2d')!;
  ctx.fillStyle = '#fff9f2';
  ctx.fillRect(0, 0, 260, 140);
  if (artDataUrl) {
   const img = new Image();
   img.onload = () => ctx.drawImage(img, 0, 0, 260, 140);
   img.src = artDataUrl;
  }
 }, [houseId, artDataUrl]);

 // Keyboard 1-6 support for Starlight Villa piano
 useEffect(() => {
  if (houseId !== 'blue') return;
  const down = (e: KeyboardEvent) => {
   const n = Number(e.key);
   if (n >= 1 && n <= 6) onPressKey(n - 1);
  };
  window.addEventListener('keydown', down);
  return () => window.removeEventListener('keydown', down);
 }, [houseId, onPressKey]);

 const paintAt = (clientX: number, clientY: number, isDown: boolean) => {
  const c = canvasRef.current;
  if (!c) return;
  const rect = c.getBoundingClientRect();
  const x = (clientX - rect.left) * (c.width / rect.width);
  const y = (clientY - rect.top) * (c.height / rect.height);
  const ctx = c.getContext('2d')!;
  if (stampMode) {
   if (!isDown) return;
   ctx.font = 'bold 26px serif';
   ctx.textAlign = 'center';
   ctx.textBaseline = 'middle';
   ctx.fillStyle = brushColor;
   ctx.fillText(stampMode, x, y);
   onSaveArt(c.toDataURL('image/png'));
   return;
  }
  ctx.fillStyle = brushColor;
  ctx.beginPath();
  ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
  ctx.fill();
 };

 const clearCanvas = () => {
  const c = canvasRef.current;
  if (!c) return;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff9f2';
  ctx.fillRect(0, 0, c.width, c.height);
  onSaveArt(c.toDataURL('image/png'));
 };

 const song = villaSongs[songIdx % villaSongs.length];
 const targetNote = freePlay ? -1 : (song.notes[songStep] ?? -1);

 return <div className="cv-shop-dock cv-house-dock" onClick={e => e.stopPropagation()}>
  <div className="cv-shop-head">
   <strong>{meta.icon} {houseName} · {meta.title}</strong>
   <span>{secretFound ? '🔑 Secret Found' : '✨ Hidden secret inside!'}</span>
  </div>

  {/* 1) Hollyhock Cottage — 3×3 Tile Swap Memory Puzzle */}
  {houseId === 'mint' && <>
   <div className="cv-puzzle-grid" role="group" aria-label="Memory photo puzzle">
    {tiles.map((tileVal, idx) => (
     <button
      key={idx}
      type="button"
      className={'cv-puzzle-tile' + (selectedTile === idx ? ' selected' : '') + (tileVal === idx ? ' right' : '')}
      style={{ background: tileBg[tileVal] }}
      aria-label={`Tile ${idx + 1}: ${tileEmoji[tileVal]}`}
      onClick={() => onSelectTile(idx)}
     >
      <span>{tileEmoji[tileVal]}</span>
      <small>{tileVal + 1}</small>
     </button>
    ))}
   </div>
   <div className="cv-shop-actions">
    <span style={{ fontSize: 11.5, color: puzzleSolved ? '#86efac' : '#fde68a' }}>
     {puzzleSolved ? `🎉 Restored in ${puzzleMoves} swaps!` : `Tap two tiles to match 1–9 · Moves: ${puzzleMoves}`}
    </span>
    <div style={{ display: 'flex', gap: 6 }}>
     <button type="button" className="cv-chip" onClick={onShufflePuzzle}>🔀 Shuffle</button>
     {!secretFound && <button type="button" className="cv-chip" onClick={onFindSecret}>✨ Recipe Tin</button>}
     <button type="button" className="cv-btn-ghost" onClick={onExit}>Exit</button>
    </div>
   </div>
  </>}

  {/* 2) Berrybough Lodge — 4 Rotating 3D Clockwork Gears */}
  {houseId === 'cranberry' && <>
   <div className="cv-chip-row">
    {gearSteps.map((step, i) => {
     const ok = step % 4 === 0 || gearsSolved;
     return (
      <button key={i} type="button" className="cv-chip" aria-pressed={ok} onClick={() => onRotateGear(i)}>
       {ok ? '🟢' : '⚙️'} Gear {i + 1} ({(step % 4) * 90}°)
      </button>
     );
    })}
   </div>
   <div className="cv-shop-actions">
    <span style={{ fontSize: 11.5, color: gearsSolved ? '#86efac' : '#fde68a' }}>
     {gearsSolved ? '🎉 Clockwork running! Gears unlocked!' : 'Rotate gears (here or on the 3D wall) until every pin points UP!'}
    </span>
    <div style={{ display: 'flex', gap: 6 }}>
     <button type="button" className="cv-chip" onClick={onResetGears}>🔀 Scramble</button>
     {!secretFound && <button type="button" className="cv-chip" onClick={onFindSecret}>✨ Check Hatch</button>}
     <button type="button" className="cv-btn-ghost" onClick={onExit}>Exit</button>
    </div>
   </div>
  </>}

  {/* 3) Snowbell Chalet — Live Freehand Ornament & Card Painter */}
  {houseId === 'cream' && <>
   <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
    <canvas
     ref={canvasRef}
     width={260}
     height={140}
     className="cv-art-canvas"
     aria-label="Freehand holiday card painting canvas"
     onPointerDown={e => { drawingRef.current = true; e.currentTarget.setPointerCapture(e.pointerId); paintAt(e.clientX, e.clientY, true); }}
     onPointerMove={e => { if (drawingRef.current && !stampMode) paintAt(e.clientX, e.clientY, false); }}
     onPointerUp={() => { drawingRef.current = false; if (canvasRef.current && !stampMode) onSaveArt(canvasRef.current.toDataURL('image/png')); }}
    />
    <div style={{ display: 'grid', gap: 6, flex: 1, minWidth: 180 }}>
     <div className="cv-swatch-row">
      {brushColors.map(c => (
       <button key={c} type="button" className="cv-swatch" style={{ width: 22, height: 22, background: c }} aria-pressed={brushColor === c} aria-label={'Brush ' + c} onClick={() => setBrushColor(c)} />
      ))}
     </div>
     <div className="cv-chip-row">
      <button type="button" className="cv-chip" aria-pressed={!stampMode} onClick={() => setStampMode(null)}>🖌 Brush</button>
      {stamps.map(st => (
       <button key={st} type="button" className="cv-chip" aria-pressed={stampMode === st} onClick={() => setStampMode(st)}>{st}</button>
      ))}
      <button type="button" className="cv-chip" aria-pressed={brushSize === 14} onClick={() => setBrushSize(s => (s === 8 ? 14 : 8))}>{brushSize === 8 ? 'Fine' : 'Bold'}</button>
     </div>
     <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" className="cv-chip" onClick={clearCanvas}>Clear</button>
      <button type="button" className="cv-btn-primary" style={{ minHeight: 32, padding: '4px 12px' }} onClick={() => { if (canvasRef.current) onSaveArt(canvasRef.current.toDataURL('image/png')); }}>💾 Hang on Easel</button>
      {!secretFound && <button type="button" className="cv-chip" onClick={onFindSecret}>✨ Sketchbook</button>}
      <button type="button" className="cv-btn-ghost" style={{ minHeight: 32, padding: '4px 10px' }} onClick={onExit}>Exit</button>
     </div>
    </div>
   </div>
  </>}

  {/* 4) Starlight Villa — 6-Key Interactive Holiday Piano */}
  {houseId === 'blue' && <>
   <div className="cv-chip-row" style={{ justifyContent: 'center' }}>
    {song.labels.map((lbl, i) => (
     <button key={i} type="button" className="cv-chip" style={{ minWidth: 56 }} aria-pressed={i === targetNote} onClick={() => onPressKey(i)}>
      {i === targetNote ? '★ ' : ''}{i + 1}: {lbl}
     </button>
    ))}
   </div>
   <div className="cv-shop-actions">
    <span style={{ fontSize: 11.5, color: '#fde68a' }}>
     {freePlay ? 'Free Play Mode · Press 1–6 or tap keys!' : `${song.name} · Note ${Math.min(songStep + 1, song.notes.length)}/${song.notes.length} · Cleared: ${songsWon}`}
    </span>
    <div style={{ display: 'flex', gap: 6 }}>
     <button type="button" className="cv-chip" aria-pressed={freePlay} onClick={onToggleFreePlay}>{freePlay ? '🎶 Guided' : '🎹 Free Play'}</button>
     <button type="button" className="cv-chip" onClick={onNextSong}>Next Song</button>
     {!secretFound && <button type="button" className="cv-chip" onClick={onFindSecret}>✨ Snow Globe</button>}
     <button type="button" className="cv-btn-ghost" onClick={onExit}>Exit</button>
    </div>
   </div>
  </>}

  <small style={{ fontSize: 10, color: '#fecdd3' }}>
   {meta.residentTitle} · Houses Played: {progress.completedHouses.length}/4 · Secrets: {progress.secretsFound.length}/4
  </small>
 </div>;
}
