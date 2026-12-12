import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, Trash2, Volume2 } from 'lucide-react';
import { GlyphType } from '../../types/curriculum';
import { audioEngine } from '../../utils/audioEngine';
import { NoteGlyph } from '../NoteGlyph';

interface RhythmBlock {
  uid: string;
  id: string;
  label: string;
  beats: number;
  isRest: boolean;
  glyph: GlyphType;
  subNotes: number[]; // durations in beats inside this block (e.g. [0.5, 0.5] for eighth pair)
}

interface BlockTemplate {
  id: string;
  label: string;
  beats: number;
  isRest: boolean;
  glyph: GlyphType;
  subNotes: number[];
}

const BLOCK_PALETTE: BlockTemplate[] = [
  { id: 'half', label: '2분음표 (2박)', beats: 2, isRest: false, glyph: 'half-note', subNotes: [2] },
  { id: 'quarter', label: '4분음표 (1박)', beats: 1, isRest: false, glyph: 'quarter-note', subNotes: [1] },
  { id: 'eighth-pair', label: '8분음표×2 (1박)', beats: 1, isRest: false, glyph: 'eighth-pair', subNotes: [0.5, 0.5] },
  { id: 'eighth', label: '8분음표 (0.5박)', beats: 0.5, isRest: false, glyph: 'eighth-note', subNotes: [0.5] },
  { id: 'quarter-rest', label: '4분쉼표 (1박)', beats: 1, isRest: true, glyph: 'quarter-rest', subNotes: [1] },
  { id: 'eighth-rest', label: '8분쉼표 (0.5박)', beats: 0.5, isRest: true, glyph: 'eighth-rest', subNotes: [0.5] },
];

const PRESET_PATTERNS: { name: string; ids: string[] }[] = [
  { name: '기본 4박 행진', ids: ['quarter', 'quarter', 'quarter', 'quarter'] },
  { name: '8분음표 경쾌 리듬', ids: ['quarter', 'eighth-pair', 'quarter', 'eighth-pair'] },
  { name: '쉼표 호흡 리듬', ids: ['half', 'quarter-rest', 'eighth-pair'] },
];

const MAX_BEATS = 4;

