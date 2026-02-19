import React, { useState, useEffect, useRef } from 'react';
import { Send, Code, Eye, Monitor, Smartphone, Tablet, Copy, Check, RefreshCw, Wand2, Sparkles, Layers, Sun, Moon, Download, FileCode, Image as ImageIcon, X, Undo, Redo, Activity, Settings2, SmartphoneIcon, FileJson, TabletIcon, Figma, Dice5 } from 'lucide-react';
import { generateDesign, generateVariations, refineDesign, translateCode } from '../services/gemini';
import { GeneratedDesign, GlobalStyle, Breakpoints, CodeFormat } from '../types';

interface DesignCanvasProps {
  initialPrompt?: string;
  onSaveToHistory: (design: GeneratedDesign) => void;
  activeStyle: GlobalStyle;
  breakpoints: Breakpoints;
  onUpdateBreakpoints: (breakpoints: Breakpoints) => void;
}

interface HistoryState {
  variations: string[];
  currentIndex: number;
}

const SURPRISE_PROMPTS = [
  "Create a complete immersive landing page for a high-end architectural firm. Dark minimalist theme. \n\nSECTIONS:\n1. Hero: Full-screen background, massive serif headline 'Structuring Void', subtle fade-in animation.\n2. Project Gallery: Asymmetrical masonry grid of project cards with hover-reveal details.\n3. Philosophy: Split-screen layout with large typography and abstract line art.\n4. Team: Horizontal scrolling strip of grayscale portraits.\n5. Footer: Clean 4-column layout with magnetic hover links.",
  
  "Design a comprehensive SaaS analytics dashboard for a fintech unicorn. Global Style: Glassmorphism deep slate.\n\nLAYOUT:\n- Sidebar: Slim, collapsible icons with glowing active states.\n- Header: Search bar, notifications, user profile with status.\n- Main Grid:\n  - Top: 3 large metric cards (Revenue, Churn, ARR) with sparkline charts.\n  - Middle: Split view. Left is a large area chart for traffic. Right is a list of 'Recent Transactions' with status badges.\n  - Bottom: 'System Health' grid of circular progress indicators.",

  "Build a vibrant, neo-brutalist e-commerce homepage for a limited-edition sneaker drop.\n\nELEMENTS:\n- Marquee: Infinite scrolling text 'DROP 001 AVAILABLE NOW' at top.\n- Hero: Split layout with giant product image and oversized bold typography overlapping.\n- Countdown: Large, blocky countdown timer with contrasting borders.\n- Product Grid: 2x2 grid of products with thick black borders and brutalist hover shadows (hard offset).\n- Newsletter: Massive input field taking up 50% viewport height with a giant 'SUBSCRIBE' button.",
  
  "Create a futuristic medical dashboard for a robotic surgery interface. Style: Clean, clinical, high contrast dark mode.\n\nCOMPONENTS:\n- Vitals Monitor: Real-time ECG waveform simulation using SVG polyline.\n- 3D Viewport: Central placeholder for robotic arm view with crosshair overlays.\n- Tool Selection: Bottom bar with metallic-styled toggles for different surgical instruments.\n- Patient Status: Right sidebar with stacked cards for 'Anesthesia Level', 'Heart Rate', and 'O2 Saturation' using vertical bar charts.",
  
  "Design a luxury travel agency landing page. Style: Elegant, serif typography, gold accents on white.\n\nSECTIONS:\n- Hero: Video background placeholder, centered text 'Escape the Ordinary'.\n- Destinations: Horizontal carousel of vertical cards with parallax image effects.\n- Booking Widget: Floating glass bar with Date Picker, Destination, and Guest inputs.\n- Testimonials: Large quote slider with elegant quotation mark decorations.\n- Footer: Simple centered logo with thin line separators.",
  
  "Develop a developer documentation site layout. Style: High contrast, monospaced fonts, technical feel.\n\nSTRUCTURE:\n- Sidebar: Tree-view navigation with nested folders and active file highlighting.\n- Main Content: Article view with 'On this page' sticky table of contents on the right.\n- Code Block: A multi-tab code snippet component (npm, yarn, pnpm) with syntax highlighting colors.\n- API Status: A footer component showing 'System Operational' with a pulsing green dot."
];

