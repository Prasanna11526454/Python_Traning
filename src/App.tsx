import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { LearningProvider } from '@/src/context/LearningContext';
import { WarpTransitionProvider } from '@/src/context/WarpTransitionContext';
import { Header } from '@/src/components/Header';
import { GlobalSearchModal } from '@/src/components/GlobalSearchModal';
import { WelcomePage } from '@/src/pages/WelcomePage';
import { BookshelfPage } from '@/src/pages/BookshelfPage';
import { ModuleOverviewPage } from '@/src/pages/ModuleOverviewPage';

const WorkspacePage = lazy(() =>
  import('@/src/pages/WorkspacePage').then((m) => ({ default: m.WorkspacePage }))
);
const CodeEditorPage = lazy(() =>
  import('@/src/pages/CodeEditorPage').then((m) => ({ default: m.CodeEditorPage }))
);
const RoadmapPage = lazy(() =>
  import('@/src/pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage }))
);
const GlossaryPage = lazy(() =>
  import('@/src/pages/GlossaryPage').then((m) => ({ default: m.GlossaryPage }))
);

function GeminiEdgeGlowBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F8F9FA]"
    >
      {/* Subtle airy blue-indigo-violet radial glow strictly at the outer edges */}
      <div
        className="absolute -left-40 -top-40 h-[440px] w-[440px] rounded-full opacity-28 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(66, 133, 244, 0.35) 0%, rgba(138, 180, 248, 0.14) 55%, transparent 80%)',
        }}
      />
      <div
        className="absolute -right-40 top-12 h-[420px] w-[420px] rounded-full opacity-24 blur-[125px]"
        style={{
          background:
            'radial-gradient(circle, rgba(99, 102, 241, 0.28) 0%, rgba(139, 92, 246, 0.12) 55%, transparent 80%)',
        }}
      />
      <div
        className="absolute -bottom-44 left-[20%] h-[380px] w-[520px] rounded-full opacity-20 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(138, 180, 248, 0.28) 0%, rgba(199, 210, 254, 0.12) 55%, transparent 80%)',
        }}
      />
    </div>
  );
}

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center font-mono text-xs font-medium text-[#1A73E8]">
      Loading workspace...
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          <Routes location={location}>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/modules" element={<BookshelfPage />} />
            <Route path="/modules/:moduleId" element={<ModuleOverviewPage />} />
            <Route path="/modules/:moduleId/learn" element={<WorkspacePage />} />
            <Route path="/modules/:moduleId/learn/:lessonId" element={<WorkspacePage />} />
            <Route path="/editor" element={<CodeEditorPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/glossary" element={<GlossaryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </Suspense>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LearningProvider>
        <WarpTransitionProvider>
          <BrowserRouter>
            <div className="relative flex min-h-screen flex-col bg-[#F8F9FA] text-[#111827]">
              <GeminiEdgeGlowBackdrop />
              <Header />
              <GlobalSearchModal />
              <div className="relative z-10 flex-1">
                <AnimatedRoutes />
              </div>
              <footer className="relative z-10 border-t border-[#E5E7EB] bg-white px-4 py-4 text-center text-xs text-slate-600">
                <span>PYTHON WORLD · Learn Python by Seeing How Everything Works · Made by IT Ops</span>
              </footer>
            </div>
          </BrowserRouter>
        </WarpTransitionProvider>
      </LearningProvider>
    </MotionConfig>
  );
}
