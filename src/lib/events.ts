export type EventVisibility = 'Excellent' | 'Good' | 'Poor';

export interface AstroEvent {
  name: string;
  date: Date;
  description: string;
  visibility: EventVisibility;
  daysUntil: number;
}

const annualEvents = [
  { name: 'Quadrantids Meteor Shower', month: 0, day: 3, desc: 'An above average shower, with up to 40 meteors per hour.' },
  { name: 'Lyrids Meteor Shower', month: 3, day: 22, desc: 'Produces about 20 meteors per hour at its peak.' },
  { name: 'Eta Aquariids Meteor Shower', month: 4, day: 6, desc: 'Known for speed and leaving glowing trains.' },
  { name: 'Delta Aquariids Meteor Shower', month: 6, day: 28, desc: 'Can produce up to 20 meteors per hour.' },
  { name: 'Perseids Meteor Shower', month: 7, day: 12, desc: 'One of the best showers, producing up to 60 meteors per hour.' },
  { name: 'Draconids Meteor Shower', month: 9, day: 7, desc: 'A minor meteor shower producing about 10 meteors per hour.' },
  { name: 'Orionids Meteor Shower', month: 9, day: 21, desc: 'Known for brightness and speed.' },
  { name: 'Leonids Meteor Shower', month: 10, day: 17, desc: 'Occasionally has a meteor storm.' },
  { name: 'Geminids Meteor Shower', month: 11, day: 13, desc: 'The king of the meteor showers, up to 120 per hour.' },
  { name: 'Ursids Meteor Shower', month: 11, day: 21, desc: 'A minor meteor shower producing about 5-10 meteors per hour.' },
  { name: 'Spring Equinox', month: 2, day: 20, desc: 'A point of perfect balance between day and night. A time for new beginnings and planting seeds of intention.' },
  { name: 'Summer Solstice', month: 5, day: 21, desc: 'The longest day of the year. A celebration of light, abundance, and the full power of the sun.' },
  { name: 'Autumn Equinox', month: 8, day: 22, desc: 'Day and night are equal again. A season for gratitude, harvest, and looking inward.' },
  { name: 'Winter Solstice', month: 11, day: 21, desc: 'The shortest day and longest night. A mystical time for rebirth, introspection, and welcoming the returning light.' },
];

export function getUpcomingEvent(currentDate: Date, illumination: number): AstroEvent | null {
  const currentYear = currentDate.getFullYear();
  
  let nextEvent = null;
  let minDaysDiff = Infinity;
  
  for (const template of annualEvents) {
     // Create event date for current year
     let evDate = new Date(currentYear, template.month, template.day);
     
     // If the event has already passed this year, look at next year
     // Using a 2-day buffer string since dates could vary slightly
     if (evDate.getTime() < currentDate.getTime() - (2 * 24 * 60 * 60 * 1000)) {
        evDate = new Date(currentYear + 1, template.month, template.day);
     }
     
     const diffDays = (evDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24);
     
     if (diffDays >= -2 && diffDays < minDaysDiff) {
        minDaysDiff = diffDays;
        nextEvent = { ...template, date: evDate };
     }
  }
  
  if (!nextEvent) return null;
  
  // Calculate visibility/impact
  let visibility: EventVisibility;
  const isMeteorShower = nextEvent.name.toLowerCase().includes('meteor');
  
  if (isMeteorShower) {
    if (illumination < 0.25) visibility = 'Excellent';
    else if (illumination < 0.6) visibility = 'Good';
    else visibility = 'Poor';
  } else {
    // Solstices and Equinoxes are "Excellent" visibility/impact universally
    visibility = 'Excellent';
  }
  
  return {
    name: nextEvent.name,
    description: nextEvent.desc,
    date: nextEvent.date,
    visibility,
    daysUntil: Math.round(minDaysDiff)
  };
}
