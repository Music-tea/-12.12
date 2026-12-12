import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import { LearningProgressState, LessonId } from '../types/curriculum';
import { LESSONS } from '../data/lessonsData';

interface ProgressModalProps {
  isOpen: boolean;
  progress: LearningProgressState;
  onClose: () => void;
  onSelectLesson: (lessonId: LessonId) => void;
  onResetAll: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  progress,
  onClose,
  onSelectLesson,
  onResetAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const completedCount = LESSONS.filter((l) => progress.lessons[l.id].bestScore !== null).length;
  const totalBestScore = LESSONS.reduce((sum, l) => sum + (progress.lessons[l.id].bestScore ?? 0), 0);
  const maxPossible = LESSONS.reduce((sum, l) => sum + l.quiz.length, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs font-medium text-slate-500">브라우저 로컬 저장 기록</div>
            <h2 id="progress-modal-title" className="text-xl font-bold text-slate-900 mt-0.5">
              리듬과 박자 단원 학습 기록
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="창 닫기"
            className="w-11 h-11 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-xs font-medium text-slate-500">퀴즈 완료 차시</div>
            <div className="font-mono-num text-2xl font-bold text-slate-900 mt-1">
              {completedCount} / {LESSONS.length} 차시
            </div>
          </div>
          <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4">
            <div className="text-xs font-medium text-indigo-800">단원 누적 최고 점수</div>
            <div className="font-mono-num text-2xl font-bold text-indigo-700 mt-1">
              {totalBestScore} / {maxPossible} 문항
            </div>
          </div>
        </div>

        {/* Per-Lesson Rows */}
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          {LESSONS.map((lesson) => {
            const rec = progress.lessons[lesson.id];
            const hasScore = rec.bestScore !== null;
            return (
              <div key={lesson.id} className="p-4 bg-white flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    {hasScore && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                    {lesson.title}
                  </div>
                  <div className="text-xs text-slate-500">
                    방문 단계 {rec.visitedStages.length} / 4 ·{' '}
                    {hasScore
                      ? `최고 ${rec.bestScore}/${lesson.quiz.length}문항 (${(rec.bestScore ?? 0) * 20}점)`
                      : '아직 퀴즈를 풀지 않았습니다'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectLesson(lesson.id);
                    onClose();
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 whitespace-nowrap"
                >
                  차시로 이동
                </button>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-500">
          모든 점수와 학습 기록은 서버로 전송되지 않고 현재 사용 중인 태블릿/브라우저에만 안전하게 저장됩니다.
        </p>

        {/* Footer Reset & Close */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 font-semibold text-xs inline-flex items-center gap-1.5 hover:bg-rose-100"
            >
              <RotateCcw className="w-4 h-4" />
              저장된 점수 초기화
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-rose-700">정말 모든 점수를 지울까요?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold text-xs"
              >
                네, 초기화
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-semibold text-xs"
              >
                취소
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
