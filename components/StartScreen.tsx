/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { UploadIcon, MagicWandIcon, PaletteIcon, SunIcon } from './icons';
import StructuredPromptBuilder from './StructuredPromptBuilder';

type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

interface StartScreenProps {
  onFileSelect: (files: FileList | null) => void;
  onGenerate: (prompt: string, aspectRatio: AspectRatio) => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onFileSelect, onGenerate }) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFileSelect(e.target.files);
  };

  return (
    <div 
      className={`w-full max-w-5xl mx-auto text-center p-8 transition-all duration-300 rounded-2xl border-2 ${isDraggingOver ? 'bg-blue-500/10 border-dashed border-blue-400' : 'border-transparent'}`}
      onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingOver(false);
        onFileSelect(e.dataTransfer.files);
      }}
    >
      <div className="flex flex-col items-center gap-6 animate-fade-in">
        <h1 className="text-5xl font-extrabold tracking-tight text-slate-100 sm:text-6xl md:text-7xl">
          AI-Powered Photo Editing, <span className="text-blue-400">Simplified</span>.
        </h1>
        <p className="max-w-3xl text-lg text-slate-400 md:text-xl">
          Generate images from scratch, retouch photos, apply creative filters, or make professional adjustments using simple text prompts.
        </p>

        <div className="flex flex-col items-center gap-4 mt-8">
            <label htmlFor="image-upload-start" className="relative inline-flex items-center justify-center px-10 py-5 text-xl font-bold text-white bg-slate-600/50 rounded-full cursor-pointer group hover:bg-slate-500/50 transition-colors border border-slate-500/50">
                <UploadIcon className="w-6 h-6 mr-3" />
                Upload an Image to Edit
            </label>
            <input id="image-upload-start" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
            <p className="text-sm text-slate-500">or drag and drop a file anywhere</p>
        </div>

        <div className="relative flex py-2 items-center w-full max-w-xs">
            <div className="flex-grow border-t border-slate-700"></div>
            <span className="flex-shrink mx-4 text-slate-500 text-sm">OR</span>
            <div className="flex-grow border-t border-slate-700"></div>
        </div>
        
        <div className="w-full max-w-4xl flex flex-col items-center gap-4">
            <StructuredPromptBuilder onGenerate={onGenerate} isLoading={false} />
        </div>
        
        <div className="mt-12 w-full border-t border-slate-700/50 pt-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-black/20 p-6 rounded-lg border border-slate-700/50 flex flex-col items-center text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-slate-700 rounded-full mb-4">
                       <MagicWandIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-100">Precise Retouching</h3>
                    <p className="mt-2 text-slate-400">Click any point on your image to remove blemishes, change colors, or add elements with pinpoint accuracy.</p>
                </div>
                <div className="bg-black/20 p-6 rounded-lg border border-slate-700/50 flex flex-col items-center text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-slate-700 rounded-full mb-4">
                       <PaletteIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-100">Creative Filters</h3>
                    <p className="mt-2 text-slate-400">Transform photos with artistic styles. From vintage looks to futuristic glows, find or create the perfect filter.</p>
                </div>
                <div className="bg-black/20 p-6 rounded-lg border border-slate-700/50 flex flex-col items-center text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-slate-700 rounded-full mb-4">
                       <SunIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-100">Pro Adjustments</h3>
                    <p className="mt-2 text-slate-400">Enhance lighting, blur backgrounds, or change the mood. Get studio-quality results without complex tools.</p>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default StartScreen;