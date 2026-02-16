import React from 'react';
import { InspirationItem } from '../types';
import { ArrowRight } from 'lucide-react';

interface InspirationGalleryProps {
  onSelect: (prompt: string) => void;
}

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
    category: 'Portfolio',
    thumbnailGradient: 'from-zinc-800 to-zinc-900'
  },
  {
    id: '6',
    title: 'AI Chat Interface',
    description: 'Modern chat UI, message bubbles, input field.',
    prompt: 'Design a modern AI chat interface. Sidebar for history. Main area with floating message bubbles. User messages in blue, AI messages in gray. A polished input area at the bottom with a paperclip and send button. Minimalist look.',
    category: 'Application',
    thumbnailGradient: 'from-gray-900 to-gray-800'
  }
];

export const InspirationGallery: React.FC<InspirationGalleryProps> = ({ onSelect }) => {
  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto w-full">
      <div className="mb-10">
        <h2 className="text-3xl font-bold text-white mb-2">Explore Styles</h2>
        <p className="text-zinc-400">Curated design prompts inspired by top-tier Dribbble & Awwwards trends.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ITEMS.map((item) => (
          <div 
            key={item.id}
            onClick={() => onSelect(item.prompt)}
            className="group relative bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden cursor-pointer hover:border-zinc-700 hover:shadow-2xl hover:shadow-violet-900/10 transition-all duration-300"
          >
            {/* Thumbnail Placeholder */}
            <div className={`h-40 w-full bg-gradient-to-br ${item.thumbnailGradient} relative overflow-hidden`}>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                <div className="absolute bottom-4 right-4 bg-black/30 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white border border-white/10">
                    {item.category}
                </div>
            </div>

            <div className="p-6">
              <h3 className="text-lg font-semibold text-zinc-100 mb-2 group-hover:text-violet-400 transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-zinc-500 mb-4 line-clamp-2">
                {item.description}
              </p>
              
              <div className="flex items-center text-sm font-medium text-violet-500 opacity-0 transform translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                Use this style <ArrowRight className="w-4 h-4 ml-1" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
