export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type LearningTrack = 'IT Operations' | 'Data Analysis' | 'Automation';
export type ExplanationDepth = 'beginner' | 'technical';
export type WorkspaceMode = 'learn' | 'architecture' | 'code' | 'sandbox';

export interface CodeLineExplanation {
  line: number;
  beginner: string;
  technical: string;
  variables?: Record<string, string>;
  output?: string;
}

export interface ArchNodeSpec {
  id: string;
  label: string;
  sublabel: string;
  category: 'source' | 'process' | 'data' | 'service' | 'output';
  x: number;
  y: number;
  tooltip: string;
}

export interface ArchEdgeSpec {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface ExecutionStep {
  id: string;
  title: string;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  codeLines: number[];
  beginnerNote: string;
  technicalNote: string;
  variables: Record<string, string>;
  consoleOutput?: string;
  glossaryTermId?: string;
}

export interface PracticeExercise {
  id: string;
  title: string;
  type: 'predict-output' | 'fill-blank' | 'code-challenge';
  difficulty?: DifficultyLevel;
  track?: LearningTrack;
  prompt: string;
  starterCode: string;
  sampleInput?: string;
  solutionCode?: string;
  options?: string[];
  correctAnswer: string;
  hint: string;
  explanation: string;
  expectedOutput: string;
}

export type AssessmentQuestionKind = 'mcq' | 'predict-output' | 'error-id' | 'fill-blank';

export interface QuizQuestion {
  id: string;
  kind?: AssessmentQuestionKind;
  difficulty?: DifficultyLevel;
  track?: LearningTrack;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  fillBlankAnswer?: string;
  beginnerExplanation: string;
  technicalExplanation: string;
}

export interface InterviewQA {
  question: string;
  answer: string;
}

export type SandboxType =
  | 'fundamentals-trace'
  | 'oop-server'
  | 'venv-cli'
  | 'pandas-explorer'
  | 'numpy-metrics'
  | 'flask-api'
  | 'sql-pipeline'
  | 'charts-lab';

export interface Lesson {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  subtitle: string;
  learningObjective?: string;
  estimatedMinutes: number;
  difficulty: DifficultyLevel;
  track?: LearningTrack;
  comingSoon?: boolean;
  isSimulatedData?: boolean;
  isSupplementary?: boolean;
  supplementaryNote?: string;
  sourceFile: string;
  whatIsIt: { beginner: string; technical: string };
  whyItMatters: { beginner: string; technical: string };
  whereUsed: string[];
  detailedTheory: { beginner: string[]; technical: string[] };
  syntaxPattern: string;
  code: string;
  lineExplanations: CodeLineExplanation[];
  expectedOutput: string;
  internalExecution: { beginner: string; technical: string };
  realWorldExample: string;
  commonMistakes: { mistake: string; fix: string }[];
  bestPractices?: string[];
  summaryPoints?: string[];
  interviewQA: InterviewQA[];
  connectionToNext: string;
  glossaryTermIds: string[];
  architecture: {
    title: string;
    nodes: ArchNodeSpec[];
    edges: ArchEdgeSpec[];
    steps: ExecutionStep[];
  };
  sandboxType?: SandboxType;
  exercises: PracticeExercise[];
}

export type ModulePhase =
  | 'Setup & Environment'
  | 'Core Foundations'
  | 'Data & Analytics'
  | 'APIs & Databases'
  | 'Automation & Projects';

export interface PythonModule {
  id: string;
  number: number;
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  difficulty: DifficultyLevel;
  track?: LearningTrack;
  estimatedTime: string;
  accentColor: string;
  spineColor: string;
  iconName: string;
  phase: ModulePhase;
  sourceFiles: string[];
  objectives: string[];
  lessons: Lesson[];
  quiz: QuizQuestion[];
}

export interface GlossaryReference {
  source: 'W3Schools' | 'GeeksforGeeks';
  title: string;
  url: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category:
    | 'Python Core'
    | 'OOP'
    | 'Daily Tools'
    | 'Pandas & Data'
    | 'NumPy & Math'
    | 'Flask & APIs'
    | 'Excel & Files'
    | 'Database & SQL'
    | 'Visualization'
    | 'IT Ops & Projects';
  shortDefinition: string;
  analogy?: string;
  beginnerExplanation: string;
  technicalExplanation: string;
  syntaxExample: string;
  relatedModuleId: string;
  relatedLessonId: string;
  references?: GlossaryReference[];
}

export interface RecentLessonVisit {
  moduleId: string;
  lessonId: string;
  title: string;
  moduleTitle: string;
  visitedAt: string;
}

export interface AssessmentAttempt {
  moduleId: string;
  score: number;
  total: number;
  percentage: number;
  answers: Record<string, string | number>;
  submittedAt: string;
}

export interface UserProgressState {
  startedLessonIds: string[];
  completedLessonIds: string[];
  completedExerciseIds: string[];
  recentlyVisited: RecentLessonVisit[];
  lastVisited: { moduleId: string; lessonId: string } | null;
  assessmentAttempts: Record<string, AssessmentAttempt>;
  activityDates: string[];
}
