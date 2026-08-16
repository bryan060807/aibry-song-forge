import React from 'react';
import { EMOTIONAL_CORES, STYLE_BLENDS, VOCAL_DELIVERIES, SONG_STRUCTURES, LANGUAGE_INTENSITIES, PERSPECTIVES, TOGGLE_OPTIONS, GenerationParams } from '../types';
import { Label, Input, Textarea, Slider, Button } from './ui';
import { cn } from '../lib/utils';
import { Check, Flame, Activity } from 'lucide-react';
import { buildPromptFromParams } from '../lib/prompt-builder';

interface InputPanelProps {
  params: GenerationParams;
  setParams: React.Dispatch<React.SetStateAction<GenerationParams>>;
  onGenerate: () => void;
  isLoading: boolean;
}

export function InputPanel({ params, setParams, onGenerate, isLoading }: InputPanelProps) {
  const toggleArrayItem = (array: string[], item: string, setter: (newArray: string[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item));
    } else {
      setter([...array, item]);
    }
  };

  const setStyleBlend = (style: string, intensity: number) => {
    setParams(prev => ({
      ...prev,
      styleBlend: {
        ...prev.styleBlend,
        [style]: intensity
      }
    }));
  };

  return (
    <div className="flex flex-col gap-6">
      
      <div className="flex bg-black/40 border border-stone-800 rounded-sm p-1">
        <button
          className={cn(
            "flex-1 text-[10px] uppercase font-bold py-2 rounded-sm transition-colors",
            params.mode === 'generate' ? "bg-red-900/40 text-red-100" : "text-stone-500 hover:text-stone-300"
          )}
          onClick={() => setParams(p => ({ ...p, mode: 'generate' }))}
        >
          Generate Idea
        </button>
        <button
          className={cn(
            "flex-1 text-[10px] uppercase font-bold py-2 rounded-sm transition-colors",
            params.mode === 'format' ? "bg-red-900/40 text-red-100" : "text-stone-500 hover:text-stone-300"
          )}
          onClick={() => setParams(p => ({ ...p, mode: 'format' }))}
        >
          Format Lyrics
        </button>
      </div>

      <section className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-red-800 tracking-[0.2em] block">
          {params.mode === 'generate' ? 'Song Idea / Context' : 'Raw Lyrics'}
        </label>
        <Textarea 
          placeholder={params.mode === 'generate' ? "Everyone needs something from me. My routine is collapsing, my phone will not stop..." : "Paste your unformatted lyrics here..."}
          className="w-full min-h-[96px] bg-black/40 border border-stone-800 rounded-sm p-3 text-sm focus:border-red-900 focus:ring-0 outline-none resize-y placeholder:text-stone-700 text-stone-300"
          value={params.mode === 'generate' ? params.idea : params.rawLyrics}
          onChange={(e) => setParams(prev => ({ ...prev, [params.mode === 'generate' ? 'idea' : 'rawLyrics']: e.target.value }))}
        />
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="space-y-1 flex flex-col">
          <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Emotional Core</label>
          <div className="grid grid-cols-1 gap-1 h-32 overflow-y-auto bg-black/20 p-2 border border-stone-900 rounded-sm text-[11px] custom-scrollbar">
            {EMOTIONAL_CORES.map(core => (
              <label key={core} className="flex items-center gap-2 cursor-pointer text-stone-400 hover:text-stone-200">
                <input 
                  type="checkbox" 
                  className="accent-red-700" 
                  checked={params.emotionalCore.includes(core)}
                  onChange={() => toggleArrayItem(params.emotionalCore, core, (newArr) => setParams(p => ({ ...p, emotionalCore: newArr })))}
                />
                {core}
              </label>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Heaviness ({params.heaviness}/10)</label>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={params.heaviness} 
              onChange={(e) => setParams(p => ({ ...p, heaviness: parseInt(e.target.value, 10) }))}
              className="w-full accent-red-700 h-1 mt-4 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] opacity-40 font-mono text-stone-500 mt-1">
              <span>ATMOS</span>
              <span>VIOLENT</span>
            </div>
          </div>
          
          <div className="mt-4 space-y-1">
             <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block">Language</label>
             <select 
              value={params.languageIntensity}
              onChange={(e) => setParams(p => ({ ...p, languageIntensity: e.target.value }))}
              className="w-full bg-black border border-stone-800 text-[11px] p-1.5 rounded-sm text-stone-300 focus:outline-none focus:border-red-900"
             >
                {LANGUAGE_INTENSITIES.map(s => <option key={s} value={s}>{s}</option>)}
             </select>
          </div>
        </section>
      </div>

      <section className="space-y-1">
        <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block">Style Blend (Multiselect)</label>
        <div className="flex flex-wrap gap-1">
          {STYLE_BLENDS.map(style => {
            // Simplified multiselect for styles instead of slider per style to match theme
            const isActive = (params.styleBlend[style] || 0) > 0;
            return (
              <button
                key={style}
                onClick={() => setStyleBlend(style, isActive ? 0 : 50)}
                className={cn(
                  "px-2 py-1 rounded text-[10px] uppercase transition-colors font-mono tracking-tighter",
                  isActive 
                    ? "bg-red-950/40 border border-red-900/50 text-red-200" 
                    : "bg-stone-900 border border-stone-800 text-stone-500 hover:text-stone-300 hover:border-stone-700"
                )}
              >
                {style}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <section className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block">Structure</label>
          <select 
            value={params.structure}
            onChange={(e) => setParams(p => ({ ...p, structure: e.target.value }))}
            className="w-full bg-black border border-stone-800 text-[11px] p-1.5 rounded-sm text-stone-300 focus:outline-none focus:border-red-900"
          >
            {SONG_STRUCTURES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </section>

        <section className="space-y-1">
          <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block">Vocal Delivery</label>
          <select 
            value={params.vocalDelivery[0] || ''}
            onChange={(e) => setParams(p => ({ ...p, vocalDelivery: [e.target.value] }))}
            className="w-full bg-black border border-stone-800 text-[11px] p-1.5 rounded-sm text-stone-300 focus:outline-none focus:border-red-900"
          >
            <option value="">Select Delivery...</option>
            {VOCAL_DELIVERIES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </section>
      </div>
      
      <div className="border-t border-red-950/40 pt-3 flex flex-col gap-2">
        <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block">Prompt Preview (Auto-Generated)</label>
        <div className="w-full h-32 overflow-y-auto bg-black/60 border border-stone-800 rounded-sm p-3 text-[10px] font-mono text-stone-500 whitespace-pre-wrap custom-scrollbar">
          {buildPromptFromParams(params)}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block text-red-500">Custom Directives / Fine-Tuning</label>
        <Textarea
          value={params.customInstructions}
          onChange={(e) => setParams(p => ({ ...p, customInstructions: e.target.value }))}
          className="w-full min-h-[64px] bg-black/40 border border-red-900/40 rounded-sm p-3 text-[11px] font-mono focus:border-red-500 focus:ring-0 outline-none resize-y text-stone-300 placeholder:text-stone-700"
          placeholder="E.g., Make sure the second verse mentions a burning house..."
        />
      </div>

      <div className="border-t border-red-950/40 pt-3">
        <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider mb-2 block">Forge Controls</label>
        <div className="grid grid-cols-1 gap-2">
          {TOGGLE_OPTIONS.map(toggle => (
             <label key={toggle} className="flex items-center gap-2 text-[10px] text-stone-400 uppercase tracking-tighter cursor-pointer hover:text-stone-200">
                <input 
                  type="checkbox" 
                  className="accent-red-700"
                  checked={params.toggles[toggle] || false}
                  onChange={(e) => setParams(p => ({ ...p, toggles: { ...p.toggles, [toggle]: e.target.checked } }))} 
                />
                {toggle}
             </label>
          ))}
        </div>
      </div>

      <button 
        onClick={onGenerate}
        disabled={isLoading}
        className="mt-auto w-full py-3 bg-red-900/80 hover:bg-red-800 text-white font-bold text-xs uppercase tracking-widest border border-red-700/50 shadow-[0_0_20px_rgba(153,27,27,0.3)] transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
      >
        {isLoading ? 'Forging...' : (params.mode === 'generate' ? 'Generate Artifact' : 'Format & Tag Lyrics')}
      </button>
    </div>
  );
}
