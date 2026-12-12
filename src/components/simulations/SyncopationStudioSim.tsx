import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

// 8 eighth-note slots = 1 measure of 4/4
// Slots 0, 2, 4, 6 = downbeats (1박, 2박, 3박, 4박)
// Slots 1, 3, 5, 7 = off-beats (엇박: 1&, 2&, 3&, 4&)
const SLOT_LABELS = ['1', '1반', '2', '2반', '3', '3반', '4', '4반'];

const STRAIGHT_PATTERN = [true, false, true, false, true, true, true, false];
const SYNCOPATED_PATTERN = [true, true, false, true, false, true, true, false];

export const SyncopationStudioSim: React.FC = () => {
  const [rhythmSteps, setRhythmSteps] = useState<boolean[]>(SYNCOPATED_PATTERN);
  const [includeSteadyBeat, setIncludeSteadyBeat] = useState<boolean>(true);
  const [bpm, setBpm] = useState<number>(92);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);

  const timerRef = useRef<number | null>(null);
  const slotRef = useRef<number>(0);

  // Detect syncopation: offbeat hit (odd index) followed by silent next downbeat
  const isSyncopatedSlot = (idx: number): boolean => {
    if (idx % 2 === 1 && rhythmSteps[idx]) {
      const nextSlot = (idx + 1) % 8;
      return !rhythmSteps[nextSlot];
    }
    return false;
  };

  const hasSyncopation = rhythmSteps.some((_, idx) => isSyncopatedSlot(idx));

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setActiveSlot(null);
      return;
    }

    // 1 slot = eighth note = half a quarter-note beat
    const eighthMs = Math.round((60 / bpm / 2) * 1000);

    const tick = () => {
      const idx = slotRef.current % 8;
      slotRef.current = (idx + 1) % 8;
      setActiveSlot(idx);

      // Track 1: Steady beat (every even slot: 0, 2, 4, 6)
      if (includeSteadyBeat && idx % 2 === 0) {
        audioEngine.playKick(idx === 0);
      }

      // Track 2: User Rhythm
      if (rhythmSteps[idx]) {
        const sync = idx % 2 === 1 && !rhythmSteps[(idx + 1) % 8];
        audioEngine.playSnareClap(sync || idx === 0);
      }
    };

    tick();
    timerRef.current = window.setInterval(tick, eighthMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, bpm, rhythmSteps, includeSteadyBeat]);

  const toggleSlot = async (idx: number) => {
    await audioEngine.unlock();
    setRhythmSteps((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      if (next[idx]) {
        audioEngine.playSnareClap(idx % 2 === 1);
      }
      return next;
    });
  };

  const applyPreset = async (pattern: boolean[]) => {
    await audioEngine.unlock();
    setRhythmSteps(pattern);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Stage: 2-Track Sequencer */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">4/4박자 · 8분음표 8칸 리듬 스튜디오</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">
              {hasSyncopation ? '당김음(Syncopation)이 살아있는 리듬' : '정박 중심의 안정적인 리듬'}
            </h3>
          </div>
          <div className="text-sm font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-xl">
            {hasSyncopation ? '엇박 강세 감지됨' : '정박 위주 배치'}
          </div>
        </div>

        {/* Tracks */}
        <div className="space-y-5 bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
          {/* Track A: Steady Beat */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-slate-800">트랙 1. 일정한 박 (Beat · 킥 드럼)</span>
              <button
                type="button"
                onClick={() => setIncludeSteadyBeat((v) => !v)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  includeSteadyBeat
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-300 text-slate-600'
                }`}
              >
                {includeSteadyBeat ? '박 반주 켜짐' : '박 반주 꺼짐'}
              </button>
            </div>
            <div className="grid grid-cols-8 gap-2">
              {SLOT_LABELS.map((label, idx) => {
                const isBeatSlot = idx % 2 === 0;
                const isNow = activeSlot === idx;
                return (
                  <div
                    key={label}
                    className={`h-12 rounded-xl border flex flex-col items-center justify-center transition-colors ${
                      isNow && isBeatSlot && includeSteadyBeat
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : isBeatSlot
                        ? 'bg-white border-slate-300 text-slate-800 font-bold'
                        : 'bg-slate-100/70 border-slate-200/70 text-slate-400'
                    }`}
                  >
                    <span className="font-mono-num text-xs">{isBeatSlot ? `${idx / 2 + 1}박` : '·'}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Track B: Interactive Rhythm */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-slate-800">트랙 2. 내가 만드는 리듬 (클랩 소리 · 터치해서 켜기/끄기)</span>
            </div>
            <div className="grid grid-cols-8 gap-2">
              {SLOT_LABELS.map((label, idx) => {
                const isOn = rhythmSteps[idx];
                const isOffbeat = idx % 2 === 1;
                const sync = isSyncopatedSlot(idx);
                const isNow = activeSlot === idx;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleSlot(idx)}
                    className={`min-h-[82px] rounded-xl border p-1.5 flex flex-col items-center justify-center gap-1 transition-all ${
                      isNow && isOn
                        ? 'bg-amber-500 border-amber-500 text-white scale-[1.04]'
                        : isOn
                        ? sync
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-indigo-100 border-indigo-400 text-indigo-950'
                        : isNow
                        ? 'bg-slate-200 border-slate-400 text-slate-700'
                        : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-mono-num text-xs font-bold">{label}</span>
                    <span className="text-[11px] font-semibold">
                      {isOn ? (sync ? '당김!' : '짝!') : isOffbeat ? '엇박' : '쉼'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={async () => {
              await audioEngine.unlock();
              if (!isPlaying) {
                slotRef.current = 0;
              }
              setIsPlaying((p) => !p);
            }}
            className={`min-h-[48px] px-6 py-3 rounded-xl font-semibold text-base inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              isPlaying
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {isPlaying ? '합주 멈추기' : '박 + 리듬 함께 듣기'}
          </button>

          <div className="flex items-center gap-3">
            <label htmlFor="sync-bpm" className="text-xs font-semibold text-slate-600">
              빠르기
            </label>
            <input
              id="sync-bpm"
              type="range"
              min={65}
              max={130}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-32 tablet-slider"
            />
            <span className="font-mono-num text-xs font-bold text-slate-700">{bpm} BPM</span>
          </div>
        </div>
      </div>

      {/* Control Deck: Compare Straight vs Syncopation */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <h4 className="text-base font-bold text-slate-900">정박 vs 당김음 한 번에 비교하기</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            두 버튼을 번갈아 눌러 보면서 2박과 3박 자리가 어떻게 달라지는지 귀로 비교해 보세요.
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => applyPreset(STRAIGHT_PATTERN)}
              className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left transition-colors ${
                JSON.stringify(rhythmSteps) === JSON.stringify(STRAIGHT_PATTERN)
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
              }`}
            >
              <div className="text-sm font-bold">1. 정박 리듬 패턴</div>
              <div className={`text-xs mt-0.5 ${JSON.stringify(rhythmSteps) === JSON.stringify(STRAIGHT_PATTERN) ? 'text-slate-300' : 'text-slate-500'}`}>
                1박, 2박, 3박, 4박 정박마다 소리가 떨어집니다.
              </div>
            </button>

            <button
              type="button"
              onClick={() => applyPreset(SYNCOPATED_PATTERN)}
              className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left transition-colors ${
                JSON.stringify(rhythmSteps) === JSON.stringify(SYNCOPATED_PATTERN)
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-indigo-50/70 border-indigo-200 text-indigo-950 hover:bg-indigo-100/70'
              }`}
            >
              <div className="text-sm font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                2. 당김음(싱코페이션) 패턴
              </div>
              <div className={`text-xs mt-0.5 ${JSON.stringify(rhythmSteps) === JSON.stringify(SYNCOPATED_PATTERN) ? 'text-indigo-100' : 'text-indigo-700'}`}>
                1반·2반 엇박에서 길게 울려 박이 앞으로 당겨집니다.
              </div>
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 space-y-1.5">
          <div className="text-xs font-bold text-amber-900">관찰 포인트</div>
          <p className="text-xs text-amber-950 leading-relaxed">
            당김음 패턴을 틀어 둔 상태에서 <strong>"박 반주 켜짐/꺼짐"</strong>을 눌러 보세요. 일정한 킥 드럼(박)이 함께 울릴 때 엇박의 통통 튀는 느낌이 훨씬 선명하게 들립니다!
          </p>
        </div>
      </div>
    </div>
  );
};
