/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { UpscaleIcon } from './icons';

interface UpscalePanelProps {
  onUpscale: () => void;
  isLoading: boolean;
}

const UpscalePanel: React.FC<UpscalePanelProps> = ({ onUpscale, isLoading }) => {
  return (
    <div className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-6 flex flex-col items-center gap-4 animate-fade-in backdrop-blur-sm">
      <h3 className="text-xl font-bold text-center text-slate-200">AI Image Upscaler</h3>
      <p className="text-md text-center text-slate-400 max-w-md">
        Enhance the resolution of your image. Our AI will increase the detail and sharpness, making it perfect for high-quality prints or displays.
      </p>
      <button
        onClick={onUpscale}
        className="mt-4 w-full max-w-xs flex items-center justify-center gap-3 bg-gradient-to-br from-blue-600 to-blue-500 text-white font-bold py-4 px-8 text-lg rounded-lg transition-all duration-300 ease-in-out shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-px active:scale-95 active:shadow-inner disabled:from-slate-700 disabled:to-slate-600 disabled:shadow-none disabled:cursor-not-allowed"
        disabled={isLoading}
      >
        <UpscaleIcon className="w-6 h-6" />
        Enhance Resolution
      </button>
    </div>
  );
};

export default UpscalePanel;
