
import { Card, CardRarity, CardType, Faction, Hero, MAX_LEVEL, ActiveEffect } from './types';

// --- 经验值曲线公式 (XP Curve) ---
export const GET_NEXT_LEVEL_XP = (level: number): number => {
  if (level >= MAX_LEVEL) return 50; // 满级后的巅峰等级固定需求
  // 阶梯式公式: 基础 6 + (等级 * 4)
  return 6 + (level * 4);
};

// --- 效果辅助生成器 ---
export const CREATE_EFFECT = (type: string, duration: number, val?: number): Omit<ActiveEffect, 'id'> => {
  switch(type) {
    case 'FREEZE': return { name: '冻结', description: '无法行动', icon: 'FREEZE', duration };
    case 'POISON': return { name: '中毒', description: `每回合受到 ${val} 点伤害`, icon: 'POISON', duration, value: val };
    case 'STEALTH': return { name: '潜行', description: '无法被指定目标，闪避率 50%', icon: 'STEALTH', duration };
    case 'STUN': return { name: '眩晕', description: '无法打出攻击卡', icon: 'STUN', duration };
    case 'SILENCE': return { name: '沉默', description: '装备和被动失效', icon: 'SILENCE', duration };
    case 'BURN': return { name: '燃烧', description: `每回合受到 ${val} 点伤害`, icon: 'BURN', duration, value: val };
    case 'STRENGTH': return { name: '强化', description: `造成的伤害 +${val}`, icon: 'STRENGTH', duration, value: val };
    case 'TAUNT': return { name: '嘲讽', description: '敌人必须优先攻击此目标', icon: 'TAUNT', duration };
    default: return { name: '未知', description: '', icon: 'SHIELD', duration };
  }
};

// --- 英雄与变体 (Heroes & Variants) ---
// HP Range: 60 (Glass Cannon) to 110 (Tank)

