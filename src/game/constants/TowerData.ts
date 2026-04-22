import { ITowerConfig } from '../types/GameTypes';

export const TOWER_CONFIGS: Record<string, ITowerConfig> = {
  'tower-wood': {
    id: 'tower-wood',
    name: 'Bois',
    range: 128,
    fireRate: 1000,
    damage: 1,
    cost: 25,
    description: 'Tour simple, courte portée',
    color: '#4CAF50',
  },
  'tower-stone': {
    id: 'tower-stone',
    name: 'Pierre',
    range: 192,
    fireRate: 1000,
    damage: 1,
    cost: 50,
    description: 'Portée moyenne, solide',
    color: '#2196F3',
  },
  'tower-magic': {
    id: 'tower-magic',
    name: 'Magique',
    range: 256,
    fireRate: 1000,
    damage: 2,
    cost: 100,
    description: 'Longue portée, puissante',
    color: '#9C27B0',
  },
};

export const WORLD1_TOWERS = ['tower-wood', 'tower-stone', 'tower-magic'];