export const NoteLengthSim: React.FC = () => {
  const [blocks, setBlocks] = useState<RhythmBlock[]>(() => [
    { ...BLOCK_PALETTE[1], uid: 'init-1' },
    { ...BLOCK_PALETTE[2], uid: 'init-2' },
    { ...BLOCK_PALETTE[4], uid: 'init-3' },
    { ...BLOCK_PALETTE[1], uid: 'init-4' },
  ]);
  const [bpm, setBpm] = useState<number>(88);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeBlockIdx, setActiveBlockIdx] = useState<number | null>(null);
  const [activeBeatGuide, setActiveBeatGuide] = useState<number | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);

  const timeoutsRef = useRef<number[]>([]);
  const loopTimerRef = useRef<number | null>(null);

  const totalBeats = blocks.reduce((acc, b) => acc + b.beats, 0);
  const remainingBeats = Math.max(0, MAX_BEATS - totalBeats);

  const clearScheduled = () => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
    if (loopTimerRef.current !== null) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!isPlaying) {
      clearScheduled();
      setActiveBlockIdx(null);
      setActiveBeatGuide(null);
      return;
    }

    const secPerBeat = 60 / bpm;
    const barDurationMs = MAX_BEATS * secPerBeat * 1000;

    const scheduleBar = () => {
      // Clear inner event timeouts from previous bar
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];

      // Schedule background beat guide ticks (1, 2, 3, 4)
      for (let b = 0; b < MAX_BEATS; b++) {
        const delayMs = b * secPerBeat * 1000;
        const tId = window.setTimeout(() => {
          setActiveBeatGuide(b + 1);
          audioEngine.playWoodblock(b === 0 ? 'strong' : 'weak');
        }, delayMs);
        timeoutsRef.current.push(tId);
      }

      // Schedule blocks
      let offsetBeats = 0;
      blocks.forEach((block, idx) => {
        const blockStartMs = offsetBeats * secPerBeat * 1000;
        const tHighlight = window.setTimeout(() => {
          setActiveBlockIdx(idx);
        }, blockStartMs);
        timeoutsRef.current.push(tHighlight);

        if (!block.isRest) {
          let subOffset = offsetBeats;
          block.subNotes.forEach((subDur) => {
            const subMs = subOffset * secPerBeat * 1000;
            const tNote = window.setTimeout(() => {
              const freq = subOffset === 0 ? 587.33 : 523.25; // D5 on downbeat, C5 otherwise
              audioEngine.playMarimba(freq, subDur * secPerBeat * 0.9, subOffset === 0);
            }, subMs);
            timeoutsRef.current.push(tNote);
            subOffset += subDur;
          });
        }
        offsetBeats += block.beats;
      });
    };

    scheduleBar();
    loopTimerRef.current = window.setInterval(scheduleBar, barDurationMs);

    return () => {
      clearScheduled();
    };
  }, [isPlaying, blocks, bpm]);

  const handleAddBlock = async (tpl: BlockTemplate) => {
    await audioEngine.unlock();
    if (totalBeats + tpl.beats > MAX_BEATS + 0.001) {
      setWarningMsg(`남은 박은 ${remainingBeats}박입니다. 더 짧은 음표/쉼표를 고르거나 블록을 지워 주세요.`);
      return;
    }
    setWarningMsg(null);
    setIsPlaying(false);
    // Preview sound immediately
    if (!tpl.isRest) {
      audioEngine.playMarimba(523.25, tpl.subNotes[0] * 0.45, false);
    }
    setBlocks((prev) => [...prev, { ...tpl, uid: `${tpl.id}-${Date.now()}-${Math.random()}` }]);
  };

  const handleRemoveBlock = (uid: string) => {
    setIsPlaying(false);
    setWarningMsg(null);
    setBlocks((prev) => prev.filter((b) => b.uid !== uid));
  };

  const handleLoadPreset = async (ids: string[]) => {
    await audioEngine.unlock();
    setIsPlaying(false);
    setWarningMsg(null);
    const loaded: RhythmBlock[] = ids
      .map((id, i) => {
        const found = BLOCK_PALETTE.find((p) => p.id === id);
        return found ? { ...found, uid: `preset-${id}-${i}-${Date.now()}` } : null;
      })
      .filter((x): x is RhythmBlock => x !== null);
    setBlocks(loaded);
  };

  const handleTogglePlay = async () => {
    await audioEngine.unlock();
    if (blocks.length === 0) {
      setWarningMsg('먼저 음표나 쉼표 블록을 추가해 한 마디를 만들어 보세요.');
      return;
    }
    setWarningMsg(null);
    setIsPlaying((prev) => !prev);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Stage: 4/4 Measure Canvas */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">4/4박자 한 마디 조립 무대</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">음표와 쉼표로 4박 채우기</h3>
          </div>
          <div className="text-right">
            <span className={`font-mono-num text-2xl font-bold ${totalBeats === 4 ? 'text-emerald-600' : 'text-indigo-600'}`}>
              {totalBeats} / 4
            </span>
            <span className="text-sm font-medium text-slate-500 ml-1">박</span>
          </div>
        </div>

        {/* 4-Beat Ruler + Block Track */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          {/* Top Beat Numbers */}
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((beat) => (
              <div
                key={beat}
                className={`py-1.5 rounded-lg text-center font-mono-num text-sm font-bold border transition-colors ${
                  activeBeatGuide === beat
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                {beat}박
              </div>
            ))}
          </div>

          {/* Measure Blocks Container (Proportional width grid: 8 eighth-note slots = 4 beats) */}
          <div className="min-h-[144px] bg-white border border-slate-200 rounded-xl p-3 grid grid-cols-8 gap-2 items-stretch">
            {blocks.length === 0 ? (
              <div className="col-span-8 flex items-center justify-center text-sm text-slate-400 font-medium">
                오른쪽에서 음표나 쉼표 블록을 눌러 4박을 채워 보세요.
              </div>
            ) : (
              blocks.map((block, idx) => {
                const colSpan = Math.round(block.beats * 2); // 0.5 beat = 1 col, 1 beat = 2 cols, 2 beats = 4 cols
                const isActive = activeBlockIdx === idx;
                return (
                  <button
                    key={block.uid}
                    type="button"
                    onClick={() => handleRemoveBlock(block.uid)}
                    title="터치하면 이 블록을 뺍니다"
                    style={{ gridColumn: `span ${colSpan} / span ${colSpan}` }}
                    className={`rounded-xl border p-2 flex flex-col items-center justify-center gap-1 transition-all min-h-[110px] relative group ${
                      isActive
                        ? block.isRest
                          ? 'bg-amber-100 border-amber-500 text-amber-950 scale-[1.02]'
                          : 'bg-indigo-600 border-indigo-600 text-white scale-[1.02]'
                        : block.isRest
                        ? 'bg-slate-50 border-slate-300 border-dashed text-slate-700 hover:bg-rose-50 hover:border-rose-300'
                        : 'bg-indigo-50/70 border-indigo-200 text-indigo-950 hover:bg-rose-50 hover:border-rose-300'
                    }`}
                  >
                    <NoteGlyph type={block.glyph} className="w-10 h-10" />
                    <span className="text-xs font-bold leading-tight text-center">{block.beats}박</span>
                    <span className={`text-[11px] ${isActive ? 'text-white/80' : 'text-slate-500'}`}>
                      {block.isRest ? '쉼표' : '소리'}
                    </span>
                  </button>
                );
              })
            )}
            {remainingBeats > 0 && blocks.length > 0 && (
              <div
                style={{ gridColumn: `span ${Math.round(remainingBeats * 2)} / span ${Math.round(remainingBeats * 2)}` }}
                className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 flex items-center justify-center text-xs text-slate-400 font-medium p-2 text-center"
              >
                빈 {remainingBeats}박
              </div>
            )}
          </div>

          <p className="text-xs text-slate-500 flex items-center justify-between gap-2">
            <span>각 블록을 터치하면 마디에서 제거됩니다.</span>
            <span className="font-medium text-slate-700">
              {totalBeats === 4 ? '✓ 4박 한 마디가 완성되었습니다' : `앞으로 ${remainingBeats}박 더 채울 수 있어요`}
            </span>
          </p>
        </div>

        {warningMsg && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-2.5 text-sm font-medium text-amber-900">
            {warningMsg}
          </div>
        )}

        {/* Controls Footer */}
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
              {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-5 h-5" />}
              {isPlaying ? '연주 멈추기' : '리듬 반복 듣기'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setBlocks([]);
                setWarningMsg(null);
              }}
              className="min-h-[48px] px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-sm inline-flex items-center gap-2 hover:bg-slate-50 whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              마디 비우기
            </button>
          </div>

          <div className="flex items-center gap-3 min-w-[180px]">
            <Volume2 className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="range"
              aria-label="리듬 재생 빠르기"
              min={60}
              max={130}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-28 tablet-slider"
            />
            <span className="font-mono-num text-xs font-semibold text-slate-600 whitespace-nowrap">{bpm} BPM</span>
          </div>
        </div>
      </div>

      {/* Control Deck: Note & Rest Palette */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
        <div>
          <h4 className="text-base font-bold text-slate-900 mb-1">음표 · 쉼표 블록 추가하기</h4>
          <p className="text-xs text-slate-500 mb-4">블록을 누르면 소리를 미리 들으며 마디에 바로 들어갑니다.</p>

          <div className="grid grid-cols-2 gap-3">
            {BLOCK_PALETTE.map((tpl) => {
              const disabled = totalBeats + tpl.beats > MAX_BEATS + 0.001;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleAddBlock(tpl)}
                  className={`min-h-[76px] p-3 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                    disabled
                      ? 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40 active:scale-[0.98]'
                  }`}
                >
                  <NoteGlyph type={tpl.glyph} className="w-10 h-10 shrink-0" />
                  <div>
                    <div className="text-sm font-bold leading-snug">{tpl.label.split(' ')[0]}</div>
                    <div className="text-xs font-medium text-slate-500">{tpl.beats}박 · {tpl.isRest ? '쉼' : '소리'}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Presets */}
        <div className="pt-4 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-500 mb-2.5">추천 리듬 예시 불러오기</p>
          <div className="flex flex-wrap gap-2">
            {PRESET_PATTERNS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => handleLoadPreset(preset.ids)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 whitespace-nowrap"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
