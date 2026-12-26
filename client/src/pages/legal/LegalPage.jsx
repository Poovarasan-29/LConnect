import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';

const LEGAL_DOCS = {
  terms: {
    title: 'Terms and Conditions',
    updated: 'Version 1.0.0 — Draft Policy',
    sections: [
      {
        heading: '1. Platform Ownership & Operational Rights',
        body: 'LConnect ("Let\'s Connect") is operated and maintained by its owner and authorized administrators. The platform owner reserves the right to remove violating content, delete posts and comments, suspend or block user accounts, remove groups, restrict access, and modify or discontinue platform features at their discretion, subject to applicable laws.',
      },
      {
        heading: '2. Registration & Account Acceptance',
        body: 'By creating an account, you confirm that you agree to the Terms and Conditions, Privacy Policy, and Community Guidelines. LConnect records the accepted terms version and timestamp. You are responsible for keeping your password confidential and notifying administrators of unauthorized access.',
      },
      {
        heading: '3. Content Ownership & Limited License',
        body: 'Users retain ownership of their original learning entries, posts, and comments. By submitting content on LConnect, you grant LConnect a limited, non-exclusive, worldwide license necessary to host, store, format, and display that content solely as part of operating the platform.',
      },
      {
        heading: '4. Prohibited Conduct',
        body: 'Users must not publish illegal content, harassment, threats, fraud, impersonation, spam, security attacks, malicious links, or copyright violations. Violations may result in content removal, temporary suspension, or permanent account blocking.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Version 1.0.0 — Draft Policy',
    sections: [
      {
        heading: '1. Data We Collect',
        body: 'LConnect collects your full name, normalized email address (kept private), securely hashed password (never stored in plain text), optional profile metadata (bio, skills, interests, GitHub/LinkedIn URLs), predefined avatar choice, learning entries, posts, comments, group memberships, and terms acceptance timestamps.',
      },
      {
        heading: '2. Anonymous Posting Privacy',
        body: 'When you post or comment anonymously, LConnect masks your identity from ordinary platform users across API responses, feeds, comments, search results, profiles, and notifications, showing you as "Guest". However, the actual user ID reference is retained internally in MongoDB and may be accessed by authorized administrators strictly for moderation, safety, security, and legitimate platform management.',
      },
      {
        heading: '3. Auditing & Accountability',
        body: 'Sensitive administrative actions — including account blocks/suspensions, permanent deletions, moderation decisions, and revealing the identity of an anonymous Guest post or comment — are recorded in an append-only immutable audit log.',
      },
      {
        heading: '4. Security Controls',
        body: 'Authentication sessions use HttpOnly JWT cookies, CSRF double-submit protection, rate limiting, input sanitization, bcrypt password hashing, and session revocation tokens on password resets and account suspensions.',
      },
    ],
  },
  guidelines: {
    title: 'Community Guidelines',
    updated: 'Version 1.0.0 — Draft Policy',
    sections: [
      {
        heading: '1. Learn & Share Respectfully',
        body: 'LConnect is a supportive learning community. Give constructive feedback, explain concepts clearly, and welcome beginners asking questions publicly or anonymously.',
      },
      {
        heading: '2. Zero Tolerance for Abuse',
        body: 'Harassment, hate speech, threats, doxxing, impersonation, scams, and repetitive spam are strictly prohibited — whether posted under your profile or anonymously as Guest.',
      },
      {
        heading: '3. Original Content & External Links',
        body: 'Respect copyright laws and credit sources when sharing external links or resources. Never share malicious URLs, pirated material, or private credentials.',
      },
      {
        heading: '4. Reporting Violations',
        body: 'Use the Report button on any post that violates these guidelines. Reports are reviewed by authorized administrators, who may remove content or restrict accounts as needed.',
      },
    ],
  },
  disclaimer: {
    title: 'Disclaimer & Anonymous Content Notice',
    updated: 'Version 1.0.0 — Draft Policy',
    sections: [
      {
        heading: 'Anonymous Content Disclaimer',
        body: 'LConnect provides an anonymous posting and commenting feature that hides the user\'s identity from ordinary platform users. However, the actual user identity is retained internally and may be accessed by authorized administrators for moderation, safety, security, and legitimate platform-management purposes. Anonymous posting does not mean content is untraceable or that the platform cannot identify its author.',
      },
      {
        heading: 'Educational Content Accuracy',
        body: 'Posts, comments, external reference links, and learning notes are submitted by community members. LConnect does not guarantee the accuracy, completeness, or fitness of user-generated technical advice.',
      },
      {
        heading: 'Draft Legal Notice',
        body: 'These legal policies are initial drafts provided for platform setup and should be reviewed and approved by a qualified legal professional prior to public production launch.',
      },
    ],
  },
};

const NAV_TABS = [
  { slug: 'terms', label: 'Terms' },
  { slug: 'privacy', label: 'Privacy' },
  { slug: 'guidelines', label: 'Guidelines' },
  { slug: 'disclaimer', label: 'Disclaimer' },
];

export default function LegalPage() {
  const { doc } = useParams();
  const activeSlug = LEGAL_DOCS[doc] ? doc : 'terms';
  const current = LEGAL_DOCS[activeSlug];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-slate-900">LConnect Legal</span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-600">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          {NAV_TABS.map((tab) => (
            <Link
              key={tab.slug}
              to={`/legal/${tab.slug}`}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeSlug === tab.slug
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <article className="card p-6 sm:p-10 space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <p className="text-xs font-semibold text-brand-600">{current.updated}</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{current.title}</h1>
          </div>

          <div className="space-y-6">
            {current.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-base font-bold text-slate-900">{section.heading}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{section.body}</p>
              </section>
            ))}
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <strong>Notice:</strong> These policy documents are initial drafts and should be reviewed by a qualified legal professional before production launch.
          </div>
        </article>
      </main>
    </div>
  );
}
