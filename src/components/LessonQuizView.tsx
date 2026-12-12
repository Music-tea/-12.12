import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { LessonData, LessonProgressRecord } from '../types/curriculum';
import { audioEngine } from '../utils/audioEngine';
import { NoteGlyph } from './NoteGlyph';

interface LessonQuizViewProps {
  lesson: LessonData;
  progress: LessonProgressRecord;
  onSelectAnswer: (questionId: string, choiceIndex: number) => void;
  onSubmitQuiz: () => void;
  onRetryQuiz: () => void;
  onPrevStage: () => void;
  onNextStage: () => void;
}

export const LessonQuizView: React.FC<LessonQuizViewProps> = ({
  lesson,
  progress,
  onSelectAnswer,
  onSubmitQuiz,
  onRetryQuiz,
  onPrevStage,
  onNextStage,
}) => {
  const answeredCount = lesson.quiz.filter((q) => typeof progress.quizAnswers[q.id] === 'number').length;
  const allAnswered = answeredCount === lesson.quiz.length;

  const correctCount = lesson.quiz.reduce((sum, q) => {
    return progress.quizAnswers[q.id] === q.correctIndex ? sum + 1 : sum;
  }, 0);

  const handleSubmit = async () => {
    await audioEngine.unlock();
    onSubmitQuiz();
    audioEngine.playFeedback(correctCount >= 3);
  };

  return (
    <div className="space-y-6">
      {/* Quiz Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            {lesson.order}차시 확인 퀴즈 · 5문항 · 브라우저 자동 저장
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">배운 내용을 5문항으로 확인해요</h2>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-xs text-slate-500">풀이 현황</div>
            <div className="font-mono-num text-xl font-bold text-slate-900">
              {answeredCount} / {lesson.quiz.length}
            </div>
          </div>
          {progress.bestScore !== null && (
            <div className="text-right pl-6 border-l border-slate-200">
              <div className="text-xs text-slate-500">내 최고 점수</div>
              <div className="font-mono-num text-xl font-bold text-indigo-600">
                {progress.bestScore} / {lesson.quiz.length}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Result Banner when submitted */}
      {progress.quizSubmitted && (
        <div
          className={`rounded-2xl border p-6 flex flex-wrap items-center justify-between gap-4 ${
            correctCount >= 4
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <div className="space-y-1">
            <div className="text-sm font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              채점 완료 · 브라우저에 점수가 저장되었습니다
            </div>
            <p className="text-xl font-bold">
              5문항 중 <span className="font-mono-num">{correctCount}문항</span> 정답 ({correctCount * 20}점)
            </p>
            <p className="text-sm opacity-90">
              {correctCount === 5
                ? '완벽합니다! 이번 차시의 리듬과 박자 원리를 모두 정확히 이해했어요.'
                : correctCount >= 3
                ? '잘했습니다! 아래 오답 해설을 한 번 더 살펴보고 완벽 점수에 도전해 보세요.'
                : '괜찮아요! 해설을 읽고 시뮬레이션에서 직접 소리를 들어본 뒤 다시 풀어 보세요.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onRetryQuiz}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 font-semibold text-sm inline-flex items-center gap-2 hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            퀴즈 다시 풀기
          </button>
        </div>
      )}

      {/* 5 Questions */}
      <div className="space-y-5">
        {lesson.quiz.map((q, qIdx) => {
          const selected = progress.quizAnswers[q.id];
          const isSubmitted = progress.quizSubmitted;
          const isCorrect = selected === q.correctIndex;

          return (
            <section key={q.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1 min-w-[240px]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <span className="font-mono-num text-indigo-600">문항 0{qIdx + 1}</span>
                    {isSubmitted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> 정답
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" /> 오답
                            </>
                          )}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1.5 leading-snug">{q.question}</h3>
                </div>

                {q.glyph && (
                  <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0">
                    <NoteGlyph type={q.glyph} className="w-12 h-12" />
                  </div>
                )}
              </div>

              {/* Choice Buttons (Tablet-friendly 2-column grid) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {q.choices.map((choice, cIdx) => {
                  const isChosen = selected === cIdx;
                  const isActualAnswer = q.correctIndex === cIdx;

                  let styleClass =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300';

                  if (isSubmitted) {
                    if (isActualAnswer) {
                      styleClass = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                    } else if (isChosen && !isActualAnswer) {
                      styleClass = 'bg-rose-50 border-rose-400 text-rose-950';
                    } else {
                      styleClass = 'bg-white border-slate-200 text-slate-400';
                    }
                  } else if (isChosen) {
                    styleClass = 'bg-indigo-50 border-indigo-600 text-indigo-950 font-semibold';
                  }

                  return (
                    <button
                      key={cIdx}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => onSelectAnswer(q.id, cIdx)}
                      className={`min-h-[54px] px-4 py-3 rounded-xl border text-left flex items-center gap-3 transition-colors ${styleClass}`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg font-mono-num text-xs font-bold flex items-center justify-center shrink-0 border ${
                          isSubmitted && isActualAnswer
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : isSubmitted && isChosen && !isActualAnswer
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : isChosen
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white border-slate-300 text-slate-600'
                        }`}
                      >
                        {cIdx + 1}
                      </span>
                      <span className="text-[15px] leading-snug">{choice}</span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation after submission */}
              {isSubmitted && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-700 leading-relaxed">
                  <span className="font-bold text-slate-900 mr-1.5">해설:</span>
                  {q.explanation}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={onPrevStage}
          className="min-h-[52px] px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          시뮬레이션으로 돌아가기
        </button>

        <div className="flex items-center gap-3">
          {!progress.quizSubmitted ? (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmit}
              className={`min-h-[52px] px-7 py-3 rounded-xl font-semibold text-base inline-flex items-center gap-2 transition-colors ${
                allAnswered
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              {allAnswered ? '5문항 채점하고 저장하기' : `나머지 ${lesson.quiz.length - answeredCount}문항을 선택해 주세요`}
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextStage}
              className="min-h-[52px] px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base inline-flex items-center gap-2"
            >
              핵심 정리로 이동하기
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
