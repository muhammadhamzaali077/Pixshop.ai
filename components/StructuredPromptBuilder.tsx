/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { SparkleIcon, UserIcon, GlobeIcon, MagicWandIcon, SunIcon, CameraIcon, FrameIcon, PaletteIcon } from './icons';
import { LENS_OPTIONS, APERTURE_OPTIONS, STYLE_OPTIONS, LIGHTING_PATTERN_OPTIONS, LIGHT_QUALITY_OPTIONS, NATURAL_LIGHT_OPTIONS, COMPOSITION_OPTIONS, COLOR_MOOD_OPTIONS } from '../services/promptOptionsData';

type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

interface StructuredPromptBuilderProps {
  isLoading: boolean;
  onGenerate: (prompt: string, aspectRatio?: AspectRatio) => void;
  isImageToImage?: boolean;
}

const AccordionSection: React.FC<{ title: string; icon: React.FC<{ className?: string }>; children: React.ReactNode }> = ({ title, icon: Icon, children }) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg">
      <button
        type="button"
        className="w-full flex items-center justify-between p-3 text-left"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5 text-blue-400" />
          <h3 className="font-semibold text-slate-200">{title}</h3>
        </div>
        <svg
          className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'transform rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && <div className="p-4 border-t border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>}
    </div>
  );
};

const FormInput: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder: string }> = ({ label, value, onChange, placeholder }) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-300">{label}</label>
        <input type="text" value={value} onChange={onChange} placeholder={placeholder} className="w-full bg-slate-900/70 border border-slate-600 text-slate-200 rounded-lg p-2.5 text-base focus:ring-2 focus:ring-blue-500 focus:outline-none transition" />
    </div>
);

const FormSelect: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: { value: string, label: string }[] }> = ({ label, value, onChange, options }) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-300">{label}</label>
        <select value={value} onChange={onChange} className="w-full bg-slate-900/70 border border-slate-600 text-slate-200 rounded-lg p-2.5 text-base focus:ring-2 focus:ring-blue-500 focus:outline-none transition">
            <option value="">-- Select --</option>
            {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
    </div>
);

