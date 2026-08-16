import React, { useState, useEffect, useRef } from 'react';
import { SongData } from '../types';
import { Button } from './ui';
import { Copy, RefreshCw, Edit3, Download } from 'lucide-react';
import { RhythmPlayer } from './RhythmPlayer';

interface OutputPanelProps {
  data: SongData;
  isLoading: boolean;
  onAction: (action: string, context?: string) => void;
  onRewriteSelection: (originalText: string, command: string) => Promise<void>;
}

export function OutputPanel({ data, isLoading, onAction, onRewriteSelection }: OutputPanelProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleCopyFull = () => {
    const fullText = `TITLE: ${data.title}\n\nLYRICS:\n${data.lyrics}\n\nSTYLES:\n${data.styles}\n\nSTYLES TO AVOID:\n${data.stylesToAvoid}\n\nSUGGESTED TAGS:\n${data.suggestedTags}`;
    handleCopy(fullText, 'full');
  };

  return (
    <div className="flex flex-col h-full gap-6 relative z-10 min-h-0">
      
      {/* Atmospheric Background Element */}
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-red-950/20 blur-[100px] rounded-full pointer-events-none"></div>

      {/* Output Tabs Header */}
      <div className="flex items-center justify-between opacity-80">
        <div className="flex gap-6 border-b border-stone-800 w-full">
          <button className="pb-2 border-b-2 border-red-700 text-xs font-bold tracking-widest text-red-100 uppercase">Generated Artifact</button>
        </div>
      </div>

      {!data.title && !isLoading && (
        <div className="flex-1 flex flex-col items-center justify-center text-stone-600 border border-dashed border-stone-800 bg-black/20 rounded-lg p-12 text-center">
          <p className="font-display text-2xl uppercase tracking-wider mb-2">Awaiting the Forge</p>
          <p className="text-sm max-w-sm">Enter your ideas and constraints on the left to generate a new piece.</p>
        </div>
      )}

      {isLoading && (
        <div className="flex-1 flex flex-col items-center justify-center text-stone-500 space-y-4">
          <div className="w-8 h-8 border-2 border-red-900 border-t-red-500 rounded-full animate-spin shadow-[0_0_15px_rgba(220,38,38,0.5)]"></div>
          <p className="animate-pulse tracking-widest text-xs uppercase text-red-700 font-bold">Forging from the void...</p>
        </div>
      )}

      {data.title && !isLoading && (
        <div className="flex-1 grid grid-cols-12 grid-rows-6 gap-4 min-h-0 custom-scrollbar overflow-y-auto md:overflow-hidden pb-4 md:pb-0">
          
          {/* Title Panel */}
          <div className="col-span-12 row-span-1 bg-black/40 border border-stone-800 p-3 flex items-center justify-between group relative overflow-hidden">
            <div>
              <span className="text-[9px] text-stone-600 block uppercase font-bold tracking-widest mb-1">Field 01: Title</span>
              <h2 className="text-xl font-bold text-stone-200 tracking-tight">{data.title}</h2>
            </div>
            <button 
              onClick={() => handleCopy(data.title, 'title')} 
              className="px-3 py-1 border border-stone-800 text-[10px] hover:bg-stone-800 transition-colors uppercase text-stone-400"
            >
              {copiedField === 'title' ? 'Copied' : 'Copy'}
            </button>
          </div>

          {/* Lyrics Panel */}
          <div className="col-span-12 md:col-span-8 md:row-span-5 bg-black/60 border border-red-900/20 p-5 overflow-y-auto relative custom-scrollbar flex flex-col min-h-[400px]">
            <span className="text-[9px] text-stone-600 block uppercase font-bold tracking-widest mb-3">Field 02: Lyrics</span>
            
            <div className="mb-4">
              <RhythmPlayer />
            </div>

            <LyricsContent 
              lyrics={data.lyrics} 
              onRewriteSelection={onRewriteSelection} 
              onAction={onAction} 
            />

            <div className="absolute top-4 right-4 flex gap-2">
              <button 
                onClick={() => {
                  const element = document.createElement("a");
                  const file = new Blob([data.title + "\n\n" + data.lyrics], {type: 'text/plain'});
                  element.href = URL.createObjectURL(file);
                  element.download = `${data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_lyrics.txt`;
                  document.body.appendChild(element); // Required for this to work in FireFox
                  element.click();
                  document.body.removeChild(element);
                }} 
                className="px-2 py-1 bg-stone-800 text-stone-400 hover:text-stone-200 hover:bg-stone-700 text-[9px] uppercase transition-colors flex items-center gap-1"
                title="Download as .txt"
              >
                <Download size={10} />
                Download
              </button>
              <button 
                onClick={() => handleCopy(data.lyrics, 'lyrics')} 
                className="px-2 py-1 bg-stone-800 text-stone-400 hover:text-stone-200 hover:bg-stone-700 text-[9px] uppercase transition-colors"
              >
                {copiedField === 'lyrics' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Meta Panels */}
          <div className="col-span-12 md:col-span-4 md:row-span-5 flex flex-col gap-4 min-h-0">
            <div className="flex-none bg-black/40 border border-stone-800 p-3 overflow-x-auto relative custom-scrollbar">
               <span className="text-[9px] text-stone-600 block uppercase font-bold tracking-widest mb-2">Field 03: Structure Map</span>
               <div className="flex flex-wrap gap-1.5">
                 {data.lyrics.split('\n')
                    .map(line => line.match(/^\[(.*?)\]$/))
                    .filter(match => match !== null)
                    .map((match, i) => {
                      const sectionType = match![1].toLowerCase();
                      let colorClass = 'text-stone-400 bg-stone-900/80 border-stone-700';
                      if (sectionType.includes('verse')) colorClass = 'text-emerald-500 bg-emerald-950/40 border-emerald-900/50';
                      else if (sectionType.includes('chorus') || sectionType.includes('hook')) colorClass = 'text-red-500 bg-red-950/40 border-red-900/50';
                      else if (sectionType.includes('breakdown')) colorClass = 'text-blue-500 bg-blue-950/40 border-blue-900/50';
                      else if (sectionType.includes('intro') || sectionType.includes('outro')) colorClass = 'text-purple-500 bg-purple-950/40 border-purple-900/50';
                      else if (sectionType.includes('bridge')) colorClass = 'text-amber-500 bg-amber-950/40 border-amber-900/50';
                      
                      return (
                        <div key={i} className={`px-2 py-1 text-[9px] font-bold uppercase tracking-widest border rounded-sm ${colorClass} whitespace-nowrap`}>
                          {match![1]}
                        </div>
                      );
                    })
                 }
                 {data.lyrics && !data.lyrics.includes('[') && (
                   <span className="text-[10px] text-stone-500 italic">No structure tags detected.</span>
                 )}
               </div>
            </div>
            <div className="flex-1 bg-black/40 border border-stone-800 p-3 overflow-y-auto relative custom-scrollbar">
               <span className="text-[9px] text-stone-600 block uppercase font-bold tracking-widest mb-1">Field 04: Styles</span>
               <p className="text-[11px] leading-tight text-stone-400 italic">{data.styles}</p>
               <button onClick={() => handleCopy(data.styles, 'styles')} className="absolute top-2 right-2 text-[9px] text-stone-700 hover:text-stone-300 uppercase">
                 {copiedField === 'styles' ? 'Copied' : 'Copy'}
               </button>
            </div>
            <div className="flex-1 bg-black/40 border border-stone-800 p-3 overflow-y-auto relative custom-scrollbar">
               <span className="text-[9px] text-stone-600 block uppercase font-bold tracking-widest mb-1">Field 05: Avoid</span>
               <p className="text-[11px] leading-tight text-stone-400">{data.stylesToAvoid}</p>
               <button onClick={() => handleCopy(data.stylesToAvoid, 'stylesToAvoid')} className="absolute top-2 right-2 text-[9px] text-stone-700 hover:text-stone-300 uppercase">
                 {copiedField === 'stylesToAvoid' ? 'Copied' : 'Copy'}
               </button>
            </div>
            <div className="flex-1 bg-black/40 border border-stone-800 p-3 overflow-y-auto relative custom-scrollbar">
               <span className="text-[9px] text-stone-600 block uppercase font-bold tracking-widest mb-1">Field 06: Tags</span>
               <p className="text-[10px] text-red-900/80 font-mono flex flex-wrap gap-1">
                 {data.suggestedTags.split(',').map((tag, i) => (
                   <span key={i}>#{tag.trim()}</span>
                 ))}
               </p>
               <button onClick={() => handleCopy(data.suggestedTags, 'tags')} className="absolute top-2 right-2 text-[9px] text-stone-700 hover:text-stone-300 uppercase">
                 {copiedField === 'tags' ? 'Copied' : 'Copy'}
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Footer */}
      {data.title && !isLoading && (
        <footer className="flex flex-wrap gap-2 justify-between items-center bg-black/40 border border-stone-800 p-2 mt-auto">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => onAction('regenerate')} className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-[10px] uppercase font-bold border border-stone-700 text-stone-300 transition-colors">Regenerate</button>
            <button onClick={() => onAction('rewrite-lyrics')} className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-[10px] uppercase font-bold border border-stone-700 text-stone-300 transition-colors">Rewrite Lyrics</button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleCopyFull} className="px-4 py-2 bg-stone-100 text-black hover:bg-stone-300 text-[10px] uppercase font-bold transition-colors">Copy Full Song</button>
          </div>
        </footer>
      )}
    </div>
  );
}

