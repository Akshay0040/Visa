/**
 * Mock visa modes for local development.
 * Used as fallback when API is unreachable.
 */

export const mockVisaModes = [
  { Code: 'EVIS', Name: 'e-Visa', Description: 'Electronic visa', Url: '' },
  { Code: 'VOA', Name: 'Visa on Arrival', Description: 'Get visa at destination', Url: '' },
  { Code: 'STKR', Name: 'Sticker Visa', Description: 'Traditional visa stamp', Url: '' },
  { Code: 'ETA', Name: 'ETA', Description: 'Electronic Travel Authorization', Url: '' },
];
