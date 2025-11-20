import React, { useState, useEffect, useRef } from 'react';
import { 
  Faction, 
  GameState, 
  PlayerState, 
  Hero, 
  HeroVariant, 
  Card, 
  CardType, 
  MAX_LEVEL,
  INITIAL_HAND_SIZE,
  MAX_HAND_SIZE,
  TableCard,
  ActiveEffect,
  EffectIcon,
  GameMode,
  FloatingText,
  Projectile
} from './types';
import { HEROES, GENERATE_DECK, ULTIMATE_CARDS, GET_NEXT_LEVEL_XP, CREATE_EFFECT } from './constants';
import CardComponent from './components/CardComponent';
import { Swords, Shield, Zap, Flame, Skull, RotateCcw, Cpu, Crosshair, ShieldAlert, Snowflake, EyeOff, Ban, AlertTriangle, Users, User, Target } from 'lucide-react';

// --- UI Helper Components ---

const StatusList = ({ effects, isSmall = false }: { effects: ActiveEffect[], isSmall?: boolean }) => {
  if (!effects || effects.length === 0) return null;

  const getIcon = (type: EffectIcon) => {
    switch(type) {
      case 'FREEZE': return <Snowflake size={isSmall ? 10 : 14} className="text-blue-300" />;
      case 'POISON': return <Skull size={isSmall ? 10 : 14} className="text-green-400" />;
      case 'STEALTH': return <EyeOff size={isSmall ? 10 : 14} className="text-slate-400" />;
      case 'STUN': return <Zap size={isSmall ? 10 : 14} className="text-yellow-400" />;
      case 'SILENCE': return <Ban size={isSmall ? 10 : 14} className="text-red-400" />;
      case 'BURN': return <Flame size={isSmall ? 10 : 14} className="text-orange-400" />;
      case 'STRENGTH': return <Swords size={isSmall ? 10 : 14} className="text-red-500" />;
      case 'TARGET': return <Crosshair size={isSmall ? 10 : 14} className="text-purple-400" />;
      case 'TAUNT': return <ShieldAlert size={isSmall ? 10 : 14} className="text-orange-500" />;
      default: return <AlertTriangle size={isSmall ? 10 : 14} className="text-slate-200" />;
    }
  };

  return (
    <div className={`flex gap-1 mt-1 flex-wrap ${isSmall ? 'max-w-[120px]' : 'max-w-[180px]'} bg-slate-900/60 p-1 rounded-lg backdrop-blur-sm border border-white/5`}>
      {effects.map((effect, idx) => (
        <div key={`${effect.id}-${idx}`} className="relative group cursor-help z-10">
          <div className={`${isSmall ? 'w-4 h-4' : 'w-6 h-6'} bg-slate-800 rounded border border-slate-600 flex items-center justify-center shadow-sm`}>
             {getIcon(effect.icon)}
          </div>
          {/* Tooltip */}
          <div className="absolute z-[100] hidden group-hover:block pointer-events-none shadow-xl whitespace-normal mb-1 w-40 bg-black/90 text-xs p-2 rounded border border-slate-600 bottom-full left-1/2 -translate-x-1/2">
             <div className="font-bold text-white mb-0.5">{effect.name} ({effect.duration}回合)</div>
             <div className="text-slate-300 leading-tight">{effect.description}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const ProgressBar = ({ current, max, color, label, shield, small = false }: { current: number, max: number, color: string, label?: string, shield?: number, small?: boolean }) => (
  <div className={`w-full bg-slate-900 rounded-full ${small ? 'h-2' : 'h-4'} relative border border-slate-700 overflow-visible shadow-inner`}>
    {/* HP Bar */}
    <div 
      className={`h-full ${color} transition-all duration-500 ease-out rounded-full`} 
      style={{ width: `${Math.min((current / max) * 100, 100)}%` }} 
    />
    {/* Shield Overlay */}
    {shield && shield > 0 && (
       <div 
         className="absolute top-0 left-0 h-full bg-slate-200/50 border-r-2 border-white box-border transition-all duration-300 rounded-l-full"
         style={{ width: `${Math.min(((current + shield) / max) * 100, 100)}%` }}
       />
    )}
    
    {label && !small && (
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-md z-10 pointer-events-none">
        {label} {shield && shield > 0 ? `(+${shield})` : ''}
      </span>
    )}
  </div>
);

const WeaponSlot = ({ weapon, small = false }: { weapon?: Card, small?: boolean }) => (
  <div className={`relative ${small ? 'w-8 h-8' : 'w-14 h-14 md:w-16 md:h-16'} flex-shrink-0 rounded-lg border-2 border-dashed border-slate-700 bg-slate-900/50 flex items-center justify-center group transition-all hover:border-orange-500/50 shadow-inner`}>
    {weapon ? (
      <div className="w-full h-full p-0.5 animate-in zoom-in duration-300">
        <CardComponent card={weapon} variant="EQUIPPED" />
      </div>
    ) : (
      !small && (
        <div className="text-slate-600 text-[8px] text-center flex flex-col items-center select-none">
          <Swords size={16} className="mb-0.5 opacity-30"/>
          <span>武器槽</span>
        </div>
      )
    )}
  </div>
);

const HeroPortrait = ({ player, isCurrent, isTarget, onClick, compact = false, isSelectable, isTaunting }: { player: PlayerState, isCurrent: boolean, isTarget?: boolean, onClick?: () => void, compact?: boolean, isSelectable?: boolean, isTaunting?: boolean }) => {
  const [shake, setShake] = useState(false);

  // Shake effect when HP drops
  const prevHp = useRef(player.hp);
  useEffect(() => {
    if (player.hp < prevHp.current) {
      setShake(true);
      const t = setTimeout(() => setShake(false), 500);
      return () => clearTimeout(t);
    }
    prevHp.current = player.hp;
  }, [player.hp]);

  if (player.isDead) {
     return (
         <div className={`${compact ? 'w-16' : 'w-24'} opacity-50 grayscale flex flex-col items-center`}>
             <div className="bg-slate-800 rounded-full p-4 border-2 border-slate-600">
                 <Skull size={compact ? 20 : 32} className="text-slate-500" />
             </div>
             <span className="text-xs text-red-500 font-bold mt-1">已阵亡</span>
         </div>
     )
  }

  const getFactionColor = () => {
    switch (player.hero.faction) {
      case Faction.WARCRAFT: return 'border-blue-500 bg-blue-950';
      case Faction.STARCRAFT: return 'border-indigo-500 bg-indigo-950';
      case Faction.DIABLO: return 'border-red-500 bg-red-950';
      default: return 'border-slate-500 bg-slate-900';
    }
  };

  const getFactionIcon = () => {
    const size = compact ? 20 : 32;
    switch (player.hero.faction) {
      case Faction.WARCRAFT: return <Shield size={size} className="text-blue-400 opacity-80" />;
      case Faction.STARCRAFT: return <Zap size={size} className="text-indigo-400 opacity-80" />;
      case Faction.DIABLO: return <Flame size={size} className="text-red-400 opacity-80" />;
      default: return null;
    }
  };

  const tooltipClass = player.isAi ? "top-full mt-2" : "bottom-full mb-2";
  const sizeClass = compact ? "w-14 h-14 md:w-16 md:h-16" : "w-20 h-20 md:w-24 md:h-24";

  return (
    <div 
      id={`hero-${player.id}`}
      className={`flex items-center gap-2 transition-all relative
         ${shake ? 'animate-shake' : ''} 
         ${isSelectable ? 'cursor-pointer hover:scale-110 z-50' : ''}
         ${!isSelectable && onClick ? 'opacity-50 grayscale cursor-not-allowed' : ''} 
      `}
      onClick={isSelectable && onClick ? onClick : undefined}
    >
      <div className="relative group">
        {/* Taunt Indicator */}
        {isTaunting && (
             <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-40 bg-orange-600 text-white text-[10px] font-bold px-2 py-0.5 rounded border border-orange-400 shadow-lg animate-bounce">
                 嘲讽!
             </div>
        )}

        {/* Portrait Circle */}
        <div className={`relative ${sizeClass} rounded-full border-4 transition-all duration-300 flex items-center justify-center overflow-hidden
          ${getFactionColor()}
          ${isCurrent ? 'shadow-[0_0_20px_rgba(250,204,21,0.5)] border-yellow-400' : 'border-slate-700'}
          ${isSelectable ? 'ring-4 ring-red-500 ring-offset-2 ring-offset-slate-900 shadow-[0_0_30px_rgba(239,68,68,0.6)]' : ''}
        `}>
          {player.isAi ? <Cpu size={compact ? 24 : 40} className="text-red-500/50" /> : (
            <div className="flex flex-col items-center justify-center">
              {getFactionIcon()}
              {!compact && <span className="text-[8px] font-bold mt-1 text-slate-300 uppercase tracking-wider">{player.hero.faction}</span>}
            </div>
          )}

          <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white text-xs px-2 py-1 rounded-full border border-slate-600 font-bold z-20 shadow-md scale-90">
            LV {player.level}
          </div>

          {/* Target Selection Overlay */}
          {isSelectable && (
              <div className="absolute inset-0 flex items-center justify-center bg-red-500/20 z-10 animate-pulse">
                  <Target size={compact ? 24 : 40} className="text-red-500 drop-shadow-lg" />
              </div>
          )}
          
          {/* Armor Display */}
          {player.armor > 0 && (
            <div className="absolute top-0 -left-2 bg-slate-700 text-slate-200 px-2 py-0.5 rounded-full text-[10px] border border-slate-500 flex items-center gap-1 z-20 shadow-md">
              <Shield size={10} className="text-slate-400" /> 
              {!compact && <span className="font-bold">-{player.armor}</span>}
            </div>
          )}
          
          {/* Shield Display */}
          {player.shield > 0 && (
            <div className="absolute top-8 -left-4 bg-blue-900/90 text-blue-100 px-2 py-0.5 rounded-full text-[10px] border border-blue-500 flex items-center gap-1 z-20 shadow-md">
              <ShieldAlert size={10} className="text-blue-300" /> 
              {!compact && <span className="font-bold">{player.shield}</span>}
            </div>
          )}
        </div>

        {/* AP Display */}
        <div className={`absolute -top-2 -right-4 ${compact ? 'w-8 h-8' : 'w-12 h-12 md:w-14 md:h-14'} bg-blue-600 text-white rounded-full flex items-center justify-center border-2 border-white font-bold shadow-[0_0_15px_rgba(37,99,235,0.8)] z-30 ${isCurrent ? 'animate-pulse' : ''}`}>
             <div className="flex flex-col items-center leading-none">
                {!compact && <span className="text-[8px] opacity-80 font-mono">AP</span>}
                <span className={`${compact ? 'text-sm' : 'text-lg'} drop-shadow-md`}>{player.ap}</span>
             </div>
        </div>
        
        {/* Tooltip */}
        <div className={`absolute ${tooltipClass} left-1/2 -translate-x-1/2 ml-4 w-56 bg-slate-900/95 border border-slate-500 p-2 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50`}>
          <h4 className="text-yellow-400 font-bold border-b border-slate-700 pb-1 mb-1 text-xs">{player.hero.name} - {player.variant.name}</h4>
          <p className="text-[10px] text-white">{player.variant.passiveDescription}</p>
          <div className="mt-1 pt-1 border-t border-white/10 flex justify-between text-[10px] text-slate-400">
              <span>护甲: {player.armor}</span>
              <span>护盾: {player.shield}</span>
          </div>
        </div>
      </div>
      
      {/* Compact Stats Side */}
      <div className="flex flex-col gap-1">
         {!compact && <WeaponSlot weapon={player.equippedWeapon} />}
         <StatusList effects={player.activeEffects} isSmall={compact} />
         {compact && (
             <div className="w-20">
                 <div className="text-[10px] text-red-400 font-bold truncate mb-0.5">{player.hero.name}</div>
                 <ProgressBar current={player.hp} max={player.maxHp} shield={player.shield} color="bg-red-600" small />
             </div>
         )}
      </div>
    </div>
  );
};

const ModeSelect = ({ onSelect }: { onSelect: (mode: GameMode) => void }) => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]">
        <h1 className="text-4xl md:text-6xl font-fantasy text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-600 mb-8 text-center drop-shadow-lg">
          暴雪全明星：枢纽战争
        </h1>
        <p className="text-slate-400 mb-8 font-mono tracking-widest">NEXUS WARS</p>
        
        <h2 className="text-2xl text-white mb-6 border-b border-slate-700 pb-2">选择游戏模式</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
            <button onClick={() => onSelect(GameMode.ONE_VS_ONE)} className="group bg-slate-900/80 hover:bg-blue-900/40 p-8 rounded-xl border-2 border-slate-700 hover:border-blue-400 transition-all flex flex-col items-center transform hover:scale-105">
                <User size={64} className="text-blue-400 mb-4 group-hover:scale-110 transition-transform"/>
                <h3 className="text-2xl font-bold text-white mb-2">1v1 决斗</h3>
                <p className="text-slate-400 text-center text-sm">经典的单挑模式。击败对手即可获胜。</p>
            </button>
            <button onClick={() => onSelect(GameMode.THREE_FFA)} className="group bg-slate-900/80 hover:bg-purple-900/40 p-8 rounded-xl border-2 border-slate-700 hover:border-purple-400 transition-all flex flex-col items-center transform hover:scale-105">
                <Users size={64} className="text-purple-400 mb-4 group-hover:scale-110 transition-transform"/>
                <h3 className="text-2xl font-bold text-white mb-2">3人混战</h3>
                <p className="text-slate-400 text-center text-sm">三足鼎立。最后存活的玩家获胜。</p>
            </button>
            <button onClick={() => onSelect(GameMode.FIVE_FFA)} className="group bg-slate-900/80 hover:bg-orange-900/40 p-8 rounded-xl border-2 border-slate-700 hover:border-orange-400 transition-all flex flex-col items-center transform hover:scale-105">
                <Target size={64} className="text-orange-400 mb-4 group-hover:scale-110 transition-transform"/>
                <h3 className="text-2xl font-bold text-white mb-2">5人乱斗</h3>
                <p className="text-slate-400 text-center text-sm">大逃杀模式。场面极度混乱，活下来就是胜利！</p>
            </button>
        </div>
    </div>
  );
};

const HeroSelect = ({ onSelect }: { onSelect: (p1Selection: {hero: Hero, variant: HeroVariant}) => void }) => {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]">
        <div className="max-w-6xl w-full">
          <h2 className="text-xl text-slate-200 mb-6 text-center border-b border-slate-800 pb-4">
            <span className="bg-slate-800 px-4 py-1 rounded-full border border-slate-600">选择你的英雄</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
            {HEROES.map(hero => (
              <div key={hero.id} className="bg-slate-900/80 p-4 rounded-xl border border-slate-700 hover:border-slate-500 transition-all shadow-lg backdrop-blur-sm flex flex-col">
                <div className={`text-xl font-bold mb-4 text-center border-b border-slate-700 pb-2 flex items-center justify-center gap-2
                  ${hero.faction === Faction.WARCRAFT ? 'text-blue-400' : hero.faction === Faction.DIABLO ? 'text-red-400' : 'text-indigo-400'}`}>
                    {hero.faction === Faction.WARCRAFT ? <Shield size={20}/> : hero.faction === Faction.DIABLO ? <Flame size={20}/> : <Zap size={20}/>}
                    {hero.name}
                </div>
                
                <div className="space-y-3 flex-1">
                  {hero.variants.map(variant => (
                    <button
                      key={variant.id}
                      onClick={() => onSelect({ hero, variant })}
                      className="w-full text-left p-3 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-yellow-500 transition-all group"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-200 group-hover:text-white">{variant.name}</span>
                        <span className="text-xs text-slate-500 bg-slate-900 px-2 py-0.5 rounded">{variant.title}</span>
                      </div>
                      <div className="text-xs text-slate-400 mb-1">
                        <span className="text-green-400 font-bold">HP: {variant.baseHp}</span> • 技能: {variant.skillName} ({variant.skillCost} AP)
                      </div>
                      <div className="text-[10px] text-slate-500 group-hover:text-slate-300 leading-tight">
                        {variant.passiveDescription}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
};

// --- Main Game Component ---

const App = () => {
  const [mode, setMode] = useState<GameMode | null>(null);
  const [p1Selection, setP1Selection] = useState<{hero: Hero, variant: HeroVariant} | null>(null);
  const [game, setGame] = useState<GameState | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);
  
  // Targeting & Interactivity State
  const [pendingCard, setPendingCard] = useState<Card | null>(null); 
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  // Auto-scroll logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [game?.log]);

  // Floating Text Helper
  const addFloatingText = (text: string, color: string, x: number, y: number) => {
      const id = Math.random().toString();
      setFloatingTexts(prev => [...prev, { id, text, color, x, y, life: 60 }]);
      setTimeout(() => {
          setFloatingTexts(prev => prev.filter(ft => ft.id !== id));
      }, 1000);
  };

  // AI Turn Loop with cleanup to prevent race conditions in Strict Mode
  useEffect(() => {
    let ignore = false;

    if (!game || game.isGameOver || game.turnPhase !== 'MAIN') return;
    const pid = game.currentPlayerId;
    if (pid === 'p1') return; // Human turn

    const aiTurn = async () => {
        const ai = game.players[pid];
        if (ai.isDead) {
            if (!ignore) endTurn();
            return;
        }

        await new Promise(r => setTimeout(r, 1000));
        if (ignore) return;

        // Simple AI Logic
        const enemies = Object.values(game.players).filter(p => p.id !== pid && !p.isDead);
        const taunters = enemies.filter(p => p.activeEffects.some(e => e.icon === 'TAUNT'));
        let target = taunters.length > 0 ? taunters[0] : enemies.sort((a,b) => a.hp - b.hp)[0];
        
        if (!target) { 
           if (!ignore) endTurn(); 
           return; 
        }

        // 1. Heal if low
        const healCard = ai.hand.find(c => c.type === CardType.HEAL && c.cost <= ai.ap);
        if (ai.hp < ai.maxHp * 0.5 && healCard) {
          if (!ignore) await executeCardAction(pid, pid, healCard);
          return;
        }

        // 2. Equip
        const equipCard = ai.hand.find(c => c.type === CardType.EQUIP && c.cost <= ai.ap);
        if (equipCard) {
          if (!ignore) await executeCardAction(pid, pid, equipCard);
          return; 
        }

        // 3. Attack
        const attackCard = ai.hand.find(c => (c.type === CardType.DAMAGE || c.type === CardType.ULTIMATE) && c.cost <= ai.ap);
        if (attackCard) {
          if (!ignore) await executeCardAction(pid, target.id, attackCard);
          return;
        }
        
        // 4. Guard or Pass
        if (ai.ap >= 1) {
           if (!ignore) await useGuard(pid);
           return;
        }

        if (!ignore) endTurn();
    };
    
    aiTurn();

    return () => { ignore = true; };
  }, [game]);

  const initGame = (playerHero: Hero, playerVariant: HeroVariant) => {
    if (!mode) return;

    const createPlayer = (id: string, isAi: boolean): PlayerState => {
        const hero = isAi ? HEROES[Math.floor(Math.random() * HEROES.length)] : playerHero;
        const variant = isAi ? hero.variants[Math.floor(Math.random() * hero.variants.length)] : playerVariant;
        return {
            id,
            isAi,
            hero,
            variant,
            hp: variant.baseHp,
            maxHp: variant.baseHp,
            ap: 6,
            maxAp: 6,
            xp: 0,
            level: 1,
            armor: 0,
            shield: 0,
            hand: [],
            deck: GENERATE_DECK(hero.faction),
            discard: [],
            activeEffects: [],
            cardsPlayedThisTurn: 0,
            isDead: false
        };
    };

    const players: {[key:string]: PlayerState} = { 'p1': createPlayer('p1', false) };
    const playerIds = ['p1'];

    let aiCount = 1;
    if (mode === GameMode.THREE_FFA) aiCount = 2;
    if (mode === GameMode.FIVE_FFA) aiCount = 4;

    for(let i=0; i<aiCount; i++) {
        const pid = `p${i+2}`;
        players[pid] = createPlayer(pid, true);
        playerIds.push(pid);
    }

    // Initial Draw (5 Cards)
    Object.values(players).forEach(p => {
        for(let i=0; i<INITIAL_HAND_SIZE; i++) {
            if(p.deck.length > 0) p.hand.push(p.deck.pop()!);
        }
    });

    setGame({
      mode,
      turn: 1,
      playerIds,
      currentPlayerId: 'p1',
      players,
      tableCards: [],
      log: ['游戏开始！', `模式: ${mode === GameMode.ONE_VS_ONE ? '1v1' : mode === GameMode.THREE_FFA ? '3人混战' : '5人乱斗'}`],
      winner: null,
      isGameOver: false,
      turnPhase: 'MAIN'
    });
    setGameStarted(true);
  };

  const addLog = (msg: string) => {
    setGame(prev => prev ? ({ ...prev, log: [...prev.log, msg] }) : null);
  };

  // Pure helper function (Side effect removed)
  const tickEffects = (player: PlayerState): { player: PlayerState, logMsg: string } => {
    const newEffects: ActiveEffect[] = [];
    let currentHp = player.hp;
    let logMsg = '';

    player.activeEffects.forEach(effect => {
      if (effect.icon === 'POISON' || effect.icon === 'BURN') {
        const dmg = effect.value || 2;
        currentHp -= dmg;
        logMsg += `${player.hero.name} 受到 ${effect.name} 伤害 ${dmg} 点。`;
      }
      
      if (effect.duration > 1) {
        newEffects.push({ ...effect, duration: effect.duration - 1 });
      } else {
        logMsg += `${player.hero.name} 的 [${effect.name}] 效果结束了。`;
      }
    });

    return { player: { ...player, hp: currentHp, activeEffects: newEffects }, logMsg };
  };

  const endTurn = () => {
    if (!game) return;
    
    const cleanTableGame = { ...game, tableCards: [] };
    
    let nextIndex = game.playerIds.indexOf(game.currentPlayerId) + 1;
    if (nextIndex >= game.playerIds.length) nextIndex = 0;
    
    let loops = 0;
    while(game.players[game.playerIds[nextIndex]].isDead && loops < game.playerIds.length) {
        nextIndex++;
        if (nextIndex >= game.playerIds.length) nextIndex = 0;
        loops++;
    }

    const nextPlayerId = game.playerIds[nextIndex];
    const nextTurnNum = nextPlayerId === 'p1' ? game.turn + 1 : game.turn;

    setGame({
      ...cleanTableGame,
      currentPlayerId: nextPlayerId,
      turn: nextTurnNum,
      turnPhase: 'START'
    });
    
    // Asynchronous start turn logic (Reset AP, Draw Cards)
    setTimeout(() => {
       setGame(prev => {
         if(!prev) return null;
         const pid = prev.currentPlayerId;
         
         const prevPlayer = prev.players[pid];
         
         // 1. Reset AP
         let player = { 
             ...prevPlayer,
             hand: [...prevPlayer.hand],
             deck: [...prevPlayer.deck],
             discard: [...prevPlayer.discard],
             ap: prevPlayer.maxAp,
             cardsPlayedThisTurn: 0
         };
         
         // 2. Draw 2 Cards
         for(let i=0; i<2; i++) {
             if (player.deck.length === 0 && player.discard.length > 0) {
                 player.deck = player.discard.sort(() => Math.random() - 0.5);
                 player.discard = [];
             }
             if (player.hand.length < MAX_HAND_SIZE && player.deck.length > 0) {
                 player.hand.push(player.deck.pop()!);
             }
         }
         
         // 3. Tick Effects
         const { player: tickedPlayer, logMsg } = tickEffects(player);
         player = tickedPlayer;
         
         return {
             ...prev,
             players: { ...prev.players, [pid]: player },
             log: logMsg ? [...prev.log, logMsg] : prev.log,
             turnPhase: 'MAIN'
         };
       });
    }, 100);
  };

  const executeCardAction = async (sourceId: string, targetId: string, card: Card) => {
      if (!game) return;
      const player = game.players[sourceId];
      
      if (player.ap < card.cost) {
          if (sourceId === 'p1') addLog("法力值不足！");
          return;
      }

      // 1. Pay Cost
      const newHand = player.hand.filter(c => c.uniqueId !== card.uniqueId);
      setGame(prev => prev ? ({
          ...prev,
          players: { ...prev.players, [sourceId]: { ...prev.players[sourceId], ap: prev.players[sourceId].ap - card.cost, hand: newHand } }
      }) : null);
      
      if (card.type === CardType.DAMAGE || card.type === CardType.ULTIMATE) {
          if (player.variant.id === 'sylvanas_warchief') {
               addLog(`${player.hero.name} 被动触发：攻击力提升！`);
               const buff: Omit<ActiveEffect, 'id'> = { name: '大酋长之怒', description: '攻击力+1', icon: 'STRENGTH', duration: 1, value: 1 };
               applyEffect(sourceId, buff);
          }
      }

      // 2. Visual: Table or Equip
      if (card.type === CardType.EQUIP) {
          addLog(`${player.hero.name} 装备了 [${card.name}]`);
          addFloatingText("Equip!", "yellow", 10, 80);
          setGame(prev => prev ? ({
              ...prev,
              players: { ...prev.players, [sourceId]: { ...prev.players[sourceId], equippedWeapon: card } }
          }) : null);
      } else {
          const tableCard: TableCard = { ...card, ownerId: sourceId, rotation: (Math.random() * 10) - 5 };
          setGame(prev => prev ? ({
              ...prev,
              tableCards: [...prev.tableCards, tableCard]
          }) : null);
          
          if (card.type === CardType.DAMAGE || card.type === CardType.ULTIMATE) {
              const projId = Math.random().toString();
              setProjectiles(prev => [...prev, { id: projId, startId: sourceId, endId: targetId, type: 'ATTACK' }]);
              setTimeout(() => setProjectiles(prev => prev.filter(p => p.id !== projId)), 800);
          }
          
          await new Promise(r => setTimeout(r, 1000));
      }

      // 3. Logic
      resolveCardEffect(sourceId, targetId, card);

      // 4. Discard
      if (card.type !== CardType.EQUIP) {
          setGame(prev => prev ? ({
              ...prev,
              players: { ...prev.players, [sourceId]: { ...prev.players[sourceId], discard: [...prev.players[sourceId].discard, card] } }
          }) : null);
      }
  };

  const resolveCardEffect = (sourceId: string, targetId: string, card: Card) => {
      switch (card.type) {
        case CardType.DAMAGE:
        case CardType.ULTIMATE:
          handleDealDamage(sourceId, targetId, card.value, card.hits || 1);
          if (card.applyEffect) {
             applyEffect(targetId, card.applyEffect);
          }
          break;
        case CardType.HEAL:
          const healTarget = card.type === CardType.HEAL ? sourceId : targetId;
          setGame(prev => {
              if (!prev) return null;
              const p = prev.players[healTarget];
              const amount = card.value;
              const newHp = Math.min(p.hp + amount, p.maxHp);
              return { ...prev, players: { ...prev.players, [healTarget]: { ...p, hp: newHp } } };
          });
          addLog(`${game?.players[healTarget].hero.name} 恢复 ${card.value}`);
          addFloatingText(`+${card.value}`, "green", 50, 50);
          break;
        case CardType.DEFENSE:
           setGame(prev => {
               if(!prev) return null;
               const p = prev.players[sourceId];
               if (card.defenseType === 'ARMOR') {
                   return { ...prev, players: { ...prev.players, [sourceId]: { ...p, armor: p.armor + card.value } } };
               } else {
                   return { ...prev, players: { ...prev.players, [sourceId]: { ...p, shield: p.shield + card.value } } };
               }
           });
           if(card.applyEffect) applyEffect(sourceId, card.applyEffect);
           break;
        case CardType.EFFECT:
            if (card.applyEffect) {
                const isHarmful = ['POISON', 'BURN', 'FREEZE', 'STUN', 'SILENCE', 'TAUNT', 'TARGET'].includes(card.applyEffect.icon);
                const t = isHarmful ? targetId : sourceId;
                applyEffect(t, card.applyEffect);
            }
            if (card.description.includes("抽")) {
                 setGame(prev => {
                   if(!prev) return null;
                   const p = prev.players[sourceId];
                   // Safe copy logic for drawing 1 card
                   let deck = [...p.deck];
                   let hand = [...p.hand];
                   if (deck.length > 0) {
                       const c = deck.pop()!;
                       hand.push(c);
                       return { ...prev, players: { ...prev.players, [sourceId]: { ...p, hand, deck } } };
                   }
                   return prev;
               });
            }
            break;
      }
  };

  const applyEffect = (pid: string, effect: Omit<ActiveEffect, 'id'>) => {
      setGame(prev => {
          if(!prev) return null;
          const p = prev.players[pid];
          const newEffect = { ...effect, id: Math.random().toString() };
          return {
              ...prev,
              players: { ...prev.players, [pid]: { ...p, activeEffects: [...p.activeEffects, newEffect] } }
          };
      });
      addLog(`${game?.players[pid].hero.name} 获得 [${effect.name}]`);
  };

  const handleDealDamage = (sourceId: string, targetId: string, baseDmg: number, hits: number) => {
    setGame(prev => {
      if (!prev) return null;
      const source = prev.players[sourceId];
      const target = prev.players[targetId];

      const weaponBonus = source.equippedWeapon ? source.equippedWeapon.value : 0;
      const strengthBuff = source.activeEffects.filter(e => e.icon === 'STRENGTH').reduce((acc, curr) => acc + (curr.value || 0), 0);
      const weakDebuff = source.activeEffects.find(e => e.name === '虚弱') ? 0.5 : 1;
      
      let damagePerHit = (baseDmg + weaponBonus + strengthBuff) * weakDebuff;
      damagePerHit = Math.max(1, damagePerHit - target.armor);
      
      let totalDamage = 0;
      let remainingShield = target.shield;
      
      for(let i=0; i<hits; i++) {
          if (remainingShield > 0) {
              if (remainingShield >= damagePerHit) {
                  remainingShield -= damagePerHit;
              } else {
                  const bleed = damagePerHit - remainingShield;
                  remainingShield = 0;
                  totalDamage += bleed;
              }
          } else {
              totalDamage += damagePerHit;
          }
      }

      totalDamage = Math.floor(totalDamage);
      let newHp = target.hp - totalDamage;
      addLog(`${source.hero.name} 对 ${target.hero.name} 造成 ${totalDamage} 伤害!`);
      
      // XP Logic
      let newXp = source.xp + totalDamage;
      let newLevel = source.level;
      let newMaxHp = source.maxHp;
      let newHand = source.hand;
      
      if (newLevel < MAX_LEVEL) {
          let xpNeeded = GET_NEXT_LEVEL_XP(newLevel);
          while (newXp >= xpNeeded && newLevel < MAX_LEVEL) {
              newXp -= xpNeeded;
              newLevel++;
              newMaxHp += 5;
              newHp += 5; 
              addLog(`${source.hero.name} 升级!`);
              xpNeeded = GET_NEXT_LEVEL_XP(newLevel);
          }
      } else if (newXp >= 50) {
          newXp -= 50;
          const ult = ULTIMATE_CARDS[source.hero.faction];
          if (newHand.length < MAX_HAND_SIZE) {
               newHand = [...newHand, { ...ult, id: `U${Date.now()}`, uniqueId: `U${Math.random()}` } as Card];
               addLog("巅峰奖励!");
          }
      }

      let winner = prev.winner;
      let isGameOver = prev.isGameOver;
      let isDead = target.isDead;

      if (newHp <= 0) {
          newHp = 0;
          isDead = true;
          addLog(`${target.hero.name} 阵亡!`);
          
          // Check Win
          if (prev.mode === GameMode.ONE_VS_ONE) {
              if (targetId === 'p1') winner = 'p2';
              else winner = 'p1';
              isGameOver = true;
          } else {
              // FFA: Check if only 1 left
              const alive = Object.values(prev.players).filter(p => p.id !== targetId && !p.isDead);
              if (alive.length === 1) {
                  winner = alive[0].id;
                  isGameOver = true;
              }
          }
      }

      return {
        ...prev,
        winner,
        isGameOver,
        players: {
          ...prev.players,
          [sourceId]: { ...source, xp: newXp, level: newLevel, maxHp: newMaxHp, hand: newHand },
          [targetId]: { ...target, hp: newHp, shield: remainingShield, isDead }
        }
      };
    });
  };
  
  const useGuard = async (pid: string) => {
      if (!game) return;
      const p = game.players[pid];
      if (p.ap < 1) return;

      setGame(prev => prev ? ({ ...prev, players: { ...prev.players, [pid]: { ...p, ap: p.ap - 1 } } }) : null);
      addLog(`${p.hero.name} 防御。`);
      await new Promise(r => setTimeout(r, 500));
      setGame(prev => prev ? ({ ...prev, players: { ...prev.players, [pid]: { ...prev.players[pid], shield: prev.players[pid].shield + 8 } } }) : null);
  };
  
  const useSkill = async (pid: string) => {
      if (!game) return;
      const p = game.players[pid];
      if (p.ap < p.variant.skillCost) return;
      
      setGame(prev => prev ? ({ ...prev, players: { ...prev.players, [pid]: { ...p, ap: p.ap - p.variant.skillCost } } }) : null);
      addLog(`${p.hero.name} 使用技能!`);
      await new Promise(r => setTimeout(r, 500));
      
      const enemies = Object.values(game.players).filter(pl => pl.id !== pid && !pl.isDead);
      if (enemies.length > 0) {
          handleDealDamage(pid, enemies[0].id, 10, 1);
      }
  };

  const handleCardClick = (card: Card) => {
      if (game?.currentPlayerId !== 'p1') return;
      if (game.players['p1'].ap < card.cost) return;
      
      if (card.type === CardType.DEFENSE || card.type === CardType.EQUIP || card.type === CardType.HEAL) {
          executeCardAction('p1', 'p1', card);
      } else {
          setPendingCard(card);
      }
  };
  
  const handleTargetClick = (targetId: string) => {
      if (!pendingCard || !game) return;
      
      const enemies = Object.values(game.players).filter(p => p.id !== 'p1' && !p.isDead);
      const taunters = enemies.filter(p => p.activeEffects.some(e => e.icon === 'TAUNT'));
      
      if (taunters.length > 0) {
          const isTargetTaunting = taunters.some(t => t.id === targetId);
          if (!isTargetTaunting) {
              addLog("必须攻击具有嘲讽的敌人！");
              return;
          }
      }
      
      executeCardAction('p1', targetId, pendingCard);
      setPendingCard(null);
  };

  if (!gameStarted || !mode) {
      if (!mode) return <ModeSelect onSelect={setMode} />;
      return <HeroSelect onSelect={(sel) => { setP1Selection(sel); initGame(sel.hero, sel.variant); }} />;
  }
  if (!game) return <div>Loading...</div>;

  const p1 = game.players['p1'];
  const opponents = game.playerIds.filter(id => id !== 'p1').map(id => game.players[id]);

  return (
    <div className="h-screen w-screen bg-slate-950 flex flex-col overflow-hidden relative select-none">
       <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black opacity-80" />
       
       {/* Projectiles Layer */}
       {projectiles.map(p => {
           return <div key={p.id} className="absolute inset-0 pointer-events-none flex items-center justify-center z-[100]">
               <div className="w-4 h-4 bg-yellow-400 rounded-full animate-ping" />
           </div>
       })}

       {/* Opponents Area */}
       <div className="h-1/4 w-full p-4 flex items-start justify-center gap-4 relative z-10 bg-gradient-to-b from-black/60 to-transparent">
           {opponents.map(opp => {
               const isTaunting = opp.activeEffects.some(e => e.icon === 'TAUNT');
               const isSelectable = !!pendingCard && !opp.isDead && (!isTaunting || (opp.activeEffects.some(e => e.icon === 'TAUNT')));
               
               return (
                   <div key={opp.id} className="flex flex-col items-center">
                       <HeroPortrait 
                         player={opp} 
                         isCurrent={game.currentPlayerId === opp.id} 
                         compact={opponents.length > 1}
                         isSelectable={isSelectable}
                         isTaunting={isTaunting}
                         onClick={() => handleTargetClick(opp.id)}
                       />
                       <div className="mt-1 w-20">
                          <ProgressBar current={opp.hp} max={opp.maxHp} shield={opp.shield} color="bg-red-600" small={true} />
                       </div>
                   </div>
               );
           })}
       </div>

       {/* Table */}
       <div className="flex-1 w-full relative flex items-center justify-center">
          {game.tableCards.map((card, index) => (
              <div key={`${card.uniqueId}_table`} className="absolute transition-all duration-500" style={{ 
                  left: `calc(50% + ${(index - (game.tableCards.length-1)/2)*40}px)`,
                  transform: `rotate(${card.rotation}deg) scale(1.1)`,
                  zIndex: index
              }}>
                  <CardComponent card={card} variant="TABLE" />
              </div>
          ))}
          {game.isGameOver && (
             <div className="absolute z-[200] bg-black/90 p-8 rounded-xl border-2 border-yellow-400 flex flex-col items-center animate-in zoom-in duration-500">
                 <h1 className="text-4xl text-yellow-400 font-bold mb-4">{game.winner === 'p1' ? '胜利!' : '失败!'}</h1>
                 <button onClick={() => setGameStarted(false)} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded text-white font-bold shadow-lg transition-transform hover:scale-105">再来一局</button>
             </div>
          )}
       </div>

       {/* Logs */}
       <div className="absolute left-4 top-1/3 bottom-1/3 w-64 pointer-events-none z-0 hidden md:flex flex-col justify-end mask-image-gradient">
        <div className="bg-black/40 p-4 rounded-lg text-xs text-slate-300 space-y-1 h-full overflow-y-auto custom-scrollbar pointer-events-auto min-h-0">
          {game.log.map((l, i) => (
            <div key={i} className="border-b border-white/5 pb-1 last:border-0">{l}</div>
          ))}
          <div ref={logEndRef} />
        </div>
      </div>

       {/* Player Area */}
       <div className="h-1/3 w-full bg-gradient-to-t from-black/90 via-slate-900/90 to-transparent p-4 flex flex-col justify-end relative z-20">
           <div className="flex items-center justify-between px-4 mb-2">
               <div className="flex items-center gap-4">
                   <HeroPortrait player={p1} isCurrent={game.currentPlayerId === 'p1'} />
                   <div className="w-48">
                       <ProgressBar current={p1.hp} max={p1.maxHp} shield={p1.shield} color="bg-green-600" label={`${p1.hp}/${p1.maxHp}`} />
                       <div className="text-[10px] text-purple-300 mt-1">Level {p1.level} | XP: {p1.xp}</div>
                   </div>
               </div>
               <div className="flex gap-2">
                   {pendingCard && (
                       <div className="animate-bounce text-yellow-400 font-bold mr-4 flex items-center">
                           <Target className="mr-2" /> 请选择目标... (点击敌人头像)
                       </div>
                   )}
                   <button onClick={() => useGuard('p1')} disabled={p1.ap < 1 || game.currentPlayerId !== 'p1'} className="w-12 h-12 rounded-full bg-slate-700 border border-slate-500 flex items-center justify-center hover:bg-slate-600 disabled:opacity-50 transition-transform hover:scale-105" title="防御 (1 AP)">
                       <Shield size={20} />
                   </button>
                   <button onClick={() => useSkill('p1')} disabled={p1.ap < p1.variant.skillCost || game.currentPlayerId !== 'p1'} className="w-16 h-16 rounded-full bg-blue-900/50 border-2 border-blue-500 flex items-center justify-center hover:bg-blue-800 disabled:opacity-50 transition-transform hover:scale-105" title={`技能: ${p1.variant.skillName} (${p1.variant.skillCost} AP)`}>
                       <span className="text-xs font-bold">技能</span>
                   </button>
                   <button onClick={endTurn} disabled={game.currentPlayerId !== 'p1'} className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded font-bold disabled:opacity-50 shadow-lg transition-transform hover:scale-105">结束回合</button>
               </div>
           </div>

           <div className="flex-1 flex items-end justify-center gap-[-40px] overflow-visible px-10 pb-2">
               {p1.hand.map((card, idx) => (
                   <div key={card.uniqueId} className={`transition-all hover:-translate-y-10 hover:z-50 -ml-8 ${pendingCard?.uniqueId === card.uniqueId ? 'ring-4 ring-yellow-400 -translate-y-10 z-50' : ''}`} style={{ zIndex: idx }}>
                       <CardComponent 
                         card={card} 
                         isPlayable={game.currentPlayerId === 'p1' && p1.ap >= card.cost}
                         onClick={() => handleCardClick(card)}
                       />
                   </div>
               ))}
           </div>
       </div>
    </div>
  );
};

export default App;