import React, { useState } from 'react';
import { LIBRARY_CATEGORIES } from '../constants';
import { ShapeType } from '../types';

interface SidebarLeftProps {
  onDragStart: (type: ShapeType) => void;
}

export const SidebarLeft: React.FC<SidebarLeftProps> = ({ onDragStart }) => {
  const toCategoryId = (name: string) =>
    name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '');

  // All categories open by default (derived from the actual library)
  const [openCategories, setOpenCategories] = useState<string[]>(
    () => LIBRARY_CATEGORIES.map((c) => toCategoryId(c.name))
  );

  const toggleCategory = (id: string) => {
    setOpenCategories(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleDragStart = (e: React.DragEvent, type: ShapeType) => {
    e.dataTransfer.setData('application/react-diagram-type', type);
    e.dataTransfer.effectAllowed = 'copy';
    onDragStart(type);
  };

  const renderIcon = (type: string, fallback?: string, stroke = "currentColor", fill = "none") => {
      // Simplified SVG icons for the sidebar
      const sProps = { stroke, fill, strokeWidth: 2 };
      
      switch(type) {
          // Make these high-contrast so they don't "disappear" on white sidebar
          case 'rectangle': return <div className="w-full h-8 border-2 border-slate-500 rounded-md bg-slate-50" />;
          case 'pill': return <div className="w-full h-8 border border-slate-300 dark:border-slate-600 rounded-full bg-white dark:bg-slate-800" />;
          case 'rect': return <div className="w-full h-8 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800" />;
          case 'rounded-rect': return <div className="w-full h-8 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800" />;
          case 'diamond': return <div className="w-full h-full border-2 border-slate-500 bg-slate-50" style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }} />;
          case 'parallelogram': return <div className="w-full h-8 border border-slate-300 dark:border-slate-600 rounded-sm bg-white dark:bg-slate-800" style={{ transform: 'skew(-20deg)' }} />;
          case 'skew': return <div className="w-full h-8 border border-slate-300 dark:border-slate-600 rounded-sm bg-white dark:bg-slate-800" style={{ transform: 'skew(-20deg)' }} />;
          case 'state': return <div className="w-full h-8 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 flex items-center px-1"><div className="w-full border-b border-slate-300"></div></div>;
          case 'actor': return <svg viewBox="0 0 24 24" {...sProps} strokeWidth={1.5} className="h-8 w-auto mx-auto"><circle cx="12" cy="7" r="4"/><path d="M12 11v10"/><path d="M9 21h6"/><path d="M4 14h16"/></svg>;
          case 'stickman': return <svg viewBox="0 0 24 24" {...sProps} strokeWidth={1.5} className="h-8 w-auto mx-auto"><circle cx="12" cy="5" r="3"/><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="11" x2="16" y2="11" /><line x1="12" y1="16" x2="9" y2="21" /><line x1="12" y1="16" x2="15" y2="21" /></svg>;
          case 'transition': return <svg viewBox="0 0 50 20" className="h-8 w-full"><line x1="0" y1="10" x2="40" y2="10" stroke="currentColor" strokeWidth="2" /><polygon points="50,10 40,5 40,15" fill="currentColor" /></svg>;
          case 'square': return <div className="w-full h-full border-2 border-slate-500 bg-slate-50 rounded-sm" />;
          case 'circle': return <div className="w-full h-full border-2 border-slate-500 rounded-full bg-slate-50" />;
          case 'usecase-oval':
            return <div className="w-full h-full border-2 border-slate-500 rounded-full bg-slate-50" style={{ transform: 'scaleX(1.25)' }} />;
          case 'uml-module':
            return (
              <svg viewBox="0 0 60 40" className="h-8 w-full px-1" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="18" y="8" width="36" height="24" rx="2" />
                <rect x="10" y="14" width="8" height="6" />
                <rect x="10" y="22" width="8" height="6" />
              </svg>
            );
          case 'uml-component':
            return (
              <svg viewBox="0 0 60 40" className="h-8 w-full px-1" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="6" y="8" width="36" height="24" rx="2" />
                <rect x="42" y="14" width="8" height="6" />
                <rect x="42" y="22" width="8" height="6" />
              </svg>
            );
          case 'start-node':
            return (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-slate-700" />
              </div>
            );
          case 'end-node':
            return (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-5 h-5 rounded-full border-2 border-slate-700 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                </div>
              </div>
            );
          case 'triangle': return <div className="aspect-square bg-white dark:bg-slate-800" style={{ clipPath: 'polygon(50% 0, 100% 100%, 0 100%)', border: '1px solid #cbd5e1' }} ><svg viewBox="0 0 100 100" className="w-full h-full"><polygon points="50,1 99,99 1,99" fill="none" stroke="#cbd5e1" strokeWidth="2" /></svg></div>;
          case 'hexagon': return <svg viewBox="0 0 100 100" className="w-full h-full p-1"><polygon points="25,5 75,5 95,50 75,95 25,95 5,50" fill="none" stroke="currentColor" strokeWidth="4" /></svg>;
          case 'cylinder': return <svg viewBox="0 0 100 100" className="w-full h-full p-1"><ellipse cx="50" cy="15" rx="35" ry="10" fill="none" stroke="currentColor" strokeWidth="4"/><path d="M15,15 v70 a35,10 0 0 0 70,0 v-70" fill="none" stroke="currentColor" strokeWidth="4"/></svg>;
          case 'cloud': return <svg viewBox="0 0 24 24" className="w-full h-full p-1" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path></svg>;
          case 'document': return <svg viewBox="0 0 24 24" className="w-full h-full p-1" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V8l-6-6z" /><path d="M14 2v6h6" /></svg>;
          case 'cube': return <svg viewBox="0 0 24 24" className="w-full h-full p-1" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16.5L9 22L2.5 19l11.5-6l12 3.5L21 16.5z" /><path d="M9 22v-12L21 4.5v12" /><path d="M9 10L2.5 7.5v11.5L9 22" /><path d="M9 10l12-5.5" /></svg>;
          case 'trapezoid': return <div className="aspect-square bg-white dark:bg-slate-800" style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)', border: '1px solid #cbd5e1' }}><svg viewBox="0 0 100 100" className="w-full h-full"><polygon points="20,0 80,0 100,100 0,100" fill="none" stroke="#cbd5e1" strokeWidth="2" /></svg></div>;
          case 'callout': return <svg viewBox="0 0 24 24" className="w-full h-full p-1" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>;
          case 'list': return <svg viewBox="0 0 24 24" className="w-full h-full p-1" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2" /><line x1="8" y1="9" x2="16" y2="9" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="14" y2="17" /></svg>;
          case 'star': return <div className="aspect-square flex items-center justify-center"><span className="material-symbols-outlined text-slate-400 !text-4xl">star</span></div>;
          case 'arrow-right': return <svg viewBox="0 0 50 50" className="p-2"><line x1="5" y1="25" x2="35" y2="25" stroke="currentColor" strokeWidth="2" /><polygon points="45,25 35,20 35,30" fill="currentColor" /></svg>;
          case 'arrow-left': return <svg viewBox="0 0 50 50" className="p-2"><line x1="45" y1="25" x2="15" y2="25" stroke="currentColor" strokeWidth="2" /><polygon points="5,25 15,20 15,30" fill="currentColor" /></svg>;
          case 'arrow-up': return <svg viewBox="0 0 50 50" className="p-2"><line x1="25" y1="45" x2="25" y2="15" stroke="currentColor" strokeWidth="2" /><polygon points="25,5 20,15 30,15" fill="currentColor" /></svg>;
          case 'arrow-down': return <svg viewBox="0 0 50 50" className="p-2"><line x1="25" y1="5" x2="25" y2="35" stroke="currentColor" strokeWidth="2" /><polygon points="25,45 20,35 30,35" fill="currentColor" /></svg>;
          case 'arrow-bidirectional': return <svg viewBox="0 0 50 50" className="p-2"><line x1="15" y1="25" x2="35" y2="25" stroke="currentColor" strokeWidth="2" /><polygon points="45,25 35,20 35,30" fill="currentColor" /><polygon points="5,25 15,20 15,30" fill="currentColor" /></svg>;
          case 'arrow-bi': return <svg viewBox="0 0 50 50" className="p-2"><line x1="15" y1="25" x2="35" y2="25" stroke="currentColor" strokeWidth="2" /><polygon points="45,25 35,20 35,30" fill="currentColor" /><polygon points="5,25 15,20 15,30" fill="currentColor" /></svg>;
          case 'dotted-arrow': return <svg viewBox="0 0 50 50" className="p-2"><line x1="5" y1="25" x2="35" y2="25" stroke="currentColor" strokeWidth="2" strokeDasharray="4,4" /><polygon points="45,25 35,20 35,30" fill="currentColor" /></svg>;
          case 'arrow-dotted': return <svg viewBox="0 0 50 50" className="p-2"><line x1="5" y1="25" x2="35" y2="25" stroke="currentColor" strokeWidth="2" strokeDasharray="4,4" /><polygon points="45,25 35,20 35,30" fill="currentColor" /></svg>;
          case 'erd-one-to-one':
            return (
              <svg viewBox="0 0 60 20" className="h-8 w-full px-1">
                <line x1="10" y1="10" x2="50" y2="10" stroke="currentColor" strokeWidth="2" />
                <line x1="10" y1="4" x2="10" y2="16" stroke="currentColor" strokeWidth="2" />
                <line x1="50" y1="4" x2="50" y2="16" stroke="currentColor" strokeWidth="2" />
              </svg>
            );
          case 'erd-one-to-many':
            return (
              <svg viewBox="0 0 60 20" className="h-8 w-full px-1">
                <line x1="10" y1="10" x2="46" y2="10" stroke="currentColor" strokeWidth="2" />
                <line x1="10" y1="4" x2="10" y2="16" stroke="currentColor" strokeWidth="2" />
                <line x1="46" y1="10" x2="54" y2="4" stroke="currentColor" strokeWidth="2" />
                <line x1="46" y1="10" x2="54" y2="10" stroke="currentColor" strokeWidth="2" />
                <line x1="46" y1="10" x2="54" y2="16" stroke="currentColor" strokeWidth="2" />
              </svg>
            );
          case 'erd-one-and-only-one':
            return (
              <svg viewBox="0 0 60 20" className="h-8 w-full px-1">
                <line x1="10" y1="10" x2="50" y2="10" stroke="currentColor" strokeWidth="2" />
                <line x1="10" y1="4" x2="10" y2="16" stroke="currentColor" strokeWidth="2" />
                <line x1="50" y1="4" x2="50" y2="16" stroke="currentColor" strokeWidth="2" />
              </svg>
            );
          case 'erd-one-or-more':
            return (
              <svg viewBox="0 0 60 20" className="h-8 w-full px-1">
                <line x1="10" y1="10" x2="46" y2="10" stroke="currentColor" strokeWidth="2" />
                <line x1="10" y1="4" x2="10" y2="16" stroke="currentColor" strokeWidth="2" />
                <line x1="46" y1="10" x2="54" y2="4" stroke="currentColor" strokeWidth="2" />
                <line x1="46" y1="10" x2="54" y2="10" stroke="currentColor" strokeWidth="2" />
                <line x1="46" y1="10" x2="54" y2="16" stroke="currentColor" strokeWidth="2" />
              </svg>
            );
          case 'erd-zero-or-one':
            return (
              <svg viewBox="0 0 60 20" className="h-8 w-full px-1">
                <line x1="14" y1="10" x2="50" y2="10" stroke="currentColor" strokeWidth="2" />
                <line x1="50" y1="4" x2="50" y2="16" stroke="currentColor" strokeWidth="2" />
                <circle cx="10" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            );
          case 'erd-zero-or-many':
            return (
              <svg viewBox="0 0 60 20" className="h-8 w-full px-1">
                <line x1="14" y1="10" x2="46" y2="10" stroke="currentColor" strokeWidth="2" />
                <circle cx="10" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
                <line x1="46" y1="10" x2="54" y2="4" stroke="currentColor" strokeWidth="2" />
                <line x1="46" y1="10" x2="54" y2="10" stroke="currentColor" strokeWidth="2" />
                <line x1="46" y1="10" x2="54" y2="16" stroke="currentColor" strokeWidth="2" />
              </svg>
            );
          default:
            return (
              <div className="w-full h-8 flex items-center justify-center text-slate-500">
                <span className="text-xl leading-none">{fallback ?? '▢'}</span>
              </div>
            );
      }
  }

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col z-10 h-full">
      <div className="p-3 border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-700">Shapes Library</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto px-2 py-2 select-none">
        {LIBRARY_CATEGORIES.map(category => {
          const categoryId = toCategoryId(category.name);
          return (
          <div key={categoryId} className="flex flex-col py-1 border-b border-slate-100 last:border-0">
            <div 
                className="flex cursor-pointer items-center justify-between py-2 px-2 rounded-lg hover:bg-slate-100"
                onClick={() => toggleCategory(categoryId)}
            >
              <p className="text-sm font-medium text-slate-700">{category.name}</p>
              <span className={`material-symbols-outlined text-slate-400 transition-transform ${openCategories.includes(categoryId) ? 'rotate-180' : ''}`}>expand_more</span>
            </div>
            
            {openCategories.includes(categoryId) && (
              <div className={`grid gap-2 p-2 ${categoryId === 'basic' || categoryId === 'arrows' ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {category.items.map(item => (
                  <div 
                    key={item.type}
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.type as ShapeType)}
                    className="flex flex-col gap-2 items-center p-2 rounded-lg hover:bg-slate-100 cursor-grab active:cursor-grabbing border border-transparent hover:border-slate-200 transition-colors"
                  >
                    <div className={`w-full flex items-center justify-center text-slate-600 ${categoryId === 'basic' || categoryId === 'arrows' ? 'aspect-square' : 'h-10'}`}>
                        {renderIcon(item.type, item.icon)}
                    </div>
                    {categoryId !== 'arrows' && (
                        <p className="text-xs font-medium text-slate-500">{item.name}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )})}
      </div>

      <div className="p-2 border-t border-slate-200">
        <div className="flex flex-col gap-2">
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-600">
                <span className="material-symbols-outlined !text-xl">download_for_offline</span>
                <p className="text-sm font-medium">Download</p>
            </button>
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-600">
                <span className="material-symbols-outlined !text-xl">save</span>
                <p className="text-sm font-medium">Save</p>
            </button>
        </div>
      </div>
    </aside>
  );
};