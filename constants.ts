
import { Zone, ZoneType, Reward } from './types';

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

export const REWARDS: Reward[] = [
  { id: 'spiderman', name: 'מסכת ספיידרמן', icon: '🕷️', rarity: 'common', description: 'עם כוח גדול מגיעה אחריות גדולה בחשבון!' },
  { id: 'mario', name: 'הכובע של מריו', icon: '🍄', rarity: 'common', description: "It's-a me, Newton!" },
  { id: 'batman', name: 'הגלימה של באטמן', icon: '🦇', rarity: 'common', description: 'אני הלילה, אני... חתול!' },
  { id: 'pikachu', name: 'אוזני פיקאצ\'ו', icon: '⚡', rarity: 'rare', description: 'חישובים מחשמלים במיוחד!' },
  { id: 'sonic', name: 'הקוצים של סוניק', icon: '💨', rarity: 'rare', description: 'פותר תרגילים במהירות הקול' },
  { id: 'minecraft', name: 'ראש של סטיב', icon: '🧱', rarity: 'rare', description: 'בונים את עולם המספרים' },
  { id: 'ironman', name: 'קסדת איירון מן', icon: '🚀', rarity: 'epic', description: 'גאון, מיליארדר, פילנתרופ, חתול' },
  { id: 'lightsaber', name: 'חרב אור', icon: '⚔️', rarity: 'epic', description: 'שהכוח (והמספרים) יהיו איתך' },
  { id: 'pokeball', name: 'פוקדור זהב', icon: '🔴', rarity: 'epic', description: 'חייב לתפוס את כל התשובות!' },
  { id: 'gauntlet', name: 'כפפת האינסוף', icon: '💎', rarity: 'legendary', description: 'בנקישת אצבע, כל התרגילים נפתרים' },
  { id: 'harrypotter', name: 'משקפי קסם', icon: '⚡👓', rarity: 'legendary', description: 'הילד שחי... וחישב' },
  { id: 'blackpanther', name: 'שרשרת פנתר', icon: '🐾', rarity: 'legendary', description: 'וואקנדה (והחשבון) לנצח!' }
];

// תמונה של חתול שחור ריאליסטי ואלגנטי
export const NEWTON_IMAGE = 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1000&q=90';
