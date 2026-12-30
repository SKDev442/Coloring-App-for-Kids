import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loadSavedDrawings, saveDrawingState } from './utils/storage';

const PALETTE = [
  '#0f172a',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#38bdf8',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#a16207',
  '#ffffff',
];

function hexToRgba(hex) {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
      255,
    ];
  }
  const num = parseInt(clean.padEnd(6, '0').slice(0, 6), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 255];
}

function isOutlinePixel(lineData, idx, threshold = 110) {
  const alpha = lineData[idx + 3];
  if (alpha < 40) return false;
  // Dark outline check (works for black/dark-gray line art on transparent or white)
  const luminance =
    0.299 * lineData[idx] + 0.587 * lineData[idx + 1] + 0.114 * lineData[idx + 2];
  return luminance < threshold;
}

function floodFillOnPaintLayer(paintCtx, lineCtx, startX, startY, fillHex, tolerance = 42) {
  const { width, height } = paintCtx.canvas;
  const x0 = Math.floor(startX);
  const y0 = Math.floor(startY);
  if (x0 < 0 || x0 >= width || y0 < 0 || y0 >= height) return false;

  const paintImg = paintCtx.getImageData(0, 0, width, height);
  const paintData = paintImg.data;

  let lineData = null;
  try {
    lineData = lineCtx.getImageData(0, 0, width, height).data;
  } catch {
    lineData = null;
  }

  const startIdx = (y0 * width + x0) * 4;
  if (lineData && isOutlinePixel(lineData, startIdx)) {
    return false; // Clicked directly on an outline
  }

  const target = [
    paintData[startIdx],
    paintData[startIdx + 1],
    paintData[startIdx + 2],
    paintData[startIdx + 3],
  ];
  const [r, g, b, a] = hexToRgba(fillHex);

  if (
    Math.abs(target[0] - r) <= 2 &&
    Math.abs(target[1] - g) <= 2 &&
    Math.abs(target[2] - b) <= 2 &&
    Math.abs(target[3] - a) <= 2
  ) {
    return false;
  }

  const matchesTarget = (idx) =>
    Math.abs(paintData[idx] - target[0]) <= tolerance &&
    Math.abs(paintData[idx + 1] - target[1]) <= tolerance &&
    Math.abs(paintData[idx + 2] - target[2]) <= tolerance &&
    Math.abs(paintData[idx + 3] - target[3]) <= tolerance;

  const visited = new Uint8Array(width * height);
  const stack = [x0, y0];
  let changed = false;

  while (stack.length > 0) {
    const y = stack.pop();
    const x = stack.pop();
    if (x < 0 || x >= width || y < 0 || y >= height) continue;

    const pixelPos = y * width + x;
    if (visited[pixelPos]) continue;
    visited[pixelPos] = 1;

    const idx = pixelPos * 4;
    if (lineData && isOutlinePixel(lineData, idx)) continue;
    if (!matchesTarget(idx)) continue;

    paintData[idx] = r;
    paintData[idx + 1] = g;
    paintData[idx + 2] = b;
    paintData[idx + 3] = a;
    changed = true;

    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }

  if (changed) {
    paintCtx.putImageData(paintImg, 0, 0);
  }
  return changed;
}

