import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { GlyphType } from '../../types/curriculum';
import { audioEngine } from '../../utils/audioEngine';
import { NoteGlyph } from '../NoteGlyph';

type MeterKey = '2/4' | '3/4' | '4/4' | '6/8';

interface MeterConfig {
  key: MeterKey;
  glyph: GlyphType;
  label: string;
  feel: string;
  beats: number;
  strengths: ('강' | '중강' | '약')[];
  defaultBpm: number;
  // SVG path waypoints (260x220 viewBox) for each beat peak
  points: { x: number; y: number }[];
  pathD: string;
}

const METERS: Record<MeterKey, MeterConfig> = {
  '2/4': {
    key: '2/4',
    glyph: 'meter-2-4',
    label: '2/4박자 (2박자)',
    feel: '씩씩한 행진곡 느낌 · 4분음표 2개',
    beats: 2,
    strengths: ['강', '약'],
    defaultBpm: 104,
    points: [
      { x: 130, y: 185 }, // Beat 1 bottom
      { x: 130, y: 40 },  // Beat 2 top
    ],
    pathD: 'M130 40 C95 110, 95 155, 130 185 C165 155, 165 110, 130 40',
  },
  '3/4': {
    key: '3/4',
    glyph: 'meter-3-4',
    label: '3/4박자 (3박자)',
    feel: '우아한 왈츠 느낌 · 4분음표 3개',
    beats: 3,
    strengths: ['강', '약', '약'],
    defaultBpm: 96,
    points: [
      { x: 130, y: 185 }, // Beat 1 bottom
      { x: 215, y: 145 }, // Beat 2 right
      { x: 130, y: 36 },  // Beat 3 top
    ],
    pathD: 'M130 36 L130 185 Q175 180 215 145 Q175 95 130 36',
  },
  '4/4': {
    key: '4/4',
    glyph: 'meter-4-4',
    label: '4/4박자 (4박자)',
    feel: '안정적인 기본 박자 · 4분음표 4개',
    beats: 4,
    strengths: ['강', '약', '중강', '약'],
    defaultBpm: 96,
    points: [
      { x: 130, y: 185 }, // Beat 1 bottom
      { x: 52, y: 130 },  // Beat 2 left
      { x: 208, y: 130 }, // Beat 3 right
      { x: 130, y: 36 },  // Beat 4 top
    ],
    pathD: 'M130 36 L130 185 Q82 170 52 130 Q130 155 208 130 Q175 80 130 36',
  },
  '6/8': {
    key: '6/8',
    glyph: 'meter-6-8',
    label: '6/8박자 (6박자)',
    feel: '흔들리는 물결·뱃노래 느낌 · 8분음표 6개',
    beats: 6,
    strengths: ['강', '약', '약', '중강', '약', '약'],
    defaultBpm: 136,
    points: [
      { x: 130, y: 185 }, // 1
      { x: 75, y: 158 },  // 2
      { x: 48, y: 120 },  // 3
      { x: 195, y: 145 }, // 4
      { x: 222, y: 105 }, // 5
      { x: 130, y: 36 },  // 6
    ],
    pathD: 'M130 36 L130 185 L75 158 L48 120 L195 145 L222 105 L130 36',
  },
};

