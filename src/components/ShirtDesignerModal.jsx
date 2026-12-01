import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_CUSTOM_SHIRTS, traceTeddyShirtPath } from '../data/wardrobe.js';
import { playSoftTap } from '../utils/soundFx.js';

const CANVAS_W = 720;
const CANVAS_H = 480;

const SHIRT_BASES = [
  { name: 'Cream', color: '#FFF9F0' },
  { name: 'Blush', color: '#FFDCE6' },
  { name: 'Mint', color: '#D4F3DF' },
  { name: 'Sky', color: '#D5EBFF' },
  { name: 'Butter', color: '#FFF1BE' },
  { name: 'Lavender', color: '#E8DEFF' },
];

const INK_COLORS = [
  { name: 'Strawberry', color: '#EE7B98' },
  { name: 'Peach', color: '#F59E7A' },
  { name: 'Honey', color: '#EAB443' },
  { name: 'Mint', color: '#64B98A' },
  { name: 'Sky', color: '#6CA9E8' },
  { name: 'Lavender', color: '#9D83DE' },
  { name: 'Cocoa', color: '#6A4638' },
  { name: 'White', color: '#FFFFFF' },
];

const BRUSH_SIZES = [
  { id: 's', label: 'S', px: 8, stampScale: 0.78 },
  { id: 'm', label: 'M', px: 16, stampScale: 1.05 },
  { id: 'l', label: 'L', px: 28, stampScale: 1.38 },
];

const STAMPS = [
  { id: 'heart', label: 'Heart', icon: '💗' },
  { id: 'star', label: 'Star', icon: '⭐' },
  { id: 'paw', label: 'Paw', icon: '🐾' },
  { id: 'flower', label: 'Flower', icon: '🌸' },
  { id: 'bow', label: 'Bow', icon: '🎀' },
];

