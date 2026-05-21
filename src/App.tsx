import { useState, useEffect, useRef, useMemo } from 'react';
import { HexColorPicker } from "react-colorful";
import { getMoonPhase, getIlluminatedPath } from './lib/moon';
import { getUpcomingEvent } from './lib/events';
import { SlidersHorizontal, X, Palette, Check } from 'lucide-react';

const defaultColors = {
  cream: '#F7F4EB',
  brown: '#4B3621',
  sage: '#A9B89E',
  rose: '#D2BAA6',
  taupe: '#D2A857'
};

export default function App() {
  const [baseDate] = useState(new Date());
  const [offsetDays, setOffsetDays] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [colors, setColors] = useState(defaultColors);
  const [activeColorPicker, setActiveColorPicker] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isWidget = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'widget';
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-brand-cream', colors.cream);
    root.style.setProperty('--theme-brand-brown', colors.brown);
    root.style.setProperty('--theme-brand-sage', colors.sage);
    root.style.setProperty('--theme-brand-rose', colors.rose);
    root.style.setProperty('--theme-brand-taupe', colors.taupe);

    if (isWidget) {
      document.documentElement.classList.add('is-widget');
      document.body.classList.add('is-widget');
    } else {
      document.documentElement.classList.remove('is-widget');
      document.body.classList.remove('is-widget');
    }
  }, [colors, isWidget]);

  const handleColorChange = (key: keyof typeof defaultColors, value: string) => {
    setColors(prev => ({ ...prev, [key]: value }));
  };

  const particles = useMemo(() => {
    return Array.from({ length: 20 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      width: `${Math.random() * 3 + 1}px`,
      height: `${Math.random() * 3 + 1}px`,
      animationDelay: `${Math.random() * 8}s`,
      animationDuration: `${Math.random() * 5 + 4}s`
    }));
  }, []);

  const currentDate = new Date(baseDate);
  // Support continuous floating offset for smooth morphing
  currentDate.setHours(currentDate.getHours() + offsetDays * 24);

  const { phase, phaseName, illumination } = getMoonPhase(currentDate);
  const nextEvent = getUpcomingEvent(currentDate, illumination);

  // Formatting date display
  const isToday = offsetDays === 0;
  const displayDate = isToday 
    ? "Today" 
    : currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const illuminationPct = Math.round(illumination * 100);

  return (
    <div className={`min-h-screen ${isWidget ? 'bg-transparent p-0 w-screen h-screen' : 'bg-brand-cream p-4'} transition-colors duration-700 flex items-center justify-center font-sans text-brand-brown overflow-hidden relative selection:bg-brand-sage/30`}>
      
      {/* Settings Toggle */}
      {!isWidget && (
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="absolute top-6 right-6 z-50 p-2.5 rounded-full text-brand-brown/40 hover:text-brand-brown hover:bg-brand-brown/5 backdrop-blur-sm transition-all duration-500 ease-out flex items-center justify-center"
        >
          <SlidersHorizontal className="w-[1.125rem] h-[1.125rem]" strokeWidth={1.5} />
        </button>
      )}

      {/* Settings Panel */}
      <div 
        className={`fixed top-0 right-0 h-full w-[22rem] bg-brand-cream/80 backdrop-blur-3xl border-l border-brand-brown/5 shadow-[-8px_0_32px_rgba(90,69,53,0.05)] z-40 transform transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] p-10 sm:rounded-l-[2.5rem] overflow-hidden flex flex-col ${showSettings ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Watercolor Splotches for the settings panel */}
        <div className="absolute top-0 -right-10 w-40 h-40 bg-brand-sage/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-20 -left-10 w-40 h-40 bg-brand-rose/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-3">
              <Palette className="w-[1.125rem] h-[1.125rem] text-brand-brown/70" strokeWidth={1.5} />
              <h2 className="text-[0.65rem] font-heading font-semibold tracking-[0.2em] uppercase text-brand-brown">Adjust Colors</h2>
            </div>
            <button 
              onClick={() => setShowSettings(false)}
              className="p-2 text-brand-brown/40 hover:text-brand-brown hover:bg-brand-brown/5 rounded-full transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="space-y-6">
            {Object.entries(colors).map(([key, value]) => (
              <div key={key} className="flex flex-col gap-2 group">
                <div className="flex justify-between items-center text-[0.65rem] font-heading uppercase tracking-[0.15em] text-brand-brown/70">
                  <span>{key}</span>
                  <span className="font-mono text-[9px] opacity-0 group-hover:opacity-60 transition-opacity">{value}</span>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setActiveColorPicker(activeColorPicker === key ? null : key)}
                    className={`w-8 h-8 rounded-full shadow-sm shrink-0 ring-1 transition-all hover:scale-105 ${activeColorPicker === key ? 'ring-brand-brown/40 scale-110' : 'ring-brand-brown/10 hover:ring-brand-brown/30'}`}
                    style={{ backgroundColor: value }}
                    aria-label={`Select ${key} color`}
                  />
                  <button 
                    onClick={() => handleColorChange(key as keyof typeof defaultColors, defaultColors[key as keyof typeof defaultColors])}
                    className="text-[0.55rem] uppercase font-heading tracking-widest px-4 py-1.5 rounded-full border border-brand-brown/10 text-brand-brown/40 hover:bg-brand-brown/5 hover:text-brand-brown hover:border-brand-brown/20 transition-all opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0"
                  >
                    Reset
                  </button>
                </div>
                
                {activeColorPicker === key && (
                  <div className="mt-2 p-4 bg-white/40 rounded-2xl border border-brand-brown/5 shadow-inner flex flex-col gap-4 origin-top animate-[pulse-slow_0.5s_cubic-bezier(0.16,1,0.3,1)]">
                    <HexColorPicker 
                      color={value} 
                      onChange={(newColor) => handleColorChange(key as keyof typeof defaultColors, newColor)}
                      className="w-full! h-[140px]! custom-color-picker"
                      style={{ width: '100%', height: '140px' }}
                    />
                    <div className="flex items-center gap-3">
                       <span className="text-[0.65rem] font-heading uppercase text-brand-brown/50">HEX</span>
                       <input 
                         type="text" 
                         value={value} 
                         onChange={(e) => handleColorChange(key as keyof typeof defaultColors, e.target.value)}
                         className="flex-1 bg-transparent px-2 py-1 text-xs font-mono text-brand-brown border-b border-brand-brown/20 focus:outline-none focus:border-brand-brown/60 transition-colors uppercase"
                       />
                       <button onClick={() => setActiveColorPicker(null)} className="p-1.5 rounded-full bg-brand-brown/10 text-brand-brown hover:bg-brand-brown/20 transition-colors shadow-sm">
                          <Check className="w-3.5 h-3.5" />
                       </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-brand-brown/10">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-[0.65rem] font-heading font-semibold tracking-[0.2em] uppercase text-brand-brown">Minimal Widget</h2>
            </div>
            <p className="text-[0.65rem] text-brand-brown/60 leading-relaxed mb-6">
              Generate a standalone minimal version to embed anywhere as a transparent widget.
            </p>
            <button 
              onClick={() => {
                const url = new URL(window.location.href);
                url.searchParams.set('mode', 'widget');
                navigator.clipboard.writeText(url.toString());
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="w-full text-[0.6rem] uppercase font-heading tracking-[0.2em] py-4 rounded-2xl border border-brand-brown/20 text-brand-brown hover:bg-brand-brown/5 transition-all flex items-center justify-center gap-2"
            >
              {copied ? 'URL Copied!' : 'Copy Widget URL'}
            </button>
          </div>
        </div>
      </div>

      {/* Background Nebula & Ambience */}
      {!isWidget && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Soft floating nebulas using brand colors */}
          <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-brand-sage/20 blur-[100px] mix-blend-multiply animate-drift"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[70vw] h-[70vw] rounded-full bg-brand-rose/20 blur-[120px] mix-blend-multiply animate-drift-slow"></div>
          <div className="absolute top-[30%] right-[20%] w-[50vw] h-[50vw] rounded-full bg-brand-taupe/15 blur-[90px] mix-blend-multiply animate-drift-reverse"></div>
          
          {/* Drifting star-like particles */}
          <div className="absolute inset-0 opacity-40">
             {particles.map((style, i) => (
               <div 
                 key={i} 
                 className="absolute rounded-full bg-brand-brown/40 animate-twinkle"
                 style={style}
               />
             ))}
          </div>

          {/* Delicate subtle rings to retain a bit of structure */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.05]">
             <div className="w-[120vw] h-[120vw] sm:w-[80vw] sm:h-[80vw] border-[1px] border-brand-brown rounded-full absolute mix-blend-multiply animate-spin-slow"></div>
             <div className="w-[90vw] h-[90vw] sm:w-[50vw] sm:h-[50vw] border-[1px] border-brand-brown rounded-full absolute mix-blend-multiply animate-spin-slow" style={{ animationDirection: 'reverse' }}></div>
          </div>
        </div>
      )}

      {/* Main Widget Card */}
      <div className={`relative ${isWidget ? 'bg-transparent border-none shadow-none w-full h-full' : 'w-full max-w-sm bg-brand-cream/90 backdrop-blur-xl rounded-[2.5rem] p-6 sm:p-8 shadow-[0_8px_32px_rgba(90,69,53,0.06)] border border-brand-brown/10 hover:shadow-[0_16px_48px_rgba(90,69,53,0.1)]'} flex flex-col items-center justify-center z-10 transition-all duration-500 ease-out overflow-hidden animate-float`}>
        
        {/* Watercolor Splotches (like the logo leaves) inside the card */}
        {!isWidget && (
          <>
            <div className="absolute top-10 -left-6 w-32 h-32 bg-brand-sage/40 rounded-full blur-2xl mix-blend-multiply pointer-events-none transition-transform duration-1000 animate-pulse-slow"></div>
            <div className="absolute top-32 -right-6 w-40 h-40 bg-brand-rose/40 rounded-full blur-2xl mix-blend-multiply pointer-events-none transition-transform duration-1000 delay-150 animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
            <div className="absolute -bottom-8 left-1/4 w-32 h-32 bg-brand-taupe/40 rounded-full blur-2xl mix-blend-multiply pointer-events-none transition-transform duration-1000 delay-300 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
            
            {/* Subtle Twinkling Dust */}
            <div className="absolute top-[15%] left-[20%] w-1 h-1 bg-brand-brown/40 rounded-full animate-twinkle"></div>
            <div className="absolute top-[25%] right-[15%] w-1.5 h-1.5 bg-brand-brown/30 rounded-full animate-twinkle" style={{ animationDelay: '0.5s' }}></div>
            <div className="absolute top-[45%] left-[10%] w-[3px] h-[3px] bg-brand-brown/20 rounded-full animate-twinkle" style={{ animationDelay: '1.2s' }}></div>
            <div className="absolute bottom-[20%] right-[20%] w-1 h-1 bg-brand-brown/30 rounded-full animate-twinkle" style={{ animationDelay: '0.8s' }}></div>
          </>
        )}

        {/* Moon Visualization */}
        <div className={`relative ${isWidget ? 'w-full h-full max-w-[90vmin] max-h-[90vmin]' : 'w-48 h-48 mb-4'} flex items-center justify-center select-none group`}>
          {/* Subtle glow behind moon - hidden in widget mode for true transparency */}
           {!isWidget && (
             <div className="absolute inset-0 bg-white rounded-full blur-2xl opacity-80 mix-blend-screen transition-opacity duration-1000 animate-pulse-slow"></div>
           )}

          {/* Concentric rings to echo the tree spiral roots */}
          {!isWidget && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30 animate-spin-slow">
               <div className="absolute w-[115%] h-[115%] rounded-full border border-brand-brown/40"></div>
               <div className="absolute w-[135%] h-[135%] rounded-full border border-brand-brown/10" style={{ strokeDasharray: '4 4' }}></div>
            </div>
          )}

          <svg viewBox="0 0 100 100" className={`w-full h-full ${isWidget ? '' : 'drop-shadow-md'} transform -rotate-[15deg] group-hover:-rotate-12 transition-transform duration-700 ease-out relative z-10`}>
             <defs>
               <mask id="moonLitMask">
                 <path d={getIlluminatedPath(phase)} fill="white" />
               </mask>
               <pattern id="moonPattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                 {/* Main crater clusters */}
                 <circle cx="5" cy="5" r="3" fill="var(--color-brand-brown)" opacity="0.4" />
                 <circle cx="15" cy="12" r="2.5" fill="var(--color-brand-brown)" opacity="0.3" />
                 <circle cx="8" cy="16" r="1.5" fill="var(--color-brand-brown)" opacity="0.5" />
                 
                 {/* Smaller details */}
                 <circle cx="12" cy="4" r="0.8" fill="var(--color-brand-brown)" opacity="0.6" />
                 <circle cx="2" cy="18" r="1.2" fill="var(--color-brand-brown)" opacity="0.4" />
                 <circle cx="18" cy="2" r="1" fill="var(--color-brand-brown)" opacity="0.3" />
                 
                 {/* Highlights for depth */}
                 <circle cx="5.5" cy="5.5" r="1.5" fill="var(--theme-brand-cream, #F7F4EB)" opacity="0.2" />
                 <circle cx="15.5" cy="12.5" r="1.2" fill="var(--theme-brand-cream, #F7F4EB)" opacity="0.15" />
               </pattern>
             </defs>

             {/* Base Moon (Lit part) */}
             <circle 
                cx="50" 
                cy="50" 
                r="48" 
                fill="var(--color-brand-brown)" 
                fillOpacity={isWidget ? 0.35 : 0.05} 
                mask="url(#moonLitMask)"
                className="transition-all duration-75"
             />
             
             {/* Elegant Outline */}
             <circle cx="50" cy="50" r="48" fill="none" stroke="var(--color-brand-brown)" strokeWidth="1.5" />
             
             {/* Texture to give it a slightly organic feel - Rendered over lit part */}
             <circle 
                cx="50" 
                cy="50" 
                r="48" 
                fill="url(#moonPattern)" 
                mask="url(#moonLitMask)"
                className="moon-texture opacity-[0.2] group-hover:opacity-[0.4] transition-opacity duration-1000 ease-in-out mix-blend-overlay" 
             />
          </svg>
        </div>

        {/* Info */}
        {!isWidget && (
          <>
            <div className="text-center w-full relative z-10 mb-4 space-y-1">
              <div className="text-[0.7rem] font-heading tracking-[0.2em] font-semibold text-brand-brown/60 uppercase min-h-[1rem]">{displayDate}</div>
              <h3 className="text-[1.5rem] sm:text-[1.75rem] font-heading font-light tracking-wide text-brand-brown">{phaseName}</h3>
              <div className="text-[0.65rem] font-sans text-brand-brown/50 tracking-[0.15em] font-medium">
                 {illuminationPct}% ILLUMINATED
              </div>
            </div>

            {/* Next Celestial Event */}
            {nextEvent && (
            <div className="w-full relative z-10 mb-4 border-t border-brand-brown/10 pt-4 text-left animate-pulse-slow" style={{ animationDuration: '8s' }}>
               <div className="text-[0.55rem] font-heading uppercase tracking-widest text-brand-brown/40 mb-2 text-center">Celestial Flow</div>
               <div className="flex items-start bg-brand-brown/5 rounded-2xl p-3 sm:p-4 border border-brand-brown/5 shadow-sm">
                 <div className="flex-1">
                    <div className="text-[0.7rem] font-heading font-semibold text-brand-brown mb-1">{nextEvent.name}</div>
                    <div className="text-[0.6rem] text-brand-brown/70 font-sans leading-relaxed mb-2">{nextEvent.description}</div>
                    <div className="flex gap-4">
                      <div>
                        <div className="text-[0.5rem] font-heading uppercase tracking-widest text-brand-brown/40 mb-0.5">Alignment</div>
                        <div className="text-[0.65rem] font-medium text-brand-brown/80">{nextEvent.daysUntil === 0 ? "Peak Tonight" : `In ${nextEvent.daysUntil} days`}</div>
                      </div>
                      <div>
                        <div className="text-[0.5rem] font-heading uppercase tracking-widest text-brand-brown/40 mb-0.5">Visibility</div>
                        <div className="text-[0.65rem] font-medium text-brand-brown/80">{nextEvent.visibility} ✨</div>
                      </div>
                    </div>
                 </div>
               </div>
            </div>
            )}

            {/* Interactive Timeline Slider */}
            <div className="w-full font-sans relative z-10 space-y-3">
               <div className="relative w-full flex items-center h-4">
                   {/* Custom styled range input */}
                   <input 
                     type="range" 
                     min="-14.76" 
                     max="14.76" 
                     step="0.05" 
                     value={offsetDays} 
                     onChange={(e) => setOffsetDays(parseFloat(e.target.value))}
                     className="w-full appearance-none bg-transparent absolute inset-0 z-20 cursor-grab active:cursor-grabbing opacity-0"
                   />
                   
                   {/* Track */}
                   <div className="w-full h-[1px] bg-brand-brown/20 absolute top-1/2 -translate-y-1/2 pointer-events-none"></div>
                   
                   {/* Thumb */}
                   <div 
                      className="w-3 h-3 bg-brand-brown rounded-full absolute top-1/2 -translate-y-1/2 pointer-events-none transition-transform" 
                      style={{ left: `max(0px, min(calc(${((offsetDays + 14.76) / 29.52) * 100}% - 6px), 100% - 12px))` }}
                   ></div>
               </div>
               
               <div className="flex justify-between text-[0.55rem] font-heading uppercase tracking-widest text-brand-brown/40 mt-1">
                  <span>-14d</span>
                  <span className="text-brand-brown/70 font-semibold">Moon Tracker</span>
                  <span>+14d</span>
               </div>
               
               <div className="flex justify-center mt-2">
                  <button 
                    onClick={() => setOffsetDays(0)}
                    className={`flex items-center justify-center text-[0.6rem] font-heading uppercase tracking-[0.2em] font-semibold text-brand-brown px-6 py-2.5 rounded-full border border-brand-brown/20 transition-all duration-300 leading-none ${isToday ? 'opacity-0 translate-y-2 pointer-events-none' : 'opacity-100 translate-y-0 hover:bg-brand-brown/5'}`}
                  >
                    Return to Today
                  </button>
               </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