export const MeterConductingSim: React.FC = () => {
  const [selectedMeter, setSelectedMeter] = useState<MeterKey>('3/4');
  const [bpm, setBpm] = useState<number>(96);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentBeat, setCurrentBeat] = useState<number>(1);

  const timerRef = useRef<number | null>(null);
  const beatRef = useRef<number>(0);

  const meter = METERS[selectedMeter];

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const intervalMs = Math.round((60 / bpm) * 1000);

    const step = () => {
      const next = (beatRef.current % meter.beats) + 1;
      beatRef.current = next;
      setCurrentBeat(next);
      const strength = meter.strengths[next - 1];
      const accent = strength === '강' ? 'strong' : strength === '중강' ? 'medium' : 'weak';
      audioEngine.playWoodblock(accent);
      if (strength === '강') {
        audioEngine.playKick(true);
      }
    };

    step();
    timerRef.current = window.setInterval(step, intervalMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, bpm, meter]);

  const handleSelectMeter = (key: MeterKey) => {
    setSelectedMeter(key);
    setBpm(METERS[key].defaultBpm);
    beatRef.current = 0;
    setCurrentBeat(1);
  };

  const handleTapPad = async (beatIndex: number) => {
    await audioEngine.unlock();
    setCurrentBeat(beatIndex + 1);
    const strength = meter.strengths[beatIndex];
    audioEngine.playWoodblock(strength === '강' ? 'strong' : strength === '중강' ? 'medium' : 'weak');
    if (strength === '강') {
      audioEngine.playKick(true);
    }
  };

  const activePoint = meter.points[currentBeat - 1] ?? meter.points[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Stage: Conducting Pattern + Strength Bars */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
              <NoteGlyph type={meter.glyph} className="w-10 h-10" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">{meter.feel}</p>
              <h3 className="text-xl font-bold text-slate-900">{meter.label} 지휘 도형</h3>
            </div>
          </div>
          <div className="font-mono-num text-lg font-bold text-indigo-600">
            {currentBeat} / {meter.beats} 박
          </div>
        </div>

        {/* Conducting SVG Canvas */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center">
          <svg viewBox="0 0 260 220" className="w-full max-w-[320px] h-[220px]" aria-label={`${meter.label} 지휘 도형`}>
            <path
              d={meter.pathD}
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Waypoint markers */}
            {meter.points.map((pt, idx) => {
              const beatNum = idx + 1;
              const isCurrent = currentBeat === beatNum;
              const strength = meter.strengths[idx];
              return (
                <g key={beatNum}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isCurrent ? 16 : 11}
                    fill={isCurrent ? (strength === '강' ? '#4f46e5' : '#d97706') : '#ffffff'}
                    stroke={isCurrent ? '#ffffff' : '#94a3b8'}
                    strokeWidth="2.5"
                    className="transition-all duration-150"
                  />
                  <text
                    x={pt.x}
                    y={pt.y + 4.5}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="800"
                    fill={isCurrent ? '#ffffff' : '#475569'}
                  >
                    {beatNum}
                  </text>
                </g>
              );
            })}

            {/* Moving Baton Tip */}
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="21"
              fill="none"
              stroke="#4f46e5"
              strokeOpacity="0.35"
              strokeWidth="3"
              style={{ transition: 'cx 180ms ease-out, cy 180ms ease-out' }}
            />
          </svg>

          {/* Interactive Beat Accent Pads */}
          <div className="w-full mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${meter.beats}, minmax(0, 1fr))` }}>
            {meter.strengths.map((str, idx) => {
              const isCurrent = currentBeat === idx + 1;
              const barHeight = str === '강' ? 'h-12' : str === '중강' ? 'h-9' : 'h-6';
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleTapPad(idx)}
                  className={`min-h-[82px] rounded-xl border p-2 flex flex-col items-center justify-end gap-1.5 transition-all ${
                    isCurrent
                      ? str === '강'
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-amber-500 border-amber-500 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`w-4 rounded-sm ${barHeight} ${
                      isCurrent ? 'bg-white/90' : str === '강' ? 'bg-indigo-500' : str === '중강' ? 'bg-amber-500' : 'bg-slate-300'
                    }`}
                  />
                  <span className="text-xs font-bold">{str}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 mt-2">아래 강약 패드를 직접 손으로 눌러 1박부터 소리를 비교해 볼 수도 있습니다.</p>
        </div>

        {/* Play/Pause */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={async () => {
              await audioEngine.unlock();
              if (!isPlaying) {
                beatRef.current = 0;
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
            {isPlaying ? '지휘 멈추기' : '지휘 자동 재생'}
          </button>

          <span className="text-xs font-medium text-slate-500">
            1박(강박)은 항상 아래쪽 지점으로 내려옵니다
          </span>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div>
            <h4 className="text-base font-bold text-slate-900 mb-1">박자표 선택하기</h4>
            <p className="text-xs text-slate-500 mb-3">박자마다 한 마디의 박 수와 강약 패턴이 달라집니다.</p>
            <div className="grid grid-cols-2 gap-3">
              {(Object.keys(METERS) as MeterKey[]).map((key) => {
                const item = METERS[key];
                const active = selectedMeter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectMeter(key)}
                    className={`min-h-[80px] p-3 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                      active
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <NoteGlyph type={item.glyph} className="w-11 h-11 shrink-0" />
                    <div>
                      <div className="text-sm font-bold">{item.key}박자</div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.beats}박 순환</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tempo Slider */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="meter-bpm" className="text-sm font-semibold text-slate-900">
                지휘 빠르기
              </label>
              <span className="font-mono-num text-sm font-bold text-indigo-600">
                {bpm} {selectedMeter === '6/8' ? '8분음표/분' : 'BPM'}
              </span>
            </div>
            <input
              id="meter-bpm"
              type="range"
              min={60}
              max={170}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full tablet-slider"
            />
          </div>
        </div>

        {/* Dynamic Explanation */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="text-sm font-bold text-slate-900">현재 박자표 해독</div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {selectedMeter === '6/8'
              ? '아래 숫자 8은 8분음표가 기준임을, 위 숫자 6은 한 마디에 6박이 들어감을 뜻합니다. 실제로는 3개씩 묶여 큰 두 박(강-약-약 / 중강-약-약)으로 출렁입니다.'
              : `아래 숫자 4는 4분음표가 1박임을, 위 숫자 ${meter.beats}은 한 마디에 ${meter.beats}박이 들어감을 뜻합니다. (${meter.strengths.join(' - ')})`}
          </p>
        </div>
      </div>
    </div>
  );
};
