/** Harbour Plumbing supplies the fictional office details in the starter pages and patterns as well as its own site. */
export const PHONE = '(555) 010-0142';
export const TEL = { type: 'tel', target: '+15550100142' } as const;
export const EMAIL = 'hello@harbourplumbing.example';
export const AREAS = 'Harbour Bay, Millbrook, Eastside and North\u00a0Quay';
export const HOURS = 'Mon to Fri, 7:30 to 17:00';
export const AREA_SHORT = 'Harbour Bay and nearby';

/** The areas the business works in, the base first: the Service areas page and the home page both read them. */
export const PLACES = [
  { base: true, name: 'Harbour Bay', aliases: 'Town centre, Harbour front', note: 'The town centre, the harbour front and the streets behind it.' },
  { name: 'Millbrook', aliases: 'The brook, Hill terraces', direction: 'west', note: 'The older houses along the brook and the terraces up the hill.' },
  { name: 'Eastside', aliases: 'East Road, East Road shops', direction: 'east', note: 'The newer estates and the shops along the east road.' },
  { name: 'North Quay', aliases: 'Quayside, Quayside flats', direction: 'north', note: 'The quayside flats and the lanes above the water.' }
];
