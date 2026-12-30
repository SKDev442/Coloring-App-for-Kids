import { useNavigate } from 'react-router-dom';

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-cyan-100 text-sky-950 font-sans overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 sm:py-10 flex flex-col gap-8 sm:gap-10">
        {/* Top Clay Bar */}
        <header className="flex items-center justify-between gap-4 rounded-[2rem] bg-white/85 px-5 sm:px-7 py-3.5 shadow-[10px_10px_24px_rgba(14,165,233,0.14),-8px_-8px_20px_rgba(255,255,255,0.95),inset_2px_2px_6px_rgba(255,255,255,0.9)]">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 rounded-2xl bg-sky-50 text-sky-900 font-bold text-sm shadow-[4px_4px_10px_rgba(14,165,233,0.16),-3px_-3px_8px_rgba(255,255,255,0.95)] hover:bg-white active:scale-95 transition-all cursor-pointer"
          >
            ← Home
          </button>

          <h1 className="text-xl sm:text-2xl font-extrabold text-sky-950">
            About Us
          </h1>

          <button
            onClick={() => navigate('/gallery')}
            className="px-4 py-2 rounded-2xl bg-sky-500 text-white font-bold text-sm shadow-[0_4px_12px_rgba(14,165,233,0.35)] hover:bg-sky-600 active:scale-95 transition-all cursor-pointer"
          >
            Gallery
          </button>
        </header>

        {/* Studio Hero Card */}
        <section className="rounded-[2.5rem] bg-white/85 p-6 sm:p-10 shadow-[16px_18px_36px_rgba(14,165,233,0.18),-12px_-12px_28px_rgba(255,255,255,0.98),inset_4px_4px_10px_rgba(255,255,255,0.95)] flex flex-col gap-5">
          <div className="inline-flex items-center gap-2.5 self-start px-4 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-extrabold uppercase tracking-wider shadow-inner">
            SK Productions
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-sky-950">
            Playful, low-dependency web tools built for everyday creators.
          </h2>

          <p className="text-base sm:text-lg text-sky-800/85 leading-relaxed max-w-3xl">
            SK Productions focuses on clean, responsive browser apps that work smoothly on phones and laptops without heavy external libraries. ColorPlay brings together unclipped freehand brushing, one-tap region fills, and local browser persistence so kids can pick up right where they left off.
          </p>
        </section>

        {/* Developer & Stack Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-[2.25rem] bg-white/85 p-6 sm:p-7 shadow-[12px_12px_26px_rgba(14,165,233,0.14),-10px_-10px_22px_rgba(255,255,255,0.96),inset_3px_3px_8px_rgba(255,255,255,0.9)] flex flex-col gap-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-500">
              Developer
            </span>
            <h3 className="text-2xl font-extrabold text-sky-950">
              Syed Kamran Zaidi
            </h3>
            <p className="text-sm sm:text-base text-sky-800/85 leading-relaxed">
              Creator and developer behind SK Productions, building interactive React interfaces, SVG canvas experiences, and lightweight client-side utilities.
            </p>
          </div>

          <div className="rounded-[2.25rem] bg-white/85 p-6 sm:p-7 shadow-[12px_12px_26px_rgba(14,165,233,0.14),-10px_-10px_22px_rgba(255,255,255,0.96),inset_3px_3px_8px_rgba(255,255,255,0.9)] flex flex-col gap-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-500">
              How It Is Built
            </span>
            <h3 className="text-2xl font-extrabold text-sky-950">
              React + Vite + Tailwind CSS
            </h3>
            <ul className="text-sm sm:text-base text-sky-800/85 space-y-1.5">
              <li>Client-side routing with React Router DOM</li>
              <li>SVG pointer painting &amp; PNG export</li>
              <li>Per-drawing state saved in localStorage</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}