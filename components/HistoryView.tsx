import React from 'react';
import { GeneratedDesign } from '../types';
import { Clock, Code } from 'lucide-react';

interface HistoryViewProps {
  history: GeneratedDesign[];
  onSelect: (design: GeneratedDesign) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ history, onSelect }) => {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-zinc-500">
        <Clock className="w-12 h-12 mb-4 opacity-20" />
        <p>No designs generated yet.</p>
      </div>
    );
  }

  return (
    <div className="p-8 lg:p-12 max-w-5xl mx-auto w-full">
       <h2 className="text-3xl font-bold text-white mb-8">Generation History</h2>
       <div className="space-y-4">
          {history.map((design) => (
             <div 
               key={design.id}
               onClick={() => onSelect(design)}
               className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex items-center justify-between hover:bg-zinc-800/50 cursor-pointer transition-colors"
             >
                <div className="flex-1 min-w-0">
                   <p className="text-white font-medium truncate mb-1">
                      {design.prompt}
                   </p>
                   <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span>{new Date(design.timestamp).toLocaleString()}</span>
                      <span className="flex items-center gap-1 bg-zinc-800 px-2 py-0.5 rounded text-zinc-400">
                         <Code className="w-3 h-3" />
                         {(design.code.length / 1024).toFixed(1)} KB
                      </span>
                   </div>
                </div>
                <div className="ml-4 text-zinc-600 hover:text-white">
                   Select
                </div>
             </div>
          ))}
       </div>
    </div>
  );
};
