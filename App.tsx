/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/


import React, { useState, useCallback, useRef, useEffect, useLayoutEffect } from 'react';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import { generateLocalizedEdit, generateFilteredImage, generateAdjustedImage, generateImageFromText, removeObjectWithMask, generateFromImageAndPrompt, upscaleImage } from './services/geminiService';
import Header from './components/Header';
import Spinner from './components/Spinner';
import FilterPanel from './components/FilterPanel';
import AdjustmentPanel from './components/AdjustmentPanel';
import CropPanel from './components/CropPanel';
import { MagicWandIcon, EraserIcon, BrushIcon, SparkleIcon, CropIcon, SunIcon, PaletteIcon, UpscaleIcon, CloseIcon, UploadIcon, UndoIcon, RedoIcon, EyeIcon, HistoryIcon } from './components/icons';
import StartScreen from './components/StartScreen';
import GeneratePanel from './components/GeneratePanel';
import Sidebar from './components/Sidebar';
import HistoryPanel from './components/HistoryPanel';
import UpscalePanel from './components/UpscalePanel';

// Helper to convert a data URL string to a File object
const dataURLtoFile = (dataurl: string, filename: string): File => {
    const arr = dataurl.split(',');
    if (arr.length < 2) throw new Error("Invalid data URL");
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch || !mimeMatch[1]) throw new Error("Could not parse MIME type from data URL");

    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

// Helper to generate a thumbnail from a file
const generateThumbnail = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 80;
                const MAX_HEIGHT = 80;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) return reject('Could not get canvas context');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg'));
            };
            img.onerror = reject;
            img.src = e.target?.result as string;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

type Tab = 'retouch' | 'generate' | 'adjust' | 'filters' | 'crop' | 'upscale';
type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
type RetouchMode = 'edit' | 'erase';
type HistoryItem = { file: File; action: string; thumbnail: string };

