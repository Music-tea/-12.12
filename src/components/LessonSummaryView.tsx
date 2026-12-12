import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { LessonData, LessonProgressRecord } from '../types/curriculum';
import { NoteGlyph } from './NoteGlyph';

interface LessonSummaryViewProps {
  lesson: LessonData;
  progress: LessonProgressRecord;
  hasNextLesson: boolean;
  onPrevStage: () => void;
  onGoToQuiz: () => void;
  onNextLesson: () => void;
}

export const LessonSummaryView: React.FC<LessonSummaryViewProps> = ({
  lesson,
  progress,
  hasNextLesson,
  onPrevStage,
  onGoToQuiz,
  onNextLesson,
}) => {
  return (
    <div className="space-y-6">
      {/* Summary Header + Score Overview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">{lesson.order}차시 학습 정리</div>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">{lesson.title} 핵심 요약</h2>
        </div>

        <div className="flex items-center gap-4">
          {progress.bestScore !== null ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-right">
              <div className="text-xs font-medium text-emerald-800">확인 퀴즈 최고 기록</div>
              <div className="font-mono-num text-xl font-bold text-emerald-700">
                {progress.bestScore} / {lesson.quiz.length}문항 ({progress.bestScore * 20}점)
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onGoToQuiz}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-semibold text-sm hover:bg-amber-100"
            >
              아직 퀴즈를 풀지 않았어요 · 퀴즈 풀기
            </button>
          )}
        </div>
      </div>

      {/* 3 Core Takeaways */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {lesson.summaryPoints.map((pt, idx) => (
          <div key={pt.title} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-num text-sm font-bold text-indigo-600">요점 0{idx + 1}</span>
              {pt.glyph && (
                <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-800">
                  <NoteGlyph type={pt.glyph} className="w-8 h-8" />
                </div>
              )}
            </div>
            <h3 className="text-lg font-bold text-slate-900 leading-snug">{pt.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{pt.description}</p>
          </div>
        ))}
      </div>

      {/* Self-Check Checklist */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-slate-900">
          <ClipboardCheck className="w-5 h-5 text-indigo-600" />
          스스로 점검하기
        </div>
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          {lesson.selfCheckList.map((item) => (
            <div key={item} className="px-4 py-3.5 bg-white flex items-center gap-3 text-sm text-slate-700">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={onPrevStage}
          className="min-h-[52px] px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          확인 퀴즈로 돌아가기
        </button>

        {hasNextLesson ? (
          <button
            type="button"
            onClick={onNextLesson}
            className="min-h-[52px] px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base inline-flex items-center gap-2"
          >
            다음 차시({lesson.order + 1}차시) 학습하기
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-5 py-3 text-sm font-bold text-indigo-900">
            모든 차시(1~4차시) 학습을 마쳤습니다! 상단 "학습 기록"에서 전체 점수를 확인해 보세요.
          </div>
        )}
      </div>
    </div>
  );
};
