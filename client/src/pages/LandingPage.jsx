import { Link } from 'react-router-dom';
import {
  BookOpenCheck,
  EyeOff,
  Users,
  ArrowRight,
  Sparkles,
  MessageCircle,
  Star,
  CheckCircle,
} from 'lucide-react';

const features = [
  {
    icon: BookOpenCheck,
    title: 'Track What You Learn Every Day',
    desc: 'Write down what you studied, how long you spent, and your key takeaways. Build a learning streak that keeps you motivated and on track.',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    icon: EyeOff,
    title: 'Ask Anonymously — No Judgement',
    desc: "Have a question you're shy to ask? Post as a guest. No one will know who you are, so you can ask freely without worrying what others think.",
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Users,
    title: 'Join Learning Communities',
    desc: 'Find your people. Join groups focused on topics you care about — programming, AI, design, and more. Learn together and grow faster.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: MessageCircle,
    title: 'Have Real Conversations',
    desc: 'Post questions, share tips, give feedback, and connect with others who are on the same learning journey as you.',
    color: 'bg-orange-50 text-orange-600',
  },
];

const testimonials = [
  {
    name: 'Priya R.',
    role: 'Full Stack Developer',
    text: 'LConnect helped me stay consistent. Logging my learning daily felt like a game, and I actually stuck with it for three months straight.',
    avatar: '/avatars/avatar-2.svg',
  },
  {
    name: 'Arjun M.',
    role: 'CS Student',
    text: "I was hesitant to ask 'basic' questions in public. The anonymous feature changed everything — I finally got help without feeling embarrassed.",
    avatar: '/avatars/avatar-3.svg',
  },
  {
    name: 'Sneha K.',
    role: 'Self-taught Programmer',
    text: "Being part of a group that's also learning keeps me going. We share resources, help each other debug, and celebrate small wins together.",
    avatar: '/avatars/avatar-1.svg',
  },
];