const MobileMenu: React.FC<{
  activeTab: Tab;
  onTabClick: (tab: Tab) => void;
  onClose: () => void;
  isOpen: boolean;
  onUploadNew: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onToggleHistory: () => void;
  isHistoryOpen: boolean;
}> = ({ 
  activeTab, 
  onTabClick, 
  onClose, 
  isOpen,
  onUploadNew,
  onUndo, onRedo, canUndo, canRedo,
  onToggleHistory, isHistoryOpen
}) => {
  if (!isOpen) return null;

  const tabs: { id: Tab; name: string; icon: React.FC<{className?: string}> }[] = [
    { id: 'retouch', name: 'Retouch', icon: MagicWandIcon },
    { id: 'generate', name: 'Generate', icon: SparkleIcon },
    { id: 'crop', name: 'Crop', icon: CropIcon },
    { id: 'adjust', name: 'Adjust', icon: SunIcon },
    { id: 'filters', name: 'Filters', icon: PaletteIcon },
    { id: 'upscale', name: 'Upscale', icon: UpscaleIcon },
  ];

  const handleTabClick = (tabId: Tab) => {
    onTabClick(tabId);
    onClose();
  };

  const handleActionClick = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-[60] animate-fade-in md:hidden"
      onClick={onClose}
    >
      <div 
        className="absolute top-0 left-0 h-full w-72 bg-slate-900 border-r border-slate-700 p-4 flex flex-col gap-2 transition-transform duration-300 ease-in-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-200">Menu</h2>
            <button onClick={onClose} className="p-2 -mr-2 text-slate-400 hover:text-white">
                <CloseIcon className="w-6 h-6" />
            </button>
        </div>
        
        <h3 className="px-3 text-xs font-semibold uppercase text-slate-500 tracking-wider">Tools</h3>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.id)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <tab.icon className="w-6 h-6" />
            <span className="text-base font-semibold">{tab.name}</span>
          </button>
        ))}
        <div className="my-2 border-t border-slate-700/50"></div>
        <h3 className="px-3 text-xs font-semibold uppercase text-slate-500 tracking-wider">Actions</h3>
        <button onClick={() => handleActionClick(onUploadNew)} className="w-full flex items-center gap-3 p-3 rounded-lg text-left text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors duration-200">
            <UploadIcon className="w-6 h-6" />
            <span className="text-base font-semibold">Upload New</span>
        </button>
        <button onClick={() => handleActionClick(onUndo)} disabled={!canUndo} className="w-full flex items-center gap-3 p-3 rounded-lg text-left text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
            <UndoIcon className="w-6 h-6" />
            <span className="text-base font-semibold">Undo</span>
        </button>
        <button onClick={() => handleActionClick(onRedo)} disabled={!canRedo} className="w-full flex items-center gap-3 p-3 rounded-lg text-left text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
            <RedoIcon className="w-6 h-6" />
            <span className="text-base font-semibold">Redo</span>
        </button>
        <button onClick={() => handleActionClick(onToggleHistory)} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors duration-200 ${isHistoryOpen ? 'text-blue-400' : 'text-slate-300'} hover:text-white hover:bg-slate-700/50`}>
            <HistoryIcon className="w-6 h-6" />
            <span className="text-base font-semibold">Toggle History</span>
        </button>
      </div>
    </div>
  );
};


const App: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('AI is working its magic...');
  const [error, setError] = useState<string | null>(null);
  const [editHotspot, setEditHotspot] = useState<{ x: number, y: number } | null>(null);
  const [displayHotspot, setDisplayHotspot] = useState<{ x: number, y: number } | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('retouch');
  const [retouchMode, setRetouchMode] = useState<RetouchMode>('edit');
  
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspect, setAspect] = useState<number | undefined>();
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const lastPos = useRef<{ x: number, y: number } | null>(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(40);
  const [hasMask, setHasMask] = useState(false);
  const [isHistoryPanelOpen, setIsHistoryPanelOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const currentHistoryItem = history[historyIndex] ?? null;
  const currentImage = currentHistoryItem?.file ?? null;
  const originalImage = history[0]?.file ?? null;

  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (currentImage) {
      const url = URL.createObjectURL(currentImage);
      setCurrentImageUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setCurrentImageUrl(null);
    }
  }, [currentImage]);
  
  useEffect(() => {
    if (originalImage) {
      const url = URL.createObjectURL(originalImage);
      setOriginalImageUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setOriginalImageUrl(null);
    }
  }, [originalImage]);

  useLayoutEffect(() => {
    const syncCanvasSize = () => {
      if (imgRef.current && maskCanvasRef.current) {
        maskCanvasRef.current.width = imgRef.current.clientWidth;
        maskCanvasRef.current.height = imgRef.current.clientHeight;
      }
    };
    
    syncCanvasSize();
    const imageElement = imgRef.current;
    if (imageElement) imageElement.addEventListener('load', syncCanvasSize);
    window.addEventListener('resize', syncCanvasSize);
    
    return () => {
      if (imageElement) imageElement.removeEventListener('load', syncCanvasSize);
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [currentImageUrl, activeTab, retouchMode]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const addImageToHistory = useCallback(async (newImageFile: File, action: string) => {
    try {
        const thumbnail = await generateThumbnail(newImageFile);
        const newHistoryItem = { file: newImageFile, action, thumbnail };
        const newHistory = [...history.slice(0, historyIndex + 1), newHistoryItem];
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
        setCrop(undefined);
        setCompletedCrop(undefined);
        clearMask();
    } catch (err) {
        console.error("Failed to generate thumbnail:", err);
        setError("Could not process new image history state.");
    }
  }, [history, historyIndex]);

  const handleImageUpload = useCallback(async (file: File) => {
    setError(null);
    try {
        const thumbnail = await generateThumbnail(file);
        setHistory([{ file, action: 'Original Image', thumbnail }]);
        setHistoryIndex(0);
        setEditHotspot(null);
        setDisplayHotspot(null);
        setActiveTab('retouch');
        setCrop(undefined);
        setCompletedCrop(undefined);
        clearMask();
    } catch (err) {
        console.error("Failed to process uploaded image:", err);
        setError("Could not load the selected image. Please try another file.");
    }
  }, []);

  const handleGenerateFromText = useCallback(async (prompt: string, aspectRatio: AspectRatio) => {
    setIsLoading(true);
    setLoadingMessage('Generating your masterpiece...');
    setError(null);
    try {
      const generatedImageUrl = await generateImageFromText(prompt, aspectRatio);
      const newImageFile = dataURLtoFile(generatedImageUrl, `generated-${Date.now()}.jpg`);
      await handleImageUpload(newImageFile);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate image. ${errorMessage}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [handleImageUpload]);
  
  const handleRetouch = useCallback(async () => {
    if (!currentImage) return;
    setIsLoading(true);
    setError(null);
    try {
        let newImageFile: File;
        let action: string;
        if (retouchMode === 'edit') {
            if (!editHotspot || !prompt.trim()) {
                setError('Please click the image and describe your edit.');
                setIsLoading(false);
                return;
            }
            setLoadingMessage('AI is working its magic...');
            const editedImageUrl = await generateLocalizedEdit(currentImage, prompt, editHotspot);
            newImageFile = dataURLtoFile(editedImageUrl, `edited-${Date.now()}.png`);
            action = 'Generative Edit';
            setEditHotspot(null);
            setDisplayHotspot(null);
        } else {
            if (!hasMask || !maskCanvasRef.current || !imgRef.current) {
                setError('Please draw a mask over the area to remove.');
                setIsLoading(false);
                return;
            }
            setLoadingMessage('Removing object...');
            const offscreenCanvas = document.createElement('canvas');
            offscreenCanvas.width = imgRef.current.naturalWidth;
            offscreenCanvas.height = imgRef.current.naturalHeight;
            const offscreenCtx = offscreenCanvas.getContext('2d');
            if (!offscreenCtx) throw new Error("Could not create offscreen canvas context");
            offscreenCtx.drawImage(maskCanvasRef.current, 0, 0, offscreenCanvas.width, offscreenCanvas.height);
            const maskDataUrl = offscreenCanvas.toDataURL('image/png');
            const maskFile = dataURLtoFile(maskDataUrl, `mask-${Date.now()}.png`);
            const editedImageUrl = await removeObjectWithMask(currentImage, maskFile);
            newImageFile = dataURLtoFile(editedImageUrl, `erased-${Date.now()}.png`);
            action = 'Magic Erase';
        }
        await addImageToHistory(newImageFile, action);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to perform the edit. ${errorMessage}`);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, prompt, editHotspot, addImageToHistory, retouchMode, hasMask]);
  
  const handleApplyFilter = useCallback(async (filterPrompt: string, filterName: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage(`Applying ${filterName} filter...`);
    setError(null);
    try {
        const filteredImageUrl = await generateFilteredImage(currentImage, filterPrompt);
        const newImageFile = dataURLtoFile(filteredImageUrl, `filtered-${Date.now()}.png`);
        await addImageToHistory(newImageFile, `Filter: ${filterName}`);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to apply the filter. ${errorMessage}`);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, addImageToHistory]);
  
  const handleApplyAdjustment = useCallback(async (adjustmentPrompt: string, adjustmentName: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage(`Applying ${adjustmentName}...`);
    setError(null);
    try {
        const adjustedImageUrl = await generateAdjustedImage(currentImage, adjustmentPrompt);
        const newImageFile = dataURLtoFile(adjustedImageUrl, `adjusted-${Date.now()}.png`);
        await addImageToHistory(newImageFile, `Adjustment: ${adjustmentName}`);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to apply the adjustment. ${errorMessage}`);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, addImageToHistory]);

  const handleGenerateFromImage = useCallback(async (generatePrompt: string) => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Generating new image...');
    setError(null);
    try {
        const generatedImageUrl = await generateFromImageAndPrompt(currentImage, generatePrompt);
        const newImageFile = dataURLtoFile(generatedImageUrl, `generated-${Date.now()}.png`);
        await addImageToHistory(newImageFile, 'Generated from Image');
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to generate. ${errorMessage}`);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, addImageToHistory]);

  const handleUpscale = useCallback(async () => {
    if (!currentImage) return;
    setIsLoading(true);
    setLoadingMessage('Upscaling image (this may take a moment)...');
    setError(null);
    try {
        const upscaledImageUrl = await upscaleImage(currentImage);
        const newImageFile = dataURLtoFile(upscaledImageUrl, `upscaled-${Date.now()}.png`);
        await addImageToHistory(newImageFile, 'Upscale');
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to upscale image. ${errorMessage}`);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  }, [currentImage, addImageToHistory]);

  const handleApplyCrop = useCallback(() => {
    if (!completedCrop || !imgRef.current) return;
    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = completedCrop.width * scaleX;
    canvas.height = completedCrop.height * scaleY;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        setError('Could not process the crop.');
        return;
    }
    ctx.drawImage(image, completedCrop.x * scaleX, completedCrop.y * scaleY, completedCrop.width * scaleX, completedCrop.height * scaleY, 0, 0, canvas.width, canvas.height);
    const croppedImageUrl = canvas.toDataURL('image/png');
    const newImageFile = dataURLtoFile(croppedImageUrl, `cropped-${Date.now()}.png`);
    addImageToHistory(newImageFile, 'Crop');
  }, [completedCrop, addImageToHistory]);

  const handleUndo = useCallback(() => canUndo && setHistoryIndex(historyIndex - 1), [canUndo, historyIndex]);
  const handleRedo = useCallback(() => canRedo && setHistoryIndex(historyIndex + 1), [canRedo, historyIndex]);
  
  const handleHistoryClick = (index: number) => {
      if (index >= 0 && index < history.length) {
          setHistoryIndex(index);
      }
  };

  const handleReset = useCallback(() => {
    if (history.length > 0) {
      setHistoryIndex(0);
      setError(null);
      setEditHotspot(null);
      setDisplayHotspot(null);
      clearMask();
    }
  }, [history]);

  const handleUploadNew = useCallback(() => {
      setHistory([]);
      setHistoryIndex(-1);
      setError(null);
      setPrompt('');
      setEditHotspot(null);
      setDisplayHotspot(null);
      clearMask();
  }, []);

  const handleDownload = useCallback(() => {
      if (currentImage) {
          const link = document.createElement('a');
          link.href = URL.createObjectURL(currentImage);
          link.download = `edited-${currentImage.name}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(link.href);
      }
  }, [currentImage]);
  
  const handleFileSelect = (files: FileList | null) => files && files[0] && handleImageUpload(files[0]);

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (activeTab !== 'retouch' || retouchMode !== 'edit') return;
    const img = e.currentTarget;
    const rect = img.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    setDisplayHotspot({ x: offsetX, y: offsetY });
    const { naturalWidth, naturalHeight, clientWidth, clientHeight } = img;
    const scaleX = naturalWidth / clientWidth;
    const scaleY = naturalHeight / clientHeight;
    setEditHotspot({ x: Math.round(offsetX * scaleX), y: Math.round(offsetY * scaleY) });
  };
  
  const clearMask = () => {
    if (maskCanvasRef.current) {
        const canvas = maskCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasMask(false);
  };
  
  const drawOnCanvas = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isDrawing || !maskCanvasRef.current) return;
      const canvas = maskCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (lastPos.current) {
          ctx.beginPath();
          ctx.moveTo(lastPos.current.x, lastPos.current.y);
          ctx.lineTo(x, y);
          ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, 2 * Math.PI);
      ctx.fill();
      
      lastPos.current = { x, y };
      setHasMask(true);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
      if (activeTab !== 'retouch' || retouchMode !== 'erase') return;
      setIsDrawing(true);
      const rect = maskCanvasRef.current!.getBoundingClientRect();
      lastPos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      drawOnCanvas(e);
  };

  const handleMouseUp = () => {
      setIsDrawing(false);
      lastPos.current = null;
  };

  const renderContent = () => {
    if (error) {
       return (
           <div className="text-center animate-fade-in bg-red-500/10 border border-red-500/20 p-8 rounded-lg max-w-2xl mx-auto flex flex-col items-center gap-4">
            <h2 className="text-2xl font-bold text-red-300">An Error Occurred</h2>
            <p className="text-md text-red-400">{error}</p>
            <button
                onClick={() => setError(null)}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg text-md transition-colors"
              >
                Try Again
            </button>
          </div>
        );
    }

    if (isLoading && !currentImageUrl) {
      return (
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <Spinner />
          <p className="text-gray-300 text-lg">{loadingMessage}</p>
        </div>
      );
    }
    
    if (!currentImageUrl) {
      return <StartScreen onFileSelect={handleFileSelect} onGenerate={handleGenerateFromText} />;
    }
    
    const isEraseMode = activeTab === 'retouch' && retouchMode === 'erase';

    const imageDisplay = (
      <div 
          className="relative select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={drawOnCanvas}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
      >
        {originalImageUrl && (
            <img
                key={`original-${originalImageUrl}`}
                src={originalImageUrl}
                alt="Original"
                className="w-full h-auto object-contain max-h-[calc(100vh-220px)] rounded-xl pointer-events-none"
                style={{ opacity: isComparing ? 1 : 0, transition: 'opacity 0.2s' }}
            />
        )}
        <img
            ref={imgRef}
            key={currentImageUrl}
            src={currentImageUrl}
            alt="Current"
            onClick={handleImageClick}
            className={`absolute top-0 left-0 w-full h-auto object-contain max-h-[calc(100vh-220px)] rounded-xl transition-opacity duration-200 ease-in-out ${isComparing ? 'opacity-0' : 'opacity-100'} ${activeTab === 'retouch' && retouchMode === 'edit' ? 'cursor-crosshair' : ''} ${isEraseMode ? 'cursor-none' : ''}`}
        />
        <canvas 
          ref={maskCanvasRef} 
          className={`absolute top-0 left-0 w-full h-full pointer-events-none rounded-xl ${isEraseMode ? 'opacity-100' : 'opacity-0'}`}
        />
        {isEraseMode && isDrawing && lastPos.current && (
          <div 
            className="absolute pointer-events-none rounded-full border-2 border-white bg-white/30 -translate-x-1/2 -translate-y-1/2"
            style={{ 
              width: `${brushSize}px`, height: `${brushSize}px`,
              left: `${lastPos.current.x}px`, top: `${lastPos.current.y}px`,
            }}
          />
        )}
      </div>
    );
    
    return (
      <div className="w-full h-full flex flex-col items-center gap-4 animate-fade-in">
        {/* Main Content Area */}
        <div className="relative w-full flex-1 flex items-center justify-center">
            {isLoading && (
                <div className="absolute inset-0 bg-slate-900/80 z-30 flex flex-col items-center justify-center gap-4 animate-fade-in">
                    <Spinner />
                    <p className="text-gray-300">{loadingMessage}</p>
                </div>
            )}
            
            {activeTab === 'crop' ? (
              <ReactCrop 
                crop={crop} 
                onChange={c => setCrop(c)} 
                onComplete={c => setCompletedCrop(c)}
                aspect={aspect}
                className="max-h-[calc(100vh-220px)]"
              >
                <img ref={imgRef} key={`crop-${currentImageUrl}`} src={currentImageUrl} alt="Crop this image" className="w-full h-auto object-contain max-h-[calc(100vh-220px)] rounded-xl" />
              </ReactCrop>
            ) : imageDisplay }

            {displayHotspot && !isLoading && activeTab === 'retouch' && retouchMode === 'edit' && (
                <div 
                    className="absolute rounded-full w-6 h-6 bg-blue-500/50 border-2 border-white pointer-events-none -translate-x-1/2 -translate-y-1/2 z-10"
                    style={{ left: `${displayHotspot.x}px`, top: `${displayHotspot.y}px` }}
                >
                    <div className="absolute inset-0 rounded-full w-6 h-6 animate-ping bg-blue-400"></div>
                </div>
            )}
        </div>
        
        {/* Control Panel Area */}
        <div className="w-full">
            {activeTab === 'retouch' && (
                <div className="flex flex-col items-center gap-4">
                    <div className="w-full max-w-sm bg-slate-800/60 border border-slate-700 rounded-lg p-1 flex items-center justify-center gap-1">
                        {(['edit', 'erase'] as RetouchMode[]).map(mode => (
                            <button key={mode} onClick={() => { setRetouchMode(mode); setEditHotspot(null); setDisplayHotspot(null); clearMask(); }}
                                className={`w-full flex items-center justify-center gap-2 capitalize font-semibold py-2 px-4 rounded-md transition-all duration-200 text-sm ${ retouchMode === mode ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-white/10' }`}>
                                {mode === 'edit' ? <MagicWandIcon className="w-5 h-5" /> : <EraserIcon className="w-5 h-5" />}
                                {mode === 'edit' ? 'Generative Edit' : 'Magic Erase'}
                            </button>
                        ))}
                    </div>

                    {retouchMode === 'edit' && (
                      <>
                        <p className="text-md text-slate-400">{editHotspot ? 'Describe your edit below.' : 'Click an area on the image to edit.'}</p>
                        <form onSubmit={(e) => { e.preventDefault(); handleRetouch(); }} className="w-full flex items-center gap-2">
                            <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={editHotspot ? "e.g., 'change shirt to blue'" : "First click a point on the image"}
                                className="flex-grow bg-slate-800 border border-slate-700 text-slate-200 rounded-lg p-4 text-base focus:ring-2 focus:ring-blue-500 focus:outline-none transition w-full disabled:cursor-not-allowed disabled:opacity-60" disabled={isLoading || !editHotspot} />
                            <button type="submit" className="bg-gradient-to-br from-blue-600 to-blue-500 text-white font-bold py-4 px-6 text-base rounded-lg transition-all duration-300 ease-in-out shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-px active:scale-95 disabled:from-slate-700 disabled:to-slate-600 disabled:shadow-none disabled:cursor-not-allowed" disabled={isLoading || !prompt.trim() || !editHotspot}>Generate</button>
                        </form>
                      </>
                    )}

                    {retouchMode === 'erase' && (
                        <div className="w-full flex flex-col items-center gap-4">
                            <p className="text-md text-slate-400">Draw over the object you want to remove.</p>
                            <div className="w-full max-w-md flex items-center gap-4 bg-slate-900/50 border border-slate-700 rounded-lg p-3">
                                <BrushIcon className="w-6 h-6 text-slate-400"/>
                                <span className="text-sm font-medium text-slate-300">Brush Size:</span>
                                <input type="range" min="5" max="100" value={brushSize} onChange={e => setBrushSize(Number(e.target.value))} className="flex-grow h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer" />
                                <button onClick={clearMask} className="text-sm bg-white/10 hover:bg-white/20 text-slate-200 font-semibold py-2 px-3 rounded-md transition-colors" disabled={!hasMask || isLoading}>Clear</button>
                            </div>
                            <button onClick={handleRetouch} className="w-full max-w-md flex items-center justify-center gap-3 bg-gradient-to-br from-blue-600 to-blue-500 text-white font-bold py-4 px-8 text-base rounded-lg transition-all shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-px active:scale-95 disabled:from-slate-700 disabled:to-slate-600 disabled:shadow-none disabled:cursor-not-allowed" disabled={isLoading || !hasMask}>
                                <EraserIcon className="w-6 h-6" /> Remove Object
                            </button>
                        </div>
                    )}
                </div>
            )}
            {activeTab === 'generate' && <GeneratePanel onGenerate={handleGenerateFromImage} isLoading={isLoading} />}
            {activeTab === 'crop' && <CropPanel onApplyCrop={handleApplyCrop} onSetAspect={setAspect} isLoading={isLoading} isCropping={!!completedCrop?.width && completedCrop.width > 0} />}
            {activeTab === 'adjust' && <AdjustmentPanel onApplyAdjustment={handleApplyAdjustment} isLoading={isLoading} />}
            {activeTab === 'filters' && <FilterPanel onApplyFilter={handleApplyFilter} isLoading={isLoading} />}
            {activeTab === 'upscale' && <UpscalePanel onUpscale={handleUpscale} isLoading={isLoading} />}
        </div>
      </div>
    );
  };
  
  return (
    <div className="min-h-screen text-slate-100 flex flex-col bg-slate-900">
      <Header 
        onDownload={handleDownload} 
        hasImage={!!currentImage}
        onReset={handleReset}
        canReset={canUndo}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />
      <div className="flex-grow flex w-full max-w-[1920px] mx-auto">
        {!currentImage ? (
            <main className="flex-grow flex justify-center items-center p-4 md:p-8">
                {renderContent()}
            </main>
        ) : (
            <>
                <Sidebar 
                  activeTab={activeTab} 
                  setActiveTab={setActiveTab}
                  onUploadNew={handleUploadNew}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  canUndo={canUndo}
                  canRedo={canRedo}
                  onCompare={setIsComparing}
                  canCompare={canUndo}
                  onToggleHistory={() => setIsHistoryPanelOpen(!isHistoryPanelOpen)}
                  isHistoryOpen={isHistoryPanelOpen}
                />
                <MobileMenu
                  isOpen={isMobileMenuOpen}
                  onClose={() => setIsMobileMenuOpen(false)}
                  activeTab={activeTab}
                  onTabClick={setActiveTab}
                  onUploadNew={handleUploadNew}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  canUndo={canUndo}
                  canRedo={canRedo}
                  onToggleHistory={() => setIsHistoryPanelOpen(!isHistoryPanelOpen)}
                  isHistoryOpen={isHistoryPanelOpen}
                />
                <main className="flex-grow p-4 flex flex-col items-center justify-center relative">
                    {renderContent()}
                </main>
                <HistoryPanel 
                    history={history} 
                    currentIndex={historyIndex} 
                    onHistoryClick={handleHistoryClick}
                    isOpen={isHistoryPanelOpen}
                    onToggle={() => setIsHistoryPanelOpen(!isHistoryPanelOpen)}
                />
            </>
        )}
      </div>
    </div>
  );
};

export default App;