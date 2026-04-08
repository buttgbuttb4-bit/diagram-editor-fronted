import React from 'react';
import { getEffectiveLineStyle } from '../constants';
import { LineStyle, Shape } from '../types';

interface SidebarRightProps {
  selectedShape: Shape | null;
  onUpdateShape: (updates: Partial<Shape>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

export const SidebarRight: React.FC<SidebarRightProps> = ({ selectedShape, onUpdateShape, onDelete, onDuplicate }) => {
  if (!selectedShape) {
    return (
      <aside className="w-64 flex-shrink-0 bg-white border-l border-slate-200 flex flex-col z-10">
          <div className="border-b border-slate-200 p-2">
            <div className="flex bg-slate-100 rounded-lg p-1">
                <button className="flex-1 text-center text-sm font-semibold py-1.5 rounded-md bg-white shadow-sm text-primary">Properties</button>
                <button className="flex-1 text-center text-sm font-medium py-1.5 rounded-md text-slate-600">Layers</button>
            </div>
          </div>
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center opacity-50">
             <span className="material-symbols-outlined !text-4xl mb-2">touch_app</span>
             <p className="text-sm">Select a shape to edit properties</p>
          </div>
      </aside>
    );
  }

  const handleChange = (key: keyof Shape, value: any) => {
    let parsedValue = value;
    if (key === 'width' || key === 'height' || key === 'x' || key === 'y' || key === 'strokeWidth' || key === 'fontSize') {
        parsedValue = parseInt(value, 10);
        if (isNaN(parsedValue)) parsedValue = 0;
    }
    onUpdateShape({ [key]: parsedValue });
  };

  const isConnector =
    selectedShape.type.startsWith('arrow') ||
    [
      'association',
      'aggregation',
      'composition',
      'inheritance',
      'dependency',
      'dotted-arrow',
      'erd-one-to-one',
      'erd-one-to-many',
      'erd-one-and-only-one',
      'erd-one-or-more',
      'erd-zero-or-one',
      'erd-zero-or-many',
    ].includes(selectedShape.type);

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-l border-slate-200 flex flex-col h-full z-10 overflow-hidden">
      <div className="border-b border-slate-200 p-2">
        <div className="flex bg-slate-100 rounded-lg p-1">
          <button className="flex-1 text-center text-sm font-semibold py-1.5 rounded-md bg-white shadow-sm text-primary">Properties</button>
          <button className="flex-1 text-center text-sm font-medium py-1.5 rounded-md text-slate-600">Layers</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="flex flex-col gap-6">
          
          {/* FILL */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-slate-800">Fill</h4>
            <div className="flex items-center gap-2">
              <input 
                type="color" 
                value={selectedShape.fill} 
                onChange={(e) => handleChange('fill', e.target.value)}
                className="w-8 h-8 rounded-lg border-2 border-slate-200 p-0 overflow-hidden cursor-pointer"
              />
              <div className="flex-1">
                <p className="text-xs text-slate-500">Color</p>
                <p className="text-sm font-medium font-mono uppercase">{selectedShape.fill}</p>
              </div>
            </div>
          </div>

          {/* STROKE */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-slate-800">Stroke</h4>
            <div className="flex items-center gap-2">
               <input 
                type="color" 
                value={selectedShape.stroke} 
                onChange={(e) => handleChange('stroke', e.target.value)}
                className="w-8 h-8 rounded-lg border-2 border-slate-200 p-0 overflow-hidden cursor-pointer"
              />
              <div className="flex-1">
                <p className="text-xs text-slate-500">Color</p>
                <p className="text-sm font-medium font-mono uppercase">{selectedShape.stroke}</p>
              </div>
              <div className="w-16">
                <label className="text-xs text-slate-500 block">Width</label>
                <div className="relative">
                    <input 
                        className="w-full h-8 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20 pl-2 pr-6" 
                        type="number" 
                        value={selectedShape.strokeWidth}
                        onChange={(e) => handleChange('strokeWidth', e.target.value)}
                    />
                    <span className="absolute right-2 top-2 text-xs text-slate-400">px</span>
                </div>
              </div>
            </div>
          </div>

          {/* LINE END SYMBOL (for connectors) */}
          {isConnector && (
            <div className="flex flex-col gap-3">
              <h4 className="text-sm font-semibold text-slate-800">Line</h4>
              <select
                className="w-full h-9 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20"
                value={getEffectiveLineStyle(selectedShape)}
                onChange={(e) => handleChange('lineStyle' as keyof Shape, e.target.value as LineStyle)}
              >
                <option value="solid">Solid</option>
                <option value="fine-dashed">Fine dashed</option>
                <option value="medium-dashed">Medium dashed</option>
                <option value="long-dashed">Long dashed</option>
                <option value="double-dashed">Double dashed</option>
                <option value="dash-dot">Dash–dot</option>
                <option value="dense-dotted">Dense dotted</option>
                <option value="double-dotted">Double dotted</option>
                <option value="square-dotted">Square dotted</option>
                <option value="spaced-dotted">Spaced dotted</option>
              </select>
              <p className="text-xs text-slate-500">Stroke pattern for arrows and ERD connectors.</p>

              <h4 className="text-sm font-semibold text-slate-800">Left Hand Symbol</h4>
              <select
                className="w-full h-9 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20"
                value={selectedShape.startMarker ?? 'default'}
                onChange={(e) => handleChange('startMarker' as keyof Shape, e.target.value)}
              >
                <option value="default">Default (by line type)</option>
                <option value="none">None</option>
                <option value="arrow">Arrow</option>
                <option value="open-arrow">Open Arrow</option>
                <option value="triangle">Triangle</option>
                <option value="open-triangle">Open Triangle</option>
                <option value="diamond">Diamond (Hollow)</option>
                <option value="filled-diamond">Diamond (Filled)</option>
                <option value="circle">Circle</option>
                <option value="bar">Bar</option>
                <option value="double-bar">Double Bar</option>
                <option value="crowfoot">Crowfoot</option>
                <option value="circle-crowfoot">Circle + Crowfoot</option>
                <option value="x">X</option>
                <option value="dot">Dot</option>
              </select>
              <p className="text-xs text-slate-500">
                Applies symbol to the left-side endpoint of selected line.
              </p>

              <h4 className="text-sm font-semibold text-slate-800">Right End Symbol</h4>
              <select
                className="w-full h-9 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20"
                value={selectedShape.endMarker ?? 'default'}
                onChange={(e) => handleChange('endMarker' as keyof Shape, e.target.value)}
              >
                <option value="default">Default (by line type)</option>
                <option value="none">None</option>
                <option value="arrow">Arrow</option>
                <option value="open-arrow">Open Arrow</option>
                <option value="triangle">Triangle</option>
                <option value="open-triangle">Open Triangle</option>
                <option value="diamond">Diamond (Hollow)</option>
                <option value="filled-diamond">Diamond (Filled)</option>
                <option value="circle">Circle</option>
                <option value="bar">Bar</option>
                <option value="double-bar">Double Bar</option>
                <option value="crowfoot">Crowfoot</option>
                <option value="circle-crowfoot">Circle + Crowfoot</option>
                <option value="x">X</option>
                <option value="dot">Dot</option>
              </select>
              <p className="text-xs text-slate-500">
                Applies symbol to the right-side endpoint of selected line.
              </p>
            </div>
          )}

          {/* TEXT */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-slate-800">Text</h4>
            {selectedShape.type === 'uml-class' ? (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Class Name</label>
                  <input 
                    className="w-full h-8 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20 p-2" 
                    type="text"
                    value={selectedShape.text.split('\n')[0] || ''}
                    onChange={(e) => {
                      const lines = selectedShape.text.split('\n');
                      lines[0] = e.target.value;
                      handleChange('text', lines.join('\n'));
                    }}
                    placeholder="ClassName"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Attributes</label>
                  <textarea 
                    className="w-full text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20 p-2 resize-none"
                    rows={3}
                    value={selectedShape.text.split('\n')[1] || ''}
                    onChange={(e) => {
                      const lines = selectedShape.text.split('\n');
                      lines[1] = e.target.value;
                      handleChange('text', lines.join('\n'));
                    }}
                    placeholder="+attribute: type&#10;-privateAttr: type&#10;#protectedAttr: type"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Methods</label>
                  <textarea 
                    className="w-full text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20 p-2 resize-none"
                    rows={3}
                    value={selectedShape.text.split('\n')[2] || ''}
                    onChange={(e) => {
                      const lines = selectedShape.text.split('\n');
                      lines[2] = e.target.value;
                      handleChange('text', lines.join('\n'));
                    }}
                    placeholder="+method(): type&#10;-privateMethod(): void&#10;#protectedMethod(): string"
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <textarea 
                    className="w-full text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20 p-2 resize-none"
                    rows={2}
                    value={selectedShape.text}
                    onChange={(e) => handleChange('text', e.target.value)}
                    placeholder="Enter text..."
                />
            </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-500 block mb-1">Font</label>
                <select 
                    className="w-full h-8 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20"
                    value={selectedShape.fontFamily}
                    onChange={(e) => handleChange('fontFamily', e.target.value)}
                >
                  <option value="Inter">Inter</option>
                  <option value="Arial">Arial</option>
                  <option value="Courier New">Courier</option>
                  <option value="Times New Roman">Times</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 block mb-1">Size</label>
                 <div className="relative">
                    <input 
                        className="w-full h-8 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20 pl-2 pr-6" 
                        type="number" 
                        value={selectedShape.fontSize}
                        onChange={(e) => handleChange('fontSize', e.target.value)}
                    />
                    <span className="absolute right-2 top-2 text-xs text-slate-400">px</span>
                </div>
              </div>
            </div>
            <div className="flex bg-slate-100 rounded-lg p-1 gap-1">
              <button className="flex-1 flex justify-center p-1 rounded-md hover:bg-slate-200"><span className="material-symbols-outlined !text-base">format_align_left</span></button>
              <button className="flex-1 flex justify-center p-1 rounded-md bg-white shadow-sm"><span className="material-symbols-outlined !text-base">format_align_center</span></button>
              <button className="flex-1 flex justify-center p-1 rounded-md hover:bg-slate-200"><span className="material-symbols-outlined !text-base">format_align_right</span></button>
            </div>
          </div>

          {/* TRANSFORM */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-slate-800">Transform</h4>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-500 block mb-1">X</label>
                <input 
                    className="w-full h-8 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20" 
                    type="number" 
                    value={selectedShape.x}
                    onChange={(e) => handleChange('x', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 block mb-1">Y</label>
                <input 
                    className="w-full h-8 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20" 
                    type="number" 
                    value={selectedShape.y}
                    onChange={(e) => handleChange('y', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 block mb-1">Width</label>
                <input 
                    className="w-full h-8 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20" 
                    type="number" 
                    value={selectedShape.width}
                    onChange={(e) => handleChange('width', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 block mb-1">Height</label>
                <input 
                    className="w-full h-8 text-sm rounded-md bg-slate-100 border-none focus:ring-2 focus:ring-primary/20" 
                    type="number" 
                    value={selectedShape.height}
                    onChange={(e) => handleChange('height', e.target.value)}
                />
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="p-2 border-t border-slate-200">
        <div className="grid grid-cols-3 gap-1">
          <button className="flex flex-col items-center p-2 rounded-lg hover:bg-slate-100 group">
            <span className="material-symbols-outlined !text-xl text-slate-600 group-hover:text-slate-800">lock</span>
            <span className="text-xs text-slate-500">Lock</span>
          </button>
          <button onClick={onDuplicate} className="flex flex-col items-center p-2 rounded-lg hover:bg-slate-100 group">
            <span className="material-symbols-outlined !text-xl text-slate-600 group-hover:text-slate-800">content_copy</span>
            <span className="text-xs text-slate-500">Duplicate</span>
          </button>
          <button onClick={onDelete} className="flex flex-col items-center p-2 rounded-lg hover:bg-red-50 group">
            <span className="material-symbols-outlined !text-xl text-slate-600 group-hover:text-red-500">delete</span>
            <span className="text-xs text-slate-500 group-hover:text-red-500">Delete</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
