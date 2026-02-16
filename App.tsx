import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { DesignCanvas } from './components/DesignCanvas';
import { InspirationGallery } from './components/InspirationGallery';
import { HistoryView } from './components/HistoryView';
import { View, GeneratedDesign } from './types';

function App() {
  const [currentView, setCurrentView] = useState<View>(View.GENERATOR);
  const [selectedPrompt, setSelectedPrompt] = useState<string>('');
  const [history, setHistory] = useState<GeneratedDesign[]>([]);

  const handleSelectPrompt = (prompt: string) => {
    setSelectedPrompt(prompt);
    setCurrentView(View.GENERATOR);
  };

  const handleSaveToHistory = (design: GeneratedDesign) => {
    setHistory((prev) => [design, ...prev]);
  };

  const handleSelectHistory = (design: GeneratedDesign) => {
    // Ideally we would load the code directly, but for now we re-trigger generation or load state
    // For this simple version, let's just populate the prompt and maybe 'mock' the code if we passed code down to Canvas
    // To keep DesignCanvas clean, let's just re-populate prompt for now or we could refactor DesignCanvas to accept 'initialCode'
    // Let's just go back to Generator with the prompt
    setSelectedPrompt(design.prompt);
    setCurrentView(View.GENERATOR);
  };

  return (
    <div className="flex min-h-screen bg-zinc-950 text-white font-sans selection:bg-violet-500/30">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      
      <main className="flex-1 lg:ml-64 flex flex-col h-screen">
        {currentView === View.GENERATOR && (
          <DesignCanvas 
            initialPrompt={selectedPrompt} 
            onSaveToHistory={handleSaveToHistory}
          />
        )}
        
        {currentView === View.GALLERY && (
          <div className="flex-1 overflow-auto">
             <InspirationGallery onSelect={handleSelectPrompt} />
          </div>
        )}

        {currentView === View.HISTORY && (
          <div className="flex-1 overflow-auto">
            <HistoryView history={history} onSelect={handleSelectHistory} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
