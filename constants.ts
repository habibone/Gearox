
import { Product } from './types';

export const WHATSAPP_NUMBER = "+923174494443";
export const BRAND_NAME = "GEAROX Sports";

// PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE:
export const GOOGLE_SHEET_URL = ""; 

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Under Armour Blitzing 3.0',
    brand: 'Under Armour',
    category: 'Gym & Training',
    price: 2499,
    rating: 4.8,
    reviews: 124,
    condition: 9,
    image: 'https://picsum.photos/seed/ua-cap/600/600',
    colors: ['Black', 'Charcoal', 'Royal Blue'],
    description: 'The UA Classic Fit features a pre-curved visor & structured front panels that maintain shape with a low profile fit.'
  },
  {
    id: '2',
    name: 'TaylorMade Sim2 Tour Snapback',
    brand: 'TaylorMade',
    category: 'Snapback',
    price: 1899,
    rating: 4.5,
    reviews: 89,
    condition: 8,
    image: 'https://picsum.photos/seed/tm-cap/600/600',
    colors: ['White', 'Black', 'Blue'],
    description: 'Authentic tour-inspired design with premium 3D embroidery and adjustable snapback closure for a custom fit.'
  },
  {
    id: '3',
    name: 'Titleist Tour Performance Hat',
    brand: 'Titleist',
    category: 'Baseball Caps',
    price: 1599,
    rating: 4.9,
    reviews: 210,
    condition: 9,
    image: 'https://picsum.photos/seed/titleist-cap/600/600',
    colors: ['White', 'Navy', 'Red'],
    description: 'The preferred choice of the world\'s best golfers. Lightweight, breathable materials with a moisture-wicking sweatband.'
  },
  {
    id: '4',
    name: 'Adidas Performance 3-Stripes',
    brand: 'Adidas',
    category: 'Gym & Training',
    price: 2199,
    rating: 4.7,
    reviews: 56,
    condition: 7,
    image: 'https://picsum.photos/seed/adidas-cap/600/600',
    colors: ['Black', 'Grey', 'White'],
    description: 'Engineered with Aeroready technology to keep you cool and dry during the most intense workouts.'
  },
  {
    id: '5',
    name: 'New Era 9FORTY Classic NY',
    brand: 'New Era',
    category: 'Streetwear',
    price: 1299,
    rating: 4.6,
    reviews: 42,
    condition: 8,
    image: 'https://picsum.photos/seed/newera-cap/600/600',
    colors: ['Black', 'Navy', 'Olive'],
    description: 'The iconic 9FORTY silhouette with a contoured crown and curved visor. A streetwear essential for decades.'
  },
  {
    id: '6',
    name: 'PING Tour Structured Cap',
    brand: 'PING',
    category: 'Trucker',
    price: 2499,
    rating: 5.0,
    reviews: 31,
    condition: 9,
    image: 'https://picsum.photos/seed/ping-cap/600/600',
    colors: ['White', 'Black', 'Blue'],
    description: 'A structured design with premium PING embroidery and a moisture-wicking sensor-cool headband.'
  }
];

export const CATEGORIES = [
  'All', 'Baseball Caps', 'Snapback', 'Trucker', 'Gym & Training', 'Streetwear'
];
