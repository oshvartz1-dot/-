
export enum ZoneType {
  ADDITION = 'add',
  SUBTRACTION = 'sub',
  MULTIPLICATION = 'mul',
  DIVISION = 'div'
}

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Reward {
  id: string;
  name: string;
  icon: string;
  rarity: Rarity;
  description: string;
}

export interface Zone {
  id: ZoneType;
  name: string;
  icon: string;
  colorClass: string;
  bgGradient: string;
}

export interface Question {
  text: string;
  answer: number;
  a: number;
  b: number;
  operator: string;
}

export interface GameState {
  currentZone: Zone | null;
  progress: number;
  rewards: string[];
  equippedHat: string | null;
  isInventoryOpen: boolean;
  level: number;
  streak: number;
}
