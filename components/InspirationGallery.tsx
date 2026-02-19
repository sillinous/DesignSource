import React, { useState } from 'react';
import { InspirationItem } from '../types';
import { ArrowRight, Search, Copy, Check, Layout, Smartphone, ShoppingCart, Globe, Layers, BarChart, Sparkles, Monitor, CreditCard, PieChart, Lock, User, Music } from 'lucide-react';

interface InspirationGalleryProps {
  onSelect: (prompt: string) => void;
}

const CATEGORIES = [
  { id: 'ALL', label: 'All Patterns', icon: Sparkles },
  { id: 'Dashboard', label: 'Dashboards', icon: BarChart },
  { id: 'E-Commerce', label: 'Commerce', icon: ShoppingCart },
  { id: 'Landing Page', label: 'Marketing', icon: Globe },
  { id: 'Mobile', label: 'Mobile', icon: Smartphone },
  { id: 'Component', label: 'Components', icon: Layers },
];

const ITEMS: InspirationItem[] = [
  {
    id: '1',
    title: 'Crypto Portfolio Dashboard',
    description: 'Dark mode, glassmorphism cards, glowing gradients, data visualization placeholders.',
    prompt: 'Design a dark mode cryptocurrency portfolio dashboard. Use a deep slate background (bg-slate-900). Include a sidebar, a glassmorphism header, and a grid of "glass" cards showing asset prices with green/red trend indicators. Use glowing gradients for accents.',
    category: 'Dashboard',
    thumbnailGradient: 'from-slate-900 to-indigo-900'
  },
  {
    id: '2',
    title: 'Neo-Brutalist E-commerce',
    description: 'High contrast, bold borders, vibrant colors, sharp shadows.',
    prompt: 'Create a neo-brutalist product card section for a streetwear brand. Use bold black borders (border-2 border-black), sharp drop shadows (shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]), and vibrant colors like lime green and hot pink. Modern, edgy typography.',
    category: 'E-Commerce',
    thumbnailGradient: 'from-yellow-300 to-pink-500'
  },
  {
    id: '3',
    title: 'SaaS Landing Hero',
    description: 'Clean, trustworthy, ample whitespace, large typography.',
    prompt: 'Design a high-conversion SaaS landing page hero section. White background, very clean Inter typography. Large H1 headline, subtle grey subtitle, two buttons (primary blue, secondary outline). Place a placeholder for a dashboard screenshot with a soft shadow on the right.',
    category: 'Landing Page',
    thumbnailGradient: 'from-blue-50 to-white'
  },
  {
    id: '4',
    title: 'Mobile Banking App Home',
    description: 'Rounded corners, soft shadows, friendly colors, iOS style.',
    prompt: 'Create a mobile view for a banking app home screen. Use a light gray background. Include a top section with total balance, a horizontal scroll list of "Quick Send" contacts with avatars, and a vertical list of recent transactions. Use rounded-3xl corners for everything.',
    category: 'Mobile',
    thumbnailGradient: 'from-emerald-50 to-teal-100'
  },
  {
    id: '5',
    title: 'Bento Grid Portfolio',
    description: 'Grid layout, modular, image-heavy, highly organized.',
    prompt: 'Design a personal portfolio using a Bento Grid layout. Dark theme. A grid of different sized rectangular cards: one for "About Me", one for "Socials", one large one for a featured project image, and smaller ones for tech stack icons. Use rounded-2xl and subtle borders.',
    category: 'Landing Page',
    thumbnailGradient: 'from-zinc-800 to-zinc-900'
  },
  {
    id: '6',
    title: 'AI Chat Interface',
    description: 'Modern chat UI, message bubbles, input field.',
    prompt: 'Design a modern AI chat interface. Sidebar for history. Main area with floating message bubbles. User messages in blue, AI messages in gray. A polished input area at the bottom with a paperclip and send button. Minimalist look.',
    category: 'Component',
    thumbnailGradient: 'from-gray-900 to-gray-800'
  },
  {
    id: '7',
    title: 'Analytics Sidebar',
    description: 'Navigation component with data badges and user profile.',
    prompt: 'Create a professional vertical sidebar for an analytics platform. Dark theme. Include a logo at top, navigation links with icons (Dashboard, Reports, Settings), and a user profile section at the bottom. Add "Pro" badges next to certain links.',
    category: 'Component',
    thumbnailGradient: 'from-zinc-900 to-zinc-800'
  },
  {
    id: '8',
    title: 'NFT Marketplace Gallery',
    description: 'Card grid for digital assets with bid buttons.',
    prompt: 'Design an NFT marketplace gallery section. Dark background. Grid of cards, each displaying an image placeholder, title, creator name, current bid in ETH, and a "Place Bid" button. Use a futuristic neon aesthetic.',
    category: 'E-Commerce',
    thumbnailGradient: 'from-violet-900 to-fuchsia-900'
  },
  {
    id: '9',
    title: 'Settings / Profile Layout',
    description: 'Tabbed interface for user account management.',
    prompt: 'Design a user settings page. Left side vertical tabs (General, Security, Billing). Right side content area with form inputs for Name, Email, and a "Save Changes" button. Clean, light mode, very structured.',
    category: 'Dashboard',
    thumbnailGradient: 'from-gray-50 to-gray-200'
  },
  {
    id: '10',
    title: 'Music Player Control',
    description: 'Glassmorphic playback controls and album art.',
    prompt: 'Design a music player control bar. Glassmorphism style (backdrop blur). Album art on left, Play/Pause/Skip controls in center, volume slider on right. Elegant and modern.',
    category: 'Component',
    thumbnailGradient: 'from-rose-500 to-orange-400'
  },
  {
    id: '11',
    title: 'Login / Auth Split',
    description: 'Split screen layout with image and form.',
    prompt: 'Create a login page with a split layout. Left side 50% width contains a high-quality abstract image or gradient. Right side 50% contains the "Welcome Back" text, Email/Password inputs, and "Sign In" button. Minimalist and professional.',
    category: 'Component',
    thumbnailGradient: 'from-zinc-100 to-white'
  },
  {
    id: '12',
    title: 'Fintech Credit Cards',
    description: 'Virtual card display with gradient mesh backgrounds.',
    prompt: 'Design a section displaying virtual credit cards. The cards should have mesh gradients (glassy feel), display the 16-digit number masking, name, and Visa/Mastercard logo. Add a "Freeze Card" toggle below.',
    category: 'Mobile',
    thumbnailGradient: 'from-blue-600 to-cyan-500'
  }
];

