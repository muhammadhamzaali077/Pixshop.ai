/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { HistoryIcon, LayoutSidebarLeftCollapseIcon, LayoutSidebarLeftExpandIcon } from './icons';

interface HistoryItem {
  action: string;
  thumbnail: string;
}

interface HistoryPanelProps {
  history: HistoryItem[];
  currentIndex: number;
  onHistoryClick: (index: number) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, currentIndex, onHistoryClick, isOpen, onToggle }) => {
  if (!isOpen) {
    return (
      <div className="absolute top-0 right-0 h-full p-2">
        <button 
          onClick={onToggle} 
          className="p-2 rounded-md bg-slate-800/50 hover:bg-slate-700/80 text-slate-300"
          aria-label="Open history panel"
        >
          <LayoutSidebarLeftExpandIcon className="w-6 h-6" />
        </button>
      </div>
    );
  }

  return (
    <aside className="w-64 bg-slate-800/50 border-l border-slate-700 p-4 flex flex-col gap-4 transition-all duration-300 animate-fade-in-right">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
            <HistoryIcon className="w-6 h-6 text-slate-400" />
            <h2 className="text-lg font-bold text-slate-200">History</h2>
        </div>
        <button 
          onClick={onToggle}
          className="p-2 rounded-md hover:bg-slate-700/80 text-slate-300"
          aria-label="Close history panel"
        >
          <LayoutSidebarLeftCollapseIcon className="w-6 h-6" />
        </button>
      </div>
      <div className="flex-grow overflow-y-auto space-y-2 pr-2 -mr-2">
        {history.map((item, index) => (
          <button
            key={index}
            onClick={() => onHistoryClick(index)}
            className={`w-full flex items-center gap-3 p-2 rounded-md text-left transition-colors duration-200 ${
              currentIndex === index
                ? 'bg-blue-600/30 border border-blue-500'
                : 'bg-slate-700/50 hover:bg-slate-700 border border-transparent'
            }`}
          >
            <img 
              src={item.thumbnail} 
              alt={item.action} 
              className="w-12 h-12 rounded-md object-cover flex-shrink-0 bg-slate-600"
            />
            <span className={`text-sm font-medium ${currentIndex === index ? 'text-white' : 'text-slate-300'}`}>
              {item.action}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
};

export default HistoryPanel;
