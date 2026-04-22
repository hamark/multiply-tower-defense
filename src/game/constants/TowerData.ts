import { ITowerConfig } from '../types/GameTypes';

export const TOWER_CONFIGS: Record<string, ITowerConfig> = {
  'tower-wood-x2': {
    id: 'tower-wood-x2',
    name: 'Tour ×2',
    factors: [2],
    range: 128,
    fireRate: 1000,
    damage: 1,
    cost: 25,
    description: 'Attaque les multiples de 2',
    color: '#4CAF50',
  },
  'tower-wood-x3': {
    id: 'tower-wood-x3',
    name: 'Tour ×3',
    factors: [3],
    range: 128,
    fireRate: 1000,
    damage: 1,
    cost: 30,
    description: 'Attaque les multiples de 3',
    color: '#8BC34A',
  },
  'tower-wood-x5': {
    id: 'tower-wood-x5',
    name: 'Tour ×5',
    factors: [5],
    range: 128,
    fireRate: 1000,
    damage: 1,
    cost: 35,
    description: 'Attaque les multiples de 5',
    color: '#CDDC39',
  },
};

export const WORLD1_TOWERS = ['tower-wood-x2', 'tower-wood-x3', 'tower-wood-x5'];