export const DesignCanvas: React.FC<DesignCanvasProps> = ({ 
  initialPrompt, 
  onSaveToHistory, 
  activeStyle, 
  breakpoints,
  onUpdateBreakpoints
}) => {
  const [prompt, setPrompt] = useState(initialPrompt || '');
  const [refinementPrompt, setRefinementPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isExportingFigma, setIsExportingFigma] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showBreakpointSettings, setShowBreakpointSettings] = useState(false);
  
  const [variations, setVariations] = useState<string[]>([]);
  const [currentVariationIndex, setCurrentVariationIndex] = useState(0);
  const [codeFormat, setCodeFormat] = useState<CodeFormat>('html');
  const [translatedSnippets, setTranslatedSnippets] = useState<Record<string, Record<CodeFormat, string>>>({});

  // History State
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const generatedCode = variations[currentVariationIndex] || null;

  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateDesignState = (newVariations: string[], newIndex: number) => {
    setVariations(newVariations);
    setCurrentVariationIndex(newIndex);
    // Reset translated snippets for new design
    setTranslatedSnippets({});
    
    setHistory(prev => {
        const newHistory = prev.slice(0, historyIndex + 1);
        newHistory.push({ variations: newVariations, currentIndex: newIndex });
        return newHistory;
    });
    setHistoryIndex(prev => prev + 1);
  };

  const handleVariationChange = (index: number) => {
      setCurrentVariationIndex(index);
      // We don't necessarily reset snippets here as they are indexed by HTML content usually
      // but for simplicity we reset when variations change fundamentally
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        const state = history[newIndex];
        setVariations(state.variations);
        setCurrentVariationIndex(state.currentIndex);
        setHistoryIndex(newIndex);
        setTranslatedSnippets({});
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        const state = history[newIndex];
        setVariations(state.variations);
        setCurrentVariationIndex(state.currentIndex);
        setHistoryIndex(newIndex);
        setTranslatedSnippets({});
    }
  };

  useEffect(() => {
    if (initialPrompt) {
        setPrompt(initialPrompt);
        handleGenerate(initialPrompt);
    }
  }, [initialPrompt]);

  const handleSurpriseMe = () => {
    const randomPrompt = SURPRISE_PROMPTS[Math.floor(Math.random() * SURPRISE_PROMPTS.length)];
    setPrompt(randomPrompt);
  };

  const handleGenerate = async (searchPrompt: string = prompt) => {
    if (!searchPrompt.trim() && !selectedImage) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const result = await generateDesign(searchPrompt, selectedImage || undefined, activeStyle, breakpoints);
      
      const newVariations = [result];
      updateDesignState(newVariations, 0);
      
      onSaveToHistory({
        id: crypto.randomUUID(),
        prompt: searchPrompt,
        code: result,
        timestamp: Date.now(),
        model: 'gemini-3-flash-preview',
        style: activeStyle,
        breakpoints: { ...breakpoints }
      });
    } catch (err) {
      setError('Generation failed. Verify your API key.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateVariations = async () => {
    if (!prompt.trim() && !selectedImage) return;
    setIsLoading(true);
    setError(null);
    try {
      const results = await generateVariations(prompt, selectedImage || undefined, activeStyle, breakpoints);
      updateDesignState(results, 0);
    } catch (err) {
      setError('Variation generation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefine = async (customPrompt?: string) => {
    const promptToUse = customPrompt || refinementPrompt;
    if (!promptToUse.trim() || !generatedCode) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await refineDesign(generatedCode, promptToUse, activeStyle, breakpoints);
      const newVariations = [...variations];
      newVariations[currentVariationIndex] = result;
      updateDesignState(newVariations, currentVariationIndex);
      if (!customPrompt) setRefinementPrompt('');
    } catch (err) {
      setError('Refinement failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const getActiveCode = () => {
    if (!generatedCode) return '';
    if (codeFormat === 'html') return generatedCode;
    
    const snippetsForCurrent = translatedSnippets[generatedCode] || {};
    return snippetsForCurrent[codeFormat] || '';
  };

  useEffect(() => {
    const fetchTranslation = async () => {
      if (codeFormat === 'html' || codeFormat === 'svg' || !generatedCode) return;
      
      const snippetsForCurrent = translatedSnippets[generatedCode] || {};
      if (snippetsForCurrent[codeFormat]) return; // Already cached

      setIsTranslating(true);
      try {
        const translated = await translateCode(generatedCode, codeFormat === 'react' ? 'react' : 'native');
        setTranslatedSnippets(prev => ({
          ...prev,
          [generatedCode]: {
            ...(prev[generatedCode] || {}),
            [codeFormat]: translated
          }
        }));
      } catch (err) {
        setError(`Failed to translate to ${codeFormat}`);
      } finally {
        setIsTranslating(false);
      }
    };

    fetchTranslation();
  }, [codeFormat, generatedCode]);

  const handleCopy = () => {
    const code = getActiveCode();
    if (code) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadCode = () => {
    const code = getActiveCode();
    if (!code) return;
    
    let extension = 'html';
    if (codeFormat === 'react') extension = 'jsx';
    if (codeFormat === 'native') extension = 'tsx';

    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lux-${activeStyle.toLowerCase()}-${Date.now()}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportFigma = async () => {
    if (!generatedCode) return;
    setIsExportingFigma(true);
    setError(null);
    try {
        const svgCode = await translateCode(generatedCode, 'svg');
        const blob = new Blob([svgCode], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lux-figma-export-${Date.now()}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (err) {
        setError('Failed to export to Figma.');
    } finally {
        setIsExportingFigma(false);
    }
  };

  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (generatedCode && iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <script src="https://cdn.tailwindcss.com"></script>
              <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
              <style>
                body { font-family: 'Inter', sans-serif; background: transparent; margin: 0; padding: 0; }
                ::-webkit-scrollbar { width: 6px; }
                ::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 3px; }
              </style>
            </head>
            <body class="bg-transparent min-h-screen">
              ${generatedCode}
            </body>
          </html>
        `);
        doc.close();
      }
    }
  }, [generatedCode]);

  const getViewportWidth = () => {
    switch(viewportMode) {
      case 'mobile': return `${breakpoints.mobile}px`;
      case 'tablet': return `${breakpoints.tablet}px`;
      default: return '100%';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#09090b] text-zinc-200 relative overflow-hidden">
      {/* Input Area */}
      <div className="w-full max-w-5xl mx-auto p-4 lg:p-6 z-10">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 via-violet-600 to-orange-600 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
          <div className="relative flex flex-col bg-zinc-900/90 border border-zinc-800 rounded-xl shadow-2xl backdrop-blur-xl">
            <div className="px-4 pt-4 pb-0 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    {selectedImage ? (
                        <div className="relative group/image">
                            <img src={selectedImage} alt="Style Reference" className="h-14 w-14 object-cover rounded-lg ring-1 ring-zinc-700" />
                            <button onClick={() => setSelectedImage(null)} className="absolute -top-1.5 -right-1.5 bg-zinc-800 rounded-full p-0.5 text-zinc-400 hover:text-red-400 border border-zinc-700">
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-600 border border-zinc-700 border-dashed">
                        <ImageIcon className="w-6 h-6 opacity-30" />
                      </div>
                    )}
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-violet-400 px-1.5 py-0.5 bg-violet-500/10 border border-violet-500/20 rounded">
                              Style: {activeStyle}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded">
                              Multi-Format Engine Active
                            </span>
                        </div>
                        <p className="text-xs text-zinc-500">
                          {selectedImage ? "Merging style ref with target formats..." : "Ready to output HTML, React, Native, and Figma SVG."}
                        </p>
                    </div>
                </div>
            </div>
            
            <div className="flex items-center p-2">
                <div className="pl-4 text-zinc-500">
                    <Wand2 className="w-5 h-5" />
                </div>
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerate(prompt)}
                    placeholder="Describe a responsive UI component..."
                    className="w-full bg-transparent text-white p-4 focus:outline-none placeholder-zinc-500 font-medium"
                />
                
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setSelectedImage(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }} />
                
                <button
                    onClick={handleSurpriseMe}
                    className="p-3 text-zinc-400 hover:text-violet-400 hover:bg-zinc-800 rounded-lg transition-all"
                    title="Surprise Me (Random High-Quality Prompt)"
                >
                    <Dice5 className="w-5 h-5" />
                </button>

                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
                    title="Upload Style Image"
                >
                    <ImageIcon className={`w-5 h-5 ${selectedImage ? 'text-blue-400' : ''}`} />
                </button>

                <button
                    onClick={() => handleGenerate(prompt)}
                    disabled={isLoading || (!prompt.trim() && !selectedImage)}
                    className="ml-2 px-6 py-2.5 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                    {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{isLoading ? 'Architecting...' : 'Build'}</span>
                </button>
            </div>
          </div>
        </div>

        {/* Refinement */}
        {generatedCode && !isLoading && (
          <div className="mt-4 flex justify-center">
              <div className="flex items-center bg-zinc-900/50 border border-zinc-800 rounded-full px-4 py-1.5 focus-within:border-violet-500/50 transition-all shadow-lg w-full max-w-2xl">
                <Sparkles className="w-4 h-4 text-violet-400 mr-2" />
                <input
                  type="text"
                  value={refinementPrompt}
                  onChange={(e) => setRefinementPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRefine()}
                  placeholder="Refine the design or platform logic..."
                  className="bg-transparent text-sm text-white w-full focus:outline-none py-1 placeholder-zinc-600"
                />
                <button onClick={() => handleRefine()} className="text-xs font-bold text-violet-400 hover:text-white ml-2 uppercase tracking-tighter">Apply</button>
              </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {generatedCode && (
          <div className="flex items-center justify-between px-6 py-3 border-b border-zinc-800 bg-zinc-900/30 backdrop-blur-md">
            <div className="flex items-center gap-4">
               <div className="flex bg-zinc-800 rounded-lg p-1">
                  <button onClick={handleUndo} disabled={historyIndex <= 0} className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-700 disabled:opacity-20"><Undo className="w-4 h-4" /></button>
                  <button onClick={handleRedo} disabled={historyIndex >= history.length - 1} className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-700 disabled:opacity-20"><Redo className="w-4 h-4" /></button>
               </div>
               
               <div className="flex bg-zinc-800 rounded-lg p-1">
                <button onClick={() => setViewMode('preview')} className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${viewMode === 'preview' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>PREVIEW</button>
                <button onClick={() => setViewMode('code')} className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${viewMode === 'code' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>CODE</button>
               </div>
            </div>

            <div className="flex items-center gap-3">
              {viewMode === 'preview' ? (
                <div className="flex bg-zinc-800 rounded-lg p-1 gap-1 relative">
                  <button onClick={() => setViewportMode('desktop')} className={`p-1.5 rounded ${viewportMode === 'desktop' ? 'bg-zinc-700' : 'text-zinc-500'}`} title="Desktop"><Monitor className="w-4 h-4" /></button>
                  <button onClick={() => setViewportMode('tablet')} className={`p-1.5 rounded ${viewportMode === 'tablet' ? 'bg-zinc-700' : 'text-zinc-500'}`} title="Tablet"><Tablet className="w-4 h-4" /></button>
                  <button onClick={() => setViewportMode('mobile')} className={`p-1.5 rounded ${viewportMode === 'mobile' ? 'bg-zinc-700' : 'text-zinc-500'}`} title="Mobile"><Smartphone className="w-4 h-4" /></button>
                  <div className="w-px h-4 bg-zinc-700 mx-1 self-center"></div>
                  <button onClick={() => setShowBreakpointSettings(!showBreakpointSettings)} className={`p-1.5 rounded hover:bg-zinc-700 transition-colors ${showBreakpointSettings ? 'text-white' : 'text-zinc-500'}`}><Settings2 className="w-4 h-4" /></button>
                  {showBreakpointSettings && (
                    <div className="absolute top-full right-0 mt-2 w-64 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-4 z-50">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-4">Responsive Presets</h4>
                      <div className="space-y-4">
                        {['mobile', 'tablet', 'desktop'].map(bp => (
                          <div key={bp}>
                            <label className="text-[10px] font-bold text-zinc-600 block mb-1 uppercase">{bp} width (px)</label>
                            <input 
                              type="number" 
                              value={breakpoints[bp as keyof Breakpoints]} 
                              onChange={(e) => onUpdateBreakpoints({...breakpoints, [bp]: parseInt(e.target.value) || 0})}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-violet-500"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex bg-zinc-800 rounded-lg p-1 gap-1">
                  <button onClick={() => setCodeFormat('html')} className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all ${codeFormat === 'html' ? 'bg-zinc-700 text-white' : 'text-zinc-500'}`}>HTML</button>
                  <button onClick={() => setCodeFormat('react')} className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all ${codeFormat === 'react' ? 'bg-zinc-700 text-white' : 'text-zinc-500'}`}>REACT</button>
                  <button onClick={() => setCodeFormat('native')} className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all ${codeFormat === 'native' ? 'bg-zinc-700 text-white' : 'text-zinc-500'}`}>NATIVE</button>
                </div>
              )}
              
              <button 
                  onClick={handleExportFigma} 
                  disabled={isExportingFigma}
                  className={`p-2 rounded hover:text-white transition-all ${isExportingFigma ? 'text-violet-500 animate-pulse' : 'text-zinc-400'}`} 
                  title="Export to Figma (SVG)"
              >
                  <Figma className="w-4 h-4" />
              </button>

              <button onClick={handleDownloadCode} className="p-2 text-zinc-400 hover:text-white" title="Download Source"><Download className="w-4 h-4" /></button>
              
              <button onClick={handleCopy} className="px-4 py-2 bg-zinc-100 text-black rounded-lg text-xs font-bold hover:bg-white transition-all flex items-center gap-2">
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? 'COPIED!' : 'COPY'}
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-auto p-4 flex justify-center bg-zinc-950">
          {isLoading ? (
             <div className="flex flex-col items-center justify-center gap-4">
                <div className="w-12 h-12 border-2 border-zinc-800 border-t-white rounded-full animate-spin"></div>
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Refining Viewports...</p>
             </div>
          ) : !generatedCode ? (
            <div className="flex flex-col items-center justify-center text-center max-w-sm mt-32">
               <div className="w-20 h-20 bg-zinc-900 rounded-3xl border border-zinc-800 flex items-center justify-center mb-6">
                 <Wand2 className="w-8 h-8 text-zinc-600" />
               </div>
               <h2 className="text-xl font-bold mb-2">Build once. Export anywhere.</h2>
               <p className="text-sm text-zinc-500">Generate high-fidelity designs and instantly get the HTML, React, Native, or Figma SVG.</p>
            </div>
          ) : viewMode === 'preview' ? (
            <div 
              style={{ width: getViewportWidth() }}
              className="h-full bg-white rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden transition-all duration-500"
            >
              <iframe ref={iframeRef} title="Preview" className="w-full h-full border-none" sandbox="allow-scripts" />
            </div>
          ) : (
            <div className="w-full max-w-5xl bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col relative">
              {isTranslating && (
                <div className="absolute inset-0 bg-zinc-900/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
                  <RefreshCw className="w-6 h-6 text-violet-500 animate-spin" />
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Translating to {codeFormat}...</p>
                </div>
              )}
              <pre className="flex-1 p-8 overflow-auto text-xs font-mono text-zinc-400 leading-relaxed selection:bg-violet-500/20">
                <code>{getActiveCode() || (isTranslating ? '// Translation in progress...' : '// No code available')}</code>
              </pre>
            </div>
          )}
        </div>
      </div>
      {error && (
          <div className="fixed bottom-6 right-6 bg-red-500 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-[100]">
              <X className="w-4 h-4 cursor-pointer" onClick={() => setError(null)} />
              <span className="text-sm font-bold">{error}</span>
          </div>
      )}
    </div>
  );
};