// 人物配置
export const characters = {
  gaoqiqiang: { id: 'gaoqiqiang', name: '高启强', color: '#d4a574' },
  gaoqisheng: { id: 'gaoqisheng', name: '高启盛', color: '#e6a23c' },
  tangxiaolong: { id: 'tangxiaolong', name: '唐小龙', color: '#a67c52' },
  tangxiaohu: { id: 'tangxiaohu', name: '唐小虎', color: '#a67c52' },
  xujiang: { id: 'xujiang', name: '徐江', color: '#8b2f2f' },
  anxin: { id: 'anxin', name: '安欣', color: '#4a6fa5' },
  lixiang: { id: 'lixiang', name: '李响', color: '#5b7fb5' },
  chenshuting: { id: 'chenshuting', name: '陈书婷', color: '#8b7ba8' },
  chentai: { id: 'chentai', name: '陈泰', color: '#2c2c2c' },
  chenjinmo: { id: 'chenjinmo', name: '陈金默', color: '#6b6b6b' },
  fengluzi: { id: 'fengluzi', name: '疯驴子', color: '#944444' },
  caochuang: { id: 'caochuang', name: '曹闯', color: '#556677' },
  xurei: { id: 'xurei', name: '徐雷', color: '#aa5555' },
  baijiangbo: { id: 'baijiangbo', name: '白江波', color: '#7a7a7a' },
  huangcuicui: { id: 'huangcuicui', name: '黄翠翠', color: '#998899' },
  mazi: { id: 'mazi', name: '麻子', color: '#6b8ca3' },
  zhaolidong: { id: 'zhaolidong', name: '赵立冬', color: '#3d3d3d' }
}

// 故事线配置
export const storylines = {
  gaoqiqiang: { id: 'gaoqiqiang', name: '高启强主线', color: '#d4a574', priority: 1 },
  gaoqisheng: { id: 'gaoqisheng', name: '高启盛支线', color: '#e6a23c', priority: 2 },
  tang: { id: 'tang', name: '唐氏兄弟', color: '#a67c52', priority: 3 },
  xujiang: { id: 'xujiang', name: '徐江线', color: '#8b2f2f', priority: 4 },
  police: { id: 'police', name: '警方线', color: '#4a6fa5', priority: 5 },
  chenshuting: { id: 'chenshuting', name: '陈书婷线', color: '#8b7ba8', priority: 6 },
  chentai: { id: 'chentai', name: '陈泰/幕后', color: '#2c2c2c', priority: 7 },
  chenjinmo: { id: 'chenjinmo', name: '陈金默线', color: '#6b6b6b', priority: 8 }
}

// 事件类型配置
export const eventTypes = {
  conflict: { id: 'conflict', name: '冲突/对抗', icon: '⚔️', color: '#ff4444' },
  strategy: { id: 'strategy', name: '策略/布局', icon: '♟️', color: '#4488ff' },
  turning: { id: 'turning', name: '转折点', icon: '⚡', color: '#ff9900' },
  clue: { id: 'clue', name: '线索/调查', icon: '🔍', color: '#ffcc00' },
  emotion: { id: 'emotion', name: '情感/关系', icon: '💫', color: '#bb88ff' }
}
