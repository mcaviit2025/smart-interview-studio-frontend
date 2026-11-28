import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  ListChecks,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: FileText,
    title: 'Start with your experience',
    description: 'Use your resume or paste your experience to give each practice set useful context.',
  },
  {
    icon: Target,
    title: 'Focus on your target role',
    description: 'Choose a role, experience level, skills, and question categories that fit your goals.',
  },
  {
    icon: ListChecks,
    title: 'Practice with useful guidance',
    description: 'Review sample answers, explanations, and follow-up questions in one organized guide.',
  },
];

const STEPS = [
  'Add your resume or experience',
  'Set your role and practice preferences',
  'Review and save your interview guide',
];

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-white text-slate-900">
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-sm font-medium text-blue-700">
              <ShieldCheck className="h-4 w-4" />
              A clearer way to prepare
            </p>
            <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Walk into your next interview feeling prepared.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Turn your experience and target role into a practical study guide with interview questions,
              answer examples, and follow-up prompts.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                {isAuthenticated ? 'Open your dashboard' : 'Create your free account'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                See how it works
              </a>
            </div>
            <p className="mt-4 text-sm text-slate-500">
              Resume files are read in your browser before you choose to create a practice set.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-sm font-semibold text-slate-900">Your preparation plan</p>
                <p className="mt-1 text-sm text-slate-500">A focused guide, built around your goals</p>
              </div>
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <ListChecks className="h-5 w-5" />
              </div>
            </div>

            <div className="space-y-4 py-5">
              {[
                ['01', 'Your background', 'Experience, projects, and skills'],
                ['02', 'Your target role', 'Role, level, and technologies'],
                ['03', 'Practice questions', 'Answers, insights, and follow-ups'],
              ].map(([number, title, detail]) => (
                <div key={number} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                    {number}
                  </span>
                  <div className="min-w-0 flex-1 border-b border-slate-100 pb-4 last:border-0">
                    <p className="text-sm font-semibold text-slate-800">{title}</p>
                    <p className="mt-1 text-sm text-slate-500">{detail}</p>
                  </div>
                  <CheckCircle2 className="mt-1 h-4 w-4 flex-shrink-0 text-blue-600" />
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Made for practice</p>
              <p className="mt-1 text-sm text-slate-700">
                Technical, behavioral, and situational question formats
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-700">Everything in one place</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Preparation that stays focused on you.
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              Set up a practice session that reflects what you have done and the work you want to do next.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 border-y border-slate-200 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-blue-700">Three simple steps</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Build a guide and get practicing.</h2>
          <ol className="mt-9 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                  {index + 1}
                </span>
                <p className="pt-1.5 text-sm font-medium leading-6 text-slate-800">{step}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <Link
              to={isAuthenticated ? '/generate' : '/register'}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Start preparing
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
