import React, { useState, useEffect, useRef } from 'react';
import { Send, Code, Eye, Monitor, Smartphone, Tablet, Copy, Check, RefreshCw, Wand2 } from 'lucide-react';
import { generateDesign, refineDesign } from '../services/gemini';
import { GeneratedDesign } from '../types';

interface DesignCanvasProps {
  initialPrompt?: string;
  onSaveToHistory: (design: GeneratedDesign) => void;
}

export const DesignCanvas: React.FC<DesignCanvasProps> = ({ initialPrompt, onSaveToHistory }) => {
  const [prompt, setPrompt] = useState(initialPrompt || '');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [viewportSize, setViewportSize] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If initialPrompt changes (e.g. from Gallery), update local state
  useEffect(() => {
    if (initialPrompt) {
        setPrompt(initialPrompt);
        handleGenerate(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const handleGenerate = async (searchPrompt: string = prompt) => {
    if (!searchPrompt.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setGeneratedCode(null); // Clear previous to show loading state effectively

    try {
      // If we already have code and prompt is small/refinement-like, we could refine. 
      // But for simplicity in this main handler, let's treat it as a new generation or 
      // check if we have existing code to refine.
      let result = '';
      if (generatedCode && searchPrompt.toLowerCase().startsWith('make it')) {
         result = await refineDesign(generatedCode, searchPrompt);
      } else {
         result = await generateDesign(searchPrompt);
      }
      
      setGeneratedCode(result);
      
      onSaveToHistory({
        id: crypto.randomUUID(),
        prompt: searchPrompt,
        code: result,
        timestamp: Date.now(),
        model: 'gemini-3-flash-preview'
      });
    } catch (err) {
      setError('Failed to generate design. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (generatedCode) {
      navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getViewportClass = () => {
    switch (viewportSize) {
      case 'mobile': return 'w-[375px]';
      case 'tablet': return 'w-[768px]';
      default: return 'w-full';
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
                body { font-family: 'Inter', sans-serif; background: transparent; }
                /* Hide scrollbar for cleaner preview usually */
                ::-webkit-scrollbar { width: 6px; }
                ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
              </style>
            </head>
            <body class="bg-transparent min-h-screen flex flex-col">
              ${generatedCode}
            </body>
          </html>
        `);
        doc.close();
      }
    }
  }, [generatedCode]);

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-white relative overflow-hidden">
      {/* Input Area */}
      <div className="w-full max-w-5xl mx-auto p-4 lg:p-6 z-10">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
          <div className="relative flex items-center bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl">
            <div className="pl-4 text-zinc-500">
               <Wand2 className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate(prompt)}
              placeholder="Describe your design (e.g. 'A glassmorphism crypto dashboard sidebar' or 'A neobrutalist hero section')..."
              className="w-full bg-transparent text-white p-4 focus:outline-none placeholder-zinc-500"
            />
            <button
              onClick={() => handleGenerate(prompt)}
              disabled={isLoading || !prompt.trim()}
              className="m-2 px-6 py-2 bg-white text-black font-semibold rounded-lg hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Generate</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
        
        {/* Suggestion Chips */}
        {!generatedCode && !isLoading && (
          <div className="mt-4 flex flex-wrap gap-2 justify-center text-sm">
             {["SaaS Pricing Table with toggle", "Dark mode admin dashboard analytics card", "Minimalist e-commerce product page", "Animated gradient login form"].map(suggestion => (
               <button 
                 key={suggestion}
                 onClick={() => { setPrompt(suggestion); handleGenerate(suggestion); }}
                 className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
               >
                 {suggestion}
               </button>
             ))}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {/* Toolbar */}
        {generatedCode && (
          <div className="flex items-center justify-between px-6 py-3 border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-sm">
            <div className="flex items-center bg-zinc-800 rounded-lg p-1 border border-zinc-700">
              <button
                onClick={() => setViewMode('preview')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${
                  viewMode === 'preview' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Eye className="w-4 h-4" /> Preview
              </button>
              <button
                onClick={() => setViewMode('code')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${
                  viewMode === 'code' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Code className="w-4 h-4" /> Code
              </button>
            </div>

            {viewMode === 'preview' && (
              <div className="flex items-center gap-1 bg-zinc-800 rounded-lg p-1 border border-zinc-700 hidden sm:flex">
                <button
                  onClick={() => setViewportSize('desktop')}
                  className={`p-2 rounded-md transition-all ${viewportSize === 'desktop' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
                  title="Desktop"
                >
                  <Monitor className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewportSize('tablet')}
                  className={`p-2 rounded-md transition-all ${viewportSize === 'tablet' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
                  title="Tablet"
                >
                  <Tablet className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewportSize('mobile')}
                  className={`p-2 rounded-md transition-all ${viewportSize === 'mobile' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
                  title="Mobile"
                >
                  <Smartphone className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              onClick={handleCopy}
              className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors flex items-center gap-2"
            >
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy HTML'}
            </button>
          </div>
        )}

        {/* Viewport */}
        <div className="flex-1 bg-zinc-950/50 relative overflow-auto p-4 flex justify-center">
          {isLoading ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500 gap-4">
                <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin"></div>
                <p className="animate-pulse font-medium">Drafting pixels...</p>
             </div>
          ) : !generatedCode ? (
            <div className="flex flex-col items-center justify-center text-zinc-600 mt-20">
               <div className="w-24 h-24 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 shadow-xl shadow-black/50">
                 <Wand2 className="w-10 h-10 text-zinc-500 opacity-50" />
               </div>
               <p className="text-xl font-medium text-zinc-500">Ready to create.</p>
               <p className="text-sm mt-2 max-w-md text-center text-zinc-600">Enter a prompt above to generate a unique, high-quality UI design using modern Tailwind CSS.</p>
            </div>
          ) : viewMode === 'preview' ? (
            <div className={`transition-all duration-300 ease-in-out h-full bg-white rounded-lg shadow-2xl overflow-hidden ring-4 ring-zinc-900 ${getViewportClass()}`}>
              <iframe
                ref={iframeRef}
                title="Preview"
                className="w-full h-full border-none bg-white" 
                sandbox="allow-scripts"
              />
            </div>
          ) : (
            <div className="w-full max-w-5xl h-full bg-[#0d0d0d] border border-zinc-800 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-[#1e1e1e] px-4 py-2 text-xs text-zinc-400 border-b border-black flex justify-between">
                <span>generated.html</span>
                <span>HTML</span>
              </div>
              <pre className="flex-1 p-6 overflow-auto text-sm font-mono text-zinc-300 leading-relaxed custom-scrollbar">
                <code>{generatedCode}</code>
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
