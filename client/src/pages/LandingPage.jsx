import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpenCheck,
  EyeOff,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import api from '../services/api.js';

const featureCards = [
  {
    icon: BookOpenCheck,
    title: 'Daily Learning Tracker',
    desc: 'Log topics, time spent, takeaways, and build consistent streaks with calendar insights.',
  },
  {
    icon: EyeOff,
    title: 'Private Anonymous Posting',
    desc: 'Share doubts or posts as Guest. Backend DTOs never leak real identities to ordinary users.',
  },
  {
    icon: Users,
    title: 'Learning Communities',
    desc: 'Create or join public and private groups for MERN, Java, DevOps, AI, and DSA.',
  },
  {
    icon: ShieldCheck,
    title: 'Audited Admin Moderation',
    desc: 'Separate admin console where sensitive actions like account blocks and Guest reveals are logged.',
  },
];

export default function LandingPage() {
  const [health, setHealth] = useState({ status: 'checking', database: '—' });

  useEffect(() => {
    let active = true;
    api
      .get('/health')
      .then((res) => {
        if (active) {
          setHealth({
            status: 'online',
            database: res.data?.data?.database || 'unknown',
          });
        }
      })
      .catch(() => {
        if (active) {
          setHealth({ status: 'offline', database: 'unavailable' });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-slate-900">LConnect</p>
              <p className="text-[11px] font-medium text-slate-500">Let&apos;s Connect</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link to="/app/home" className="btn-secondary !py-2 !px-3.5 !text-xs">
              User Dashboard
            </Link>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin Console
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
              Phase 1 Complete · MERN + Vite Foundation Ready
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Learn consistently. Connect meaningfully. Ask freely.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              LConnect combines a personal daily learning tracker with a technical social network,
              community groups, privacy-enforced anonymous posting, and a fully separate audited Admin Dashboard.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/app/home" className="btn-primary">
                Explore User Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/admin/dashboard" className="btn-secondary">
                Preview Admin Console
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">Phase 1 System Status</h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    health.status === 'online'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : health.status === 'checking'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                  {health.status === 'online'
                    ? 'API Connected'
                    : health.status === 'checking'
                      ? 'Checking...'
                      : 'API Offline'}
                </span>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                  <dt className="text-slate-500">Backend API</dt>
                  <dd className="font-semibold text-slate-900">Express + Mongoose</dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                  <dt className="text-slate-500">MongoDB State</dt>
                  <dd className="font-semibold capitalize text-slate-900">{health.database}</dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                  <dt className="text-slate-500">Media Policy</dt>
                  <dd className="font-semibold text-slate-900">Text-Only · Static Assets</dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                  <dt className="text-slate-500">Anonymous DTOs</dt>
                  <dd className="font-semibold text-emerald-700">Backend Enforced</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center gap-2">
                {['/avatars/avatar-1.svg', '/avatars/avatar-2.svg', '/avatars/avatar-3.svg', '/avatars/anonymous.svg'].map(
                  (src) => (
                    <img
                      key={src}
                      src={src}
                      alt="LConnect predefined avatar"
                      className="h-9 w-9 rounded-full ring-2 ring-white shadow-sm"
                    />
                  )
                )}
                <span className="ml-1 text-xs text-slate-500">Default local avatars ready</span>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featureCards.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
