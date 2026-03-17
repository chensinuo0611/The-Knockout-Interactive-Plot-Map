// 工具函数：根据ID查找事件
import { events } from '../data/events'

/**
 * 根据事件ID查找事件对象
 * @param {string} eventId - 事件ID
 * @returns {object|null} 事件对象，未找到则返回null
 */
export const findEventById = (eventId) => {
  return events.find(event => event.id === eventId) || null
}

/**
 * 获取事件的所有直接相关事件（前因+后果）
 * @param {string} eventId - 事件ID
 * @returns {Set<string>} 相关事件ID集合
 */
export const getDirectRelatedEvents = (eventId) => {
  const event = findEventById(eventId)
  if (!event) return new Set()

  const relatedIds = new Set([eventId])

  // 添加前因
  if (event.cause) {
    event.cause.forEach(id => relatedIds.add(id))
  }

  // 添加后果
  if (event.effect) {
    event.effect.forEach(id => relatedIds.add(id))
  }

  return relatedIds
}

/**
 * 递归获取事件的间接相关事件
 * @param {string} eventId - 事件ID
 * @param {number} depth - 递归深度（默认2层）
 * @param {Set<string>} visited - 已访问的事件ID（防止循环）
 * @returns {Set<string>} 相关事件ID集合
 */
export const getIndirectRelatedEvents = (eventId, depth = 2, visited = new Set()) => {
  if (depth === 0 || visited.has(eventId)) {
    return new Set()
  }

  visited.add(eventId)
  const relatedIds = getDirectRelatedEvents(eventId)

  if (depth > 1) {
    relatedIds.forEach(id => {
      const indirectIds = getIndirectRelatedEvents(id, depth - 1, visited)
      indirectIds.forEach(indirectId => relatedIds.add(indirectId))
    })
  }

  return relatedIds
}

/**
 * 获取共享相同人物的事件
 * @param {string} eventId - 事件ID
 * @returns {Set<string>} 相关事件ID集合
 */
export const getEventsBySharedCharacters = (eventId) => {
  const event = findEventById(eventId)
  if (!event || !event.characters) return new Set()

  const relatedIds = new Set()

  events.forEach(e => {
    if (e.id === eventId) return
    if (!e.characters) return

    // 检查是否有共同人物
    const hasSharedCharacter = e.characters.some(char =>
      event.characters.includes(char)
    )

    if (hasSharedCharacter) {
      relatedIds.add(e.id)
    }
  })

  return relatedIds
}

/**
 * 获取相同故事线的事件
 * @param {string} eventId - 事件ID
 * @returns {Set<string>} 相关事件ID集合
 */
export const getEventsByStoryline = (eventId) => {
  const event = findEventById(eventId)
  if (!event || !event.storylines) return new Set()

  const relatedIds = new Set()
  const mainStoryline = event.storylines[0]

  events.forEach(e => {
    if (e.id === eventId) return
    if (e.storylines && e.storylines[0] === mainStoryline) {
      relatedIds.add(e.id)
    }
  })

  return relatedIds
}

/**
 * 按集数筛选事件
 * @param {number} episode - 集数
 * @returns {Array} 事件数组
 */
export const getEventsByEpisode = (episode) => {
  return events.filter(event => event.episode === episode)
}

/**
 * 按事件类型筛选
 * @param {string} type - 事件类型
 * @returns {Array} 事件数组
 */
export const getEventsByType = (type) => {
  return events.filter(event => event.type === type)
}

/**
 * 搜索事件（按标题或描述）
 * @param {string} keyword - 搜索关键词
 * @returns {Array} 匹配的事件数组
 */
export const searchEvents = (keyword) => {
  const lowerKeyword = keyword.toLowerCase()
  return events.filter(event =>
    event.title.toLowerCase().includes(lowerKeyword) ||
    event.description.toLowerCase().includes(lowerKeyword)
  )
}
