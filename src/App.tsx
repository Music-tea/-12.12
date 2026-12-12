/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3, BookOpen, CheckCircle2, ClipboardCheck, HelpCircle, Sliders } from 'lucide-react';
import { LESSONS } from './data/lessonsData';
import { LearningProgressState, LessonId, StageId } from './types/curriculum';
import { clearProgress, loadProgress, saveProgress } from './utils/storage';
import { LessonConceptView } from './components/LessonConceptView';
import { LessonQuizView } from './components/LessonQuizView';
import { LessonSummaryView } from './components/LessonSummaryView';
import { ProgressModal } from './components/ProgressModal';
import { BeatTempoSim } from './components/simulations/BeatTempoSim';
import { NoteLengthSim } from './components/simulations/NoteLengthSim';
import { MeterConductingSim } from './components/simulations/MeterConductingSim';
import { SyncopationStudioSim } from './components/simulations/SyncopationStudioSim';

const STAGE_ORDER: { id: StageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'concept', label: '1. 개념 설명', icon: BookOpen },
  { id: 'simulation', label: '2. 시뮬레이션', icon: Sliders },
  { id: 'quiz', label: '3. 확인 퀴즈 (5문항)', icon: HelpCircle },
  { id: 'summary', label: '4. 정리', icon: ClipboardCheck },
];