export default function Canvas() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const drawing = state?.drawing;

  const paintCanvasRef = useRef(null);
  const lineCanvasRef = useRef(null);
  const historyRef = useRef([]);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef(null);
  const lineLoadedRef = useRef(false);

  const [mode, setMode] = useState('fill'); // 'fill' | 'brush' | 'eraser'
  const [color, setColor] = useState('#38bdf8');
  const [brushSize, setBrushSize] = useState(14);
  const [canUndo, setCanUndo] = useState(false);
  const [saveWarning, setSaveWarning] = useState('');

  const width = drawing?.width || 600;
  const height = drawing?.height || 600;

  const syncUndoState = () => {
    setCanUndo(historyRef.current.length > 1);
  };

  const pushSnapshot = () => {
    const canvas = paintCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 25) historyRef.current.shift();
    syncUndoState();
  };

  const persist = useCallback(() => {
    const canvas = paintCanvasRef.current;
    if (!canvas || !drawing?.id) return;
    try {
      const all = loadSavedDrawings() || {};
      // Save at a slightly smaller scale if large to avoid localStorage quota errors
      const thumb = document.createElement('canvas');
      const maxDim = 420;
      const scale = Math.min(1, maxDim / Math.max(width, height));
      thumb.width = Math.round(width * scale);
      thumb.height = Math.round(height * scale);
      const tCtx = thumb.getContext('2d');
      tCtx.drawImage(canvas, 0, 0, thumb.width, thumb.height);

      saveDrawingState(drawing.id, {
        ...(all[drawing.id] || {}),
        pngDataUrl: thumb.toDataURL('image/jpeg', 0.82),
        updatedAt: Date.now(),
      });
      setSaveWarning('');
    } catch {
      setSaveWarning('Storage full — Export PNG to keep this copy.');
    }
  }, [drawing?.id, width, height]);

  useEffect(() => {
    if (!drawing) return;
    const paintCanvas = paintCanvasRef.current;
    const lineCanvas = lineCanvasRef.current;
    if (!paintCanvas || !lineCanvas) return;

    const pCtx = paintCanvas.getContext('2d', { willReadFrequently: true });
    const lCtx = lineCanvas.getContext('2d', { willReadFrequently: true });

    let cancelled = false;

    // Reset paint layer to white
    pCtx.save();
    pCtx.globalCompositeOperation = 'source-over';
    pCtx.fillStyle = '#ffffff';
    pCtx.fillRect(0, 0, width, height);
    pCtx.restore();

    const finishInit = () => {
      if (cancelled) return;
      historyRef.current = [pCtx.getImageData(0, 0, width, height)];
      syncUndoState();
    };

    const saved = loadSavedDrawings()?.[drawing.id]?.pngDataUrl;
    if (saved) {
      const savedImg = new Image();
      savedImg.onload = () => {
        if (cancelled) return;
        pCtx.drawImage(savedImg, 0, 0, width, height);
        finishInit();
      };
      savedImg.onerror = finishInit;
      savedImg.src = saved;
    } else {
      finishInit();
    }

    // Load outline layer
    lCtx.clearRect(0, 0, width, height);
    lineLoadedRef.current = false;

    if (drawing.image) {
      const outlineImg = new Image();
      if (!drawing.image.startsWith('data:') && !drawing.image.startsWith('/')) {
        outlineImg.crossOrigin = 'anonymous';
      }
      outlineImg.onload = () => {
        if (cancelled) return;
        lCtx.clearRect(0, 0, width, height);
        lCtx.drawImage(outlineImg, 0, 0, width, height);
        lineLoadedRef.current = true;
      };
      outlineImg.onerror = () => {
        lineLoadedRef.current = false;
      };
      outlineImg.src = drawing.image;
    } else if (Array.isArray(drawing.regions)) {
      const svgParts = drawing.regions
        .map(
          (r) =>
            `<path d="${r.d}" fill="none" stroke="#0f172a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />`
        )
        .join('');
      const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${drawing.viewBox || '0 0 240 320'}" width="${width}" height="${height}">${svgParts}</svg>`;
      const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const svgImg = new Image();
      svgImg.onload = () => {
        if (cancelled) return;
        lCtx.clearRect(0, 0, width, height);
        lCtx.drawImage(svgImg, 0, 0, width, height);
        lineLoadedRef.current = true;
        URL.revokeObjectURL(url);
      };
      svgImg.src = url;
    }

    return () => {
      cancelled = true;
    };
  }, [drawing, width, height]);

  const getCoords = (e) => {
    const rect = paintCanvasRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * width,
      y: ((e.clientY - rect.top) / rect.height) * height,
    };
  };

  const handlePointerDown = (e) => {
    const paintCanvas = paintCanvasRef.current;
    const lineCanvas = lineCanvasRef.current;
    if (!paintCanvas || !lineCanvas) return;

    paintCanvas.setPointerCapture?.(e.pointerId);

    const pCtx = paintCanvas.getContext('2d', { willReadFrequently: true });
    const lCtx = lineCanvas.getContext('2d', { willReadFrequently: true });
    const pt = getCoords(e);

    pushSnapshot();

    if (mode === 'fill') {
      const didFill = floodFillOnPaintLayer(pCtx, lCtx, pt.x, pt.y, color);
      if (!didFill) {
        historyRef.current.pop();
        syncUndoState();
        return;
      }
      persist();
      return;
    }

    isDrawingRef.current = true;
    lastPtRef.current = pt;

    pCtx.save();
    pCtx.lineCap = 'round';
    pCtx.lineJoin = 'round';
    pCtx.lineWidth = brushSize;
    pCtx.strokeStyle = mode === 'eraser' ? '#ffffff' : color;
    pCtx.fillStyle = mode === 'eraser' ? '#ffffff' : color;
    pCtx.beginPath();
    pCtx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.restore();
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || (mode !== 'brush' && mode !== 'eraser')) return;
    const pCtx = paintCanvasRef.current.getContext('2d', { willReadFrequently: true });
    const pt = getCoords(e);
    const prev = lastPtRef.current || pt;

    pCtx.save();
    pCtx.lineCap = 'round';
    pCtx.lineJoin = 'round';
    pCtx.lineWidth = brushSize;
    pCtx.strokeStyle = mode === 'eraser' ? '#ffffff' : color;
    pCtx.beginPath();
    pCtx.moveTo(prev.x, prev.y);
    pCtx.lineTo(pt.x, pt.y);
    pCtx.stroke();
    pCtx.restore();

    lastPtRef.current = pt;
  };

  const finishStroke = (e) => {
    const paintCanvas = paintCanvasRef.current;
    if (paintCanvas?.hasPointerCapture?.(e?.pointerId)) {
      paintCanvas.releasePointerCapture(e.pointerId);
    }
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPtRef.current = null;
    persist();
  };

  const handleUndo = () => {
    const canvas = paintCanvasRef.current;
    if (!canvas || historyRef.current.length <= 1) return;
    historyRef.current.pop();
    const prev = historyRef.current[historyRef.current.length - 1];
    canvas.getContext('2d', { willReadFrequently: true }).putImageData(prev, 0, 0);
    syncUndoState();
    persist();
  };

  const handleClear = () => {
    const canvas = paintCanvasRef.current;
    if (!canvas) return;
    pushSnapshot();
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    persist();
  };

  const handleExportPng = () => {
    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d');
    ctx.drawImage(paintCanvasRef.current, 0, 0);
    ctx.drawImage(lineCanvasRef.current, 0, 0);

    try {
      const link = document.createElement('a');
      link.download = `${drawing?.id || 'coloring'}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
    } catch {
      setSaveWarning('Could not export PNG due to browser image security limits.');
    }
  };

  if (!drawing) {
    return (
      <div className="min-h-screen bg-sky-100 flex flex-col items-center justify-center gap-4 p-6 text-sky-950">
        <p className="text-lg font-extrabold">No drawing selected.</p>
        <button
          onClick={() => navigate('/gallery')}
          className="px-5 py-2.5 rounded-2xl bg-sky-500 text-white font-bold shadow cursor-pointer"
        >
          Back to Gallery
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-cyan-100 p-3 sm:p-5 flex flex-col items-center gap-3 sm:gap-4 text-sky-950">
      {/* 1. Toolbar */}
      <div className="w-full max-w-[780px] rounded-[2rem] bg-white/85 px-4 py-3 shadow-[10px_10px_24px_rgba(14,165,233,0.14),-8px_-8px_20px_rgba(255,255,255,0.95)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigate('/gallery')}
            className="px-3.5 py-2 rounded-xl bg-sky-50 font-bold text-xs sm:text-sm hover:bg-white cursor-pointer"
          >
            ← Gallery
          </button>
          <button
            onClick={() => setMode('fill')}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm cursor-pointer ${
              mode === 'fill' ? 'bg-sky-500 text-white' : 'bg-white text-sky-900'
            }`}
          >
            Tap Fill
          </button>
          <button
            onClick={() => setMode('brush')}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm cursor-pointer ${
              mode === 'brush' ? 'bg-sky-500 text-white' : 'bg-white text-sky-900'
            }`}
          >
            Brush
          </button>
          <button
            onClick={() => setMode('eraser')}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm cursor-pointer ${
              mode === 'eraser' ? 'bg-sky-500 text-white' : 'bg-white text-sky-900'
            }`}
          >
            Eraser
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="px-3 py-2 rounded-xl bg-white font-bold text-xs sm:text-sm disabled:opacity-40 cursor-pointer"
          >
            Undo
          </button>
          <button
            onClick={handleClear}
            className="px-3 py-2 rounded-xl bg-white font-bold text-xs sm:text-sm hover:bg-rose-50 text-rose-700 cursor-pointer"
          >
            Clear
          </button>
          <button
            onClick={handleExportPng}
            className="px-3.5 py-2 rounded-xl bg-sky-600 text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            Export PNG
          </button>
        </div>
      </div>

      {saveWarning && (
        <p className="text-xs font-bold text-amber-800 bg-amber-100 px-4 py-2 rounded-xl">
          {saveWarning}
        </p>
      )}

      {/* 2. Dual-Layer Canvas */}
      <div
        className="relative w-full max-w-[550px] h-120 max-h-[68vh] rounded-[2rem] overflow-hidden bg-white shadow-[16px_18px_36px_rgba(14,165,233,0.18),-10px_-10px_24px_rgba(255,255,255,0.98)] touch-none"
      >
        <canvas
          ref={paintCanvasRef}
          width={width}
          height={height}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="absolute inset-0 w-full h-full block cursor-crosshair"
        />
        <canvas
          ref={lineCanvasRef}
          width={width}
          height={height}
          className="absolute inset-0 w-full h-full block pointer-events-none"
        />
      </div>

      {/* 3. Palette & Size (Bottom) */}
      <div className="w-full max-w-[780px] rounded-[1.75rem] bg-white/80 px-4 py-2.5 mt-8 shadow-[8px_8px_20px_rgba(14,165,233,0.12),-6px_-6px_16px_rgba(255,255,255,0.95)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {PALETTE.map((swatch) => (
            <button
              key={swatch}
              onClick={() => {
                setColor(swatch);
                if (mode === 'eraser') setMode('fill');
              }}
              aria-label={`Select color ${swatch}`}
              style={{ backgroundColor: swatch }}
              className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                color.toLowerCase() === swatch.toLowerCase() && mode !== 'eraser'
                  ? 'scale-110 border-sky-900 ring-2 ring-sky-300'
                  : 'border-slate-300'
              }`}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-8 h-8 rounded-lg cursor-pointer bg-transparent"
          />
        </div>

        {(mode === 'brush' || mode === 'eraser') && (
          <label className="flex items-center gap-2 text-xs font-bold text-sky-900">
            Size
            <input
              type="range"
              min="4"
              max="36"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
            />
          </label>
        )}
      </div>
    </div>
  );
}