const StructuredPromptBuilder: React.FC<StructuredPromptBuilderProps> = ({ isLoading, onGenerate, isImageToImage = false }) => {
    const [subject, setSubject] = useState('');
    const [pose, setPose] = useState('');
    const [environment, setEnvironment] = useState('');
    const [style, setStyle] = useState('professional corporate headshot');
    const [mood, setMood] = useState('');
    const [lightingPattern, setLightingPattern] = useState('');
    const [lightQuality, setLightQuality] = useState('soft light');
    const [naturalLight, setNaturalLight] = useState('');
    const [layeredLighting, setLayeredLighting] = useState('');
    const [lens, setLens] = useState('85mm lens');
    const [aperture, setAperture] = useState('f/1.8');
    const [cameraFormat, setCameraFormat] = useState('');
    const [composition, setComposition] = useState('');
    const [colorMood, setColorMood] = useState('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    
    const buildPrompt = () => {
        const parts = [
            style,
            subject,
            pose,
            environment,
            `lighting includes ${lightingPattern}, ${lightQuality}, ${naturalLight}`,
            layeredLighting,
            `shot on ${lens} at ${aperture}`,
            cameraFormat,
            composition,
            colorMood,
            mood,
        ];
        return parts.filter(p => p && p.trim() !== '' && !p.includes('undefined') && !p.includes('null')).join(', ');
    };

    const handleGenerateClick = () => {
        const prompt = buildPrompt();
        if (isImageToImage) {
            onGenerate(prompt);
        } else {
            onGenerate(prompt, aspectRatio);
        }
    };

    const aspectRatios: { name: string, value: AspectRatio }[] = [
      { name: 'Square', value: '1:1' },
      { name: 'Landscape', value: '16:9' },
      { name: 'Portrait', value: '9:16' },
      { name: 'Wide', value: '4:3' },
      { name: 'Tall', value: '3:4' },
    ];

    return (
        <div className="w-full flex flex-col gap-4">
            <div className="w-full flex flex-col gap-2">
                <AccordionSection title="Subject & Pose" icon={UserIcon}>
                    <FormInput label="Subject Description" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g., male AI developer" />
                    <FormInput label="Pose / Action" value={pose} onChange={(e) => setPose(e.target.value)} placeholder="e.g., sitting on a bench, looking thoughtful" />
                </AccordionSection>
                <AccordionSection title="Environment" icon={GlobeIcon}>
                    <FormInput label="Environment / Background" value={environment} onChange={(e) => setEnvironment(e.target.value)} placeholder="e.g., in a modern tech campus park" />
                </AccordionSection>
                <AccordionSection title="Style & Mood" icon={MagicWandIcon}>
                    <FormSelect label="Style" value={style} onChange={(e) => setStyle(e.target.value)} options={STYLE_OPTIONS} />
                    <FormInput label="Mood / Atmosphere" value={mood} onChange={(e) => setMood(e.target.value)} placeholder="e.g., reflective, calm, approachable" />
                </AccordionSection>
                <AccordionSection title="Lighting" icon={SunIcon}>
                    <FormSelect label="Lighting Pattern" value={lightingPattern} onChange={(e) => setLightingPattern(e.target.value)} options={LIGHTING_PATTERN_OPTIONS} />
                    <FormSelect label="Light Quality" value={lightQuality} onChange={(e) => setLightQuality(e.target.value)} options={LIGHT_QUALITY_OPTIONS} />
                    <FormSelect label="Natural Light" value={naturalLight} onChange={(e) => setNaturalLight(e.target.value)} options={NATURAL_LIGHT_OPTIONS} />
                    <FormInput label="Layered Lighting Details" value={layeredLighting} onChange={(e) => setLayeredLighting(e.target.value)} placeholder="e.g., soft key light from left, rim light from behind" />
                </AccordionSection>
                <AccordionSection title="Camera & Lens" icon={CameraIcon}>
                    <FormSelect label="Lens" value={lens} onChange={(e) => setLens(e.target.value)} options={LENS_OPTIONS} />
                    <FormSelect label="Aperture (Depth of Field)" value={aperture} onChange={(e) => setAperture(e.target.value)} options={APERTURE_OPTIONS} />
                    <FormInput label="Camera / Format Details" value={cameraFormat} onChange={(e) => setCameraFormat(e.target.value)} placeholder="e.g., 35mm film grain, medium format aesthetic" />
                </AccordionSection>
                <AccordionSection title="Composition" icon={FrameIcon}>
                    <FormSelect label="Composition" value={composition} onChange={(e) => setComposition(e.target.value)} options={COMPOSITION_OPTIONS} />
                </AccordionSection>
                <AccordionSection title="Color" icon={PaletteIcon}>
                    <FormSelect label="Color & Tone" value={colorMood} onChange={(e) => setColorMood(e.target.value)} options={COLOR_MOOD_OPTIONS} />
                </AccordionSection>
            </div>
            
            <div className="flex flex-col items-center gap-4 mt-4">
                {!isImageToImage && (
                   <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="text-sm font-medium text-slate-400 mr-2">Aspect Ratio:</span>
                      {aspectRatios.map(({ name, value }) => (
                          <button
                              key={value}
                              type="button"
                              onClick={() => setAspectRatio(value)}
                              className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all duration-200 active:scale-95 ${
                                  aspectRatio === value
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
                              }`}
                          >
                              {name}
                          </button>
                      ))}
                   </div>
                )}
               <button 
                  onClick={handleGenerateClick}
                  disabled={isLoading}
                  className="w-full max-w-md inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-br from-blue-600 to-cyan-500 rounded-lg cursor-pointer group hover:from-blue-500 hover:to-cyan-400 transition-all duration-300 ease-in-out shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-500/30 hover:-translate-y-px active:scale-95 active:shadow-inner disabled:from-slate-700 disabled:to-slate-600 disabled:shadow-none disabled:cursor-not-allowed"
               >
                  <SparkleIcon className="w-6 h-6 mr-3" />
                  Generate
               </button>
            </div>
        </div>
    );
};

export default StructuredPromptBuilder;