export default function App() {
  const [activeLessonId, setActiveLessonId] = useState<LessonId>('lesson1');
  const [activeStage, setActiveStage] = useState<StageId>('concept');
  const [progress, setProgress] = useState<LearningProgressState>(() => loadProgress());
  const [isProgressOpen, setIsProgressOpen] = useState<boolean>(false);

  const activeLessonIndex = LESSONS.findIndex((l) => l.id === activeLessonId);
  const activeLesson = LESSONS[activeLessonIndex] ?? LESSONS[0];
  const lessonProgress = progress.lessons[activeLesson.id];

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const markStageVisited = (lessonId: LessonId, stageId: StageId) => {
    setProgress((prev) => {
      const current = prev.lessons[lessonId];
      if (current.visitedStages.includes(stageId)) {
        return prev;
      }
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...current,
            visitedStages: [...current.visitedStages, stageId],
          },
        },
      };
    });
  };

  const handleSelectLesson = (lessonId: LessonId) => {
    setActiveLessonId(lessonId);
    setActiveStage('concept');
    markStageVisited(lessonId, 'concept');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStage = (stageId: StageId) => {
    setActiveStage(stageId);
    markStageVisited(activeLesson.id, stageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectQuizAnswer = (questionId: string, choiceIndex: number) => {
    setProgress((prev) => {
      const current = prev.lessons[activeLesson.id];
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [activeLesson.id]: {
            ...current,
            quizAnswers: {
              ...current.quizAnswers,
              [questionId]: choiceIndex,
            },
          },
        },
      };
    });
  };

  const handleSubmitQuiz = () => {
    setProgress((prev) => {
      const current = prev.lessons[activeLesson.id];
      const score = activeLesson.quiz.reduce((sum, q) => {
        return current.quizAnswers[q.id] === q.correctIndex ? sum + 1 : sum;
      }, 0);
      const best = current.bestScore === null ? score : Math.max(current.bestScore, score);
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [activeLesson.id]: {
            ...current,
            quizSubmitted: true,
            latestScore: score,
            bestScore: best,
            lastUpdatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleRetryQuiz = () => {
    setProgress((prev) => {
      const current = prev.lessons[activeLesson.id];
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [activeLesson.id]: {
            ...current,
            quizAnswers: {},
            quizSubmitted: false,
          },
        },
      };
    });
  };

  const handleResetAllProgress = () => {
    const fresh = clearProgress();
    setProgress(fresh);
  };

  const renderSimulation = () => {
    switch (activeLesson.id) {
      case 'lesson1':
        return <BeatTempoSim />;
      case 'lesson2':
        return <NoteLengthSim />;
      case 'lesson3':
        return <MeterConductingSim />;
      case 'lesson4':
        return <SyncopationStudioSim />;
      default:
        return null;
    }
  };

  const totalBestScore = LESSONS.reduce((acc, l) => acc + (progress.lessons[l.id].bestScore ?? 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation Bar (Strict 3-Zone Contract: Brand — Lesson Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSelectLesson('lesson1');
            }}
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            리듬과 박자 연구실(노쌤)
          </a>

          {/* Zone 2: Clean Single-line Lesson Tabs */}
          <nav
            aria-label="차시별 학습 이동"
            className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-1"
          >
            {LESSONS.map((lesson) => {
              const isActive = lesson.id === activeLesson.id;
              const isCompleted = progress.lessons[lesson.id].bestScore !== null;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => handleSelectLesson(lesson.id)}
                  className={`min-h-[40px] py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{lesson.shortTitle}</span>
                  {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <button
            type="button"
            onClick={() => setIsProgressOpen(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <BarChart3 className="w-4 h-4" />
            <span>학습 기록 ({totalBestScore}/20)</span>
          </button>
        </div>
      </header>

      {/* Main Tablet Workspace */}
      <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Stage Stepper Toolbar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-2 grid grid-cols-2 md:grid-cols-4 gap-2">
          {STAGE_ORDER.map((stage) => {
            const Icon = stage.icon;
            const isActive = activeStage === stage.id;
            const isVisited = lessonProgress.visitedStages.includes(stage.id);

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => handleSelectStage(stage.id)}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : isVisited
                    ? 'bg-slate-50 text-slate-800 hover:bg-slate-100'
                    : 'bg-white text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{stage.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Stage Content */}
        {activeStage === 'concept' && (
          <LessonConceptView lesson={activeLesson} onNextStage={() => handleSelectStage('simulation')} />
        )}

        {activeStage === 'simulation' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="text-xs font-medium text-slate-500">{activeLesson.order}차시 탐구 시뮬레이션</div>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">{activeLesson.simulationTitle}</h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">{activeLesson.simulationGuide}</p>
            </div>

            {renderSimulation()}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() => handleSelectStage('concept')}
                className="min-h-[52px] px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                개념 설명 다시 보기
              </button>

              <button
                type="button"
                onClick={() => handleSelectStage('quiz')}
                className="min-h-[52px] px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base inline-flex items-center gap-2"
              >
                확인 퀴즈 5문항 풀기
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {activeStage === 'quiz' && (
          <LessonQuizView
            lesson={activeLesson}
            progress={lessonProgress}
            onSelectAnswer={handleSelectQuizAnswer}
            onSubmitQuiz={handleSubmitQuiz}
            onRetryQuiz={handleRetryQuiz}
            onPrevStage={() => handleSelectStage('simulation')}
            onNextStage={() => handleSelectStage('summary')}
          />
        )}

        {activeStage === 'summary' && (
          <LessonSummaryView
            lesson={activeLesson}
            progress={lessonProgress}
            hasNextLesson={activeLessonIndex < LESSONS.length - 1}
            onPrevStage={() => handleSelectStage('quiz')}
            onGoToQuiz={() => handleSelectStage('quiz')}
            onNextLesson={() => {
              const next = LESSONS[activeLessonIndex + 1];
              if (next) handleSelectLesson(next.id);
            }}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>음악 '리듬과 박자' 단원 학습 앱 · 한국어 태블릿 최적화</span>
          <span>퀴즈 점수 브라우저 로컬 저장 · 정적 웹 앱</span>
        </div>
      </footer>

      <ProgressModal
        isOpen={isProgressOpen}
        progress={progress}
        onClose={() => setIsProgressOpen(false)}
        onSelectLesson={handleSelectLesson}
        onResetAll={handleResetAllProgress}
      />
    </div>
  );
}
