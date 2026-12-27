'use strict';
/**
 * Achievement ("badge") definitions + evaluation.
 * Each achievement is derived from a user's computed stats, so unlocking is
 * idempotent and cannot drift out of sync with real progress.
 */

const ACHIEVEMENTS = [
  { id: 'first_step',    name: 'First Step',       nameZh: '第一步',       desc: 'Complete your first lesson',            descZh: '完成第一节课',        icon: '🌱', tier: 'bronze' },
  { id: 'getting_going', name: 'Getting Going',    nameZh: '渐入佳境',     desc: 'Complete 5 lessons',                    descZh: '完成 5 节课',         icon: '🚀', tier: 'bronze' },
  { id: 'dedicated',     name: 'Dedicated Learner',nameZh: '勤奋学子',     desc: 'Complete 20 lessons',                   descZh: '完成 20 节课',        icon: '📚', tier: 'silver' },
  { id: 'scholar',       name: 'Scholar',          nameZh: '学霸',         desc: 'Complete 50 lessons',                   descZh: '完成 50 节课',        icon: '🎓', tier: 'gold' },
  { id: 'streak_3',      name: 'On a Roll',        nameZh: '小有坚持',     desc: 'Study 3 days in a row',                 descZh: '连续学习 3 天',       icon: '🔥', tier: 'bronze' },
  { id: 'streak_7',      name: 'Week Warrior',     nameZh: '一周不辍',     desc: 'Study 7 days in a row',                 descZh: '连续学习 7 天',       icon: '⚡', tier: 'silver' },
  { id: 'streak_30',     name: 'Unstoppable',      nameZh: '势不可挡',     desc: 'Study 30 days in a row',                descZh: '连续学习 30 天',      icon: '🌋', tier: 'gold' },
  { id: 'xp_100',        name: 'Century',          nameZh: '百分成就',     desc: 'Earn 100 XP',                           descZh: '累计获得 100 XP',     icon: '💯', tier: 'bronze' },
  { id: 'xp_500',        name: 'High Scorer',      nameZh: '高分玩家',     desc: 'Earn 500 XP',                           descZh: '累计获得 500 XP',     icon: '🏅', tier: 'silver' },
  { id: 'xp_1000',       name: 'Legend',           nameZh: '传说',         desc: 'Earn 1000 XP',                          descZh: '累计获得 1000 XP',    icon: '👑', tier: 'gold' },
  { id: 'polyglot',      name: 'Polyglot',         nameZh: '多语达人',     desc: 'Learn 2 or more languages',             descZh: '学习 2 种或以上语言', icon: '🌍', tier: 'silver' },
  { id: 'vocab_master',  name: 'Word Wizard',      nameZh: '词汇巫师',     desc: 'Review 50 vocabulary cards',            descZh: '复习 50 张单词卡',    icon: '🔤', tier: 'silver' },
  { id: 'perfect_5',     name: 'Perfectionist',    nameZh: '完美主义',     desc: 'Score 100% on 5 lessons',               descZh: '5 节课获得满分',      icon: '✨', tier: 'silver' },
  { id: 'speaker',       name: 'Confident Speaker',nameZh: '自信开口',     desc: 'Finish 10 speaking drills',             descZh: '完成 10 次口语跟读',  icon: '🎙️', tier: 'silver' },
  { id: 'listener',      name: 'Sharp Ears',       nameZh: '听力敏锐',     desc: 'Finish 10 listening drills',            descZh: '完成 10 次听力训练',  icon: '🎧', tier: 'silver' },
  { id: 'social',        name: 'Community Voice',  nameZh: '社区之声',     desc: 'Share your first community post',       descZh: '发布第一条社区动态',  icon: '💬', tier: 'bronze' },
  { id: 'popular',       name: 'Popular',          nameZh: '人气之星',     desc: 'Receive 5 likes on your posts',         descZh: '动态获得 5 个赞',     icon: '❤️', tier: 'silver' },
  { id: 'level_up',      name: 'Level Up',         nameZh: '更上一层',     desc: 'Reach B1 in any language',              descZh: '任意语言达到 B1 水平', icon: '🧗', tier: 'gold' },
];

const ACH_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

/**
 * @param {object} s computed stats, see computeStats() in api.js
 * @returns {string[]} sorted-unlocked achievement ids
 */
function unlocked(s) {
  const out = [];
  const add = (id, cond) => { if (cond) out.push(id); };
  add('first_step', s.lessonsDone >= 1);
  add('getting_going', s.lessonsDone >= 5);
  add('dedicated', s.lessonsDone >= 20);
  add('scholar', s.lessonsDone >= 50);
  add('streak_3', s.streak >= 3);
  add('streak_7', s.streak >= 7);
  add('streak_30', s.streak >= 30);
  add('xp_100', s.xp >= 100);
  add('xp_500', s.xp >= 500);
  add('xp_1000', s.xp >= 1000);
  add('polyglot', s.langs.length >= 2);
  add('vocab_master', s.skill.vocab >= 50);
  add('perfect_5', s.perfectCount >= 5);
  add('speaker', s.skill.speaking >= 10);
  add('listener', s.skill.listening >= 10);
  add('social', s.posts >= 1);
  add('popular', s.likesReceived >= 5);
  add('level_up', s.reachedB1);
  return out;
}

module.exports = { ACHIEVEMENTS, ACH_MAP, unlocked };