const steps = [
  { step: '1', title: 'Create your account', desc: 'Sign up in under a minute. No credit card, no hassle.' },
  { step: '2', title: 'Join a community', desc: 'Pick the topics you are learning and connect with others on the same path.' },
  { step: '3', title: 'Start logging and sharing', desc: 'Track your daily progress and join conversations that actually help you grow.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* ── Navbar ── */}
      <header className="border-b border-slate-100 bg-white/95 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-slate-900">LConnect</p>
              <p className="text-[11px] font-medium text-slate-400">Your Learning Community</p>
            </div>
          </div>

          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition">Features</a>
            <a href="#how-it-works" className="hover:text-slate-900 transition">How it works</a>
            <a href="#community" className="hover:text-slate-900 transition">Community</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/auth/login" className="btn-secondary !py-2 !px-3.5 !text-sm">
              Sign in
            </Link>
            <Link to="/auth/signup" className="btn-primary !py-2 !px-4 !text-sm">
              Get started free
            </Link>
          </div>
        </div>
      </header>

      <main>

        {/* ── Hero ── */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 to-white py-20 sm:py-28">
          {/* soft decorative blobs */}
          <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-100/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-100/30 blur-3xl" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">

              {/* Left — copy */}
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
                  <Star className="h-3.5 w-3.5" />
                  Built for learners, by learners
                </span>

                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] leading-tight">
                  The place where{' '}
                  <span className="text-brand-600">learners</span> come together
                </h1>

                <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
                  Track your daily learning, ask questions without fear, and connect with
                  a community of people who are on the same journey as you.
                </p>

                <ul className="mt-6 space-y-2 text-sm text-slate-600">
                  {[
                    'Log what you learn every day and build lasting habits',
                    'Ask anything anonymously — no judgement, ever',
                    'Find your people in topic-based communities',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link to="/auth/signup" className="btn-primary gap-2 !px-6 !py-3 !text-base">
                    Start learning for free
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/auth/login" className="btn-secondary !px-6 !py-3 !text-base">
                    Sign in
                  </Link>
                </div>

                <p className="mt-4 text-xs text-slate-400">
                  Free to join &middot; No credit card required
                </p>
              </div>

              {/* Right — visual card */}
              <div className="relative">
                {/* main card */}
                <div className="card p-6 shadow-lg">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Your learning today</h3>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      🔥 Day 7 streak
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { label: 'JavaScript — Promises & Async/Await', time: '45 min' },
                      { label: 'CSS Grid layout deep dive', time: '30 min' },
                      { label: 'Reviewed pull request feedback', time: '20 min' },
                    ].map(({ label, time }) => (
                      <div
                        key={label}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
                      >
                        <span className="text-slate-700">{label}</span>
                        <span className="ml-3 shrink-0 text-xs font-medium text-slate-400">{time}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3">
                    <p className="text-xs font-medium text-brand-700">
                      💡 Great work! You have logged 95 minutes of focused learning today.
                    </p>
                  </div>
                </div>

                {/* floating mini card */}
                <div className="absolute -right-4 -bottom-6 w-56 card p-3.5 shadow-md text-xs hidden sm:block">
                  <div className="flex items-center gap-2 mb-2">
                    <img src="/avatars/anonymous.svg" className="h-7 w-7 rounded-full" alt="anonymous" />
                    <span className="font-semibold text-slate-700">Anonymous Guest</span>
                  </div>
                  <p className="text-slate-500 leading-relaxed">
                    "Is it okay to still not understand recursion after a month?"
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-slate-400">
                    <span>❤️ 24 people relate</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ── Trusted by ── */}
        <section className="border-y border-slate-100 bg-slate-50 py-10">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center">
            <p className="text-sm font-medium text-slate-500 mb-6">
              Join learners who are already growing with LConnect
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6">
              {['/avatars/avatar-1.svg', '/avatars/avatar-2.svg', '/avatars/avatar-3.svg', '/avatars/avatar-4.svg', '/avatars/avatar-5.svg', '/avatars/avatar-6.svg', '/avatars/anonymous.svg'].map(
                (src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt="LConnect member"
                    className="h-11 w-11 rounded-full ring-2 ring-white shadow-sm"
                  />
                )
              )}
              <span className="text-sm text-slate-500 font-medium">
                +1,200 learners and growing
              </span>
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section id="features" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Everything you need to learn better
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                LConnect gives you simple, powerful tools to stay consistent, stay curious, and stay connected.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map(({ icon: Icon, title, desc, color }) => (
                <div key={title} className="card p-6 hover:shadow-lg transition-shadow">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color} mb-4`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section id="how-it-works" className="bg-slate-50 py-20 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="text-center mb-14">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Getting started takes two minutes
              </h2>
              <p className="mt-4 text-base text-slate-600">
                You do not need to be an expert. Just show up, and we will help you do the rest.
              </p>
            </div>

            <div className="grid gap-8 sm:grid-cols-3">
              {steps.map(({ step, title, desc }) => (
                <div key={step} className="relative text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white text-xl font-extrabold shadow-md">
                    {step}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link to="/auth/signup" className="btn-primary gap-2 !px-8 !py-3.5 !text-base">
                Create your free account
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── Testimonials ── */}
        <section id="community" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center mb-14">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Real people, real results
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Here is what members of our community have to say.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {testimonials.map(({ name, role, text, avatar }) => (
                <div key={name} className="card p-6 flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <img src={avatar} alt={name} className="h-10 w-10 rounded-full ring-2 ring-white shadow-sm" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{name}</p>
                      <p className="text-xs text-slate-500">{role}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 flex-1">
                    &ldquo;{text}&rdquo;
                  </p>
                  <div className="flex gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA Banner ── */}
        <section className="bg-brand-600 py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              Ready to level up your learning?
            </h2>
            <p className="mt-4 text-base text-brand-100 leading-relaxed">
              Join thousands of learners who show up every day, ask better questions, and grow together.
              It is free to get started.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/auth/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-brand-700 shadow-md transition hover:bg-brand-50"
              >
                Get started — it&apos;s free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/auth/login"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-white/40 px-7 py-3.5 text-base font-semibold text-white transition hover:border-white/70"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-100 bg-white py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-slate-700">LConnect</span>
          </div>
          <p className="text-xs text-slate-400 text-center">
            &copy; {new Date().getFullYear()} LConnect. Made with care for every learner.
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <Link to="/legal/privacy" className="hover:text-slate-800 transition">Privacy</Link>
            <Link to="/legal/terms" className="hover:text-slate-800 transition">Terms</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
