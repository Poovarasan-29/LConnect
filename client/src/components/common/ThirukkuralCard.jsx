import { useEffect, useState } from 'react';
import { BookHeart, Languages } from 'lucide-react';
import { Link } from 'react-router-dom';
import { KURALS } from '../../constants/thirukkural.js';

const ROTATE_MS = 3 * 60_000;

export default function ThirukkuralCard() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * KURALS.length));
  const [translated, setTranslated] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (KURALS.length < 2 ? current : (current + 1) % KURALS.length));
      setTranslated(false);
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
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
            திருக்குறள் · {kural.number} · {kural.chapterName}
          </p>
          <blockquote className="mt-2 text-[11px] font-semibold leading-6 text-slate-800">
            {kural.lines.map((line) => <span className="block" key={line}>{line}</span>)}
          </blockquote>
          <p className="mt-2 text-[10px] leading-5 text-slate-600">
            <strong className="text-slate-800">{translated ? 'Translation:' : 'பொருள்:'}</strong>{' '}
            {translated ? kural.translation : kural.meaning}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setTranslated((value) => !value)} className="btn-secondary !px-3 !py-1.5 !text-[8px]">
              <Languages className="h-3.5 w-3.5" />{translated ? 'Show Tamil' : 'Translate'}
            </button>
            <Link to={`/lc/kural?number=${kural.number}`} className="btn-secondary !px-3 !py-1.5 !text-[8px]">
              View full kural
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
