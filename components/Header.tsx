/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { SparkleIcon, MenuIcon } from './icons';

interface HeaderProps {
    onDownload: () => void;
    hasImage: boolean;
    onReset: () => void;
    canReset: boolean;
    onToggleMobileMenu: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
    onDownload, 
    hasImage,
    onReset,
    canReset,
    onToggleMobileMenu,
}) => {
  return (
    <header className="w-full py-3 px-4 md:px-6 border-b border-slate-700 bg-slate-900/70 backdrop-blur-md sticky top-0 z-50 grid grid-cols-2 items-center">
      {/* Left section: Logo & Mobile Menu */}
      <div className="flex items-center gap-3 justify-start">
          {hasImage && (
            <button 
                onClick={onToggleMobileMenu}
                className="md:hidden p-2 -ml-2 text-slate-300 hover:text-white"
                aria-label="Open tools menu"
            >
                <MenuIcon className="w-6 h-6" />
            </button>
          )}
          <SparkleIcon className="w-6 h-6 text-blue-400" />
          <h1 className="text-xl font-bold tracking-tight text-slate-100">
            Pixshop
          </h1>
      </div>
      
      {/* Right section: Session Controls */}
      <div className="flex items-center gap-2 justify-end">
          {hasImage && (
            <>
                <button 
                    onClick={onReset}
                    disabled={!canReset}
                    className="flex items-center gap-2 bg-red-900/50 hover:bg-red-900/80 text-red-300 font-semibold py-2 px-4 rounded-md transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Reset
                </button>
                <button 
                    onClick={onDownload}
                    className="bg-gradient-to-br from-green-600 to-green-500 text-white font-bold py-2 px-4 rounded-md transition-all duration-300 ease-in-out shadow-md shadow-green-500/20 hover:shadow-lg hover:shadow-green-500/30 hover:-translate-y-px active:scale-95 text-sm"
                >
                    Download
                </button>
            </>
          )}
      </div>
    </header>
  );
};

export default Header;