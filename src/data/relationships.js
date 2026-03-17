// 事件之间的关系连线配置
export const relationships = [
  // 关系类型说明:
  // - cause: 因果关系（实线箭头）
  // - temporal: 时间先后（虚线箭头）
  // - conflict: 对抗关系（红色对向箭头）
  // - cooperation: 合作关系（绿色双向箭头）
  // - info: 信息流动（蓝色虚线）
  // - deception: 误导/欺骗（橙色波浪线）

  // 注：主要因果关系已在events.js中的cause/effect字段定义
  // 此文件用于定义特殊类型的关系

  // 高启强诈徐江有黄翠翠证据（欺骗关系）
  {
    id: 'rel_001',
    from: 'e_23',
    to: 'e_24',
    type: 'deception',
    description: '高启强诈徐江手上有黄翠翠的证据,实际上并没有'
  },

  // 警方内鬼泄密（信息流动）
  {
    id: 'rel_002',
    from: 'e_10',
    to: 'e_22',
    type: 'info',
    description: '警局内鬼曹闯向徐江通风报信'
  },

  // 高启强与徐江的对抗
  {
    id: 'rel_003',
    from: 'e_23',
    to: 'xujiang',
    type: 'conflict',
    description: '高启强与徐江的权谋博弈'
  },

  // 陈书婷与高启盛的合作
  {
    id: 'rel_004',
    from: 'e_32',
    to: 'e_33',
    type: 'cooperation',
    description: '陈书婷与高家兄弟合作对抗徐江'
  }
]
