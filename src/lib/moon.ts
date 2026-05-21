export type MoonPhaseName = 'New Moon' | 'Waxing Crescent' | 'First Quarter' | 'Waxing Gibbous' | 'Full Moon' | 'Waning Gibbous' | 'Third Quarter' | 'Waning Crescent';

export function getMoonPhase(date: Date) {
  // exact lunar month
  const LUNAR_MONTH = 29.53058867;
  // known new moon baseline
  const NEW_MOON = new Date(Date.UTC(2000, 0, 6, 18, 14, 0)).getTime();
  
  const diff = date.getTime() - NEW_MOON;
  const days = diff / (1000 * 60 * 60 * 24);
  const age = days % LUNAR_MONTH;
  const normalizedAge = age < 0 ? age + LUNAR_MONTH : age;
  
  const phase = normalizedAge / LUNAR_MONTH; // 0 to 1
  
  let phaseName: MoonPhaseName;
  if (phase < 0.03 || phase >= 0.97) phaseName = 'New Moon';
  else if (phase < 0.22) phaseName = 'Waxing Crescent';
  else if (phase < 0.28) phaseName = 'First Quarter';
  else if (phase < 0.47) phaseName = 'Waxing Gibbous';
  else if (phase < 0.53) phaseName = 'Full Moon';
  else if (phase < 0.72) phaseName = 'Waning Gibbous';
  else if (phase < 0.78) phaseName = 'Third Quarter';
  else phaseName = 'Waning Crescent';

  const illumination = Math.max(0, Math.min(1, 0.5 * (1 - Math.cos(phase * Math.PI * 2))));
  
  return { phase, phaseName, age: normalizedAge, illumination };
}

export function getIlluminatedPath(phase: number): string {
  // Normalize illumination (0 to 1)
  const illumination = Math.max(0, Math.min(1, phase <= 0.5 ? phase * 2 : (1 - phase) * 2));
  const isWaxing = phase <= 0.5;

  // Handle extremes to avoid SVG arc errors
  if (illumination < 0.005) return "M 50 2 L 50 2";
  if (illumination > 0.995) return "M 50 2 A 48 48 0 1 1 50 98 A 48 48 0 1 1 50 2 Z";

  // rx determines the width of the terminator ellipse
  const rx = Math.abs(1 - 2 * illumination) * 48;
  
  // Outer limb semi-circle
  const limbSweep = isWaxing ? 1 : 0;
  
  // Terminator curve
  // Jeśli illumination < 0.5 (Crescent): Terminator curves on the same side as limb
  // Jeśli illumination > 0.5 (Gibbous): Terminator curves on the opposite side
  const terminatorSweep = isWaxing 
    ? (illumination < 0.5 ? 0 : 1) 
    : (illumination < 0.5 ? 1 : 0);

  return `M 50 2 A 48 48 0 0 ${limbSweep} 50 98 A ${Math.max(0.01, rx)} 48 0 0 ${terminatorSweep} 50 2 Z`;
}
