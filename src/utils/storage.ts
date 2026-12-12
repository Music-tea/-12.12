import { LearningProgressState, LessonId, LessonProgressRecord, StageId } from '../types/curriculum';

const STORAGE_KEY = 'rhythm_meter_learning_v1';

const createEmptyLessonRecord = (): LessonProgressRecord => ({
  visitedStages: ['concept'],
  quizAnswers: {},
  quizSubmitted: false,
  latestScore: null,
  bestScore: null,
  lastUpdatedAt: null,
});

export const createInitialProgress = (): LearningProgressState => ({
  version: 1,
  lessons: {
    lesson1: createEmptyLessonRecord(),
    lesson2: createEmptyLessonRecord(),
    lesson3: createEmptyLessonRecord(),
    lesson4: createEmptyLessonRecord(),
  },
});

export function loadProgress(): LearningProgressState {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    const base = createInitialProgress();
    if (!parsed || typeof parsed !== 'object' || !parsed.lessons) {
      return base;
    }
    (['lesson1', 'lesson2', 'lesson3', 'lesson4'] as LessonId[]).forEach((id) => {
      const saved = parsed.lessons?.[id];
      if (saved) {
        base.lessons[id] = {
          visitedStages: Array.isArray(saved.visitedStages) && saved.visitedStages.length > 0
            ? (saved.visitedStages as StageId[])
            : ['concept'],
          quizAnswers: saved.quizAnswers && typeof saved.quizAnswers === 'object' ? saved.quizAnswers : {},
          quizSubmitted: Boolean(saved.quizSubmitted),
          latestScore: typeof saved.latestScore === 'number' ? saved.latestScore : null,
          bestScore: typeof saved.bestScore === 'number' ? saved.bestScore : null,
          lastUpdatedAt: typeof saved.lastUpdatedAt === 'string' ? saved.lastUpdatedAt : null,
        };
      }
    });
    return base;
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(state: LearningProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function clearProgress(): LearningProgressState {
  const empty = createInitialProgress();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return empty;
}