function LyricsContent({ lyrics, onRewriteSelection, onAction }: { lyrics: string, onRewriteSelection: (t: string, c: string) => Promise<void>, onAction: (a: string) => void }) {
  const [selection, setSelection] = useState<{ text: string, top: number, left: number } | null>(null);
  const [rewriteCmd, setRewriteCmd] = useState('');
  const [isRewriting, setIsRewriting] = useState(false);
  const [visualizeStructure, setVisualizeStructure] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleSelection = () => {
      const sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0 && containerRef.current?.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        setSelection({
          text: sel.toString().trim(),
          top: rect.top - 10,
          left: rect.left + (rect.width / 2)
        });
      } else {
        setTimeout(() => {
          setSelection(null);
          setRewriteCmd('');
        }, 150);
      }
    };
    
    document.addEventListener('mouseup', handleSelection);
    return () => document.removeEventListener('mouseup', handleSelection);
  }, []);

  const handleRewrite = async (cmd: string) => {
    if (!selection) return;
    setIsRewriting(true);
    await onRewriteSelection(selection.text, cmd);
    setIsRewriting(false);
    setSelection(null);
    setRewriteCmd('');
  };

  const QUICK_ACTIONS = [
    { label: "Make Heavier", cmd: "Make this line heavier" },
    { label: "More Vulnerable", cmd: "Make this line more emotionally specific and vulnerable" },
    { label: "More Cinematic", cmd: "Make this more cinematic" },
    { label: "Remove Clichés", cmd: "Replace this cliché with stronger imagery" },
    { label: "Easier to Scream", cmd: "Make this easier to scream" }
  ];

  // Helper to format lyrics with red section headers
  const formatLyrics = (text: string) => {
    return text.split('\n').map((line, i) => {
      const match = line.match(/^\[(.*?)\]$/);
      if (match) {
        const sectionType = match[1].toLowerCase();
        let colorClass = "text-red-800 font-bold mt-4 mb-1";
        
        if (visualizeStructure) {
          if (sectionType.includes('verse')) colorClass = 'text-emerald-500 bg-emerald-950/40 border border-emerald-900/50 px-2 py-0.5 rounded-sm inline-block mt-4 mb-1 font-bold text-[10px] tracking-widest uppercase';
          else if (sectionType.includes('chorus') || sectionType.includes('hook')) colorClass = 'text-red-500 bg-red-950/40 border border-red-900/50 px-2 py-0.5 rounded-sm inline-block mt-4 mb-1 font-bold text-[10px] tracking-widest uppercase';
          else if (sectionType.includes('breakdown')) colorClass = 'text-blue-500 bg-blue-950/40 border border-blue-900/50 px-2 py-0.5 rounded-sm inline-block mt-4 mb-1 font-bold text-[10px] tracking-widest uppercase';
          else if (sectionType.includes('intro') || sectionType.includes('outro')) colorClass = 'text-purple-500 bg-purple-950/40 border border-purple-900/50 px-2 py-0.5 rounded-sm inline-block mt-4 mb-1 font-bold text-[10px] tracking-widest uppercase';
          else if (sectionType.includes('bridge')) colorClass = 'text-amber-500 bg-amber-950/40 border border-amber-900/50 px-2 py-0.5 rounded-sm inline-block mt-4 mb-1 font-bold text-[10px] tracking-widest uppercase';
          else colorClass = 'text-stone-400 bg-stone-900/80 border border-stone-700 px-2 py-0.5 rounded-sm inline-block mt-4 mb-1 font-bold text-[10px] tracking-widest uppercase';
        }
        
        return <p key={i} className={colorClass}>{line}</p>;
      }
      return <p key={i} className="min-h-[1.5em]">{line}</p>;
    });
  };

  return (
    <div className="flex-1 relative" ref={containerRef}>
      <div className="flex flex-wrap gap-1 mb-4 pb-4 border-b border-red-900/20 justify-between">
        <div className="flex flex-wrap gap-1">
          <button onClick={() => onAction('make-heavier')} className="px-2 py-1 bg-red-950/40 text-red-500 border border-red-900/40 text-[9px] uppercase hover:bg-red-900/60 transition-colors">Heavier</button>
          <button onClick={() => onAction('make-vulnerable')} className="px-2 py-1 bg-red-950/40 text-red-500 border border-red-900/40 text-[9px] uppercase hover:bg-red-900/60 transition-colors">Vulnerable</button>
          <button onClick={() => onAction('make-cinematic')} className="px-2 py-1 bg-stone-900 text-stone-400 border border-stone-800 text-[9px] uppercase hover:bg-stone-800 transition-colors">Cinematic</button>
          <button onClick={() => onAction('add-breakdown')} className="px-2 py-1 bg-stone-900 text-stone-400 border border-stone-800 text-[9px] uppercase hover:bg-stone-800 transition-colors">Breakdown</button>
          <button onClick={() => onAction('remove-cliches')} className="px-2 py-1 bg-stone-900 text-stone-400 border border-stone-800 text-[9px] uppercase hover:bg-stone-800 transition-colors">No Clichés</button>
        </div>
        <div>
          <button onClick={() => setVisualizeStructure(!visualizeStructure)} className={`px-2 py-1 text-[9px] uppercase transition-colors border ${visualizeStructure ? 'bg-stone-800 text-stone-200 border-stone-600' : 'bg-stone-900 text-stone-400 border-stone-800 hover:bg-stone-800'}`}>Visualize Structure</button>
        </div>
      </div>
      
      <div className="text-sm leading-relaxed text-stone-300 whitespace-pre-wrap font-sans selection:bg-red-900/40 selection:text-red-100">
        {formatLyrics(lyrics)}
      </div>

      {selection && !isRewriting && (
        <div 
          className="fixed z-50 bg-[#0a0a0a] border border-stone-800 shadow-2xl rounded-sm p-2 flex flex-col gap-2 w-64 transform -translate-x-1/2 -translate-y-full"
          style={{ top: selection.top, left: selection.left }}
          onMouseDown={(e) => e.stopPropagation()} 
        >
          <p className="text-[10px] text-stone-500 border-b border-stone-800 pb-1 mb-1 truncate italic">"{selection.text}"</p>
          <div className="grid grid-cols-1 gap-1">
            {QUICK_ACTIONS.map(a => (
              <button 
                key={a.label} 
                className="text-left px-2 py-1.5 text-[10px] uppercase text-stone-300 hover:bg-stone-800 hover:text-stone-100 transition-colors"
                onClick={() => handleRewrite(a.cmd)}
              >
                {a.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 mt-1 pt-2 border-t border-stone-800">
            <input 
              type="text" 
              placeholder="Custom directive..." 
              className="flex-1 bg-black border border-stone-700 text-[10px] px-2 py-1 rounded-sm focus:outline-none focus:border-red-800 text-stone-200"
              value={rewriteCmd}
              onChange={e => setRewriteCmd(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleRewrite(rewriteCmd)}
            />
            <button className="bg-red-900/80 text-white px-2 py-1 rounded-sm text-[10px] hover:bg-red-800 uppercase font-bold" onClick={() => handleRewrite(rewriteCmd)}>Go</button>
          </div>
        </div>
      )}
      {isRewriting && (
        <div className="fixed z-50 bg-[#0a0a0a] border border-stone-800 shadow-2xl rounded-sm p-4 flex flex-col items-center gap-3 transform -translate-x-1/2 -translate-y-full"
          style={{ top: selection?.top || 0, left: selection?.left || 0 }}>
          <div className="w-4 h-4 border-2 border-red-900 border-t-red-500 rounded-full animate-spin"></div>
          <span className="text-[10px] text-red-700 font-bold uppercase tracking-widest">Rewriting...</span>
        </div>
      )}
    </div>
  );
}
