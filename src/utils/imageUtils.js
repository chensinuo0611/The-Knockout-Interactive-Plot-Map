/**
 * 图片路径工具函数
 * 用于获取事件剧照和人物头像的路径
 */

/**
 * 获取事件剧照路径
 * @param {string} eventId - 事件ID (如 'e_01', 'bg_01')
 * @returns {string|null} - 图片路径，如果不存在返回 null
 */
export function getEventImagePath(eventId) {
  // 支持的图片格式
  const formats = ['jpg', 'jpeg', 'png', 'webp']

  // 尝试不同格式（默认优先 jpg）
  for (const format of formats) {
    const path = `/images/events/${eventId}.${format}`
    // 这里直接返回路径，由浏览器处理404
    // 如果需要检查文件是否存在，需要后端支持
    return path
  }

  // 默认返回 jpg 格式路径
  return `/images/events/${eventId}.jpg`
}

/**
 * 获取人物头像路径
 * @param {string} characterId - 人物ID (如 'gaoqiqiang', 'anxin')
 * @returns {string|null} - 图片路径，如果不存在返回 null
 */
export function getCharacterAvatarPath(characterId) {
  // 默认返回 jpg 格式路径
  return `/images/characters/${characterId}.jpg`
}

/**
 * 检查图片是否存在（需要先尝试加载）
 * @param {string} imagePath - 图片路径
 * @returns {Promise<boolean>} - 图片是否存在
 */
export function checkImageExists(imagePath) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = imagePath
  })
}

/**
 * 获取事件剧照，带回退到 localStorage
 * @param {string} eventId - 事件ID
 * @returns {string|null} - 图片路径或 base64 数据
 */
export function getEventImage(eventId) {
  // 优先使用文件系统中的图片
  const filePath = getEventImagePath(eventId)

  // 检查 localStorage 中是否有备用数据
  const localStorageData = localStorage.getItem(`event-image-${eventId}`)

  // 返回文件路径，如果加载失败则组件可以尝试 localStorage
  return { filePath, localStorageData }
}

/**
 * 获取人物头像，带回退到 localStorage
 * @param {string} characterId - 人物ID
 * @returns {string|null} - 图片路径或 base64 数据
 */
export function getCharacterAvatar(characterId) {
  // 优先使用文件系统中的图片
  const filePath = getCharacterAvatarPath(characterId)

  // 检查 localStorage 中是否有备用数据
  const localStorageData = localStorage.getItem(`character-avatar-${characterId}`)

  // 返回文件路径，如果加载失败则组件可以尝试 localStorage
  return { filePath, localStorageData }
}
