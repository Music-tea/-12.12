export type LessonId = 'lesson1' | 'lesson2' | 'lesson3' | 'lesson4';

export type StageId = 'concept' | 'simulation' | 'quiz' | 'summary';

export type GlyphType =
  | 'whole-note'
  | 'dotted-half-note'
  | 'half-note'
  | 'quarter-note'
  | 'eighth-note'
  | 'eighth-pair'
  | 'sixteenth-quad'
  | 'whole-rest'
  | 'half-rest'
  | 'quarter-rest'
  | 'eighth-rest'
  | 'meter-2-4'
  | 'meter-3-4'
  | 'meter-4-4'
  | 'meter-6-8';

export interface ConceptBlock {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  keyFormula?: string;
  glyph?: GlyphType;
  audioDemo?: {
    label: string;
    type: 'beat-steady' | 'tempo-compare' | 'note-lengths' | 'meter-pattern' | 'syncopation-compare';
    param?: string;
  };
  highlightItems?: {
    term: string;
    meaning: string;
    detail?: string;
    glyph?: GlyphType;
  }[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  glyph?: GlyphType;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export interface SummaryPoint {
  title: string;
  description: string;
  glyph?: GlyphType;
}

export interface LessonData {
  id: LessonId;
  order: number;
  shortTitle: string;
  title: string;
  objective: string;
  estimatedMinutes: number;
  concepts: ConceptBlock[];
  simulationTitle: string;
  simulationGuide: string;
  quiz: QuizQuestion[];
  summaryPoints: SummaryPoint[];
  selfCheckList: string[];
}

export interface LessonProgressRecord {
  visitedStages: StageId[];
  quizAnswers: Record<string, number>;
  quizSubmitted: boolean;
  latestScore: number | null;
  bestScore: number | null;
  lastUpdatedAt: string | null;
}

export interface LearningProgressState {
  version: number;
  lessons: Record<LessonId, LessonProgressRecord>;
}
