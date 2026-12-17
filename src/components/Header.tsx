import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Code2, Compass, Home, Menu, Search, Terminal, X } from 'lucide-react';
import { useLearning } from '@/src/context/LearningContext';

const NAV_ITEMS = [
  { to: '/modules', label: '3D Modules', icon: BookOpen, end: false },
  { to: '/roadmap', label: 'Step-by-Step', icon: Compass, end: false },
  { to: '/editor', label: 'Code Editor', icon: Code2, end: false },
  { to: '/glossary', label: 'Word Guide', icon: Home, end: false },
];

export function Header() {
  const { setSearchOpen } = useLearning();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Single-Line Brand Lockup with Subtle Hover 3D Tilt */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap focus:outline-none"
        >
          <motion.span
            whileHover={{ rotateY: 16, rotateX: -10, scale: 1.08 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="gemini-gradient-bg flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-[0_2px_10px_rgba(26,115,232,0.25)] transition-shadow duration-200 group-hover:shadow-[0_4px_16px_rgba(26,115,232,0.35)]"
          >
            <Terminal className="h-4 w-4" />
          </motion.span>
          <span className="font-display text-sm font-bold tracking-wider text-[#111827] sm:text-base">
            PYTHON WORLD
          </span>
        </Link>

        {/* Desktop Single-Row Navigation with layoutId Sliding Underline */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'font-semibold text-[#1A73E8]'
                    : 'text-slate-600 hover:text-[#111827]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="header-nav-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="gemini-gradient-bg absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Search Action */}
        <div className="flex shrink-0 items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#8AB4F8] hover:bg-white hover:text-[#111827]"
            aria-label="Open global search"
          >
            <Search className="h-3.5 w-3.5 text-[#1A73E8]" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-[#E5E7EB] bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 md:inline">
              ⌘K
            </kbd>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur-md lg:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
