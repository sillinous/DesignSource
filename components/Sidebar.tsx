import React from 'react';
import { LayoutDashboard, Palette, History, Sparkles } from 'lucide-react';
import { View } from '../types';

interface SidebarProps {
  currentView: View;
  onChangeView: (view: View) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
  const navItems = [
    { view: View.GENERATOR, icon: Sparkles, label: 'Generator' },
    { view: View.GALLERY, icon: LayoutDashboard, label: 'Inspiration' },
    { view: View.HISTORY, icon: History, label: 'History' },
  ];

  return (
    <aside className="w-20 lg:w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col h-screen transition-all duration-300 fixed left-0 top-0 z-50">
      <div className="p-6 flex items-center justify-center lg:justify-start gap-3">
        <div className="w-8 h-8 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-violet-500/20">
          <Palette className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400 hidden lg:block">
          Lux
        </span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => onChangeView(item.view)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
              currentView === item.view
                ? 'bg-zinc-800 text-white shadow-inner'
                : 'text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300'
            }`}
          >
            <item.icon className={`w-5 h-5 ${currentView === item.view ? 'text-violet-400' : 'group-hover:text-zinc-300'}`} />
            <span className="hidden lg:block font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-zinc-800 hidden lg:block">
        <div className="bg-zinc-950 rounded-xl p-4 border border-zinc-800/50">
          <p className="text-xs text-zinc-500 mb-2">Powered by</p>
          <div className="flex items-center gap-2 text-sm text-zinc-300 font-semibold">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Gemini 3 Flash
          </div>
        </div>
      </div>
    </aside>
  );
};
