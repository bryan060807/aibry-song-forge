import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Volume2, VolumeX, Activity, Music } from 'lucide-react';

export type RhythmPattern = 'click' | 'trap' | 'metal' | 'halftime' | 'boombap';

export interface RhythmPlayerProps {
  className?: string;
  compact?: boolean;
}

export const RhythmPlayer: React.FC<RhythmPlayerProps> = ({ className = '', compact = false }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(130);
  const [volume, setVolume] = useState(0.8);
  const [pattern, setPattern] = useState<RhythmPattern>('trap');
  const [currentStep, setCurrentStep] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerIdRef = useRef<number | null>(null);
  const nextNoteTimeRef = useRef<number>(0);
  const currentStepRef = useRef<number>(0);

  // Initialize or resume AudioContext
  const getAudioContext = (): AudioContext => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  // Sound Synthesizers
  const playClick = (ctx: AudioContext, time: number, isHigh: boolean, vol: number) => {
    if (vol <= 0) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isHigh ? 1200 : 750, time);
    
    gain.gain.setValueAtTime(vol * 0.7, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 0.05);
  };

  const playKick = (ctx: AudioContext, time: number, vol: number) => {
    if (vol <= 0) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.frequency.setValueAtTime(160, time);
    osc.frequency.exponentialRampToValueAtTime(32, time + 0.08);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 0.16);
  };

  const playSnare = (ctx: AudioContext, time: number, vol: number) => {
    if (vol <= 0) return;
    // Noise buffer for snare snap
    const bufferSize = ctx.sampleRate * 0.1;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.setValueAtTime(800, time);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(vol * 0.8, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.12);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    // Tone body
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(60, time + 0.06);

    oscGain.gain.setValueAtTime(vol * 0.5, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.08);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    noise.start(time);
    osc.start(time);
    noise.stop(time + 0.13);
    osc.stop(time + 0.09);
  };

  const playHiHat = (ctx: AudioContext, time: number, vol: number) => {
    if (vol <= 0) return;
    const bufferSize = ctx.sampleRate * 0.04;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7000, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol * 0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(time);
    noise.stop(time + 0.04);
  };

  // Schedule step
  const scheduleStep = (step: number, time: number) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const effectiveVol = isMuted ? 0 : volume;

    if (pattern === 'click') {
      if (step % 4 === 0) {
        playClick(ctx, time, step === 0, effectiveVol);
      }
      return;
    }

    // 16-step patterns
    switch (pattern) {
      case 'trap':
        // Kick on 0, 6, 8, 14
        if ([0, 6, 8, 14].includes(step)) playKick(ctx, time, effectiveVol);
        // Snare on 4, 12
        if ([4, 12].includes(step)) playSnare(ctx, time, effectiveVol);
        // Hihat on almost all steps, with trap rolls
        if ([0, 2, 4, 6, 8, 10, 11, 12, 13, 14, 15].includes(step)) playHiHat(ctx, time, effectiveVol * 0.7);
        break;

      case 'metal':
        // Double bass blast
        if ([0, 2, 4, 6, 8, 10, 12, 14].includes(step)) playKick(ctx, time, effectiveVol);
        // Snare on offbeats / blast pattern
        if ([2, 6, 10, 14].includes(step)) playSnare(ctx, time, effectiveVol * 0.9);
        // Riding hats/cymbals
        if ([0, 4, 8, 12].includes(step)) playHiHat(ctx, time, effectiveVol);
        break;

      case 'halftime':
        // Heavy Kick on 0, 3, 11
        if ([0, 3, 11].includes(step)) playKick(ctx, time, effectiveVol * 1.1);
        // Snare on 8 (Half time crash/snare)
        if (step === 8) playSnare(ctx, time, effectiveVol * 1.2);
        // Steady Hats
        if ([0, 4, 8, 12].includes(step)) playHiHat(ctx, time, effectiveVol * 0.6);
        break;

      case 'boombap':
        if ([0, 7, 10].includes(step)) playKick(ctx, time, effectiveVol);
        if ([4, 12].includes(step)) playSnare(ctx, time, effectiveVol);
        if (step % 2 === 0) playHiHat(ctx, time, effectiveVol * 0.6);
        break;
    }
  };

  // Scheduler loop
  useEffect(() => {
    if (!isPlaying) {
      if (timerIdRef.current !== null) {
        window.clearInterval(timerIdRef.current);
        timerIdRef.current = null;
      }
      setCurrentStep(0);
      currentStepRef.current = 0;
      return;
    }

    const ctx = getAudioContext();
    nextNoteTimeRef.current = ctx.currentTime + 0.05;

    const lookahead = 25; // ms
    const scheduleAheadTime = 0.1; // sec

    const scheduler = () => {
      while (nextNoteTimeRef.current < ctx.currentTime + scheduleAheadTime) {
        scheduleStep(currentStepRef.current, nextNoteTimeRef.current);
        
        // UI step tracking
        const stepForUI = currentStepRef.current;
        setTimeout(() => {
          setCurrentStep(stepForUI);
        }, Math.max(0, (nextNoteTimeRef.current - ctx.currentTime) * 1000));

        // Advance note
        const secondsPer16th = (60 / bpm) / 4;
        nextNoteTimeRef.current += secondsPer16th;
        currentStepRef.current = (currentStepRef.current + 1) % 16;
      }
    };

    timerIdRef.current = window.setInterval(scheduler, lookahead);

    return () => {
      if (timerIdRef.current !== null) {
        window.clearInterval(timerIdRef.current);
        timerIdRef.current = null;
      }
    };
  }, [isPlaying, bpm, pattern, volume, isMuted]);

  const togglePlay = () => {
    getAudioContext();
    setIsPlaying(!isPlaying);
  };

  return (
    <div className={`bg-black/80 border border-stone-800 rounded-sm p-3 font-mono text-stone-300 flex flex-col gap-3 ${className}`}>
      {/* Top Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity size={14} className={isPlaying ? 'text-red-500 animate-pulse' : 'text-stone-600'} />
          <span className="text-[10px] uppercase font-bold tracking-widest text-stone-400">Rhythm & Beat Engine</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Preset selector */}
          <select 
            value={pattern}
            onChange={(e) => setPattern(e.target.value as RhythmPattern)}
            className="bg-stone-900 border border-stone-800 text-[10px] text-stone-300 px-2 py-1 rounded-sm focus:outline-none focus:border-red-800 uppercase"
          >
            <option value="click">Metronome (Click)</option>
            <option value="trap">Trap Metal Beat</option>
            <option value="metal">Double Kick Metal</option>
            <option value="halftime">Half-Time Breakdown</option>
            <option value="boombap">Boom Bap Hip-Hop</option>
          </select>

          {/* Toggle Button */}
          <button
            onClick={togglePlay}
            className={`px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-sm flex items-center gap-1.5 transition-all ${
              isPlaying 
                ? 'bg-red-950 text-red-400 border border-red-700 hover:bg-red-900' 
                : 'bg-stone-800 text-stone-200 border border-stone-700 hover:bg-stone-700'
            }`}
          >
            {isPlaying ? <Square size={12} className="fill-current" /> : <Play size={12} className="fill-current" />}
            {isPlaying ? 'Stop' : 'Start'}
          </button>
        </div>
      </div>

      {/* Controls Row: BPM & Volume & Step Visualizer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-900 pt-2 text-[10px]">
        {/* BPM Slider & Tap */}
        <div className="flex items-center gap-2 min-w-[180px]">
          <span className="text-stone-500 font-bold uppercase w-8">BPM</span>
          <button
            onClick={() => setBpm(Math.max(40, bpm - 5))}
            className="w-5 h-5 bg-stone-900 border border-stone-800 text-stone-400 hover:text-stone-100 flex items-center justify-center rounded-sm font-bold"
          >
            -
          </button>
          <input
            type="range"
            min="50"
            max="220"
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="w-20 accent-red-600 h-1 bg-stone-800 rounded-lg cursor-pointer"
          />
          <button
            onClick={() => setBpm(Math.min(240, bpm + 5))}
            className="w-5 h-5 bg-stone-900 border border-stone-800 text-stone-400 hover:text-stone-100 flex items-center justify-center rounded-sm font-bold"
          >
            +
          </button>
          <span className="text-red-500 font-bold w-9 text-right font-mono">{bpm}</span>
        </div>

        {/* 16-Step Visualizer */}
        <div className="flex items-center gap-1">
          {Array.from({ length: 16 }).map((_, idx) => {
            const isQuarter = idx % 4 === 0;
            const isActive = isPlaying && currentStep === idx;
            return (
              <div
                key={idx}
                className={`h-3 rounded-none transition-colors ${
                  isQuarter ? 'w-2' : 'w-1.5'
                } ${
                  isActive
                    ? isQuarter ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]' : 'bg-red-400'
                    : isQuarter ? 'bg-stone-700' : 'bg-stone-800'
                }`}
              />
            );
          })}
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-stone-500 hover:text-stone-300"
          >
            {isMuted || volume === 0 ? <VolumeX size={12} /> : <Volume2 size={12} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setIsMuted(false);
              setVolume(Number(e.target.value));
            }}
            className="w-16 accent-stone-400 h-1 bg-stone-800 rounded-lg cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
