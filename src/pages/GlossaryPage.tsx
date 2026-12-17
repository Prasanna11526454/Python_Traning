import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, BookMarked, BookOpen, ExternalLink, Search } from 'lucide-react';
import { GLOSSARY_TERMS } from '@/src/data/glossary';

export function GlossaryPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');

  const categories = [
    'All',
    'Python Core',
    'OOP',
    'Daily Tools',
    'Pandas & Data',
    'NumPy & Math',
    'Flask & APIs',
    'Excel & Files',
    'Database & SQL',
    'Visualization',
    'IT Ops & Projects',
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((term) => {
      if (category !== 'All' && term.category !== category) return false;
      if (!q) return true;
      return `${term.term} ${term.shortDefinition} ${term.analogy || ''} ${term.beginnerExplanation} ${term.technicalExplanation} ${term.syntaxExample}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, category]);

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1280px] space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
              <BookMarked className="h-4 w-4" />
              <span>Plain-English Reference</span>
            </div>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900">
              Python World <span className="gemini-gradient-text">Word Guide</span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Simple, beginner-friendly definitions, real-life analogies, short code examples, and direct W3Schools &amp; GeeksforGeeks reference links.
            </p>
          </div>
        </div>

        {/* Search & Category Controls */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search simple Python words..."
              className="w-full rounded-xl border border-slate-200 bg-white/90 py-2.5 pl-9 pr-4 text-sm text-slate-900 shadow-xs backdrop-blur focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'gemini-gradient-bg text-white shadow-sm'
                    : 'border border-slate-200 bg-white/85 text-slate-600 hover:border-blue-300 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Terms Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((term, idx) => (
            <motion.div
              key={term.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: Math.min(idx * 0.02, 0.2) }}
              className="gemini-card gemini-card-hover flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {term.term}
                  </h2>
                  <span className="font-mono text-[11px] font-semibold text-violet-600">
                    {term.category}
                  </span>
                </div>

                {term.analogy && (
                  <p className="mt-2.5 rounded-xl border border-blue-200/70 bg-blue-50/70 px-3 py-2 text-xs leading-relaxed text-slate-800">
                    <span className="font-semibold text-blue-700">Quick Analogy: </span>
                    {term.analogy}
                  </p>
                )}

                <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                  {term.beginnerExplanation}
                </p>

                <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-[#F1F5F9] p-3 font-mono text-xs text-slate-900">
                  {term.syntaxExample}
                </pre>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
                {term.references && term.references.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      <BookOpen className="h-3 w-3 text-blue-600" />
                      <span>Learn More:</span>
                    </span>
                    {term.references.map((ref) => (
                      <a
                        key={ref.url}
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                          ref.source === 'W3Schools'
                            ? 'border-emerald-200 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100'
                            : 'border-blue-200 bg-blue-50/80 text-blue-700 hover:bg-blue-100'
                        }`}
                      >
                        <span>{ref.source}</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <span />
                )}

                <Link
                  to={`/modules/${term.relatedModuleId}/learn/${term.relatedLessonId}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                >
                  <span>Jump to Lesson</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
