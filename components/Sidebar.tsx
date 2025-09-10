/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { MagicWandIcon, SparkleIcon, CropIcon, SunIcon, PaletteIcon, UpscaleIcon, UploadIcon, UndoIcon, RedoIcon, EyeIcon, HistoryIcon } from './icons';

type Tab = 'retouch' | 'generate' | 'adjust' | 'filters' | 'crop' | 'upscale';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  onUploadNew: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onCompare: (isComparing: boolean) => void;
  canCompare: boolean;
  onToggleHistory: () => void;
  isHistoryOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab,
  onUploadNew,
  onUndo, onRedo, canUndo, canRedo,
  onCompare, canCompare,
  onToggleHistory, isHistoryOpen,
}) => {
  const tabs: { id: Tab; name: string; icon: React.FC<{className?: string}> }[] = [
    { id: 'retouch', name: 'Retouch', icon: MagicWandIcon },
    { id: 'generate', name: 'Generate', icon: SparkleIcon },
    { id: 'crop', name: 'Crop', icon: CropIcon },
    { id: 'adjust', name: 'Adjust', icon: SunIcon },
    { id: 'filters', name: 'Filters', icon: PaletteIcon },
    { id: 'upscale', name: 'Upscale', icon: UpscaleIcon },
  ];
  
  const actions = [
      { name: 'Upload New', icon: UploadIcon, action: onUploadNew, disabled: false },
      { name: 'Undo', icon: UndoIcon, action: onUndo, disabled: !canUndo },
      { name: 'Redo', icon: RedoIcon, action: onRedo, disabled: !canRedo },
  ];

  return (
    <aside className="w-20 bg-slate-900/80 border-r border-slate-700/80 p-2 flex-col items-center gap-2 hidden md:flex">
        {/* Main Actions */}
        <div className="flex flex-col items-center gap-2 w-full mb-2 pb-2 border-b border-slate-700">
            {actions.map(action => (
                <button
                    key={action.name}
                    onClick={action.action}
                    disabled={action.disabled}
                    className="w-full flex flex-col items-center justify-center gap-1 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label={action.name}
                    title={action.name}
                >
                    <action.icon className="w-6 h-6" />
                </button>
            ))}
            <button
                onMouseDown={() => onCompare(true)}
                onMouseUp={() => onCompare(false)}
                onMouseLeave={() => onCompare(false)}
                onTouchStart={() => onCompare(true)}
                onTouchEnd={() => onCompare(false)}
                disabled={!canCompare}
                className="w-full flex flex-col items-center justify-center gap-1 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Compare with original"
                title="Hold to compare with original"
            >
                <EyeIcon className="w-6 h-6" />
            </button>
            <button
                onClick={onToggleHistory}
                className={`w-full flex flex-col items-center justify-center gap-1 p-2 rounded-lg hover:bg-slate-700/50 transition-colors duration-200 ${isHistoryOpen ? 'text-blue-400 hover:text-blue-300' : 'text-slate-400 hover:text-white'}`}
                aria-label="Toggle History Panel"
                title="Toggle History Panel"
            >
                <HistoryIcon className="w-6 h-6" />
            </button>
        </div>

        {/* Tools */}
        {tabs.map(tab => (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex flex-col items-center justify-center gap-1 p-2 rounded-lg transition-all duration-200 aspect-square ${
                activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
                aria-label={tab.name}
                title={tab.name}
            >
                <tab.icon className="w-6 h-6" />
                <span className="text-xs font-semibold">{tab.name}</span>
            </button>
        ))}
    </aside>
  );
};

export default Sidebar;