import { useEffect, useState } from 'react';
import { BookHeart } from 'lucide-react';
import { KURALS } from '../../constants/thirukkural.js';

const ROTATE_MS = 60_000;

export default function ThirukkuralCard() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * KURALS.length));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (KURALS.length < 2 ? current : (current + 1) % KURALS.length));
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, []);

  const kural = KURALS[index];

  return (
    <aside className="kural-card card overflow-hidden p-4 sm:p-5" aria-live="polite">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
          <BookHeart className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
            திருக்குறள் · {kural.number} · {kural.chapter}
          </p>
          <blockquote className="mt-2 text-[15px] font-semibold leading-7 text-slate-800">
            {kural.lines.map((line) => <span className="block" key={line}>{line}</span>)}
          </blockquote>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            <strong className="text-slate-800">பொருள்:</strong> {kural.meaning}
          </p>
        </div>
      </div>
    </aside>
  );
}