export const InspirationGallery: React.FC<InspirationGalleryProps> = ({ onSelect }) => {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredItems = ITEMS.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopy = (e: React.MouseEvent, text: string, id: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      {/* Header Section */}
      <div className="px-8 py-10 bg-zinc-900/50 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto w-full">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Design Patterns</h2>
              <p className="text-zinc-400 max-w-lg">
                Curated library of high-fidelity components and layouts. 
                Select a pattern to instantly generate code or copy the prompt for refinement.
              </p>
            </div>
            
            <div className="relative group w-full md:w-72">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-zinc-500 group-focus-within:text-violet-400 transition-colors" />
              </div>
              <input 
                type="text" 
                placeholder="Search patterns..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all placeholder:text-zinc-600"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="flex overflow-x-auto pb-2 no-scrollbar gap-2">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap border ${
                    selectedCategory === cat.id 
                      ? 'bg-violet-600/10 text-violet-400 border-violet-500/20' 
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid Section */}
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-7xl mx-auto w-full">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
              <Search className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-lg font-medium">No patterns found</p>
              <p className="text-sm">Try adjusting your search or category filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => onSelect(item.prompt)}
                  className="group relative bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden cursor-pointer hover:border-zinc-700 hover:shadow-2xl hover:shadow-black/50 transition-all duration-300 flex flex-col h-full"
                >
                  {/* Thumbnail */}
                  <div className={`h-40 w-full bg-gradient-to-br ${item.thumbnailGradient} relative overflow-hidden flex-shrink-0 group-hover:opacity-90 transition-opacity`}>
                      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                      {/* Abstract Overlay Lines */}
                      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.3)_50%,transparent_75%,transparent_100%)] bg-[length:20px_20px]"></div>
                      
                      <div className="absolute top-3 right-3">
                         <div className="bg-black/40 backdrop-blur-md p-1.5 rounded-lg border border-white/10 text-white/70">
                            {item.category === 'Mobile' ? <Smartphone size={14} /> : 
                             item.category === 'Dashboard' ? <BarChart size={14} /> :
                             item.category === 'E-Commerce' ? <ShoppingCart size={14} /> :
                             <Layout size={14} />}
                         </div>
                      </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex-1">
                      <h3 className="text-base font-bold text-zinc-100 mb-1 group-hover:text-violet-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                        {item.description}
                      </p>
                    </div>
                    
                    <div className="pt-4 border-t border-zinc-800/50 flex items-center justify-between gap-2 mt-auto">
                      <button 
                         className="flex-1 flex items-center justify-center gap-2 bg-zinc-950 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold py-2 rounded-lg border border-zinc-800 transition-all group/btn"
                      >
                         <Sparkles className="w-3 h-3 text-violet-500 group-hover/btn:text-violet-400" />
                         Generate
                      </button>

                      <button
                        onClick={(e) => handleCopy(e, item.prompt, item.id)}
                        className="p-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-all"
                        title="Copy Prompt"
                      >
                        {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};