
import React from 'react';
import { Card, CardRarity, CardType, Faction } from '../types';
import { Shield, Zap, Heart, Sword, Star, Swords } from 'lucide-react';

interface CardProps {
  card: Card;
  onClick?: () => void;
  disabled?: boolean;
  isPlayable?: boolean;
  variant?: 'NORMAL' | 'EQUIPPED' | 'PLAYING' | 'TABLE';
}

const CardComponent: React.FC<CardProps> = ({ card, onClick, disabled, isPlayable, variant = 'NORMAL' }) => {
  const getBorderColor = (rarity: CardRarity) => {
    switch (rarity) {
      case CardRarity.COMMON: return 'border-slate-500';
      case CardRarity.RARE: return 'border-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.3)]';
      case CardRarity.EPIC: return 'border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.4)]';
      case CardRarity.LEGENDARY: return 'border-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]';
      case CardRarity.ULTIMATE: return 'border-yellow-300 shadow-[0_0_15px_rgba(253,224,71,0.6)]';
      default: return 'border-slate-600';
    }
  };

  const getBgGradient = (faction: Faction) => {
    switch (faction) {
      case Faction.WARCRAFT: return 'bg-gradient-to-b from-slate-800 to-blue-950';
      case Faction.STARCRAFT: return 'bg-gradient-to-b from-slate-800 to-indigo-950';
      case Faction.DIABLO: return 'bg-gradient-to-b from-slate-800 to-red-950';
      default: return 'bg-slate-800';
    }
  };

  const Icon = () => {
    switch (card.type) {
      case CardType.DAMAGE: return <Sword size={14} className="text-red-400" />;
      case CardType.HEAL: return <Heart size={14} className="text-green-400" />;
      case CardType.DEFENSE: return <Shield size={14} className="text-blue-400" />;
      case CardType.EFFECT: return <Zap size={14} className="text-yellow-400" />;
      case CardType.EQUIP: return <Swords size={14} className="text-orange-400" />;
      case CardType.ULTIMATE: return <Star size={14} className="text-yellow-200 animate-pulse" />;
      default: return <div />;
    }
  };

  // Equipped Variant: Small, Icon + Value only, fits in weapon slot
  if (variant === 'EQUIPPED') {
    return (
      <div className={`
        w-full h-full rounded bg-slate-900 border ${getBorderColor(card.rarity)}
        flex flex-col items-center justify-center relative overflow-hidden shadow-md group
      `}
      title={`${card.name}: ${card.description}`}
      >
        <div className="absolute inset-0 opacity-30">
             <img src={`https://picsum.photos/seed/${card.name.replace(/\s/g, '')}/100/100`} alt="" className="w-full h-full object-cover"/>
        </div>
        <div className="relative z-10 flex flex-col items-center">
            <Icon />
            <span className="text-[10px] font-bold text-white mt-1">+{card.value}</span>
        </div>
      </div>
    );
  }

  // Table Variant: Compact, No Description, Focused on Art and Stats
  if (variant === 'TABLE') {
    return (
      <div className={`
        relative w-28 h-40 rounded-lg border-2 ${getBorderColor(card.rarity)} 
        ${getBgGradient(card.faction)} text-white shadow-2xl
        flex flex-col items-center overflow-hidden
      `}>
        <div className="absolute top-1 left-1 w-6 h-6 bg-blue-700 text-white rounded-full flex items-center justify-center border border-slate-900 z-20 font-bold text-xs shadow-lg">
          {card.cost}
        </div>
        <div className="w-full h-24 bg-slate-900/50 relative border-b border-white/10">
          <img 
            src={`https://picsum.photos/seed/${card.name.replace(/\s/g, '')}/150/150`} 
            alt={card.name} 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center w-full bg-black/40 p-1">
           <h3 className="text-xs font-bold text-yellow-400 text-center leading-tight mb-1">{card.name}</h3>
           <div className="flex items-center gap-1 bg-slate-900/80 px-2 py-0.5 rounded-full border border-slate-600">
              <Icon />
              <span className="text-xs font-bold">{card.value}</span>
              {card.hits && card.hits > 1 && <span className="text-[10px] text-slate-400">x{card.hits}</span>}
           </div>
        </div>
      </div>
    );
  }

  // Playing Variant: Large, Glowing (Deprecated in favor of Table, but kept just in case)
  if (variant === 'PLAYING') {
    return (
      <div className={`
        w-56 h-80 rounded-xl border-4 ${getBorderColor(card.rarity)} 
        ${getBgGradient(card.faction)} text-white p-4 flex flex-col shadow-[0_0_50px_rgba(255,255,255,0.3)]
        animate-in fade-in zoom-in duration-300
      `}>
         <div className="absolute -top-4 -left-4 w-12 h-12 bg-blue-700 text-white rounded-full flex items-center justify-center border-2 border-slate-900 font-bold text-2xl shadow-lg">
          {card.cost}
        </div>
        <div className="w-full h-40 bg-slate-900/50 rounded-t-lg mb-4 overflow-hidden border-b border-white/10 relative">
             <img src={`https://picsum.photos/seed/${card.name.replace(/\s/g, '')}/300/200`} alt={card.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold text-yellow-400">{card.name}</h3>
          <Icon />
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">{card.description}</p>
      </div>
    );
  }

  // Normal Variant
  return (
    <div
      onClick={!disabled ? onClick : undefined}
      className={`
        relative w-32 h-48 md:w-36 md:h-52 rounded-xl border-2 ${getBorderColor(card.rarity)} 
        ${getBgGradient(card.faction)} text-white p-2 flex flex-col shadow-xl
        transition-all duration-200 select-none overflow-visible group
        ${isPlayable ? 'cursor-pointer ring-2 ring-white/20 hover:ring-white/50 hover:-translate-y-2' : ''}
        ${disabled ? 'opacity-40 cursor-not-allowed grayscale' : 'opacity-95 hover:opacity-100'}
      `}
    >
      {/* Cost Badge */}
      <div className="absolute -top-3 -left-3 w-9 h-9 bg-blue-700 text-white rounded-full flex items-center justify-center border-2 border-slate-900 z-20 font-bold font-fantasy shadow-lg text-lg">
        {card.cost}
      </div>

      {/* Image Placeholder */}
      <div className="w-full h-24 bg-slate-900/50 rounded-t-lg mb-2 overflow-hidden border-b border-white/10 relative">
        <img 
          src={`https://picsum.photos/seed/${card.name.replace(/\s/g, '')}/150/100`} 
          alt={card.name} 
          className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col relative z-10">
        <div className="flex items-center justify-between mb-1 px-0.5">
          <h3 className="text-xs font-bold truncate leading-tight text-slate-100">{card.name}</h3>
          <Icon />
        </div>
        
        <div className="relative flex-1">
           <p className="text-[10px] text-slate-300 leading-snug line-clamp-4">
             {card.description}
           </p>
        </div>
      </div>

      {/* Rarity Gem */}
      <div className={`mx-auto mt-auto w-2 h-2 rounded-full ${
          card.rarity === CardRarity.COMMON ? 'bg-slate-500' :
          card.rarity === CardRarity.RARE ? 'bg-blue-500' :
          card.rarity === CardRarity.EPIC ? 'bg-purple-500' :
          card.rarity === CardRarity.LEGENDARY ? 'bg-orange-500' : 'bg-yellow-300'
      } shadow-[0_0_5px_currentColor]`} />
      
      {/* Hover Expanded Description */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-slate-900 p-3 rounded border border-slate-600 shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all z-50 hidden group-hover:block">
          <div className="font-bold text-xs mb-1 text-yellow-500">{card.name}</div>
          <div className="text-[10px] text-slate-300">{card.description}</div>
      </div>
    </div>
  );
};

export default CardComponent;
