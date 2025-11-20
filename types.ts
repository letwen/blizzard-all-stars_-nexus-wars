
export enum Faction {
  WARCRAFT = 'WARCRAFT',
  STARCRAFT = 'STARCRAFT',
  DIABLO = 'DIABLO'
}

export enum GameMode {
  ONE_VS_ONE = '1V1',
  THREE_FFA = '3FFA',
  FIVE_FFA = '5FFA'
}

export enum CardType {
  DAMAGE = 'DAMAGE', // Direct damage
  HEAL = 'HEAL',     // Restore HP
  DEFENSE = 'DEFENSE', // Shield/Armor
  EFFECT = 'EFFECT', // Buffs/Debuffs
  EQUIP = 'EQUIP',   // Permanent weapon/armor
  ULTIMATE = 'ULTIMATE' // Level 20 only
}

export enum CardRarity {
  COMMON = 'COMMON',
  RARE = 'RARE',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY',
  ULTIMATE = 'ULTIMATE'
}

export type EffectIcon = 'FREEZE' | 'POISON' | 'SHIELD' | 'STRENGTH' | 'SILENCE' | 'STEALTH' | 'BURN' | 'STUN' | 'TARGET' | 'TAUNT';

export interface ActiveEffect {
  id: string;
  name: string;
  description: string;
  icon: EffectIcon;
  duration: number; // Rounds remaining
  value?: number; // e.g., poison damage amount
}

export interface Card {
  id: string;
  name: string;
  cost: number;
  type: CardType;
  rarity: CardRarity;
  description: string;
  value: number; // Base damage/heal amount. For Defense: Amount of Shield or Armor.
  hits?: number; // For Damage: Number of hits
  defenseType?: 'ARMOR' | 'SHIELD'; // For Defense cards: ARMOR (DR) or SHIELD (Temp HP)
  faction: Faction;
  uniqueId?: string; // Runtime ID
  // Effects applied by this card
  applyEffect?: Omit<ActiveEffect, 'id'>;
}

export interface TableCard extends Card {
  ownerId: string;
  targetId?: string; // Who was targeted
  rotation: number; // Visual rotation
}

export interface HeroVariant {
  id: string;
  name: string;
  title: string;
  baseHp: number;
  passiveDescription: string;
  skillName: string;
  skillCost: number;
  skillDescription: string;
  skillHits?: number; // Default 1
}

export interface Hero {
  id: string;
  name: string;
  faction: Faction;
  variants: HeroVariant[];
}

export interface PlayerState {
  id: string;
  isAi: boolean;
  hero: Hero;
  variant: HeroVariant;
  hp: number;
  maxHp: number;
  ap: number;
  maxAp: number;
  xp: number;
  level: number;
  armor: number; // Damage Reduction
  shield: number; // Temporary HP
  hand: Card[];
  deck: Card[];
  discard: Card[];
  activeEffects: ActiveEffect[]; // Visual buffs/debuffs
  equippedWeapon?: Card;
  cardsPlayedThisTurn: number;
  isDead: boolean;
}

export interface GameState {
  mode: GameMode;
  turn: number;
  playerIds: string[]; // Order of turns
  currentPlayerId: string;
  players: {
    [key: string]: PlayerState;
  };
  tableCards: TableCard[]; // Cards currently on the table (this turn)
  log: string[];
  winner: string | null;
  isGameOver: boolean;
  turnPhase: 'START' | 'MAIN' | 'END';
}

export interface FloatingText {
  id: string;
  x: number; // percentage or pixel relative to container
  y: number;
  text: string;
  color: string;
  life: number; // frames or time
}

export interface Projectile {
  id: string;
  startId: string;
  endId: string;
  type: 'ATTACK' | 'HEAL' | 'SPELL';
}

export const MAX_LEVEL = 30;
export const INITIAL_HAND_SIZE = 5;
export const MAX_HAND_SIZE = 10;
