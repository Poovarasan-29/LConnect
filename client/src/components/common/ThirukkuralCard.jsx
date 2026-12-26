import { useEffect, useState } from 'react';
import { BookHeart } from 'lucide-react';

const KURALS = [
  { number: 1, line1: 'அகர முதல எழுத்தெல்லாம் ஆதி', line2: 'பகவன் முதற்றே உலகு.' },
  { number: 391, line1: 'கற்க கசடறக் கற்பவை கற்றபின்', line2: 'நிற்க அதற்குத் தக.' },
  { number: 396, line1: 'தொட்டனைத் தூறும் மணற்கேணி மாந்தர்க்குக்', line2: 'கற்றனைத் தூறும் அறிவு.' },
  { number: 400, line1: 'கேடில் விழுச்செல்வம் கல்வி ஒருவற்கு', line2: 'மாடல்ல மற்றை யவை.' },
  { number: 595, line1: 'வெள்ளத் தனைய மலர்நீட்டம் மாந்தர்தம்', line2: 'உள்ளத் தனையது உயர்வு.' },
  { number: 611, line1: 'அருமை உடைத்தென்று அசாவாமை வேண்டும்', line2: 'பெருமை முயற்சி தரும்.' },
];

export default function ThirukkuralCard() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * KURALS.length));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => {
        const offset = 1 + Math.floor(Math.random() * (KURALS.length - 1));
        return (current + offset) % KURALS.length;
      });
    }, 12000);
    return () => window.clearInterval(timer);
  }, []);

  const kural = KURALS[index];

  return (
    <aside className="card overflow-hidden border-brand-200/70 bg-gradient-to-r from-brand-50 to-violet-50 p-5" aria-live="polite">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
          <BookHeart className="h-4.5 w-4.5" />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">இன்றைய திருக்குறள் · {kural.number}</p>
          <blockquote className="mt-2 text-base font-semibold leading-7 text-slate-800">
            <span className="block">{kural.line1}</span>
            <span className="block">{kural.line2}</span>
          </blockquote>
          <p className="mt-2 text-xs text-slate-500">ஒவ்வொரு 12 வினாடிக்கும் ஒரு புதிய குறள்</p>
        </div>
      </div>
    </aside>
  );
}
