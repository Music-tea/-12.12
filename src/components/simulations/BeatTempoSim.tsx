import React, { useEffect, useRef, useState } from 'react';
import { Hand, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

interface TempoPreset {
  name: string;
  korean: string;
  bpm: number;
  range: string;
}

const TEMPO_PRESETS: TempoPreset[] = [
  { name: 'Largo', korean: '라르고 (아주 느리게)', bpm: 50, range: '40~58' },
  { name: 'Andante', korean: '안단테 (걷는 빠르기)', bpm: 76, range: '72~84' },
  { name: 'Moderato', korean: '모데라토 (보통 빠르기)', bpm: 104, range: '96~112' },
  { name: 'Allegro', korean: '알레그로 (빠르게)', bpm: 132, range: '120~148' },
  { name: 'Presto', korean: '프레스토 (매우 빠르게)', bpm: 168, range: '160~184' },
];

function getTempoLabel(bpm: number): string {
  if (bpm < 60) return 'Largo · 아주 느리고 폭넓게';
  if (bpm < 88) return 'Andante · 걷는 듯한 느린 빠르기';
  if (bpm < 118) return 'Moderato · 알맞은 보통 빠르기';
  if (bpm < 154) return 'Allegro · 빠르고 경쾌하게';
  return 'Presto · 매우 빠르게';
}

export const BeatTempoSim: React.FC = () => {
  const [bpm, setBpm] = useState<number>(96);
  const [beatsPerBar, setBeatsPerBar] = useState<number>(4);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentBeat, setCurrentBeat] = useState<number>(0);
  const [swingSide, setSwingSide] = useState<-1 | 1>(1);
  const [tapTimestamps, setTapTimestamps] = useState<number[]>([]);
  const [tapFeedback, setTapFeedback] = useState<string>('버튼을 일정하게 4번 이상 터치해 보세요.');

  const timerRef = useRef<number | null>(null);
  const beatRef = useRef<number>(0);

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const intervalMs = Math.round((60 / bpm) * 1000);

    const tick = () => {
      const nextBeat = (beatRef.current % beatsPerBar) + 1;
      beatRef.current = nextBeat;
      setCurrentBeat(nextBeat);
      setSwingSide((prev) => (prev === 1 ? -1 : 1));
      const accent = nextBeat === 1 ? 'strong' : beatsPerBar === 4 && nextBeat === 3 ? 'medium' : 'weak';
      audioEngine.playWoodblock(accent);
    };

    // Trigger immediately on start if beat is 0
    if (beatRef.current === 0) {
      tick();
    }

    timerRef.current = window.setInterval(tick, intervalMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, bpm, beatsPerBar]);

  const handleTogglePlay = async () => {
    await audioEngine.unlock();
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      beatRef.current = 0;
      setCurrentBeat(0);
      setIsPlaying(true);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    beatRef.current = 0;
    setCurrentBeat(0);
    setBpm(96);
    setBeatsPerBar(4);
    setTapTimestamps([]);
    setTapFeedback('버튼을 일정하게 4번 이상 터치해 보세요.');
  };

  const handleTapTempo = async () => {
    await audioEngine.unlock();
    audioEngine.playWoodblock('medium');
    const now = performance.now();
    setTapTimestamps((prev) => {
      const recent = prev.filter((t) => now - t < 2500);
      const updated = [...recent, now].slice(-6);
      if (updated.length >= 2) {
        let sum = 0;
        for (let i = 1; i < updated.length; i++) {
          sum += updated[i] - updated[i - 1];
        }
        const avgMs = sum / (updated.length - 1);
        const measuredBpm = Math.min(200, Math.max(40, Math.round(60000 / avgMs)));
        setBpm(measuredBpm);
        setTapFeedback(`${updated.length}회 측정 평균: ${measuredBpm} BPM 적용됨`);
      } else {
        setTapFeedback('계속 일정한 간격으로 두드려 보세요...');
      }
      return updated;
    });
  };

  const pendulumAngle = !isPlaying && currentBeat === 0 ? 0 : swingSide * 26;
  const transitionMs = Math.max(120, Math.min(600, Math.round((60 / bpm) * 850)));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">실시간 박자 진자 · 메트로놈</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{getTempoLabel(bpm)}</h3>
          </div>
          <div className="text-right">
            <span className="font-mono-num text-3xl font-bold text-indigo-600">{bpm}</span>
            <span className="text-sm font-semibold text-slate-500 ml-1.5">BPM</span>
          </div>
        </div>

        {/* Pendulum SVG Stage */}
        <div className="relative bg-slate-50 border border-slate-200/80 rounded-xl py-6 px-4 flex flex-col items-center justify-center min-h-[260px]">
          <svg viewBox="0 0 280 200" className="w-full max-w-[300px] h-[190px]" aria-label="메트로놈 진자 움직임">
            {/* Metronome body */}
            <path d="M90 185 L118 22 H162 L190 185 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.5" />
            <line x1="140" y1="36" x2="140" y2="172" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="4 4" />
            {/* Tick marks */}
            <path d="M84 62 L94 66 M196 62 L186 66" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />

            {/* Moving pendulum arm */}
            <g
              style={{
                transformOrigin: '140px 172px',
                transform: `rotate(${pendulumAngle}deg)`,
                transition: `transform ${transitionMs}ms cubic-bezier(0.25, 0.8, 0.25, 1)`,
              }}
            >
              <line x1="140" y1="172" x2="140" y2="30" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
              {/* Weight position slides slightly with BPM (lower = faster, higher = slower like real metronome) */}
              <polygon
                points="126,75 154,75 149,96 131,96"
                fill={currentBeat === 1 ? '#4f46e5' : '#0f172a'}
                transform={`translate(0, ${Math.round(((bpm - 40) / 160) * 52)})`}
              />
              <circle cx="140" cy="172" r="7" fill="#4f46e5" />
            </g>
          </svg>

          {/* Beat Indicator Tiles */}
          <div className="mt-4 w-full max-w-md grid gap-3" style={{ gridTemplateColumns: `repeat(${beatsPerBar}, minmax(0, 1fr))` }}>
            {Array.from({ length: beatsPerBar }, (_, idx) => {
              const beatNum = idx + 1;
              const isActive = currentBeat === beatNum;
              const isStrong = beatNum === 1;
              return (
                <div
                  key={beatNum}
                  className={`rounded-xl border py-3 px-2 text-center transition-transform duration-150 ${
                    isActive
                      ? isStrong
                        ? 'bg-indigo-600 border-indigo-600 text-white scale-[1.03]'
                        : 'bg-amber-500 border-amber-500 text-white scale-[1.02]'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="font-mono-num text-xl font-bold">{beatNum}</div>
                  <div className={`text-xs font-medium mt-0.5 ${isActive ? 'text-white/90' : 'text-slate-500'}`}>
                    {isStrong ? '강박' : beatsPerBar === 4 && beatNum === 3 ? '중강' : '약박'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Transport Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleTogglePlay}
              className={`min-h-[48px] px-6 py-3 rounded-xl font-semibold text-base inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                isPlaying
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {isPlaying ? '정지하기' : '메트로놈 켜기'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[48px] px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-sm inline-flex items-center gap-2 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              초기화
            </button>
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-slate-400" />
            <span>1초 간격 = 60 BPM · 현재 박 간격 {(60 / bpm).toFixed(2)}초</span>
          </div>
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          {/* BPM Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="bpm-slider" className="text-sm font-semibold text-slate-900">
                빠르기 조절 (BPM)
              </label>
              <span className="font-mono-num text-sm font-semibold text-indigo-600">{bpm} BPM</span>
            </div>
            <input
              id="bpm-slider"
              type="range"
              min={40}
              max={200}
              step={1}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full tablet-slider"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1.5 font-mono-num">
              <span>40 (매우 느림)</span>
              <span>120</span>
              <span>200 (매우 빠름)</span>
            </div>
          </div>

          {/* Tempo Presets */}
          <div>
            <p className="text-sm font-semibold text-slate-900 mb-2.5">이탈리아어 빠르기말 선택</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {TEMPO_PRESETS.map((preset) => {
                const selected = Math.abs(bpm - preset.bpm) <= 6;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={async () => {
                      await audioEngine.unlock();
                      setBpm(preset.bpm);
                    }}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      selected
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-950'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-sm font-semibold">{preset.korean}</span>
                    <span className="font-mono-num text-xs text-slate-500">{preset.bpm} BPM</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Beats per Bar */}
          <div>
            <p className="text-sm font-semibold text-slate-900 mb-2">강박 주기 (한 마디의 박 수)</p>
            <div className="grid grid-cols-3 gap-2">
              {[2, 3, 4].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => {
                    setBeatsPerBar(count);
                    beatRef.current = 0;
                    setCurrentBeat(0);
                  }}
                  className={`min-h-[44px] rounded-xl border font-semibold text-sm transition-colors ${
                    beatsPerBar === count
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {count}박자
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tap Tempo Pad */}
        <div className="pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleTapTempo}
            className="w-full min-h-[56px] rounded-xl bg-amber-50 border border-amber-300 hover:bg-amber-100 active:scale-[0.99] text-amber-950 font-bold text-base flex items-center justify-center gap-2.5 transition-all"
          >
            <Hand className="w-5 h-5 text-amber-700" />
            직접 두드려 빠르기 측정 (Tap Tempo)
          </button>
          <p className="text-xs text-slate-600 mt-2 text-center font-medium">{tapFeedback}</p>
        </div>
      </div>
    </div>
  );
};
