
import { Zone, ZoneType } from './types';

export const ZONES: Zone[] = [
  {
    id: ZoneType.ADDITION,
    name: 'יער החיבור',
    icon: '🌳',
    colorClass: 'bg-green-500',
    bgGradient: 'from-green-400 to-green-600'
  },
  {
    id: ZoneType.SUBTRACTION,
    name: 'הר החיסור',
    icon: '⛰️',
    colorClass: 'bg-blue-500',
    bgGradient: 'from-blue-400 to-blue-600'
  },
  {
    id: ZoneType.MULTIPLICATION,
    name: 'מגדל הכפל',
    icon: '🏰',
    colorClass: 'bg-pink-500',
    bgGradient: 'from-pink-400 to-pink-600'
  },
  {
    id: ZoneType.DIVISION,
    name: 'נהר החילוק',
    icon: '🌊',
    colorClass: 'bg-orange-500',
    bgGradient: 'from-orange-400 to-orange-600'
  }
];

export const HATS = ['🎩', '🧢', '👑', '🎓', '🤠', '🥳', '🥷', '🧑‍🚀'];

export const NEWTON_IMAGE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Cat/3D/cat_3d.png';
