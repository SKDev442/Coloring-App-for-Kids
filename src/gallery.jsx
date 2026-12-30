import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES, DRAWINGS } from './data/drawings';
import { loadSavedDrawings } from './utils/storage';

export default function Gallery() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [savedMap, setSavedMap] = useState({});
  const [brokenIds, setBrokenIds] = useState({});

  useEffect(() => {
    setSavedMap(loadSavedDrawings() || {});
  }, []);

  const categories = useMemo(() => {
    if (Array.isArray(CATEGORIES) && CATEGORIES.length > 0) return CATEGORIES;
    const derived = Array.from(new Set(DRAWINGS.map((d) => d.category).filter(Boolean)));
    return ['All', ...derived];
  }, []);

  const filteredDrawings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DRAWINGS.filter((drawing) => {
      const matchesCategory =
        selectedCategory === 'All' || drawing.category === selectedCategory;
      const matchesQuery =
        !q ||
        drawing.title?.toLowerCase().includes(q) ||
        drawing.category?.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, query]);

  const isDrawingSaved = (id) => {
    const item = savedMap[id];
    if (!item) return false;
    return (
      Boolean(item.pngDataUrl) ||
      Object.keys(item.fills || {}).length > 0 ||
      (item.strokes || []).length > 0
    );
  };

  const savedCount = DRAWINGS.filter((d) => isDrawingSaved(d.id)).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-cyan-100 text-sky-950 font-sans overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-sky-200/60 blur-2xl" />
        <div className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-cyan-200/55 blur-2xl" />
        <div className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-blue-200/45 blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-8 py-5 sm:py-9 flex flex-col gap-6 sm:gap-8">
        <header className="flex items-center justify-between gap-2 rounded-2xl sm:rounded-[2rem] bg-white/85 px-3 sm:px-7 py-2.5 sm:py-3.5 shadow-[10px_10px_24px_rgba(14,165,233,0.14),-8px_-8px_20px_rgba(255,255,255,0.95),inset_2px_2px_6px_rgba(255,255,255,0.9)] backdrop-blur-sm">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => navigate('/')}
              className="px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-sky-50 text-sky-900 font-bold text-xs sm:text-sm shadow-[4px_4px_10px_rgba(14,165,233,0.14),-3px_-3px_8px_rgba(255,255,255,0.95)] hover:bg-white active:scale-95 transition-all cursor-pointer shrink-0"
            >
              ← Home
            </button>
            <h1 className="text-base sm:text-2xl font-extrabold tracking-tight text-sky-950 truncate">
              Gallery
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-extrabold shadow-inner">
              {savedCount}/{DRAWINGS.length} Saved
            </span>
            <button
              onClick={() => navigate('/about')}
              className="px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-white text-sky-900 font-bold text-xs sm:text-sm shadow-[4px_4px_10px_rgba(14,165,233,0.14),-3px_-3px_8px_rgba(255,255,255,0.95)] hover:bg-sky-50 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              About
            </button>
          </div>
        </header>

        <section className="rounded-[2rem] bg-white/80 p-4 sm:p-5 shadow-[12px_12px_26px_rgba(14,165,233,0.13),-10px_-10px_22px_rgba(255,255,255,0.96),inset_2px_2px_6px_rgba(255,255,255,0.9)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-[5px_6px_14px_rgba(14,165,233,0.32),inset_2px_2px_5px_rgba(255,255,255,0.4)]'
                      : 'bg-sky-50 text-sky-900 shadow-[4px_4px_10px_rgba(14,165,233,0.12),-3px_-3px_8px_rgba(255,255,255,0.95)] hover:bg-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search drawings..."
            className="w-full md:w-64 px-4 py-2.5 rounded-2xl bg-sky-50/90 text-sm font-semibold text-sky-950 placeholder:text-sky-400 shadow-[inset_3px_3px_8px_rgba(14,165,233,0.14),inset_-3px_-3px_8px_rgba(255,255,255,0.95)] focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </section>

        {filteredDrawings.length === 0 ? (
          <div className="rounded-[2.25rem] bg-white/85 p-10 text-center shadow-[12px_12px_26px_rgba(14,165,233,0.14),-10px_-10px_22px_rgba(255,255,255,0.96)]">
            <p className="text-lg font-extrabold text-sky-950">No drawings found</p>
            <p className="text-sm text-sky-700 mt-1">
              Try clearing your search or switching back to All.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDrawings.map((drawing) => {
              const savedItem = savedMap[drawing.id];
              const isSaved = isDrawingSaved(drawing.id);
              const fills = savedItem?.fills || {};
              const strokes = savedItem?.strokes || [];
              const isBroken = Boolean(brokenIds[drawing.id]);

              return (
                <article
                  key={drawing.id}
                  onClick={() => navigate('/canvas', { state: { drawing } })}
                  className="group rounded-[2.25rem] bg-white/85 p-4 sm:p-5 shadow-[14px_16px_32px_rgba(14,165,233,0.16),-10px_-10px_24px_rgba(255,255,255,0.98),inset_3px_3px_8px_rgba(255,255,255,0.92)] hover:-translate-y-1 transition-all cursor-pointer flex flex-col gap-4"
                >
                  <div className="relative rounded-[1.75rem] bg-sky-50 p-2.5 shadow-[inset_4px_4px_10px_rgba(14,165,233,0.14),inset_-4px_-4px_10px_rgba(255,255,255,0.92)] overflow-hidden">
                    {drawing.image ? (
                      <div className="relative w-full h-56 sm:h-64 rounded-[1.25rem] bg-white overflow-hidden flex items-center justify-center">
                        {savedItem?.pngDataUrl && (
                          <img
                            src={savedItem.pngDataUrl}
                            alt={`${drawing.title} progress`}
                            className="absolute inset-0 w-full h-full object-contain"
                          />
                        )}
                        {!isBroken ? (
                          <img
                            src={drawing.image}
                            alt={drawing.title}
                            onError={() =>
                              setBrokenIds((prev) => ({ ...prev, [drawing.id]: true }))
                            }
                            className="relative w-full h-full object-contain mix-blend-multiply"
                          />
                        ) : (
                          <span className="text-xs font-bold text-sky-500">
                            Missing image: {drawing.image}
                          </span>
                        )}
                      </div>
                    ) : (
                      <svg
                        viewBox={drawing.viewBox || '0 0 240 320'}
                        preserveAspectRatio="xMidYMid slice"
                        className="w-full h-56 sm:h-64 block rounded-[1.25rem] bg-white"
                      >
                        {(drawing.regions || []).map((region) => (
                          <path
                            key={region.id}
                            d={region.d}
                            fill={fills[region.id] || '#ffffff'}
                            stroke="#0f172a"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                          />
                        ))}
                        {strokes.map((stroke, idx) => (
                          <path
                            key={idx}
                            d={stroke.d}
                            fill="none"
                            stroke={stroke.color}
                            strokeWidth={stroke.width || 10}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ))}
                      </svg>
                    )}

                    {isSaved && (
                      <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-extrabold shadow-[0_4px_10px_rgba(16,185,129,0.35)]">
                        Saved
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 px-1">
                    <div className="min-w-0">
                      <h2 className="text-lg font-extrabold text-sky-950 truncate">
                        {drawing.title}
                      </h2>
                      <div className="flex items-center gap-2 mt-0.5 text-xs font-bold text-sky-600">
                        {drawing.category && <span>{drawing.category}</span>}
                        {drawing.difficulty && (
                          <>
                            <span>•</span>
                            <span>{drawing.difficulty}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <span className="px-4 py-2 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-500 text-white text-xs font-extrabold shadow-[4px_5px_12px_rgba(14,165,233,0.3),inset_2px_2px_4px_rgba(255,255,255,0.4)] group-hover:scale-105 transition-transform shrink-0">
                      {isSaved ? 'Continue' : 'Color'}
                    </span>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}