function drawVectorStamp(ctx, stampId, x, y, color, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#5D3E34';
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (stampId === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.bezierCurveTo(-28, 6, -34, -18, -16, -24);
    ctx.bezierCurveTo(-6, -27, 0, -18, 0, -12);
    ctx.bezierCurveTo(0, -18, 6, -27, 16, -24);
    ctx.bezierCurveTo(34, -18, 28, 6, 0, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (stampId === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 28 : 13;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (stampId === 'paw') {
    // Main pad
    ctx.beginPath();
    ctx.ellipse(0, 10, 15, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 4 little toes
    const toes = [
      [-17, -6, -0.35],
      [-6, -15, -0.12],
      [6, -15, 0.12],
      [17, -6, 0.35],
    ];
    for (const [tx, ty, rot] of toes) {
      ctx.beginPath();
      ctx.ellipse(tx, ty, 6.2, 8.2, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (stampId === 'flower') {
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * 14, Math.sin(angle) * 14, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.fillStyle = '#FFE285';
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (stampId === 'bow') {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-18, -20, -32, -10, -28, 6);
    ctx.bezierCurveTo(-24, 20, -8, 14, 0, 4);
    ctx.bezierCurveTo(8, 14, 24, 20, 28, 6);
    ctx.bezierCurveTo(32, -10, 18, -20, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 2, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawTextStamp(ctx, text, x, y, color, scale = 1) {
  const clean = text.trim();
  if (!clean) return;
  ctx.save();
  const fontSize = Math.round(44 * scale);
  ctx.font = `700 ${fontSize}px Fredoka, "SF Pro Rounded", ui-rounded, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(5, Math.round(7 * scale));
  ctx.strokeStyle = color === '#FFFFFF' ? '#6A4638' : '#FFFDF8';
  ctx.strokeText(clean, x, y);
  ctx.fillStyle = color;
  ctx.fillText(clean, x, y);
  ctx.restore();
}

/**
 * Composites shirt base color + ink layer + cozy hand-drawn shirt outline & neckline rib.
 * Used both for live canvas display and transparent PNG export.
 */
function renderCompositeShirt(targetCtx, inkCanvas, baseColor) {
  targetCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // 1. Clipped shirt interior: base fabric + gentle shading + user drawings/stamps
  targetCtx.save();
  traceTeddyShirtPath(targetCtx, CANVAS_W, CANVAS_H);
  targetCtx.clip();

  targetCtx.fillStyle = baseColor;
  targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle cozy top-to-bottom soft fabric warmth gradient
  const grad = targetCtx.createLinearGradient(0, 20, 0, CANVAS_H - 20);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(1, 'rgba(130, 88, 66, 0.12)');
  targetCtx.fillStyle = grad;
  targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // User art layer
  if (inkCanvas) {
    targetCtx.drawImage(inkCanvas, 0, 0);
  }

  // Soft collar rib shading inside neckline
  targetCtx.beginPath();
  targetCtx.moveTo(222, 34);
  targetCtx.quadraticCurveTo(368, 122, 514, 34);
  targetCtx.strokeStyle = 'rgba(94, 62, 50, 0.2)';
  targetCtx.lineWidth = 14;
  targetCtx.lineCap = 'round';
  targetCtx.stroke();

  // Subtle decorative hem dashed stitch
  targetCtx.beginPath();
  targetCtx.moveTo(176, 408);
  targetCtx.quadraticCurveTo(364, 446, 548, 408);
  targetCtx.strokeStyle = 'rgba(94, 62, 50, 0.22)';
  targetCtx.lineWidth = 4;
  targetCtx.setLineDash([10, 10]);
  targetCtx.stroke();
  targetCtx.setLineDash([]);

  targetCtx.restore();

  // 2. Crisp warm cocoa cartoon outline matching bear.png's line weight
  targetCtx.save();
  traceTeddyShirtPath(targetCtx, CANVAS_W, CANVAS_H);
  targetCtx.strokeStyle = '#5B3E34';
  targetCtx.lineWidth = 11;
  targetCtx.lineJoin = 'round';
  targetCtx.lineCap = 'round';
  targetCtx.stroke();
  targetCtx.restore();
}

export default function ShirtDesignerModal({
  isSleeping,
  savedCount,
  onSaveShirt,
  onClose,
}) {
  const displayCanvasRef = useRef(null);
  const inkCanvasRef = useRef(null);
  const undoStackRef = useRef([]);
  const drawingRef = useRef({ active: false, lastX: 0, lastY: 0 });

  const [baseColor, setBaseColor] = useState(SHIRT_BASES[0].color);
  const [inkColor, setInkColor] = useState(INK_COLORS[0].color);
  const [tool, setTool] = useState('brush'); // 'brush' | 'eraser' | 'stamp' | 'text'
  const [sizeId, setSizeId] = useState('m');
  const [selectedStamp, setSelectedStamp] = useState('heart');
  const [stampText, setStampText] = useState('Honey ♡');
  const [designName, setDesignName] = useState(`Honey Tee #${savedCount + 1}`);
  const [canUndo, setCanUndo] = useState(false);

  const currentSize = BRUSH_SIZES.find((b) => b.id === sizeId) || BRUSH_SIZES[1];
  const isAtLimit = savedCount >= MAX_CUSTOM_SHIRTS;

  const redraw = useCallback(
    (overrideBase) => {
      const display = displayCanvasRef.current;
      const ink = inkCanvasRef.current;
      if (!display || !ink) return;
      const ctx = display.getContext('2d');
      renderCompositeShirt(ctx, ink, overrideBase ?? baseColor);
    },
    [baseColor]
  );

  // Initialize offscreen ink canvas once
  useEffect(() => {
    const ink = document.createElement('canvas');
    ink.width = CANVAS_W;
    ink.height = CANVAS_H;
    inkCanvasRef.current = ink;
    redraw(SHIRT_BASES[0].color);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-composite whenever shirt base color changes
  useEffect(() => {
    redraw(baseColor);
  }, [baseColor, redraw]);

  const pushUndoSnapshot = useCallback(() => {
    const ink = inkCanvasRef.current;
    if (!ink) return;
    const ctx = ink.getContext('2d');
    const snap = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    undoStackRef.current = [...undoStackRef.current.slice(-14), snap];
    setCanUndo(true);
  }, []);

  const handleUndo = () => {
    const ink = inkCanvasRef.current;
    if (!ink || undoStackRef.current.length === 0) return;
    const prev = undoStackRef.current.pop();
    const ctx = ink.getContext('2d');
    ctx.putImageData(prev, 0, 0);
    setCanUndo(undoStackRef.current.length > 0);
    redraw();
  };

  const handleClear = () => {
    const ink = inkCanvasRef.current;
    if (!ink) return;
    pushUndoSnapshot();
    const ctx = ink.getContext('2d');
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    redraw();
  };

  const getCanvasPoint = (e) => {
    const canvas = displayCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    const ink = inkCanvasRef.current;
    if (!ink) return;
    const ctx = ink.getContext('2d');
    const pt = getCanvasPoint(e);

    if (tool === 'stamp') {
      pushUndoSnapshot();
      drawVectorStamp(ctx, selectedStamp, pt.x, pt.y, inkColor, currentSize.stampScale);
      playSoftTap();
      redraw();
      return;
    }

    if (tool === 'text') {
      if (!stampText.trim()) return;
      pushUndoSnapshot();
      drawTextStamp(ctx, stampText, pt.x, pt.y, inkColor, currentSize.stampScale);
      playSoftTap();
      redraw();
      return;
    }

    // Brush or Eraser stroke start
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pushUndoSnapshot();
    drawingRef.current = { active: true, lastX: pt.x, lastY: pt.y };

    ctx.save();
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.fillStyle = inkColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, currentSize.px / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    redraw();
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current.active) return;
    if (tool !== 'brush' && tool !== 'eraser') return;
    const ink = inkCanvasRef.current;
    if (!ink) return;
    const ctx = ink.getContext('2d');
    const pt = getCanvasPoint(e);

    ctx.save();
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = currentSize.px;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(drawingRef.current.lastX, drawingRef.current.lastY);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    drawingRef.current.lastX = pt.x;
    drawingRef.current.lastY = pt.y;
    redraw();
  };

  const handlePointerUp = () => {
    drawingRef.current.active = false;
  };

  const handlePlaceCenterText = () => {
    const ink = inkCanvasRef.current;
    if (!ink || !stampText.trim()) return;
    pushUndoSnapshot();
    const ctx = ink.getContext('2d');
    drawTextStamp(ctx, stampText, CANVAS_W * 0.505, CANVAS_H * 0.56, inkColor, currentSize.stampScale);
    redraw();
  };

  const handleSave = () => {
    if (isAtLimit) return;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = CANVAS_W;
    outCanvas.height = CANVAS_H;
    const outCtx = outCanvas.getContext('2d');
    renderCompositeShirt(outCtx, inkCanvasRef.current, baseColor);
    const dataUrl = outCanvas.toDataURL('image/png');
    onSaveShirt({
      name: designName.trim() || `Honey Tee #${savedCount + 1}`,
      baseColor,
      dataUrl,
    });
  };

  const toolHint =
    tool === 'brush'
      ? 'Draw directly on the teddy t-shirt!'
      : tool === 'eraser'
        ? 'Swipe to erase drawings & stamps'
        : tool === 'stamp'
          ? 'Tap anywhere on the shirt to stamp!'
          : 'Tap the shirt to stamp your text (or press Center)';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Design Custom Shirt"
      className={`animate-tray-slide absolute inset-0 z-50 flex flex-col overflow-hidden ${
        isSleeping ? 'bg-[#252144] text-[#F4EEFF]' : 'bg-[#FFF9F2] text-[#5B3E34]'
      }`}
    >
      {/* Top Studio Header */}
      <div
        className={`safe-pt-bar flex shrink-0 items-center justify-between border-b px-3.5 pb-2.5 ${
          isSleeping ? 'border-[#3E376B] bg-[#211D3D]' : 'border-[#F2DBC7] bg-[#FFF5EA]'
        }`}
      >
        <div>
          <h2 className="font-display text-[16px] font-bold leading-tight">
            🎨 DIY Shirt Studio
          </h2>
          <p
            className={`text-[10.5px] font-semibold ${
              isSleeping ? 'text-[#B5AEDF]' : 'text-[#9B7A69]'
            }`}
          >
            {savedCount}/{MAX_CUSTOM_SHIRTS} custom tees saved
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            aria-label="Undo"
            title="Undo"
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border text-sm font-bold transition-transform active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 ${
              isSleeping
                ? 'border-[#544B87] bg-[#363063] text-[#EFEAFF]'
                : 'border-[#EED2BC] bg-white text-[#7A5748]'
            }`}
          >
            ↩
          </button>
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear canvas"
            title="Clear drawing"
            className={`flex h-8 cursor-pointer items-center justify-center rounded-xl border px-2 text-[11px] font-bold transition-transform active:scale-90 ${
              isSleeping
                ? 'border-[#544B87] bg-[#363063] text-[#EFEAFF]'
                : 'border-[#EED2BC] bg-white text-[#7A5748]'
            }`}
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shirt designer"
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-xs font-bold transition-transform active:scale-90 ${
              isSleeping ? 'bg-[#3F3870] text-[#E6E2FF]' : 'bg-[#F6E4D4] text-[#7D5A4B]'
            }`}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main Scroll-Free Studio Body */}
      <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto px-3.5 py-2.5">
        {/* 1. Shirt Base Color Swatches */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-bold ${
              isSleeping ? 'text-[#C6C0EF]' : 'text-[#8C6A58]'
            }`}
          >
            Tee Color
          </span>
          <div className="flex items-center gap-1.5">
            {SHIRT_BASES.map((swatch) => (
              <button
                key={swatch.name}
                type="button"
                onClick={() => setBaseColor(swatch.color)}
                aria-label={`Shirt color ${swatch.name}`}
                title={swatch.name}
                className={`h-6 w-6 cursor-pointer rounded-full border-2 transition-transform active:scale-90 ${
                  baseColor === swatch.color
                    ? 'scale-110 border-[#E57D9A] ring-2 ring-[#F8B7C9]/70'
                    : 'border-[#D9C2B0]'
                }`}
                style={{ backgroundColor: swatch.color }}
              />
            ))}
          </div>
        </div>

        {/* 2. Touch-Friendly Teddy T-Shirt HTML5 Canvas */}
        <div className="my-2 flex flex-col items-center">
          <div
            className={`relative w-full max-w-[332px] overflow-hidden rounded-[24px] border-2 p-2 shadow-inner ${
              isSleeping
                ? 'border-[#4D457E] bg-[#302A58]'
                : 'border-[#F1D8C3] bg-[#FBF2E6]'
            }`}
            style={{
              backgroundImage: isSleeping
                ? 'radial-gradient(rgba(167,178,245,0.16) 1.2px, transparent 1.2px)'
                : 'radial-gradient(rgba(211,168,139,0.28) 1.2px, transparent 1.2px)',
              backgroundSize: '14px 14px',
            }}
          >
            <canvas
              ref={displayCanvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="block aspect-[3/2] w-full cursor-crosshair touch-none select-none"
            />
          </div>
          <p
            className={`mt-1 text-center text-[10.5px] font-semibold ${
              isSleeping ? 'text-[#B5AEDF]' : 'text-[#9B7A69]'
            }`}
          >
            {toolHint}
          </p>
        </div>

        {/* 3. Tool Selector Row */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: 'brush', icon: '✏️', label: 'Brush' },
            { id: 'eraser', icon: '🧽', label: 'Eraser' },
            { id: 'stamp', icon: '✨', label: 'Stamps' },
            { id: 'text', icon: '🔤', label: 'Text' },
          ].map((t) => {
            const active = tool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTool(t.id)}
                className={`font-display flex cursor-pointer items-center justify-center gap-1 rounded-2xl border-2 py-1.5 text-[11.5px] font-bold transition-all active:scale-95 ${
                  active
                    ? isSleeping
                      ? 'border-[#9DA9F8] bg-[#494184] text-[#FFF6D6]'
                      : 'border-[#F0A8BC] bg-[#FFE6EE] text-[#8B3E56]'
                    : isSleeping
                      ? 'border-[#443C72] bg-[#322C5B] text-[#C6C0F0]'
                      : 'border-[#F0DAC7] bg-white text-[#7E5D4E]'
                }`}
              >
                <span aria-hidden="true">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* 4. Contextual Options Panel */}
        <div
          className={`mt-2 space-y-2 rounded-2xl border p-2.5 ${
            isSleeping
              ? 'border-[#4B437C] bg-[#2E2955]'
              : 'border-[#F1DBCA] bg-white/90'
          }`}
        >
          {/* Stamp picker when Stamps mode active */}
          {tool === 'stamp' && (
            <div className="grid grid-cols-5 gap-1.5">
              {STAMPS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedStamp(s.id)}
                  className={`flex cursor-pointer flex-col items-center rounded-xl border py-1 text-[10px] font-bold transition-transform active:scale-95 ${
                    selectedStamp === s.id
                      ? isSleeping
                        ? 'border-[#9FAEF8] bg-[#463E80] text-white'
                        : 'border-[#F2A6B8] bg-[#FFF0F4] text-[#8E435A]'
                      : isSleeping
                        ? 'border-transparent bg-[#373163] text-[#C3BCEE]'
                        : 'border-transparent bg-[#FAF2E8] text-[#8A6858]'
                  }`}
                >
                  <span className="text-[16px] leading-none">{s.icon}</span>
                  <span className="mt-0.5">{s.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Text Stamp Input when Text mode active */}
          {tool === 'text' && (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={stampText}
                maxLength={14}
                onChange={(e) => setStampText(e.target.value)}
                placeholder="Type cute text..."
                aria-label="Stamp text"
                className={`min-w-0 flex-1 rounded-xl border px-2.5 py-1.5 text-[12.5px] font-bold focus:outline-none ${
                  isSleeping
                    ? 'border-[#5B5294] bg-[#241F45] text-[#F8F5FF]'
                    : 'border-[#EBD1BE] bg-[#FFFBF6] text-[#5B3E34]'
                }`}
              />
              <button
                type="button"
                onClick={handlePlaceCenterText}
                className={`font-display shrink-0 cursor-pointer rounded-xl px-2.5 py-1.5 text-[11.5px] font-bold transition-transform active:scale-95 ${
                  isSleeping
                    ? 'bg-[#5A4E99] text-[#FFF5D4]'
                    : 'bg-[#F8B6C8] text-[#6E3045]'
                }`}
              >
                Stamp Center
              </button>
            </div>
          )}

          {/* Size Toggle + Pastel Ink Palette */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {BRUSH_SIZES.map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setSizeId(sz.id)}
                  aria-label={`Size ${sz.label}`}
                  className={`font-display flex h-7 w-7 cursor-pointer items-center justify-center rounded-xl border text-[11px] font-bold transition-transform active:scale-90 ${
                    sizeId === sz.id
                      ? isSleeping
                        ? 'border-[#A2B0F9] bg-[#4C438A] text-white'
                        : 'border-[#EE9FB4] bg-[#FFE4EC] text-[#8E435A]'
                      : isSleeping
                        ? 'border-[#4A427B] bg-[#363063] text-[#C2BBEA]'
                        : 'border-[#EFD9C6] bg-[#FFF9F2] text-[#8B6857]'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>

            {tool !== 'eraser' && (
              <div className="flex items-center gap-1">
                {INK_COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setInkColor(c.color)}
                    aria-label={`Ink color ${c.name}`}
                    title={c.name}
                    className={`h-6 w-6 cursor-pointer rounded-full border-2 transition-transform active:scale-90 ${
                      inkColor === c.color
                        ? 'scale-110 border-[#5B3E34] ring-2 ring-[#F6A9BE]'
                        : 'border-[#D9C4B4]'
                    }`}
                    style={{ backgroundColor: c.color }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Save & Wear Footer */}
      <div
        className={`safe-pb-dock shrink-0 border-t px-3.5 pt-2.5 ${
          isSleeping ? 'border-[#3E376B] bg-[#211D3D]' : 'border-[#F2DBC7] bg-[#FFF5EA]'
        }`}
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={designName}
            maxLength={18}
            onChange={(e) => setDesignName(e.target.value)}
            aria-label="Shirt design name"
            placeholder="Shirt name..."
            className={`min-w-0 flex-1 rounded-2xl border-2 px-3 py-2 text-[12.5px] font-bold focus:outline-none ${
              isSleeping
                ? 'border-[#544B87] bg-[#302A58] text-[#F8F5FF]'
                : 'border-[#EED2BC] bg-white text-[#5B3E34]'
            }`}
          />
          <button
            type="button"
            disabled={isAtLimit}
            onClick={handleSave}
            className={`font-display shrink-0 cursor-pointer rounded-2xl border-2 px-4 py-2 text-[13px] font-bold transition-all active:translate-y-[2px] disabled:cursor-not-allowed disabled:opacity-50 ${
              isSleeping
                ? 'border-[#8D9FF4] bg-[#55509C] text-[#FFF8DA] shadow-[0_3px_0_#312D63] active:shadow-none'
                : 'border-[#EC9EB4] bg-[#FFB8CB] text-[#692B40] shadow-[0_3px_0_#DE89A1] active:shadow-none'
            }`}
          >
            {isAtLimit ? 'Max 5 Saved' : 'Save & Wear 🧸'}
          </button>
        </div>
        {isAtLimit && (
          <p className="mt-1 text-center text-[10.5px] font-bold text-[#E16B82]">
            5/5 custom tees saved — delete one in the DIY tab to save a new design!
          </p>
        )}
      </div>
    </div>
  );
}
