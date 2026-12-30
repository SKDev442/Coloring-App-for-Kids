import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DRAWINGS } from './data/drawings';
import { loadSavedDrawings } from './utils/storage';

const PALETTE_DOTS = ['#ef4444', '#facc15', '#4ade80', '#38bdf8', '#8b5cf6', '#ec4899'];

export default function Home() {
  const navigate = useNavigate();
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    const saved = loadSavedDrawings() || {};
    const count = Object.values(saved).filter(
      (item) =>
        Boolean(item?.pngDataUrl) ||
        Object.keys(item?.fills || {}).length > 0 ||
        (item?.strokes || []).length > 0
    ).length;
    setSavedCount(count);
  }, []);

  const previewDrawing = DRAWINGS[1] || DRAWINGS[0];
  const previewRegions = previewDrawing?.regions || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-cyan-100 text-sky-950 font-sans overflow-x-hidden">
      {/* Decorative soft clay blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-sky-200/60 blur-2xl" />
        <div className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-cyan-200/55 blur-2xl" />
        <div className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-blue-200/45 blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10 flex flex-col gap-12 sm:gap-16">
        {/* Clay Header */}
        <header className="flex items-center justify-between gap-2 rounded-2xl sm:rounded-[2rem] bg-white/80 px-3 sm:px-7 py-2.5 sm:py-3.5 shadow-[10px_10px_24px_rgba(14,165,233,0.14),-8px_-8px_20px_rgba(255,255,255,0.95),inset_2px_2px_6px_rgba(255,255,255,0.9)] backdrop-blur-sm">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl sm:rounded-2xl bg-gradient-to-br from-sky-400 to-blue-500 shadow-[4px_4px_10px_rgba(14,165,233,0.35),inset_2px_2px_5px_rgba(255,255,255,0.45)] flex items-center justify-center">
              <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-white/95 shadow-inner" />
            </div>
            <span className="text-base sm:text-2xl font-extrabold tracking-tight text-sky-950 truncate">
              ColorPlay
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={() => navigate('/about')}
              className="px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-white text-sky-900 font-bold text-xs sm:text-sm shadow-[4px_4px_10px_rgba(14,165,233,0.14),-3px_-3px_8px_rgba(255,255,255,0.95)] hover:bg-sky-50 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              About
            </button>

            <button
              onClick={() => navigate('/gallery')}
              className="px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-sky-50 text-sky-900 font-bold text-xs sm:text-sm shadow-[4px_4px_10px_rgba(14,165,233,0.16),-3px_-3px_8px_rgba(255,255,255,0.95)] hover:bg-white active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <span className="sm:hidden">Gallery</span>
              <span className="hidden sm:inline">Open Gallery</span>
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <main className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* Left Copy */}
          <div className="flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/85 text-sky-700 text-xs sm:text-sm font-bold shadow-[5px_5px_14px_rgba(14,165,233,0.14),-4px_-4px_10px_rgba(255,255,255,0.95)]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              {savedCount > 0
                ? `${savedCount} saved drawing${savedCount > 1 ? 's' : ''} ready in your Gallery`
                : 'Kid-Friendly Coloring Studio'}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight text-sky-950">
              Paint, fill &amp; save your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-cyan-500">
                favorite art
              </span>
            </h1>

            <p className="text-base sm:text-lg text-sky-800/85 leading-relaxed max-w-lg">
              Choose a crisp black-and-white outline, drag your finger with a smooth brush or tap to fill shapes, and keep every masterpiece saved right in your browser.
            </p>

            {/* Palette Preview Pills */}
            <div className="flex items-center gap-2.5 p-2.5 rounded-full bg-white/80 shadow-[6px_6px_14px_rgba(14,165,233,0.14),-5px_-5px_12px_rgba(255,255,255,0.95),inset_2px_2px_4px_rgba(255,255,255,0.9)]">
              {PALETTE_DOTS.map((color) => (
                <span
                  key={color}
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full shadow-[inset_2px_2px_4px_rgba(255,255,255,0.5),2px_3px_6px_rgba(15,23,42,0.15)]"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/gallery')}
                className="px-8 py-4 rounded-[1.75rem] bg-gradient-to-br from-sky-400 to-blue-500 text-white font-extrabold text-base sm:text-lg shadow-[10px_12px_24px_rgba(14,165,233,0.38),-4px_-4px_12px_rgba(255,255,255,0.8),inset_3px_3px_8px_rgba(255,255,255,0.45)] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
              >
                Start Coloring →
              </button>
            </div>
          </div>

          {/* Right Claymorphic Showcase Card */}
          <div className="flex justify-center lg:justify-end">
            <div className="w-full max-w-sm rounded-[2rem] bg-white/85 p-5 sm:p-6 shadow-[18px_20px_40px_rgba(14,165,233,0.2),-14px_-14px_32px_rgba(255,255,255,0.98),inset_4px_4px_10px_rgba(255,255,255,0.95)]">
              <div className="rounded-[1.5rem] bg-sky-50 p-3 shadow-[inset_4px_4px_10px_rgba(14,165,233,0.14),inset_-4px_-4px_10px_rgba(255,255,255,0.9)]">
                {previewDrawing?.image ? (
                  <img
                    src={previewDrawing.image}
                    alt={previewDrawing.title || 'Coloring preview'}
                    className="w-full aspect-[3/4] object-contain block bg-white rounded-[1rem]"
                  />
                ) : (
                  <svg
                    viewBox={previewDrawing?.viewBox || '0 0 240 320'}
                    preserveAspectRatio="xMidYMid slice"
                    className="w-full aspect-[3/4] block bg-white rounded-[1rem]"
                  >
                    {previewRegions.map((region) => (
                      <path
                        key={region.id}
                        d={region.d}
                        fill="#ffffff"
                        stroke="#0f172a"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                    ))}
                  </svg>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* Feature Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Freehand Brush',
              desc: 'Smooth touch painting built for fingers and mice, with adjustable brush sizes and zero scrolling.',
            },
            {
              title: 'One-Tap Fill',
              desc: 'Switch to Fill mode anytime to color entire regions in a single tap with vibrant palettes.',
            },
            {
              title: 'Saved Progress',
              desc: 'Save drawings directly to your device and preview your updated artwork inside the Gallery.',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-[2.25rem] bg-white/85 p-6 shadow-[12px_12px_26px_rgba(14,165,233,0.14),-10px_-10px_22px_rgba(255,255,255,0.96),inset_3px_3px_8px_rgba(255,255,255,0.9)]"
            >
              <h2 className="text-lg font-extrabold text-sky-950 mb-1.5">
                {card.title}
              </h2>
              <p className="text-sm text-sky-800/80 leading-relaxed">
                {card.desc}
              </p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}