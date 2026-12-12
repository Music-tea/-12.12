import React, { useRef, useState } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { ConceptBlock, LessonData } from '../types/curriculum';
import { audioEngine } from '../utils/audioEngine';
import { NoteGlyph } from './NoteGlyph';

interface LessonConceptViewProps {
  lesson: LessonData;
  onNextStage: () => void;
}

export const LessonConceptView: React.FC<LessonConceptViewProps> = ({ lesson, onNextStage }) => {
  const [playingDemoId, setPlayingDemoId] = useState<string | null>(null);
  const demoTimersRef = useRef<number[]>([]);

  const stopDemo = () => {
    demoTimersRef.current.forEach((id) => window.clearTimeout(id));
    demoTimersRef.current = [];
    setPlayingDemoId(null);
  };

  const playConceptDemo = async (block: ConceptBlock) => {
    if (!block.audioDemo) return;
    await audioEngine.unlock();

    if (playingDemoId === block.id) {
      stopDemo();
      return;
    }

    stopDemo();
    setPlayingDemoId(block.id);

    const schedule = (fn: () => void, delayMs: number) => {
      const id = window.setTimeout(fn, delayMs);
      demoTimersRef.current.push(id);
    };

    const { type } = block.audioDemo;

    if (type === 'beat-steady') {
      const interval = (60 / 96) * 1000;
      for (let i = 0; i < 4; i++) {
        schedule(() => audioEngine.playWoodblock(i === 0 ? 'strong' : 'weak'), i * interval);
      }
      schedule(() => setPlayingDemoId(null), 4 * interval + 100);
    } else if (type === 'tempo-compare') {
      // 4 beats at 60 BPM (1s each? let's play 3 beats at 60 BPM then pause then 4 beats at 140 BPM)
      for (let i = 0; i < 3; i++) {
        schedule(() => audioEngine.playWoodblock(i === 0 ? 'strong' : 'weak'), i * 1000);
      }
      const fastStart = 3300;
      const fastInterval = (60 / 140) * 1000;
      for (let i = 0; i < 5; i++) {
        schedule(() => audioEngine.playWoodblock(i === 0 ? 'strong' : 'weak'), fastStart + i * fastInterval);
      }
      schedule(() => setPlayingDemoId(null), fastStart + 5 * fastInterval + 150);
    } else if (type === 'note-lengths') {
      // Half note (1.2s), two quarters (0.6s each), four eighths (0.3s each)
      schedule(() => audioEngine.playMarimba(523.25, 1.1, true), 0);
      schedule(() => audioEngine.playMarimba(587.33, 0.55, false), 1250);
      schedule(() => audioEngine.playMarimba(587.33, 0.55, false), 1850);
      schedule(() => audioEngine.playMarimba(659.25, 0.25, true), 2500);
      schedule(() => audioEngine.playMarimba(659.25, 0.25, false), 2800);
      schedule(() => audioEngine.playMarimba(659.25, 0.25, false), 3100);
      schedule(() => audioEngine.playMarimba(659.25, 0.25, false), 3400);
      schedule(() => setPlayingDemoId(null), 3800);
    } else if (type === 'meter-pattern') {
      const interval = 580;
      for (let bar = 0; bar < 2; bar++) {
        for (let beat = 0; beat < 3; beat++) {
          const delay = (bar * 3 + beat) * interval;
          schedule(() => {
            audioEngine.playWoodblock(beat === 0 ? 'strong' : 'weak');
            if (beat === 0) audioEngine.playKick(true);
          }, delay);
        }
      }
      schedule(() => setPlayingDemoId(null), 6 * interval + 150);
    } else if (type === 'syncopation-compare') {
      // Bar 1: Straight (kick on 1,2,3,4 + clap on 1,2,3,4)
      const eighth = 310;
      for (let i = 0; i < 8; i++) {
        schedule(() => {
          if (i % 2 === 0) {
            audioEngine.playKick(i === 0);
            audioEngine.playSnareClap(i === 0);
          }
        }, i * eighth);
      }
      // Bar 2: Syncopated (kick on 1,2,3,4 + clap on 0, 1, 3, 5, 6)
      const bar2Start = 8 * eighth + 400;
      const syncHits = [0, 1, 3, 5, 6];
      for (let i = 0; i < 8; i++) {
        schedule(() => {
          if (i % 2 === 0) audioEngine.playKick(i === 0);
          if (syncHits.includes(i)) audioEngine.playSnareClap(i % 2 === 1);
        }, bar2Start + i * eighth);
      }
      schedule(() => setPlayingDemoId(null), bar2Start + 8 * eighth + 200);
    }
  };

  return (
    <div className="space-y-6">
      {/* Lesson Goal Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
        <div className="text-xs font-medium text-slate-500">
          {lesson.order}차시 개념 학습 · 예상 소요 {lesson.estimatedMinutes}분
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5 text-balance">{lesson.title}</h2>
        <p className="text-base text-slate-600 mt-2.5 leading-relaxed max-w-3xl">{lesson.objective}</p>
      </div>

      {/* Concept Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {lesson.concepts.map((block, index) => (
          <article
            key={block.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-indigo-600">핵심 개념 0{index + 1}</div>
                  <h3 className="text-xl font-bold text-slate-900 mt-1 text-balance">{block.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">{block.subtitle}</p>
                </div>
                {block.glyph && (
                  <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0">
                    <NoteGlyph type={block.glyph} className="w-11 h-11" />
                  </div>
                )}
              </div>

              <p className="text-[15px] text-slate-700 leading-relaxed">{block.body}</p>

              {block.keyFormula && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-900">
                  {block.keyFormula}
                </div>
              )}

              {block.highlightItems && block.highlightItems.length > 0 && (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {block.highlightItems.map((item) => (
                    <div key={item.term} className="px-4 py-3 bg-white flex items-center gap-3">
                      {item.glyph && (
                        <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0">
                          <NoteGlyph type={item.glyph} className="w-8 h-8" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-slate-900">{item.term}</div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {item.meaning}
                          {item.detail ? ` · ${item.detail}` : ''}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {block.audioDemo && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => playConceptDemo(block)}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl border font-semibold text-sm inline-flex items-center gap-2 transition-colors ${
                    playingDemoId === block.id
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-800 hover:bg-indigo-100'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                  {playingDemoId === block.id ? '소리 재생 중 (누르면 정지)' : block.audioDemo.label}
                </button>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Bottom Step Action */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={() => {
            stopDemo();
            onNextStage();
          }}
          className="min-h-[52px] px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base inline-flex items-center gap-2 transition-colors"
        >
          시뮬레이션으로 체험하기
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
