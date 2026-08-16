import React, { useState, useEffect } from 'react';
import { Settings, Save, FolderOpen, AlertTriangle } from 'lucide-react';
import { GenerationParams, SongData } from './types';
import { InputPanel } from './components/InputPanel';
import { OutputPanel } from './components/OutputPanel';
import { Button, Textarea } from './components/ui';

import { buildPromptFromParams } from './lib/prompt-builder';

export default function App() {
  const [params, setParams] = useState<GenerationParams>({
    mode: 'generate',
    rawLyrics: '',
    idea: '',
    emotionalCore: [],
    styleBlend: {},
    heaviness: 7,
    vocalDelivery: [],
    structure: 'Standard verse and chorus',
    languageIntensity: 'Unfiltered',
    perspective: 'First person',
    toggles: {
      'Include breakdown': true,
      'Include vocal-performance notes': true,
      'Preserve roughness over perfect rhyme': true
    },
    internalInstruction: '',
    customInstructions: ''
  });

  const [outputData, setOutputData] = useState<SongData>({
    title: '',
    lyrics: '',
    styles: '',
    stylesToAvoid: '',
    suggestedTags: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Load drafts on mount
  useEffect(() => {
    const saved = localStorage.getItem('aibry_draft_params');
    if (saved) {
      try {
        setParams(JSON.parse(saved));
      } catch (e) {}
    }
    const savedOutput = localStorage.getItem('aibry_draft_output');
    if (savedOutput) {
      try {
        setOutputData(JSON.parse(savedOutput));
      } catch (e) {}
    }
  }, []);

  const saveDraft = () => {
    localStorage.setItem('aibry_draft_params', JSON.stringify(params));
    localStorage.setItem('aibry_draft_output', JSON.stringify(outputData));
    alert('Draft saved locally.');
  };

  const clearDraft = () => {
    if (confirm('Clear all inputs and outputs?')) {
      localStorage.removeItem('aibry_draft_params');
      localStorage.removeItem('aibry_draft_output');
      setParams({
        mode: 'generate', rawLyrics: '', idea: '', emotionalCore: [], styleBlend: {}, heaviness: 7, vocalDelivery: [],
        structure: 'Standard verse and chorus', languageIntensity: 'Unfiltered',
        perspective: 'First person', toggles: { 'Include breakdown': true, 'Include vocal-performance notes': true, 'Preserve roughness over perfect rhyme': true }, 
        internalInstruction: params.internalInstruction, customInstructions: ''
      });
      setOutputData({ title: '', lyrics: '', styles: '', stylesToAvoid: '', suggestedTags: '' });
    }
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/generate-song', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      if (!res.ok) throw new Error('Failed to generate song');
      const data = await res.json();
      
      // Ensure all fields exist
      setOutputData({
        title: data.title || 'Untitled',
        lyrics: data.lyrics || '',
        styles: data.styles || '',
        stylesToAvoid: data.stylesToAvoid || '',
        suggestedTags: data.suggestedTags || ''
      });
    } catch (err: any) {
      setError(err.message || 'An error occurred during generation.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (action: string) => {
    if (action === 'regenerate') {
      await handleGenerate();
      return;
    }
    
    // For actions that modify the whole lyrics
    let command = '';
    if (action === 'rewrite-lyrics') command = 'Rewrite the entire lyrics from scratch based on the original concept, making it more raw and emotionally intense.';
    if (action === 'simplify-hook') command = 'Simplify the chorus/hook to make it more direct and memorable.';
    if (action === 'strengthen-hook') command = 'Strengthen the chorus/hook, making it hit harder emotionally.';
    if (action === 'add-breakdown') command = 'Add a brutal, emotionally devastating breakdown section near the end.';
    if (action === 'make-heavier') command = 'Rewrite the lyrics to be significantly heavier, darker, and more aggressive.';
    if (action === 'make-vulnerable') command = 'Rewrite the lyrics to be more emotionally vulnerable, intimate, and raw.';
    if (action === 'make-cinematic') command = 'Rewrite the lyrics to use more cinematic, vivid imagery and atmospheric storytelling.';
    if (action === 'remove-cliches') command = 'Remove all clichés and predictable phrases, replacing them with unique, unsettling, or vivid imagery.';

    if (!command) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalText: outputData.lyrics,
          command,
          context: outputData.styles,
          internalInstruction: params.internalInstruction
        })
      });
      if (!res.ok) throw new Error('Failed to modify lyrics');
      const data = await res.json();
      setOutputData(prev => ({ ...prev, lyrics: data.result }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRewriteSelection = async (originalText: string, command: string) => {
    try {
      const res = await fetch('/api/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalText,
          command,
          context: outputData.styles,
          internalInstruction: params.internalInstruction
        })
      });
      if (!res.ok) throw new Error('Failed to rewrite selection');
      const data = await res.json();
      const newLyrics = outputData.lyrics.replace(originalText, data.result);
      setOutputData(prev => ({ ...prev, lyrics: newLyrics }));
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#050505] text-stone-300 font-sans selection:bg-red-900/50">
      {/* Noise Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] mix-blend-soft-light" style={{backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=\"0 0 200 200\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cfilter id=\"noise\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.65\" numOctaves=\"3\" stitchTiles=\"stitch\"/%3E%3C/filter%3E%3Crect width=\"100%25\" height=\"100%25\" filter=\"url(%23noise)\"/%3E%3C/svg%3E')"}}></div>

      <header className="h-14 flex items-center justify-between px-6 border-b border-red-900/30 bg-black/80 backdrop-blur-md relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-red-600 rounded-full shadow-[0_0_8px_rgba(220,38,38,0.8)]"></div>
          <h1 className="text-lg font-bold tracking-widest text-stone-100 uppercase font-display">AIBRY <span className="text-red-700">Song Forge</span></h1>
        </div>
        <div className="flex gap-4 text-[10px] uppercase tracking-tighter opacity-60 items-center">
          <span className="hidden sm:inline">Status: Terminal Active</span>
          <Button variant="ghost" size="sm" onClick={saveDraft} className="hover:text-red-400 h-auto p-0 text-[10px] text-stone-400 bg-transparent">
            Save Draft
          </Button>
          <Button variant="ghost" size="sm" onClick={clearDraft} className="hover:text-red-400 h-auto p-0 text-[10px] text-stone-400 bg-transparent">
            Clear
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSettingsOpen(true)} className="hover:text-red-400 h-auto p-0 text-[10px] text-stone-400 bg-transparent">
            Settings
          </Button>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden relative z-10 flex-col md:flex-row">
        {error && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-red-950/40 border border-red-900 text-red-200 p-4 rounded-md flex items-start gap-3 w-[90%] max-w-lg shadow-xl">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}
        
        <aside className="w-full md:w-[400px] flex-shrink-0 bg-[#0a0a0a] border-r border-red-950/40 p-5 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
          <InputPanel 
            params={params} 
            setParams={setParams} 
            onGenerate={handleGenerate} 
            isLoading={isLoading} 
          />
        </aside>

        <section className="flex-1 flex flex-col p-6 gap-6 relative overflow-hidden bg-[#050505]">
          <OutputPanel 
            data={outputData} 
            isLoading={isLoading} 
            onAction={handleAction} 
            onRewriteSelection={handleRewriteSelection} 
          />
        </section>
      </main>

      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-red-950/40 rounded-sm w-full max-w-2xl p-6 shadow-2xl">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-800 mb-4 border-b border-red-950/40 pb-2">Internal Prompt Configuration</h2>
            <p className="text-xs text-stone-500 mb-4">Edit the underlying instruction passed to the AI to refine AIBRY's core identity.</p>
            <Textarea 
              className="min-h-[200px] text-xs font-mono text-stone-300 bg-black/40 border-stone-800 focus:border-red-900 mb-4 rounded-sm"
              value={params.internalInstruction}
              onChange={(e) => setParams(p => ({ ...p, internalInstruction: e.target.value }))}
              placeholder="Leave blank to use the default AIBRY instruction..."
            />
            <div className="flex justify-end gap-2 border-t border-red-950/40 pt-4 mt-2">
              <button className="px-4 py-2 bg-red-900/80 hover:bg-red-800 text-white font-bold text-xs uppercase tracking-widest border border-red-700/50 transition-all active:scale-[0.98]" onClick={() => setSettingsOpen(false)}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

