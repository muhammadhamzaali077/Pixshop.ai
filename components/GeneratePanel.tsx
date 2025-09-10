/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import StructuredPromptBuilder from './StructuredPromptBuilder';

interface GeneratePanelProps {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
}

const GeneratePanel: React.FC<GeneratePanelProps> = ({ onGenerate, isLoading }) => {
  return (
    <div className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-4 flex flex-col gap-4 animate-fade-in backdrop-blur-sm">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-slate-300">Generate from Image</h3>
        <p className="text-sm text-slate-400">Use the current image as inspiration to generate something new.</p>
      </div>
      <StructuredPromptBuilder onGenerate={onGenerate} isLoading={isLoading} isImageToImage={true} />
    </div>
  );
};

export default GeneratePanel;