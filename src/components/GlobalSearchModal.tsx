import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, FileText, Search, X } from 'lucide-react';
import { useLearning } from '@/src/context/LearningContext';
import { MODULES } from '@/src/data/modules';
import { GLOSSARY_TERMS } from '@/src/data/glossary';

interface SearchResultItem {
  id: string;
  kind: 'Module' | 'Lesson' | 'Glossary' | 'Code';
  title: string;
  subtitle: string;
  to: string;
}

export function GlobalSearchModal() {
  const { searchOpen, setSearchOpen } = useLearning();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    const items: SearchResultItem[] = [];

    for (const mod of MODULES) {
      const modText = `${mod.title} ${mod.tagline} ${mod.description} ${mod.phase} ${mod.sourceFiles.join(' ')}`.toLowerCase();
      if (!q || modText.includes(q)) {
        items.push({
          id: `mod-${mod.id}`,
          kind: 'Module',
          title: `Module ${String(mod.number).padStart(2, '0')}: ${mod.title}`,
          subtitle: `${mod.phase} · ${mod.tagline}`,
          to: `/modules/${mod.id}`,
        });
      }

      for (const lesson of mod.lessons) {
        const lessonText = `${lesson.title} ${lesson.subtitle} ${lesson.whatIsIt.technical} ${lesson.whereUsed.join(' ')} ${lesson.sourceFile}`.toLowerCase();
        const codeMatch = q.length >= 2 && lesson.code.toLowerCase().includes(q);
        if (!q || lessonText.includes(q) || codeMatch) {
          items.push({
            id: `les-${lesson.id}`,
            kind: codeMatch && !lessonText.includes(q) ? 'Code' : 'Lesson',
            title: lesson.title,
            subtitle: `Module ${String(mod.number).padStart(2, '0')} · ${lesson.subtitle}`,
            to: `/modules/${mod.id}/learn/${lesson.id}`,
          });
        }
      }
    }

    for (const term of GLOSSARY_TERMS) {
      const gText = `${term.term} ${term.category} ${term.shortDefinition} ${term.syntaxExample}`.toLowerCase();
      if (!q || gText.includes(q)) {
        items.push({
          id: `glo-${term.id}`,
          kind: 'Glossary',
          title: term.term,
          subtitle: `${term.category} · ${term.shortDefinition}`,
          to: `/modules/${term.relatedModuleId}/learn/${term.relatedLessonId}`,
        });
      }
    }

    return items.slice(0, q ? 20 : 11);
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      } else if (e.key === 'ArrowDown' && results.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % results.length);
      } else if (e.key === 'ArrowUp' && results.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        setSearchOpen(false);
        navigate(results[activeIndex].to);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen, results, activeIndex, navigate]);

  if (!searchOpen) return null;

  const handleSelect = (to: string) => {
    setSearchOpen(false);
    navigate(to);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/35 px-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global curriculum search"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-[0_24px_60px_rgba(15,23,42,0.16)] backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-blue-600" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 11 modules, OOP, Pandas, NumPy, Flask API, SQL, Excel, IT Ops projects..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              No matching modules, lessons, code snippets, or glossary terms found for &quot;{query}&quot;.
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item, idx) => {
                const Icon =
                  item.kind === 'Module'
                    ? BookOpen
                    : item.kind === 'Code'
                    ? Code2
                    : FileText;
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.to)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      isSelected ? 'bg-blue-50/90' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-slate-900">
                            {item.title}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-600">
                            {item.kind}
                          </span>
                        </div>
                        <p className="truncate text-xs text-slate-600">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-600">
          <span>Search across all 11 modules, 37 lessons, code, and glossary</span>
          <span className="font-mono">↑↓ navigate · ↵ open · ESC close</span>
        </div>
      </div>
    </div>
  );
}