export const HEROES: Hero[] = [
  // ================= WARCRAFT =================
  {
    id: 'thrall',
    name: '萨尔',
    faction: Faction.WARCRAFT,
    variants: [
      {
        id: 'thrall_warchief',
        name: '部落大酋长',
        title: '艾泽拉斯的救世主',
        baseHp: 85,
        passiveDescription: '被动：每打出伤害卡，本回合攻击力+1。',
        skillName: '闪电链',
        skillCost: 2,
        skillDescription: '造成 3 次 4 点伤害（多段）。若本回合打出过牌，伤害+1。',
        skillHits: 3
      },
      {
        id: 'thrall_shaman',
        name: '世界萨满',
        title: '大地之环',
        baseHp: 90,
        passiveDescription: '被动：回合结束时，剩余 AP 转化为等量护甲(DR)。',
        skillName: '大地之盾',
        skillCost: 2,
        skillDescription: '获得 30 点护盾(Temp HP)，并清除负面效果。',
      },
      {
        id: 'thrall_gladiator',
        name: '角斗士',
        title: '无依无靠',
        baseHp: 75,
        passiveDescription: '被动：装备武器时，伤害永久 +3。',
        skillName: '风怒',
        skillCost: 1,
        skillDescription: '获得【强化】状态：本回合你的攻击段数 +1。',
      }
    ]
  },
  {
    id: 'jaina',
    name: '吉安娜',
    faction: Faction.WARCRAFT,
    variants: [
      {
        id: 'jaina_archmage',
        name: '肯瑞托领袖',
        title: '大法师',
        baseHp: 70,
        passiveDescription: '被动：法术伤害增加 (LV * 0.5)。',
        skillName: '寒冰箭',
        skillCost: 2,
        skillDescription: '造成 (LV+8) 点单发伤害，并【冻结】敌人 1 回合。',
        skillHits: 1
      },
      {
        id: 'jaina_dreadlord',
        name: '恐惧魔王',
        title: '塞拉摩的复仇',
        baseHp: 65,
        passiveDescription: '被动：每造成 15 点伤害，抽一张牌。',
        skillName: '奥术飞弹',
        skillCost: 1,
        skillDescription: '造成 5 次 3 点伤害（极速刷XP，但被护甲克制）。',
        skillHits: 5
      },
      {
        id: 'jaina_lich',
        name: '冰霜女巫',
        title: '凛冬将至',
        baseHp: 80,
        passiveDescription: '被动：你的伤害卡带有【吸血】效果。',
        skillName: '召唤水元素',
        skillCost: 3,
        skillDescription: '获得 20 点护盾，并造成 8 点伤害【冻结】敌人。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'illidan',
    name: '伊利丹',
    faction: Faction.WARCRAFT,
    variants: [
      {
        id: 'illidan_dh',
        name: '恶魔猎手',
        title: '背叛者',
        baseHp: 75,
        passiveDescription: '被动：每次攻击后，下张卡费用 -1。',
        skillName: '法力燃烧',
        skillCost: 0,
        skillDescription: '自损 5 血，对敌方造成 12 点单发伤害。',
        skillHits: 1
      },
      {
        id: 'illidan_meta',
        name: '恶魔形态',
        title: '黑暗神殿之主',
        baseHp: 95,
        passiveDescription: '被动：无法被治疗，但最大生命值 +20。',
        skillName: '混乱打击',
        skillCost: 2,
        skillDescription: '造成 (LV + 10) 点混乱伤害（无视护盾）。',
        skillHits: 1
      },
      {
        id: 'illidan_light',
        name: '光铸者',
        title: '预言之子',
        baseHp: 80,
        passiveDescription: '被动：免疫致死伤害一次（锁血1点）。',
        skillName: '眼棱',
        skillCost: 3,
        skillDescription: '造成 6 次 (LV * 0.5) 伤害，必定命中。',
        skillHits: 6
      }
    ]
  },
  {
    id: 'arthas',
    name: '阿尔萨斯',
    faction: Faction.WARCRAFT,
    variants: [
      {
        id: 'arthas_paladin',
        name: '白银之手',
        title: '洛丹伦王子',
        baseHp: 100,
        passiveDescription: '被动：回合开始时恢复 5 点生命。',
        skillName: '圣光术',
        skillCost: 2,
        skillDescription: '恢复 15 点生命值。',
      },
      {
        id: 'arthas_dk',
        name: '死亡骑士',
        title: '弑父者',
        baseHp: 95,
        passiveDescription: '被动：击杀/升级时，恢复 10 点生命。',
        skillName: '死亡缠绕',
        skillCost: 1,
        skillDescription: '造成 10 点伤害，或恢复自身 10 点生命。',
        skillHits: 1
      },
      {
        id: 'arthas_lichking',
        name: '巫妖王',
        title: '天灾军团之主',
        baseHp: 110,
        passiveDescription: '被动：常驻 2 点护甲(DR)，但每回合扣除 2 点生命上限。',
        skillName: '凛风冲击',
        skillCost: 3,
        skillDescription: '造成 12 点伤害并【冻结】敌人。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'sylvanas',
    name: '希尔瓦娜斯',
    faction: Faction.WARCRAFT,
    variants: [
      {
        id: 'sylvanas_ranger',
        name: '游侠将军',
        title: '奎尔萨拉斯护卫',
        baseHp: 65,
        passiveDescription: '被动：满血时，伤害 +5。',
        skillName: '黑蚀箭',
        skillCost: 1,
        skillDescription: '造成 8 点伤害并【沉默】敌人 2 回合。',
        skillHits: 1
      },
      {
        id: 'sylvanas_banshee',
        name: '女妖之王',
        title: '被遗忘者领袖',
        baseHp: 70,
        passiveDescription: '被动：死后可复活一次，拥有 20 点生命。',
        skillName: '精神控制',
        skillCost: 3,
        skillDescription: '偷取对手一张手牌并立即打出。',
      },
      {
        id: 'sylvanas_warchief',
        name: '大酋长',
        title: '为了部落',
        baseHp: 75,
        passiveDescription: '被动：每打出一张伤害卡，本回合攻击力+1。',
        skillName: '凋零射击',
        skillCost: 2,
        skillDescription: '造成 5 次 (LV) 点伤害（极强多段）。',
        skillHits: 5
      }
    ]
  },
  {
    id: 'malfurion',
    name: '玛法里奥',
    faction: Faction.WARCRAFT,
    variants: [
      {
        id: 'malf_druid',
        name: '大德鲁伊',
        title: '翡翠梦境',
        baseHp: 85,
        passiveDescription: '被动：每回合抉择：回5血或造成5伤。',
        skillName: '纠缠根须',
        skillCost: 2,
        skillDescription: '造成 8 点伤害并【眩晕】对手 1 回合。',
        skillHits: 1
      },
      {
        id: 'malf_storm',
        name: '风暴之怒',
        title: '海加尔山守护者',
        baseHp: 80,
        passiveDescription: '被动：法术连击造成的伤害 +3。',
        skillName: '月火术',
        skillCost: 0,
        skillDescription: '造成 4 点伤害。',
        skillHits: 1
      },
      {
        id: 'malf_bear',
        name: '巨熊形态',
        title: '前排坦克',
        baseHp: 105,
        passiveDescription: '被动：受到伤害减少 2 点（护甲DR）。',
        skillName: '狂暴恢复',
        skillCost: 2,
        skillDescription: '将当前 AP 转化为 5 倍的生命值恢复。',
      }
    ]
  },
  {
    id: 'varian',
    name: '瓦里安',
    faction: Faction.WARCRAFT,
    variants: [
      {
        id: 'varian_king',
        name: '暴风城国王',
        title: '联盟至高王',
        baseHp: 95,
        passiveDescription: '被动：每受到一次攻击，攻击力暂时 +2。',
        skillName: '英勇飞跃',
        skillCost: 2,
        skillDescription: '造成 12 点伤害并获得 10 点护盾。',
        skillHits: 1
      },
      {
        id: 'varian_logosh',
        name: '洛戈什',
        title: '幽灵之狼',
        baseHp: 80,
        passiveDescription: '被动：双持武器（可以装备两张武器卡）。',
        skillName: '巨人打击',
        skillCost: 2,
        skillDescription: '造成 15 点单发伤害，使敌人下回合【易伤】（受伤害+3）。',
        skillHits: 1
      },
      {
        id: 'varian_colossus',
        name: '巨像粉碎',
        title: '武器大师',
        baseHp: 85,
        passiveDescription: '被动：武器耐久度无限。',
        skillName: '复仇',
        skillCost: 1,
        skillDescription: '对所有敌人造成 (武器攻击力) 的伤害。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'guldan',
    name: '古尔丹',
    faction: Faction.WARCRAFT,
    variants: [
      {
        id: 'guldan_warlock',
        name: '黑暗化身',
        title: '兽人术士',
        baseHp: 70,
        passiveDescription: '被动：每回合扣 3 血，抽 1 张牌。',
        skillName: '吸取生命',
        skillCost: 2,
        skillDescription: '造成 8 点伤害，恢复 8 点生命。',
        skillHits: 1
      },
      {
        id: 'guldan_fel',
        name: '邪能之主',
        title: '燃烧军团',
        baseHp: 75,
        passiveDescription: '被动：你的法术消耗生命值而非 AP。',
        skillName: '混乱之箭',
        skillCost: 0,
        skillDescription: '消耗 8 血，造成 25 点伤害。',
        skillHits: 1
      },
      {
        id: 'guldan_shadow',
        name: '暗影议会',
        title: '幕后黑手',
        baseHp: 65,
        passiveDescription: '被动：每打出一张牌，对手随机弃一张牌（每回合限1次）。',
        skillName: '恐惧术',
        skillCost: 2,
        skillDescription: '使对手【眩晕】1 回合。',
      }
    ]
  },
  {
    id: 'tyrande',
    name: '泰兰德',
    faction: Faction.WARCRAFT,
    variants: [
      {
        id: 'tyrande_priest',
        name: '高阶女祭司',
        title: '艾露恩之光',
        baseHp: 75,
        passiveDescription: '被动：所有治疗效果 +5。',
        skillName: '快速治疗',
        skillCost: 1,
        skillDescription: '恢复 12 点生命。',
      },
      {
        id: 'tyrande_sentinel',
        name: '哨兵将军',
        title: '女猎手',
        baseHp: 78,
        passiveDescription: '被动：精准 - 造成的伤害无法被闪避或格挡。',
        skillName: '猎人印记',
        skillCost: 1,
        skillDescription: '标记敌人，使其获得【易伤】（受伤害+2）。',
      },
      {
        id: 'tyrande_night',
        name: '夜之战士',
        title: '复仇化身',
        baseHp: 80,
        passiveDescription: '被动：生命值越低，攻击力越高。',
        skillName: '星落',
        skillCost: 3,
        skillDescription: '造成 10 次 (LV/2) 点全屏伤害（极强AOE）。',
        skillHits: 10
      }
    ]
  },

  // ================= STARCRAFT =================
  {
    id: 'raynor',
    name: '雷诺',
    faction: Faction.STARCRAFT,
    variants: [
      {
        id: 'raynor_commander',
        name: '游骑兵',
        title: '反抗军领袖',
        baseHp: 85,
        passiveDescription: '被动：手牌费用随机 -1。',
        skillName: '穿甲弹',
        skillCost: 1,
        skillDescription: '造成 (LV+5) 单发伤害。若有护盾/护甲则翻倍。',
        skillHits: 1
      },
      {
        id: 'raynor_infected',
        name: '被感染者',
        title: '平行宇宙',
        baseHp: 95,
        passiveDescription: '被动：回合结束自损 5 血，对敌方造成 8 毒伤。',
        skillName: '生化枪',
        skillCost: 1,
        skillDescription: '造成 10 伤害或恢复 10 生命。',
        skillHits: 1
      },
      {
        id: 'raynor_marshall',
        name: '联邦警长',
        title: '老练枪手',
        baseHp: 80,
        passiveDescription: '被动：射程无限（无视嘲讽/反伤）。',
        skillName: '蜘蛛雷',
        skillCost: 2,
        skillDescription: '放置地雷：对手下张攻击卡对自己造成 15 点伤害。',
      }
    ]
  },
  {
    id: 'kerrigan',
    name: '凯瑞甘',
    faction: Faction.STARCRAFT,
    variants: [
      {
        id: 'kerrigan_queen',
        name: '刀锋女王',
        title: '虫群之心',
        baseHp: 75,
        passiveDescription: '被动：受伤后，下回合伤害 +5。',
        skillName: '灵能穿刺',
        skillCost: 2,
        skillDescription: '造成 3 次 (LV) 伤害并【眩晕】。',
        skillHits: 3
      },
      {
        id: 'kerrigan_ghost',
        name: '幽灵特工',
        title: '萨拉星系',
        baseHp: 68,
        passiveDescription: '被动：每回合获得 30% 闪避。',
        skillName: '狙击',
        skillCost: 3,
        skillDescription: '造成 35 点致命单发伤害。',
        skillHits: 1
      },
      {
        id: 'kerrigan_xel',
        name: '萨尔纳加',
        title: '飞升者',
        baseHp: 100,
        passiveDescription: '被动：可以使用所有阵营的卡牌。',
        skillName: '天神光束',
        skillCost: 3,
        skillDescription: '造成 (LV*3) 点纯粹伤害（无视护甲）。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'artanis',
    name: '阿塔尼斯',
    faction: Faction.STARCRAFT,
    variants: [
      {
        id: 'artanis_hierarch',
        name: '大主教',
        title: '达拉姆',
        baseHp: 95,
        passiveDescription: '被动：受到致死伤害时，获得 20 点护盾(1次)。',
        skillName: '双刀连击',
        skillCost: 1,
        skillDescription: '造成两次 (LV+2) 伤害。',
        skillHits: 2
      },
      {
        id: 'artanis_zealot',
        name: '狂热者',
        title: '艾尔之刃',
        baseHp: 85,
        passiveDescription: '被动：护盾存在时，伤害 +4。',
        skillName: '冲锋',
        skillCost: 1,
        skillDescription: '造成 12 伤害，下张近战卡费用-1。',
        skillHits: 1
      },
      {
        id: 'artanis_dragoon',
        name: '龙骑士',
        title: '不朽者',
        baseHp: 105,
        passiveDescription: '被动：基础护甲 +2 (DR)，但无法闪避。',
        skillName: '相位干扰',
        skillCost: 2,
        skillDescription: '造成 20 伤害对护盾加倍。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'zeratul',
    name: '泽拉图',
    faction: Faction.STARCRAFT,
    variants: [
      {
        id: 'zeratul_dt',
        name: '黑暗圣堂',
        title: '虚空行者',
        baseHp: 65,
        passiveDescription: '被动：每2回合获得一次【潜行】(无法被指定)。',
        skillName: '顺劈斩',
        skillCost: 2,
        skillDescription: '造成 2 次 8 点伤害。',
        skillHits: 2
      },
      {
        id: 'zeratul_prophet',
        name: '先知',
        title: '寻找预言',
        baseHp: 70,
        passiveDescription: '被动：可以预知下一张抽到的牌。',
        skillName: '虚空禁锢',
        skillCost: 3,
        skillDescription: '双方停止行动1回合（CD冷却）。',
      },
      {
        id: 'zeratul_legacy',
        name: '虚空遗物',
        title: '为艾尔而战',
        baseHp: 75,
        passiveDescription: '被动：永久+2 AP，但最大生命上限-20。',
        skillName: '瞬移刺杀',
        skillCost: 1,
        skillDescription: '造成 12 点伤害，无视护甲。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'tychus',
    name: '泰凯斯',
    faction: Faction.STARCRAFT,
    variants: [
      {
        id: 'tychus_prisoner',
        name: '囚徒',
        title: '奥丁驾驶员',
        baseHp: 100,
        passiveDescription: '被动：极高攻速（技能和普攻攻击次数+1）。',
        skillName: '加特林扫射',
        skillCost: 2,
        skillDescription: '造成 6 次 3 点伤害（极怕护甲）。',
        skillHits: 6
      },
      {
        id: 'tychus_odin',
        name: '奥丁',
        title: '诸神黄昏',
        baseHp: 120,
        passiveDescription: '被动：体型巨大，护甲+1，受治疗减半。',
        skillName: '核弹打击',
        skillCost: 4,
        skillDescription: '造成 50 点毁灭性伤害。',
        skillHits: 1
      },
      {
        id: 'tychus_merc',
        name: '雇佣兵',
        title: '唯利是图',
        baseHp: 85,
        passiveDescription: '被动：每打出一张牌，获得 2 点护甲(DR)一回合。',
        skillName: '极速冷却',
        skillCost: 0,
        skillDescription: '重置所有手牌的费用为 1。',
      }
    ]
  },
  {
    id: 'nova',
    name: '诺娃',
    faction: Faction.STARCRAFT,
    variants: [
      {
        id: 'nova_ghost',
        name: '幽灵特工',
        title: '泰拉帝国',
        baseHp: 60,
        passiveDescription: '被动：先手优势（第一回合造成双倍伤害）。',
        skillName: '三连击',
        skillCost: 2,
        skillDescription: '造成 3 次 8 点伤害。',
        skillHits: 3
      },
      {
        id: 'nova_spectre',
        name: '幽魂',
        title: '托什的盟友',
        baseHp: 65,
        passiveDescription: '被动：你的技能造成法术伤害而非物理。',
        skillName: '灵能爆轰',
        skillCost: 2,
        skillDescription: '造成 15 点范围伤害。',
        skillHits: 1
      },
      {
        id: 'nova_coop',
        name: '指挥官',
        title: '隐秘行动',
        baseHp: 70,
        passiveDescription: '被动：使用装备卡不消耗 AP。',
        skillName: '全息诱饵',
        skillCost: 1,
        skillDescription: '生成一个替身【潜行】并承受下一次伤害。',
      }
    ]
  },
  {
    id: 'zagara',
    name: '扎加拉',
    faction: Faction.STARCRAFT,
    variants: [
      {
        id: 'zagara_brood',
        name: '虫母',
        title: '查尔星主宰',
        baseHp: 80,
        passiveDescription: '被动：回合开始召唤一只刺蛇(每回合造成4伤)。',
        skillName: '爆虫滚滚',
        skillCost: 2,
        skillDescription: '造成 4 次 5 点伤害，对自己造成 5 点伤害。',
        skillHits: 4
      },
      {
        id: 'zagara_apex',
        name: '顶层捕食者',
        title: '进化大师',
        baseHp: 85,
        passiveDescription: '被动：升级时，最大生命 +5 且恢复满血。',
        skillName: '菌毯肿瘤',
        skillCost: 1,
        skillDescription: '每回合恢复 6 点生命，持续 3 回合。',
      },
      {
        id: 'zagara_queen',
        name: '虫群女王',
        title: '继承者',
        baseHp: 75,
        passiveDescription: '被动：手牌上限 +3。',
        skillName: '深渊巨口',
        skillCost: 3,
        skillDescription: '吞噬敌人一个装备，并恢复 20 血。',
      }
    ]
  },
  {
    id: 'alarak',
    name: '阿拉纳克',
    faction: Faction.STARCRAFT,
    variants: [
      {
        id: 'alarak_highlord',
        name: '高阶领主',
        title: '塔达林',
        baseHp: 75,
        passiveDescription: '被动：逼格（对敌方英雄造成伤害 +10%）。',
        skillName: '致命冲锋',
        skillCost: 2,
        skillDescription: '造成 18 点伤害并【沉默】敌人。',
        skillHits: 1
      },
      {
        id: 'alarak_ascendant',
        name: '晋升者',
        title: '拉克希尔仪式',
        baseHp: 70,
        passiveDescription: '被动：每击杀一个单位(或升级)，法强 +2。',
        skillName: '闪电波',
        skillCost: 1,
        skillDescription: '造成 8 点伤害，并将伤害值的 100% 转化为生命。',
        skillHits: 1
      },
      {
        id: 'alarak_sacrifice',
        name: '暴君',
        title: '唯我独尊',
        baseHp: 85,
        passiveDescription: '被动：可以献祭自己的手牌来回血。',
        skillName: '反击',
        skillCost: 2,
        skillDescription: '若受到攻击，反弹 200% 伤害。',
      }
    ]
  },
  {
    id: 'fenix',
    name: '菲尼克斯',
    faction: Faction.STARCRAFT,
    variants: [
      {
        id: 'fenix_praetor',
        name: '执政官',
        title: '圣堂武士',
        baseHp: 85,
        passiveDescription: '被动：拥有第二条血条（30点护盾）。',
        skillName: '旋风斩',
        skillCost: 2,
        skillDescription: '对周围敌人造成 3 次 4 点伤害。',
        skillHits: 3
      },
      {
        id: 'fenix_dragoon',
        name: '龙骑士',
        title: '重回战场',
        baseHp: 100,
        passiveDescription: '被动：受到致命伤时变为龙骑士（50HP）。',
        skillName: '相位炸弹',
        skillCost: 2,
        skillDescription: '造成 15 点远程伤害。',
        skillHits: 1
      },
      {
        id: 'fenix_talandar',
        name: '塔兰达尔',
        title: '净化者',
        baseHp: 110,
        passiveDescription: '被动：免疫【中毒】和【流血】效果，常驻 1 点护甲。',
        skillName: '太阳能炮',
        skillCost: 3,
        skillDescription: '造成 25 点伤害，并使地面对敌人持续造成【燃烧】伤害。',
        skillHits: 1
      }
    ]
  },

  // ================= DIABLO =================
  {
    id: 'diablo',
    name: '迪亚波罗',
    faction: Faction.DIABLO,
    variants: [
      {
        id: 'diablo_lord',
        name: '恐惧之王',
        title: '万恶之源',
        baseHp: 105,
        passiveDescription: '被动：对手手牌越多，受到的伤害越低（恐惧光环）。',
        skillName: '火焰新星',
        skillCost: 2,
        skillDescription: '造成 (LV + 5) 点全屏火焰伤害。',
        skillHits: 1
      },
      {
        id: 'diablo_prime',
        name: '大魔神',
        title: '七合一',
        baseHp: 115,
        passiveDescription: '被动：免疫控制效果，护甲 +1。',
        skillName: '末日浩劫',
        skillCost: 3,
        skillDescription: '【眩晕】所有敌人并造成 10 点伤害。',
        skillHits: 1
      },
      {
        id: 'diablo_leah',
        name: '莉亚形态',
        title: '黑暗流浪者',
        baseHp: 75,
        passiveDescription: '被动：速度极快，每回合额外 +1 AP。',
        skillName: '闪电吐息',
        skillCost: 2,
        skillDescription: '造成 5 次 4 点伤害（多段）。',
        skillHits: 5
      }
    ]
  },
  {
    id: 'tyrael',
    name: '泰瑞尔',
    faction: Faction.DIABLO,
    variants: [
      {
        id: 'tyrael_archangel',
        name: '正义大天使',
        title: '高阶天堂',
        baseHp: 90,
        passiveDescription: '被动：处决 HP < 10 的敌人。',
        skillName: '圣剑投掷',
        skillCost: 1,
        skillDescription: '造成 (LV + 2) 伤害，无视护甲。',
        skillHits: 1
      },
      {
        id: 'tyrael_mortal',
        name: '凡人',
        title: '陨落之星',
        baseHp: 75,
        passiveDescription: '被动：死亡时爆炸，造成 30 点真实伤害。',
        skillName: '惩罚',
        skillCost: 1,
        skillDescription: '造成 8 伤害并减速敌人。',
        skillHits: 1
      },
      {
        id: 'tyrael_wisdom',
        name: '智慧天使',
        title: '马萨伊尔之替',
        baseHp: 85,
        passiveDescription: '被动：每回合抽牌 +1。',
        skillName: '正义审判',
        skillCost: 2,
        skillDescription: '建立一个护盾，吸收 20 点伤害。',
      }
    ]
  },
  {
    id: 'butcher',
    name: '屠夫',
    faction: Faction.DIABLO,
    variants: [
      {
        id: 'butcher_flesh',
        name: '血肉雕刻者',
        title: '新鲜的肉',
        baseHp: 115,
        passiveDescription: '被动：造成伤害的 20% 恢复生命。',
        skillName: '无情突袭',
        skillCost: 2,
        skillDescription: '造成 20 伤害并【眩晕】，自损 5 血（强力单发）。',
        skillHits: 1
      },
      {
        id: 'butcher_furnace',
        name: '炼狱屠夫',
        title: '地狱火',
        baseHp: 105,
        passiveDescription: '被动：周围持续燃烧（每回合敌方-4HP）。',
        skillName: '待宰羔羊',
        skillCost: 3,
        skillDescription: '锁住敌人，使其3回合无法逃跑（无法换人/防御）。',
      },
      {
        id: 'butcher_undead',
        name: '复生屠夫',
        title: '黑化',
        baseHp: 125,
        passiveDescription: '被动：最大生命极高，护甲+2，但移动缓慢（闪避=0）。',
        skillName: '钩子',
        skillCost: 1,
        skillDescription: '将敌人拉近，下一次攻击伤害翻倍。',
      }
    ]
  },
  {
    id: 'valla',
    name: '维拉',
    faction: Faction.DIABLO,
    variants: [
      {
        id: 'valla_dh',
        name: '猎魔人',
        title: '复仇之雨',
        baseHp: 65,
        passiveDescription: '被动：每攻击一次，获得 1 层憎恨（攻击+1）。',
        skillName: '多重射击',
        skillCost: 1,
        skillDescription: '造成 3 次 3 点范围伤害。',
        skillHits: 3
      },
      {
        id: 'valla_strafe',
        name: '扫射',
        title: '死亡之舞',
        baseHp: 60,
        passiveDescription: '被动：移动时可以攻击（自带20%闪避）。',
        skillName: '扫射',
        skillCost: 3,
        skillDescription: '随机造成 12 次 2 点伤害（极怕护甲，杀手锏）。',
        skillHits: 12
      },
      {
        id: 'valla_beast',
        name: '驯兽师',
        title: '暗影',
        baseHp: 70,
        passiveDescription: '被动：暴击率 +20%。',
        skillName: '翻滚',
        skillCost: 0,
        skillDescription: '下一次攻击伤害 +8，且【潜行】1回合。',
      }
    ]
  },
  {
    id: 'johanna',
    name: '乔汉娜',
    faction: Faction.DIABLO,
    variants: [
      {
        id: 'johanna_crusader',
        name: '圣教军',
        title: '萨卡兰姆',
        baseHp: 120,
        passiveDescription: '被动：无法被阻挡（免疫减速/定身）。常驻 1 护甲。',
        skillName: '惩罚',
        skillCost: 1,
        skillDescription: '造成 8 伤害并减速。',
        skillHits: 1
      },
      {
        id: 'johanna_shield',
        name: '盾牌猛击',
        title: '坚不可摧',
        baseHp: 110,
        passiveDescription: '被动：护甲值转化为攻击力。',
        skillName: '钢铁之肤',
        skillCost: 2,
        skillDescription: '获得 40 点护盾，免疫控制 2 回合。',
      },
      {
        id: 'johanna_blessed',
        name: '祝福之锤',
        title: '光之勇士',
        baseHp: 105,
        passiveDescription: '被动：受到法术伤害减少 50%。',
        skillName: '天谴',
        skillCost: 2,
        skillDescription: '聚怪并造成 15 点伤害。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'liming',
    name: '李敏',
    faction: Faction.DIABLO,
    variants: [
      {
        id: 'liming_wizard',
        name: '秘术师',
        title: '以太行者',
        baseHp: 58,
        passiveDescription: '被动：击杀敌人后刷新所有技能CD。',
        skillName: '奥术飞弹',
        skillCost: 1,
        skillDescription: '造成 3 次 5 点伤害。',
        skillHits: 3
      },
      {
        id: 'liming_archon',
        name: '御法者',
        title: '纯粹能量',
        baseHp: 65,
        passiveDescription: '被动：无法使用普通卡牌，但技能无CD且免费。',
        skillName: '瓦解射线',
        skillCost: 0,
        skillDescription: '造成 6 次 3 点伤害（每回合递增）。',
        skillHits: 6
      },
      {
        id: 'liming_orb',
        name: '奥术光球',
        title: '远程炮台',
        baseHp: 60,
        passiveDescription: '被动：距离越远伤害越高。',
        skillName: '奥术光球',
        skillCost: 2,
        skillDescription: '造成 25 点巨额单发伤害。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'nazeebo',
    name: '纳兹波',
    faction: Faction.DIABLO,
    variants: [
      {
        id: 'nazeebo_wd',
        name: '巫医',
        title: '特桑得拉',
        baseHp: 75,
        passiveDescription: '被动：普通攻击附带【中毒】（每回合扣2血）。',
        skillName: '尸蛛',
        skillCost: 1,
        skillDescription: '召唤蜘蛛：造成 4 次 2 点伤害。',
        skillHits: 4
      },
      {
        id: 'nazeebo_garg',
        name: '僵尸巨兽',
        title: '召唤师',
        baseHp: 85,
        passiveDescription: '被动：随从伤害 +50%。',
        skillName: '僵尸墙',
        skillCost: 2,
        skillDescription: '困住敌人并造成 12 点伤害。',
        skillHits: 1
      },
      {
        id: 'nazeebo_spirit',
        name: '饕餮恶灵',
        title: '巫毒',
        baseHp: 70,
        passiveDescription: '被动：击杀小兵永久增加生命值和法力。',
        skillName: '酸雨云',
        skillCost: 2,
        skillDescription: '大范围腐蚀，护甲失效并造成 15 伤害。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'sonya',
    name: '桑娅',
    faction: Faction.DIABLO,
    variants: [
      {
        id: 'sonya_barb',
        name: '野蛮人',
        title: '亚瑞特之怒',
        baseHp: 100,
        passiveDescription: '被动：受到伤害获得怒气（1怒气=1AP）。',
        skillName: '上古之矛',
        skillCost: 1,
        skillDescription: '拉向敌人，造成 10 伤害并获得 2 怒气。',
        skillHits: 1
      },
      {
        id: 'sonya_spin',
        name: '旋风斩',
        title: '永动机',
        baseHp: 95,
        passiveDescription: '被动：攻击带有 20% 吸血。',
        skillName: '旋风斩',
        skillCost: 2,
        skillDescription: '造成 5 次 4 点伤害，且移动时可回血。',
        skillHits: 5
      },
      {
        id: 'sonya_wrath',
        name: '狂暴者',
        title: '赛亚人',
        baseHp: 90,
        passiveDescription: '被动：控制时间减少 50%。',
        skillName: '裂地斩',
        skillCost: 2,
        skillDescription: '造成 18 伤害并产生地震波。',
        skillHits: 1
      }
    ]
  },
  {
    id: 'mephisto',
    name: '墨菲斯托',
    faction: Faction.DIABLO,
    variants: [
      {
        id: 'mephisto_hatred',
        name: '憎恨之王',
        title: '三魔神',
        baseHp: 75,
        passiveDescription: '被动：技能命中减少所有技能 CD 1秒。',
        skillName: '闪电新星',
        skillCost: 2,
        skillDescription: '环形闪电，造成 4 次 4 点伤害。',
        skillHits: 4
      },
      {
        id: 'mephisto_shadow',
        name: '魔影',
        title: '不可捉摸',
        baseHp: 70,
        passiveDescription: '被动：传送后留下影子模仿攻击。',
        skillName: '魔影传送',
        skillCost: 1,
        skillDescription: '位移并在原地造成 8 伤害。',
        skillHits: 1
      },
      {
        id: 'mephisto_consume',
        name: '灵魂吞噬',
        title: '憎恨低语',
        baseHp: 65,
        passiveDescription: '被动：全图视野。',
        skillName: '吞噬灵魂',
        skillCost: 3,
        skillDescription: '对所有敌方英雄造成 15 点伤害并减速。',
        skillHits: 1
      }
    ]
  }
];

// --- 卡牌模板 (Card Templates) - Rebalanced for new mechanic ---

const WARCRAFT_CARDS: Omit<Card, 'id' | 'uniqueId'>[] = [
  { name: '英勇打击', cost: 1, type: CardType.DAMAGE, rarity: CardRarity.COMMON, value: 12, hits: 1, faction: Faction.WARCRAFT, description: '造成 12 点物理伤害(单发)。' },
  { name: '火球术', cost: 2, type: CardType.DAMAGE, rarity: CardRarity.COMMON, value: 20, hits: 1, faction: Faction.WARCRAFT, description: '造成 20 点法术伤害(单发)。' },
  { name: '次级治疗术', cost: 1, type: CardType.HEAL, rarity: CardRarity.COMMON, value: 15, faction: Faction.WARCRAFT, description: '恢复 15 点生命值。' },
  { name: '法力护盾', cost: 1, type: CardType.DEFENSE, rarity: CardRarity.COMMON, value: 1, defenseType: 'ARMOR', faction: Faction.WARCRAFT, description: '获得 1 点护甲(DR)，本局游戏永久生效。' },
  { name: '暴风雪', cost: 3, type: CardType.DAMAGE, rarity: CardRarity.RARE, value: 4, hits: 4, faction: Faction.WARCRAFT, description: '造成 4 次 4 点伤害，并【冻结】对手 1 回合。', applyEffect: CREATE_EFFECT('FREEZE', 1) },
  { name: '炎爆术', cost: 3, type: CardType.DAMAGE, rarity: CardRarity.EPIC, value: 35, hits: 1, faction: Faction.WARCRAFT, description: '造成 35 点巨额伤害。' },
  { name: '毁灭之锤', cost: 4, type: CardType.EQUIP, rarity: CardRarity.LEGENDARY, value: 5, faction: Faction.WARCRAFT, description: '装备：攻击力+5。风怒：普通攻击 hits +1。' },
  { name: '斩杀', cost: 1, type: CardType.DAMAGE, rarity: CardRarity.RARE, value: 25, hits: 1, faction: Faction.WARCRAFT, description: '对受伤的敌人造成 25 点伤害。' },
  { name: '寒冰屏障', cost: 3, type: CardType.DEFENSE, rarity: CardRarity.EPIC, value: 50, defenseType: 'SHIELD', faction: Faction.WARCRAFT, description: '获得 50 点护盾(临时生命)。' },
  { name: '嘲讽图腾', cost: 2, type: CardType.DEFENSE, rarity: CardRarity.COMMON, value: 0, faction: Faction.WARCRAFT, description: '进入【嘲讽】状态，敌人必须优先攻击你，持续 2 回合。', applyEffect: CREATE_EFFECT('TAUNT', 2) },
];

const STARCRAFT_CARDS: Omit<Card, 'id' | 'uniqueId'>[] = [
  { name: 'C-14步枪', cost: 1, type: CardType.DAMAGE, rarity: CardRarity.COMMON, value: 4, hits: 3, faction: Faction.STARCRAFT, description: '造成 3 次 4 点远程伤害。' },
  { name: '兴奋剂', cost: 0, type: CardType.EFFECT, rarity: CardRarity.COMMON, value: 0, faction: Faction.STARCRAFT, description: '失去 10 点生命，获得 2 点 AP 并抽 1 张牌。' },
  { name: '应急护盾', cost: 1, type: CardType.DEFENSE, rarity: CardRarity.COMMON, value: 25, defenseType: 'SHIELD', faction: Faction.STARCRAFT, description: '获得 25 点护盾(临时生命)。' },
  { name: '攻城模式', cost: 2, type: CardType.EFFECT, rarity: CardRarity.RARE, value: 0, faction: Faction.STARCRAFT, description: '下张卡牌伤害翻倍（只增加单次伤害值）。' },
  { name: '大和炮', cost: 3, type: CardType.DAMAGE, rarity: CardRarity.EPIC, value: 45, hits: 1, faction: Faction.STARCRAFT, description: '蓄力1回合后，造成 45 点伤害。' },
  { name: '聚变打击', cost: 4, type: CardType.DAMAGE, rarity: CardRarity.LEGENDARY, value: 60, hits: 1, faction: Faction.STARCRAFT, description: '造成 60 点伤害。消耗所有 AP。' },
  { name: '动力战甲', cost: 3, type: CardType.DEFENSE, rarity: CardRarity.LEGENDARY, value: 2, defenseType: 'ARMOR', faction: Faction.STARCRAFT, description: '获得 2 点护甲(DR)，伤害减少2点/次。' },
  { name: 'EMP弹', cost: 2, type: CardType.EFFECT, rarity: CardRarity.RARE, value: 0, faction: Faction.STARCRAFT, description: '摧毁对手所有护盾。' },
  { name: '隐形斗篷', cost: 2, type: CardType.DEFENSE, rarity: CardRarity.EPIC, value: 0, faction: Faction.STARCRAFT, description: '获得【潜行】状态，闪避 50%，持续 2 回合。', applyEffect: CREATE_EFFECT('STEALTH', 2) },
  { name: '全息诱饵', cost: 2, type: CardType.DEFENSE, rarity: CardRarity.COMMON, value: 0, faction: Faction.STARCRAFT, description: '生成诱饵进行【嘲讽】，持续 1 回合。', applyEffect: CREATE_EFFECT('TAUNT', 1) },
];

const DIABLO_CARDS: Omit<Card, 'id' | 'uniqueId'>[] = [
  { name: '猛击', cost: 1, type: CardType.DAMAGE, rarity: CardRarity.COMMON, value: 15, hits: 1, faction: Faction.DIABLO, description: '造成 15 点伤害(单发)并【眩晕】。', applyEffect: CREATE_EFFECT('STUN', 1) },
  { name: '治疗药水', cost: 1, type: CardType.HEAL, rarity: CardRarity.COMMON, value: 30, faction: Faction.DIABLO, description: '恢复 30 点生命值。使用后移除。' },
  { name: '白骨之盾', cost: 2, type: CardType.DEFENSE, rarity: CardRarity.COMMON, value: 1, defenseType: 'ARMOR', faction: Faction.DIABLO, description: '获得 1 点护甲(DR)，并反弹 5 点伤害。' },
  { name: '旋风斩', cost: 2, type: CardType.DAMAGE, rarity: CardRarity.RARE, value: 3, hits: 6, faction: Faction.DIABLO, description: '造成 6 次 3 点伤害（极速升级/刷吸血）。' },
  { name: '黑暗灵魂石', cost: 0, type: CardType.EFFECT, rarity: CardRarity.EPIC, value: 0, faction: Faction.DIABLO, description: '牺牲 15 点生命值，获得 3 点 AP。' },
  { name: '泰瑞尔之力', cost: 4, type: CardType.EQUIP, rarity: CardRarity.LEGENDARY, value: 5, faction: Faction.DIABLO, description: '装备：免疫[冻结]，伤害 +5。' },
  { name: '七星闪', cost: 3, type: CardType.DAMAGE, rarity: CardRarity.EPIC, value: 5, hits: 7, faction: Faction.DIABLO, description: '造成 7 次 5 点伤害，期间无敌。' },
  { name: '鲜血顺劈', cost: 2, type: CardType.DAMAGE, rarity: CardRarity.RARE, value: 18, hits: 1, faction: Faction.DIABLO, description: '造成 18 点伤害，并恢复 8 点生命。' },
  { name: '威吓呐喊', cost: 1, type: CardType.EFFECT, rarity: CardRarity.COMMON, value: 0, faction: Faction.DIABLO, description: '对手下回合【虚弱】50%。', applyEffect: { name: '虚弱', description: '伤害减少50%', icon: 'SILENCE', duration: 1 } },
  { name: '坚韧怒吼', cost: 2, type: CardType.DEFENSE, rarity: CardRarity.COMMON, value: 0, faction: Faction.DIABLO, description: '发出怒吼【嘲讽】敌人，持续 2 回合。', applyEffect: CREATE_EFFECT('TAUNT', 2) },
];

export const GENERATE_DECK = (faction: Faction): Card[] => {
  const templates = faction === Faction.WARCRAFT ? WARCRAFT_CARDS : 
                   faction === Faction.STARCRAFT ? STARCRAFT_CARDS : DIABLO_CARDS;
  
  const deck: Card[] = [];
  // 构建 25 张卡牌的牌库
  for (let i = 0; i < 25; i++) {
    const template = templates[i % templates.length]; 
    deck.push({
      ...template,
      id: `${faction}_${i}`,
      uniqueId: `${faction}_${i}_${Math.random().toString(36).substr(2, 9)}`
    });
  }
  // 洗牌
  return deck.sort(() => Math.random() - 0.5);
};

export const ULTIMATE_CARDS: Record<Faction, Omit<Card, 'id' | 'uniqueId'>> = {
  [Faction.WARCRAFT]: { name: '亡者大军', cost: 0, type: CardType.ULTIMATE, rarity: CardRarity.ULTIMATE, value: 50, hits: 1, faction: Faction.WARCRAFT, description: '食尸鬼大军：回满生命值。造成 50 点伤害。' },
  [Faction.STARCRAFT]: { name: '黄金舰队', cost: 0, type: CardType.ULTIMATE, rarity: CardRarity.ULTIMATE, value: 20, hits: 3, faction: Faction.STARCRAFT, description: '星灵舰队：连续 3 回合造成 20 点伤害。' },
  [Faction.DIABLO]: { name: '大魔神', cost: 0, type: CardType.ULTIMATE, rarity: CardRarity.ULTIMATE, value: 0, faction: Faction.DIABLO, description: '吞噬：窃取敌人 50% 的当前生命值，并使自己攻击力翻倍。' },
};
