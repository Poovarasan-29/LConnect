import { useEffect, useState } from 'react';
import { BookHeart } from 'lucide-react';

// A small reviewed local collection keeps the dashboard fast and available offline.
const KURALS = [
  { number: 1, lines: ['அகர முதல எழுத்தெல்லாம் ஆதி', 'பகவன் முதற்றே உலகு.'], meaning: 'எழுத்துகள் அகரத்தில் தொடங்குவது போல, உலகம் இறைவனில் தொடங்குகிறது.' },
  { number: 391, lines: ['கற்க கசடறக் கற்பவை கற்றபின்', 'நிற்க அதற்குத் தக.'], meaning: 'கற்க வேண்டியவற்றைத் தெளிவாகக் கற்று, கற்ற நெறியில் வாழ வேண்டும்.' },
  { number: 396, lines: ['தொட்டனைத் தூறும் மணற்கேணி மாந்தர்க்குக்', 'கற்றனைத் தூறும் அறிவு.'], meaning: 'மணற்கேணி தோண்டத் தோண்ட நீர் ஊறும்; மனிதருக்கு கற்கக் கற்க அறிவு பெருகும்.' },
  { number: 400, lines: ['கேடில் விழுச்செல்வம் கல்வி ஒருவற்கு', 'மாடல்ல மற்றை யவை.'], meaning: 'அழியாத சிறந்த செல்வம் கல்வி; மற்ற செல்வங்கள் நிலையானவை அல்ல.' },
  { number: 595, lines: ['வெள்ளத் தனைய மலர்நீட்டம் மாந்தர்தம்', 'உள்ளத் தனையது உயர்வு.'], meaning: 'நீரின் ஆழத்துக்கு ஏற்ப மலர் உயர்வது போல, எண்ணத்தின் உயர்வுக்கு ஏற்ப மனிதர் உயர்வார்.' },
  { number: 611, lines: ['அருமை உடைத்தென்று அசாவாமை வேண்டும்', 'பெருமை முயற்சி தரும்.'], meaning: 'செயல் கடினம் என்று தளராமல் முயல வேண்டும்; முயற்சியே பெருமையைத் தரும்.' },
];

export default function ThirukkuralCard() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * KURALS.length));
  useEffect(() => { const timer = window.setInterval(() => setIndex((i) => (i + 1) % KURALS.length), 60_000); return () => clearInterval(timer); }, []);
  const kural = KURALS[index];
  return <aside className="card overflow-hidden border-brand-200/70 bg-gradient-to-r from-brand-50 to-violet-50 p-5" aria-live="polite">
    <div className="flex items-start gap-3"><div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white"><BookHeart className="h-4 w-4" /></div>
      <div><p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">திருக்குறள் · {kural.number}</p>
        <blockquote className="mt-2 text-base font-semibold leading-7 text-slate-800">{kural.lines.map((line) => <span className="block" key={line}>{line}</span>)}</blockquote>
        <p className="mt-2 text-sm leading-6 text-slate-600"><strong>பொருள்:</strong> {kural.meaning}</p>
      </div></div>
  </aside>;
}
