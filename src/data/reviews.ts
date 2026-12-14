import { CustomerReview } from '../types';

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Hannah Lindqvist',
    role: 'Acoustic Producer',
    location: 'Seattle, WA',
    productName: 'Sonus Studio ANC Headphones',
    rating: 5,
    quote:
      'Replaced my studio travel cans after one flight. The clamping force stays comfortable for six-hour mixes and the passive seal cuts cabin hum before ANC even engages.',
    date: 'Nov 2026',
  },
  {
    id: 'rev-2',
    author: 'Daniel Okonkwo',
    role: 'Industrial Architect',
    location: 'Chicago, IL',
    productName: 'Barista Precision Espresso Brewer',
    rating: 5,
    quote:
      'Heats up before I finish grinding beans, and the 58mm walnut portafilter pulls consistent 9-bar shots with zero countertop clutter.',
    date: 'Oct 2026',
  },
  {
    id: 'rev-3',
    author: 'Claire Moreau',
    role: 'Creative Director',
    location: 'Boston, MA',
    productName: 'Nordic Wool-Blend Tailored Trench',
    rating: 5,
    quote:
      'The Italian wool gabardine shrugs off coastal rain while keeping a clean shoulder line over blazers. Easily the most versatile coat in my rotation.',
    date: 'Nov 2026',
  },
];
