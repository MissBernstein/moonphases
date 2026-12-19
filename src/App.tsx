import { useEffect, useId, useMemo, useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { ArrowDownRight, ArrowRight, Check, ChevronLeft, ChevronRight, Copy, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { getMoonPhase, getIlluminatedPath } from './lib/moon';
import { getUpcomingEvent } from './lib/events';

const defaultColors = {
  cream: '#F7F4EB',
  brown: '#4B3621',
  sage: '#A9B89E',
  rose: '#D2BAA6',
  taupe: '#D2A857',
};

type ColorName = keyof typeof defaultColors;
const colorNames = Object.keys(defaultColors) as ColorName[];
const DAY = 24 * 60 * 60 * 1000;
const RANGE = 14.76;

function Moon({ phase, className = '' }: { phase: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  const maskId = `moon-mask-${id}`;
  const textureId = `moon-texture-${id}`;
  const gradientId = `moon-gradient-${id}`;

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <path d={getIlluminatedPath(phase)} fill="white" />
        </mask>
        <radialGradient id={gradientId} cx="35%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#fffdf5" />
          <stop offset="65%" stopColor="var(--color-brand-cream)" />
          <stop offset="100%" stopColor="var(--color-brand-rose)" />
        </radialGradient>
        <filter id={textureId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="5" seed="12" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <clipPath id={`moon-clip-${id}`}>
          <circle cx="50" cy="50" r="48" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="48" fill="var(--color-brand-brown)" opacity=".85" />
      <circle cx="50" cy="50" r="48" fill="var(--color-brand-rose)" opacity=".2" />
      <g mask={`url(#${maskId})`}>
        <circle cx="50" cy="50" r="48" fill={`url(#${gradientId})`} />
        <circle cx="50" cy="50" r="48" filter={`url(#${textureId})`} opacity=".3" />
        <g fill="var(--color-brand-brown)" opacity=".12">
          <ellipse cx="33" cy="29" rx="9" ry="5" transform="rotate(-25 33 29)" />
          <ellipse cx="62" cy="20" rx="7" ry="4" transform="rotate(18 62 20)" />
          <ellipse cx="67" cy="43" rx="11" ry="6" transform="rotate(-35 67 43)" />
          <ellipse cx="34" cy="57" rx="12" ry="7" transform="rotate(30 34 57)" />
          <ellipse cx="61" cy="70" rx="9" ry="5" transform="rotate(20 61 70)" />
          <circle cx="24" cy="42" r="3" />
          <circle cx="49" cy="38" r="4" />
          <circle cx="77" cy="60" r="3" />
          <circle cx="43" cy="78" r="3" />
        </g>
      </g>
      <g clipPath={`url(#moon-clip-${id})`}>
        <circle cx="50" cy="50" r="48" fill="none" stroke="var(--color-brand-brown)" strokeOpacity=".25" strokeWidth="1" />
      </g>
    </svg>
  );
}

export default function App() {
  const [baseDate] = useState(() => new Date());
  const [offsetDays, setOffsetDays] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [colors, setColors] = useState(defaultColors);
  const [activeColorPicker, setActiveColorPicker] = useState<ColorName | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const isWidget = useMemo(() => new URLSearchParams(window.location.search).get('mode') === 'widget', []);

  useEffect(() => {
    const root = document.documentElement;
    colorNames.forEach((key) => root.style.setProperty(`--theme-brand-${key}`, colors[key]));
    root.classList.toggle('is-widget', isWidget);
    document.body.classList.toggle('is-widget', isWidget);
    return () => {
      root.classList.remove('is-widget');
      document.body.classList.remove('is-widget');
    };
  }, [colors, isWidget]);

  const currentDate = new Date(baseDate.getTime() + offsetDays * DAY);
  const { phase, phaseName, illumination, age } = getMoonPhase(currentDate);
  const nextEvent = getUpcomingEvent(currentDate, illumination);
  const isToday = offsetDays === 0;
  const dateLabel = currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const eventDate = nextEvent?.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const updateOffset = (value: number) => setOffsetDays(Math.max(-RANGE, Math.min(RANGE, value)));

  const copyWidgetUrl = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'widget');
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  };

  if (isWidget) {
    return <div className="widget-moon" role="img" aria-label={`${phaseName}, ${Math.round(illumination * 100)}% illuminated`}><Moon phase={phase} /></div>;
  }

  return (
    <div className="app-shell">
      <div className="paper-grain" aria-hidden="true" />
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Lunarium home">
          <span className="wordmark-icon">✳</span>
          <span>LUNARIUM<small>A LITTLE CLOSER TO THE SKY</small></span>
        </a>
        <div className="header-center"><span className="header-dot" /> YOUR PERSONAL LUNAR COMPANION</div>
        <button className="settings-button" onClick={() => setShowSettings(true)} aria-label="Open color settings">
          <SlidersHorizontal size={16} strokeWidth={1.5} /><span>PERSONALIZE</span>
        </button>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> A MOMENT UNDER THE MOON</div>
            <h1>Look up.<br /><em>Slow down.</em></h1>
            <p>A little space to reconnect with the rhythms of the sky, and find your place beneath it.</p>
            <div className="hero-note"><span>✳</span> AS ABOVE, SO BELOW</div>
          </div>

          <div className="moon-stage">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
            <span className="star star-one">✦</span><span className="star star-two">✧</span><span className="star star-three">✦</span>
            <span className="orbit-label orbit-label-top">THE MOON & YOU</span>
            <span className="orbit-label orbit-label-bottom">A CONTINUOUS CYCLE</span>
            <div className="moon-glow" />
            <Moon phase={phase} className="hero-moon" />
            <div className="moon-caption"><span>FIG. 01</span><i /> THE MOON, {isToday ? 'AS SEEN TODAY' : 'ON THIS DATE'}</div>
          </div>

          <div className="phase-copy">
            <div className="phase-kicker"><span>{isToday ? 'THE CURRENT PHASE' : 'THE SELECTED PHASE'}</span><span>✳</span></div>
            <p className="phase-date">{isToday ? 'TODAY' : 'EXPLORING'} &nbsp; / &nbsp; {dateLabel.toUpperCase()}</p>
            <h2>{phaseName}</h2>
            <p className="phase-description">A quiet reminder that everything moves in phases. Take a breath and meet yourself where you are.</p>
            <div className="phase-stats">
              <div><strong>{Math.round(illumination * 100)}<small>%</small></strong><span>ILLUMINATED</span></div>
              <div><strong>{age.toFixed(1)}<small> days</small></strong><span>INTO THE CYCLE</span></div>
            </div>
            <div className="phase-footer"><span>YOUR VIEW OF THE MOON</span><ArrowDownRight size={18} strokeWidth={1.2} /></div>
          </div>
        </section>

        <section className="journal-grid">
          <div className="timeline-card">
            <div className="section-topline"><span>01 / FOLLOW THE MOON</span><span>THE LUNAR TIMELINE</span></div>
            <div className="timeline-heading">
              <div><h2>Move with the moon<span>.</span></h2><p>Travel through the days and watch the sky change.</p></div>
              <div className="day-controls">
                <button onClick={() => updateOffset(offsetDays - 1)} aria-label="Previous day" disabled={offsetDays <= -RANGE}><ChevronLeft size={17} /></button>
                <button onClick={() => updateOffset(offsetDays + 1)} aria-label="Next day" disabled={offsetDays >= RANGE}><ChevronRight size={17} /></button>
              </div>
            </div>
            <div className="timeline-visual" aria-hidden="true">
              {[0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].map((item) => <span key={item}><Moon phase={item} /></span>)}
            </div>
            <div className="range-wrap">
              <input aria-label="Explore the lunar timeline in days from today" type="range" min={-RANGE} max={RANGE} step="0.05" value={offsetDays} onChange={(event) => updateOffset(Number(event.target.value))} />
            </div>
            <div className="timeline-labels"><span>−14 DAYS</span><button onClick={() => setOffsetDays(0)}>{isToday ? '✳  TODAY' : '↺  RETURN TO TODAY'}</button><span>+14 DAYS</span></div>
          </div>

          {nextEvent && <div className="event-card">
            <div className="section-topline"><span>02 / MARK YOUR CALENDAR</span><Sparkles size={15} strokeWidth={1.3} /></div>
            <div className="event-body">
              <div className="event-date"><span>{eventDate?.split(' ')[0]}</span><strong>{eventDate?.split(' ')[1]}</strong><i>✳</i></div>
              <div className="event-copy"><span className="event-kicker">COMING UP IN THE SKY</span><h2>{nextEvent.name}</h2><p>{nextEvent.description}</p></div>
            </div>
            <div className="event-bottom"><span>{nextEvent.daysUntil <= 0 ? 'PEAK AROUND NOW' : `IN ${nextEvent.daysUntil} ${nextEvent.daysUntil === 1 ? 'DAY' : 'DAYS'}`}</span><span>VISIBILITY: {nextEvent.visibility.toUpperCase()} ✦</span></div>
          </div>}
        </section>
      </main>

      <footer className="site-footer"><span>MADE FOR MOON GAZERS, EVERYWHERE.</span><span>TAKE YOUR TIME <span className="footer-star">✳</span> THE SKY ISN’T GOING ANYWHERE</span><span>STAY CURIOUS ↗</span></footer>

      {showSettings && <div className="settings-overlay" onClick={() => setShowSettings(false)}>
        <aside className="settings-panel" aria-label="Personalize colors" onClick={(event) => event.stopPropagation()}>
          <div className="settings-heading"><div><span className="event-kicker">MAKE IT YOURS</span><h2>A little personal touch<span>.</span></h2></div><button onClick={() => setShowSettings(false)} aria-label="Close settings"><X size={20} /></button></div>
          <p>Make this little corner of the sky feel like yours.</p>
          <div className="color-list">
            {colorNames.map((key) => <div className="color-row" key={key}>
              <div className="color-row-header"><button className="color-select" onClick={() => setActiveColorPicker(activeColorPicker === key ? null : key)} aria-expanded={activeColorPicker === key}><span className="color-swatch" style={{ backgroundColor: colors[key] }} /><span>{key}<small>{colors[key]}</small></span></button><button className="reset-color" onClick={() => setColors((previous) => ({ ...previous, [key]: defaultColors[key] }))}>RESET</button></div>
              {activeColorPicker === key && <div className="picker"><HexColorPicker color={colors[key]} onChange={(value) => setColors((previous) => ({ ...previous, [key]: value }))} /><button onClick={() => setActiveColorPicker(null)}><Check size={14} /> DONE</button></div>}
            </div>)}
          </div>
          <div className="widget-settings"><span className="event-kicker">A LITTLE MOON, ANYWHERE</span><h3>Take the moon with you.</h3><p>Copy a link to the transparent, minimal moon widget.</p><button onClick={copyWidgetUrl}><Copy size={15} /> {copyStatus === 'copied' ? 'WIDGET URL COPIED' : 'COPY WIDGET URL'} <ArrowRight size={15} /></button>{copyStatus === 'error' && <p role="alert">Couldn’t copy the link. Please check your browser’s clipboard permissions.</p>}</div>
        </aside>
      </div>}
    </div>
  );
}
