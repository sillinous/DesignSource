import React from 'react';
import { LayoutDashboard, Palette, History, Sparkles, Box, Boxes, Layers, Square, Maximize } from 'lucide-react';
import { View, GlobalStyle } from '../types';

interface SidebarProps {
  currentView: View;
  onChangeView: (view: View) => void;
  activeStyle: GlobalStyle;
  onStyleChange: (style: GlobalStyle) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, activeStyle, onStyleChange }) => {
  const navItems = [
    { view: View.GENERATOR, icon: Sparkles, label: 'Generator' },
    { view: View.GALLERY, icon: LayoutDashboard, label: 'Inspiration' },
    { view: View.HISTORY, icon: History, label: 'History' },
  ];

  const styles = [
    { id: GlobalStyle.DEFAULT, label: 'Modern', icon: Box },
    { id: GlobalStyle.GLASSMORPHISM, label: 'Glass', icon: Boxes },
    { id: GlobalStyle.NEO_BRUTALISM, label: 'Brutal', icon: Square },
    { id: GlobalStyle.NEUMORPHISM, label: 'Neumorph', icon: Layers },
    { id: GlobalStyle.MINIMALIST, label: 'Minimal', icon: Maximize },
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

      <nav className="flex-1 px-4 py-6 space-y-8 overflow-y-auto no-scrollbar">
        <div>
          <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest px-3 mb-3 hidden lg:block">Views</p>
          <div className="space-y-1">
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
          </div>
        </div>

        <div>
          <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest px-3 mb-3 hidden lg:block">Global Aesthetic</p>
          <div className="space-y-1">
            {styles.map((style) => (
              <button
                key={style.id}
                onClick={() => onStyleChange(style.id)}
                title={style.label}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                  activeStyle === style.id
                    ? 'bg-violet-600/10 text-violet-400 border border-violet-500/20'
                    : 'text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300 border border-transparent'
                }`}
              >
                <style.icon className={`w-5 h-5 ${activeStyle === style.id ? 'text-violet-400' : 'group-hover:text-zinc-300'}`} />
                <span className="hidden lg:block font-medium">{style.label}</span>
              </button>
            ))}
          </div>
        </div>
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