// 《狂飙》各章节的泳道配置
// 每个章节可以定义多条泳道，每条泳道包含特定的事件和人物

export const swimlanes = {
  // 故事背景 - 不需要泳道
  chapter_1: null,

  // 命运起点
  chapter_2: {
    // 该章节所有事件的时间顺序（用于X轴排列）
    eventOrder: ['e_01', 'e_02', 'e_03', 'e_05', 'e_08'],

    // 泳道配置
    lanes: [
      {
        id: 'chapter_2_gaoqiqiang',
        name: '高启强线',
        characters: ['gaoqiqiang'], // 显示的人物头像
        eventIds: ['e_01', 'e_02', 'e_05', 'e_08'],
        order: 1
      },
      {
        id: 'chapter_2_police',
        name: '警方线',
        characters: ['anxin', 'lixiang'], // 显示安欣和李响的头像
        eventIds: ['e_03'],
        order: 2
      }
    ]
  },

  // 徐雷之死
  chapter_3: {
    // 该章节所有事件的时间顺序（用于X轴排列）
    eventOrder: ['e_04', 'e_07', 'e_11', 'e_12', 'e_13'],

    // 泳道配置
    lanes: [
      {
        id: 'chapter_3_baijiangbo',
        name: '白江波线',
        characters: ['baijiangbo'], // 显示白江波的头像
        eventIds: ['e_04'],
        order: 1
      },
      {
        id: 'chapter_3_tang_gao',
        name: '唐家兄弟、高启强线',
        characters: ['tangxiaolong', 'tangxiaohu', 'gaoqiqiang'], // 显示唐小龙、唐小虎、高启强的头像
        eventIds: ['e_07', 'e_13'],
        order: 2
      },
      {
        id: 'chapter_3_xu',
        name: '徐家父子线',
        characters: ['xurei', 'xujiang'], // 显示徐雷、徐江的头像
        eventIds: ['e_11', 'e_12'],
        order: 3
      }
    ]
  },

  // 第一次做局
  chapter_4: {
    // 该章节所有事件的时间顺序（用于X轴排列）
    // 注意：e_24（徐江释放唐小虎）已移至第五章
    eventOrder: ['e_06', 'e_09', 'e_22', 'e_15', 'e_16', 'e_18', 'e_19', 'e_21', 'e_23'],

    // 泳道配置
    lanes: [
      {
        id: 'chapter_4_xujiang',
        name: '徐江线',
        characters: ['xujiang'], // 显示徐江的头像
        eventIds: ['e_15', 'e_16'],
        order: 1
      },
      {
        id: 'chapter_4_gaoqiqiang',
        name: '高启强线',
        characters: ['gaoqiqiang'], // 显示高启强的头像
        eventIds: ['e_18', 'e_19', 'e_21', 'e_23'],
        order: 2
      },
      {
        id: 'chapter_4_police',
        name: '警方线',
        characters: ['anxin', 'lixiang'], // 显示安欣和李响的头像
        eventIds: ['e_06', 'e_09', 'e_22'],
        order: 3
      }
    ]
  },

  // 第二次做局
  chapter_5: {
    // 该章节所有事件的时间顺序（用于X轴排列）
    eventOrder: ['e_14', 'e_17', 'e_20', 'e_25', 'e_26', 'e_27', 'e_28', 'e_29', 'e_30', 'e_31', 'e_32', 'e_33', 'e_24', 'e_34', 'e_35'],

    // 泳道配置
    lanes: [
      {
        id: 'chapter_5_police',
        name: '警方线',
        characters: ['anxin', 'lixiang'], // 显示安欣和李响的头像
        eventIds: ['e_14', 'e_20', 'e_25', 'e_35'],
        order: 1
      },
      {
        id: 'chapter_5_chenshuting_chentai',
        name: '陈书婷、陈泰线',
        characters: ['chenshuting', 'chentai'], // 显示陈书婷、陈泰的头像
        eventIds: ['e_17', 'e_26'],
        order: 2
      },
      {
        id: 'chapter_5_gaoqisheng',
        name: '高启盛线',
        characters: ['gaoqisheng'], // 显示高启盛的头像
        eventIds: ['e_29', 'e_30', 'e_31', 'e_32'],
        order: 3
      },
      {
        id: 'chapter_5_gaoqiqiang_tangxiaolong',
        name: '高启强、唐小龙线',
        characters: ['gaoqiqiang', 'tangxiaolong'], // 显示高启强、唐小龙的头像
        eventIds: ['e_28', 'e_33'],
        order: 4
      },
      {
        id: 'chapter_5_xujiang_fengluzi',
        name: '徐江、疯驴子线',
        characters: ['xujiang', 'fengluzi'], // 显示徐江、疯驴子的头像
        eventIds: ['e_27', 'e_24', 'e_34'],
        order: 5
      }
    ]
  },

  // 决战时刻
  chapter_6: {
    // 该章节所有事件的时间顺序（用于X轴排列）
    eventOrder: ['e_36', 'e_37', 'e_38', 'e_39', 'e_41', 'e_42', 'e_40', 'e_43'],

    // 泳道配置
    lanes: [
      {
        id: 'chapter_6_gaoqiqiang',
        name: '高启强线',
        characters: ['gaoqiqiang'], // 显示高启强的头像
        eventIds: ['e_36'],
        order: 1
      },
      {
        id: 'chapter_6_chenjinmo',
        name: '陈金默线',
        characters: ['chenjinmo'], // 显示陈金默的头像
        eventIds: ['e_37', 'e_38'],
        order: 2
      },
      {
        id: 'chapter_6_zhaolidong',
        name: '赵立冬线',
        characters: ['zhaolidong'], // 显示赵立冬的头像
        eventIds: ['e_39'],
        order: 3
      },
      {
        id: 'chapter_6_police',
        name: '警方线',
        characters: ['anxin', 'lixiang'], // 显示安欣、李响的头像
        eventIds: ['e_41', 'e_40'],
        order: 4
      },
      {
        id: 'chapter_6_xujiang',
        name: '徐江线',
        characters: ['xujiang'], // 显示徐江的头像
        eventIds: ['e_42', 'e_43'],
        order: 5
      }
    ]
  }
}

/**
 * 根据章节ID获取泳道配置
 */
export function getSwimlanesByChapter(chapterId) {
  return swimlanes[chapterId] || null
}

/**
 * 根据事件ID查找所属泳道
 */
export function findSwimlaneByEvent(chapterId, eventId) {
  const chapterConfig = swimlanes[chapterId]
  if (!chapterConfig || !chapterConfig.lanes) return null

  return chapterConfig.lanes.find(lane => lane.eventIds.includes(eventId))
}

/**
 * 获取章节内事件的时间顺序索引
 */
export function getEventOrderIndex(chapterId, eventId) {
  const chapterConfig = swimlanes[chapterId]
  if (!chapterConfig || !chapterConfig.eventOrder) return -1

  return chapterConfig.eventOrder.indexOf(eventId)
}
