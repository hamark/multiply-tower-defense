import { IEnemyConfig } from '../types/GameTypes';

export const ENEMY_CONFIGS: Record<string, IEnemyConfig> = {
  'slow-walker': {
    id: 'slow-walker',
    name: 'Marcheur lent',
    speed: 32,
    maxHealth: 3,
    description: 'Lent mais résistant',
    color: '#9C27B0',
  },
  'fast-runner': {
    id: 'fast-runner',
    name: 'Coureur rapide',
    speed: 96,
    maxHealth: 1,
    description: 'Rapide mais fragile',
    color: '#FF9800',
  },
  'armored': {
    id: 'armored',
    name: 'Blindé',
    speed: 45,
    maxHealth: 6,
    description: 'Très résistant',
    color: '#607D8B',
  },
  'boss': {
    id: 'boss',
    name: 'Boss',
    speed: 25,
    maxHealth: 12,
    description: 'Le boss de la vague !',
    color: '#F44336',
  },
};
