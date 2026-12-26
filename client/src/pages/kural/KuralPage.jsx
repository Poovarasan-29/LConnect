import { useMemo, useState } from 'react';
import { BookHeart, Languages, Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import { KURAL_CHAPTERS, KURALS } from '../../constants/thirukkural.js';

const PAGE_SIZE = 30;

export default function KuralPage() {
  useDocumentTitle('Thirukkural');
  const [searchParams, setSearchParams] = useSearchParams();
  const initialNumber = searchParams.get('number') || '';
  const [number, setNumber] = useState(initialNumber);
  const [chapter, setChapter] = useState('');
  const [paal, setPaal] = useState('');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [translateAll, setTranslateAll] = useState(false);
  const [translationOverrides, setTranslationOverrides] = useState(
    () => new Set(initialNumber ? [Number(initialNumber)] : []),
  );

  const paals = useMemo(() => Array.from(new Map(KURAL_CHAPTERS.map((item) => [item.paal.number, item.paal])).values()), []);
  const availableChapters = useMemo(
    () => (paal ? KURAL_CHAPTERS.filter((item) => String(item.paal.number) === paal) : KURAL_CHAPTERS),
    [paal],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const requestedNumber = Number(number);
    return KURALS.filter((kural) => {
      if (number && (!Number.isInteger(requestedNumber) || kural.number !== requestedNumber)) return false;
      if (chapter && String(kural.chapter) !== chapter) return false;
      if (paal && String(kural.paal.number) !== paal) return false;
      if (!term) return true;
      return [
        ...kural.lines, kural.chapterName, kural.chapterTranslation, kural.meaning,
        kural.translation, ...kural.transliteration,
      ].some((value) => value?.toLocaleLowerCase().includes(term));
    });
  }, [chapter, number, paal, query]);

  const updateFilters = (setter, value) => {
    setter(value);
    setVisible(PAGE_SIZE);
    if (initialNumber) setSearchParams({}, { replace: true });
  };

  const clearFilters = () => {
    setNumber('');
    setChapter('');
    setPaal('');
    setQuery('');
    setVisible(PAGE_SIZE);
    setSearchParams({}, { replace: true });
  };

  const toggleTranslation = (kuralNumber) => {
    setTranslationOverrides((current) => {
      const next = new Set(current);
      if (next.has(kuralNumber)) next.delete(kuralNumber);
      else next.add(kuralNumber);
      return next;
    });
  };

  const toggleAllTranslations = () => {
    setTranslateAll((current) => !current);
    setTranslationOverrides(new Set());
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-5 pb-20">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">திருக்குறள்</h1>
        <p className="mt-1 text-sm text-slate-600">Browse all 1,330 kurals across 133 chapters with Tamil meanings and English translations.</p>
      </div>

      <section className="card p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative sm:col-span-2 lg:col-span-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(event) => updateFilters(setQuery, event.target.value)} className="input-field pl-9" placeholder="Search text or meaning" />
          </label>
          <input type="number" min="1" max="1330" value={number} onChange={(event) => updateFilters(setNumber, event.target.value)} className="input-field" placeholder="Kural number (1–1330)" />
          <select value={paal} onChange={(event) => { updateFilters(setPaal, event.target.value); setChapter(''); }} className="input-field">
            <option value="">All sections</option>
            {paals.map((item) => <option key={item.number} value={item.number}>{item.name} — {item.translation}</option>)}
          </select>
          <select value={chapter} onChange={(event) => updateFilters(setChapter, event.target.value)} className="input-field">
            <option value="">All chapters</option>
            {availableChapters.map((item) => <option key={item.number} value={item.number}>{item.number}. {item.name} — {item.translation}</option>)}
          </select>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
          <span>{filtered.length} {filtered.length === 1 ? 'kural' : 'kurals'} found</span>
          {(number || chapter || paal || query) && (
            <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-700">
              <X className="h-3.5 w-3.5" />Clear filters
            </button>
          )}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-600">No kural matches these filters.</div>
      ) : (
        <div className="space-y-4">
          {filtered.slice(0, visible).map((kural) => {
            const translated = translateAll !== translationOverrides.has(kural.number);
            return (
              <article key={kural.number} className="card p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-sm font-bold text-white">{kural.number}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-brand-600">
                      <span>Chapter {kural.chapter}: {kural.chapterName}</span><span aria-hidden="true">•</span><span>{kural.paal.name}</span>
                    </div>
                    <blockquote className="mt-2 text-base font-semibold leading-8 text-slate-900">
                      {kural.lines.map((line) => <span key={line} className="block">{line}</span>)}
                    </blockquote>
                    <p className="mt-3 text-sm leading-6 text-slate-700">
                      <strong>{translated ? 'Translation:' : 'பொருள்:'}</strong>{' '}{translated ? kural.translation : kural.meaning}
                    </p>
                    {translated && (
                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        {kural.transliteration.map((line) => <span key={line} className="block">{line}</span>)}
                      </p>
                    )}
                    <button type="button" onClick={() => toggleTranslation(kural.number)} className="btn-secondary mt-3 !px-3 !py-1.5 !text-xs">
                      <Languages className="h-3.5 w-3.5" />{translated ? 'Show Tamil meaning' : 'Translate'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          {visible < filtered.length && (
            <div className="flex justify-center">
              <button type="button" onClick={() => setVisible((count) => count + PAGE_SIZE)} className="btn-secondary">
                <BookHeart className="h-4 w-4" />Show more kurals
              </button>
            </div>
          )}
        </div>
      )}

      <div className="fixed bottom-5 left-1/2 z-30 -translate-x-1/2">
        <button
          type="button"
          onClick={toggleAllTranslations}
          className="btn-primary whitespace-nowrap shadow-lg"
          aria-pressed={translateAll}
        >
          <Languages className="h-4 w-4" />
          {translateAll ? 'Show all in Tamil' : 'Translate all'}
        </button>
      </div>
    </div>
  );
}
