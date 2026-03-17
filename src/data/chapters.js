// 《狂飙》前12集剧情章节划分

export const chapters = [
  {
    id: 'chapter_1',
    title: '故事背景',
    subtitle: '黑白交织的京海',
    description: '2000年的京海市，黑白势力复杂交织，旧厂街菜市场是底层生态的缩影',
    color: '#6b5424',
    eventIds: ['bg_01', 'bg_02'],
    icon: '🌆',
    order: 1
  },
  {
    id: 'chapter_2',
    title: '命运起点',
    subtitle: '被欺压的卖鱼佬',
    description: '高启强因摊位被抢而与唐氏兄弟起冲突，意外结识警察安欣，开始借势立威',
    color: '#a88742',
    eventIds: ['e_01', 'e_02', 'e_03', 'e_05', 'e_08'],
    icon: '🎣',
    order: 2
  },
  {
    id: 'chapter_3',
    title: '徐雷之死',
    subtitle: '改变一切的转折',
    description: '白江波委托唐氏兄弟教训徐雷，高启强为弟弟筹钱被迫参与，意外导致徐雷触电身亡',
    color: '#87682e',
    eventIds: ['e_04', 'e_07', 'e_11', 'e_12', 'e_13'],
    icon: '⚡',
    order: 3
  },
  {
    id: 'chapter_4',
    title: '博取谈判筹码',
    subtitle: '空手诈徐江',
    description: '徐江复仇绑架唐小虎，高启强推理出黄翠翠案，在白金瀚诈徐江，成功救回唐小虎',
    color: '#d9b856',
    eventIds: ['e_06', 'e_09', 'e_15', 'e_16', 'e_18', 'e_19', 'e_21', 'e_22', 'e_23'],
    icon: '♟️',
    order: 4
  },
  {
    id: 'chapter_5',
    title: '多方博弈',
    subtitle: '获得真正筹码',
    description: '陈书婷回京海作证，高启强撞车失败，高启盛找人顶罪，接近陈书婷获得司机地址',
    color: '#c9a55a',
    eventIds: ['e_14', 'e_17', 'e_20', 'e_25', 'e_26', 'e_27', 'e_28', 'e_29', 'e_30', 'e_31', 'e_32', 'e_33', 'e_24', 'e_34', 'e_35'],
    icon: '🎯',
    order: 5
  },
  {
    id: 'chapter_6',
    title: '决战时刻',
    subtitle: '借刀杀人 成功上位',
    description: '高启强利用陈金默复仇之心，在旧钢铁厂决战中借刀杀徐江，成为新的黑帮教父',
    color: '#f5d875',
    eventIds: ['e_36', 'e_37', 'e_38', 'e_39', 'e_40', 'e_41', 'e_42', 'e_43'],
    icon: '⚔️',
    order: 6
  }
]

// 根据事件ID获取所属章节
export function getChapterByEventId(eventId) {
  return chapters.find(chapter => chapter.eventIds.includes(eventId))
}

// 根据章节ID获取章节
export function getChapterById(chapterId) {
  return chapters.find(chapter => chapter.id === chapterId)
}
