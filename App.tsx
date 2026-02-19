import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { DesignCanvas } from './components/DesignCanvas';
import { InspirationGallery } from './components/InspirationGallery';
import { HistoryView } from './components/HistoryView';
import { View, GeneratedDesign, GlobalStyle, Breakpoints } from './types';

function App() {
  const [currentView, setCurrentView] = useState<View>(View.GENERATOR);
  const [activeStyle, setActiveStyle] = useState<GlobalStyle>(GlobalStyle.DEFAULT);
  const [breakpoints, setBreakpoints] = useState<Breakpoints>({
    mobile: 375,
    tablet: 768,
    desktop: 1280
  });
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
    setSelectedPrompt(design.prompt);
    setCurrentView(View.GENERATOR);
  };

  return (
    <div className="flex min-h-screen bg-zinc-950 text-white font-sans selection:bg-violet-500/30">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView}
        activeStyle={activeStyle}
        onStyleChange={setActiveStyle}
      />
      
      <main className="flex-1 lg:ml-64 flex flex-col h-screen">
        {currentView === View.GENERATOR && (
          <DesignCanvas 
            initialPrompt={selectedPrompt} 
            onSaveToHistory={handleSaveToHistory}
            activeStyle={activeStyle}
            breakpoints={breakpoints}
            onUpdateBreakpoints={setBreakpoints}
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