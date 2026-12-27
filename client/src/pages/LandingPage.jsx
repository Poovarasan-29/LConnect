import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle,
  EyeOff,
  Instagram,
  Mail,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

const features = [
  {
    icon: BookOpenCheck,
    title: 'Remember what you learn',
    desc: 'Keep a simple record of what you studied and see your progress over time.',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    icon: EyeOff,
    title: 'Ask without hesitation',
    desc: 'Share a question anonymously when you would rather keep your name private.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Users,
    title: 'Learn alongside others',
    desc: 'Meet people with similar interests, exchange ideas, and help one another improve.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: MessageCircle,
    title: 'Share useful conversations',
    desc: 'Post questions, notes, and helpful resources in one welcoming place.',
    color: 'bg-orange-50 text-orange-600',
  },
];

const steps = [
  { step: '1', title: 'Create your account', desc: 'Tell us a little about yourself and what you want to learn.' },
  { step: '2', title: 'Choose your interests', desc: 'Find topics and people that match your learning goals.' },
  { step: '3', title: 'Learn and connect', desc: 'Record your progress, ask questions, and share what helped you.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="LConnect home">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-slate-900">LConnect</p>
              <p className="text-[11px] font-medium text-slate-500">Let&apos;s Connect</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex" aria-label="Main navigation">
            <a href="#features" className="transition hover:text-brand-600">What you can do</a>
            <a href="#how-it-works" className="transition hover:text-brand-600">How it works</a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/login" className="btn-secondary !px-3.5 !py-2 !text-sm">Sign in</Link>
            <Link to="/signup" className="btn-primary !px-4 !py-2 !text-sm">Get Started</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-brand-50/40 py-20 sm:py-28">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-200/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-200/20 blur-3xl" />

          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
                <Sparkles className="h-3.5 w-3.5" />
                A new place to learn together
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem]">
                Learn something. Share it. <span className="text-brand-600">Let&apos;s connect.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                LConnect helps you keep track of your learning, ask honest questions, and meet people who are curious about the same things.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-slate-600">
                {[
                  'Keep your daily learning notes in one place',
                  'Ask anonymously whenever you need to',
                  'Learn through friendly, useful conversations',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    {point}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/signup" className="btn-primary gap-2 !px-6 !py-3 !text-base">
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/login" className="btn-secondary !px-6 !py-3 !text-base">Sign in</Link>
              </div>
            </div>

            <div className="relative">
              <div className="card p-6 shadow-xl shadow-brand-900/5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Today&apos;s learning</h2>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Keep going!</span>
                </div>
                <div className="space-y-2.5">
                  {[
                    { label: 'Practised JavaScript promises', time: '45 min' },
                    { label: 'Tried a new CSS layout', time: '30 min' },
                    { label: 'Reviewed helpful feedback', time: '20 min' },
                  ].map(({ label, time }) => (
                    <div key={label} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3 text-sm">
                      <span className="text-slate-700">{label}</span>
                      <span className="ml-3 shrink-0 text-xs font-medium text-slate-400">{time}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/70 px-4 py-3">
                  <p className="text-xs font-medium text-brand-700">Small steps add up. You made time to learn today.</p>
                </div>
              </div>

              <div className="card absolute -bottom-7 -right-3 hidden w-60 p-4 text-xs shadow-lg sm:block">
                <div className="mb-2 flex items-center gap-2">
                  <img src="/avatars/anonymous.svg" className="h-7 w-7 rounded-full" alt="Anonymous member" />
                  <span className="font-semibold text-slate-700">Anonymous learner</span>
                </div>
                <p className="leading-relaxed text-slate-500">“Can someone explain recursion with a simple example?”</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-100 bg-slate-50 py-10">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <p className="text-lg font-bold text-slate-900">Let&apos;s begin this learning journey together</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              LConnect is just getting started. Join early, share what you know, and help shape a thoughtful place for learners.
            </p>
          </div>
        </section>

        <section id="features" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">A simpler way to keep learning</h2>
              <p className="mt-4 leading-relaxed text-slate-600">Useful tools for staying consistent, finding help, and sharing ideas with others.</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map(({ icon: Icon, title, desc, color }) => (
                <article key={title} className="card p-6 transition hover:-translate-y-1 hover:shadow-lg">
                  <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${color}`}><Icon className="h-5 w-5" /></div>
                  <h3 className="text-sm font-bold leading-snug text-slate-900">{title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="bg-slate-50 py-20 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="mb-14 text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Start in three simple steps</h2>
              <p className="mt-4 text-slate-600">You do not have to be an expert. Bring your curiosity and begin where you are.</p>
            </div>
            <div className="grid gap-8 sm:grid-cols-3">
              {steps.map(({ step, title, desc }) => (
                <div key={step} className="text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-xl font-extrabold text-white shadow-md">{step}</div>
                  <h3 className="font-bold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-12 text-center">
              <Link to="/signup" className="btn-primary gap-2 !px-8 !py-3.5 !text-base">Get Started <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>

        <section className="bg-brand-600 py-16">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">What will you learn next?</h2>
            <p className="mt-4 leading-relaxed text-brand-100">Start your learning record, ask your first question, and connect with people who want to grow together.</p>
            <Link to="/signup" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-brand-700 shadow-md transition hover:bg-brand-50">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white"><Sparkles className="h-5 w-5" /></div>
              <div><p className="font-bold text-white">LConnect</p><p className="text-xs text-slate-400">Let&apos;s Connect</p></div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">A thoughtful place to record your progress, ask questions, and learn alongside others.</p>
          </div>

          <div>
            <h2 className="text-sm font-bold text-white">Explore</h2>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
              <a href="#features" className="hover:text-white">What you can do</a>
              <a href="#how-it-works" className="hover:text-white">How it works</a>
              <Link to="/legal/privacy" className="hover:text-white">Privacy</Link>
              <Link to="/legal/terms" className="hover:text-white">Terms</Link>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-white">Build LConnect with me</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">Have an idea or want to help take LConnect to the next level? I would be happy to hear from you.</p>
            <div className="mt-4 flex gap-2">
              <a href="#" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-brand-600 hover:text-white"><Instagram className="h-4 w-4" /></a>
              <a href="#" aria-label="LConnect profile" className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-brand-600 hover:text-white"><Users className="h-4 w-4" /></a>
              <a href="#" aria-label="Contact developer" className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-brand-600 hover:text-white"><Mail className="h-4 w-4" /></a>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
            <span>© {new Date().getFullYear()} LConnect. Let&apos;s learn and connect.</span>
            <span>Designed with care for curious minds.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
