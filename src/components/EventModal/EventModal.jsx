import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './EventModal.css'
import { characters, eventTypes } from '../../data/config'
import { findEventById } from '../../utils/eventUtils'
import { getCharacterAvatar } from '../../utils/imageUtils'

/**
 * 事件详情模态框组件
 * 参考image #6的卡片设计，展示完整的剧情信息
 */
const EventModal = ({ event, onClose, onEventClick }) => {
  if (!event) return null

  // 获取事件类型配置
  const eventTypeConfig = eventTypes[event.type] || eventTypes.clue

  // 处理点击背景关闭
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  // 处理点击相关事件
  const handleRelatedEventClick = (eventId) => {
    const relatedEvent = findEventById(eventId)
    if (relatedEvent && onEventClick) {
      onEventClick(relatedEvent)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        className="event-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="event-modal"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* 标题栏 */}
          <div className="modal-header">
            <div className="modal-title-section">
              <h2 className="modal-title">{event.title}</h2>
            </div>
            <button className="modal-close-btn" onClick={onClose}>
              ✕
            </button>
          </div>

          {/* 内容区域 */}
          <div className="modal-body">
            {/* 多媒体占位符 */}
            {event.media && (event.media.images?.length > 0 || event.media.videos?.length > 0) && (
              <div className="modal-media-placeholder">
                <div className="media-placeholder-icon">🎬</div>
                <div className="media-placeholder-text">多媒体内容占位符</div>
                <div className="media-placeholder-hint">
                  (未来可添加剧照和视频片段)
                </div>
              </div>
            )}

            {/* 事件详情 */}
            <section className="modal-section">
              <h3 className="section-title">事件详情</h3>
              <p className="event-description">{event.description}</p>
            </section>

            {/* 前因 */}
            {event.cause && event.cause.length > 0 && (
              <section className="modal-section">
                <h3 className="section-title">前因</h3>
                <div className="related-events-list">
                  {event.cause.map((causeId) => {
                    const causeEvent = findEventById(causeId)
                    return causeEvent ? (
                      <div
                        key={causeId}
                        className="related-event-item"
                        onClick={() => handleRelatedEventClick(causeId)}
                        title={causeEvent.description.substring(0, 100) + '...'}
                      >
                        <span className="related-event-arrow">⬅</span>
                        <span className="related-event-title">{causeEvent.title}</span>
                      </div>
                    ) : null
                  })}
                </div>
                <p className="related-hint">点击可跳转到相关事件</p>
              </section>
            )}

            {/* 后果 */}
            {event.effect && event.effect.length > 0 && (
              <section className="modal-section">
                <h3 className="section-title">后果</h3>
                <div className="related-events-list">
                  {event.effect.map((effectId) => {
                    const effectEvent = findEventById(effectId)
                    return effectEvent ? (
                      <div
                        key={effectId}
                        className="related-event-item"
                        onClick={() => handleRelatedEventClick(effectId)}
                        title={effectEvent.description.substring(0, 100) + '...'}
                      >
                        <span className="related-event-arrow">➡</span>
                        <span className="related-event-title">{effectEvent.title}</span>
                      </div>
                    ) : null
                  })}
                </div>
                <p className="related-hint">点击可跳转到相关事件</p>
              </section>
            )}

            {/* 关键人物 */}
            {event.characters && event.characters.length > 0 && (
              <section className="modal-section">
                <h3 className="section-title">关键人物</h3>
                <div className="characters-list">
                  {event.characters.map((charId) => {
                    const char = characters[charId]
                    return char ? (
                      <CharacterAvatar key={charId} characterId={charId} characterName={char.name} />
                    ) : null
                  })}
                </div>
              </section>
            )}

            {/* 关键台词 */}
            {event.quotes && event.quotes.length > 0 && (
              <section className="modal-section quotes-section">
                <h3 className="section-title">关键台词</h3>
                <div className="quotes-list">
                  {event.quotes.map((quote, index) => (
                    <blockquote key={index} className="quote-item">
                      "{quote}"
                    </blockquote>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* 装饰性印章 */}
          <div className="modal-seal">狂飙</div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

/**
 * 人物头像组件 - 显示圆形头像+名字
 */
const CharacterAvatar = ({ characterId, characterName }) => {
  const [avatarSrc, setAvatarSrc] = useState(null)
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    const { filePath, localStorageData } = getCharacterAvatar(characterId)

    // 先尝试静态文件路径
    const img = new Image()
    img.onload = () => {
      setAvatarSrc(filePath)
      setImageError(false)
    }
    img.onerror = () => {
      // 静态文件加载失败，尝试 localStorage
      if (localStorageData) {
        setAvatarSrc(localStorageData)
        setImageError(false)
      } else {
        setImageError(true)
      }
    }
    img.src = filePath
  }, [characterId])

  return (
    <div className="character-avatar-item">
      <div className="character-avatar-circle">
        {avatarSrc && !imageError ? (
          <img src={avatarSrc} alt={characterName} />
        ) : (
          <span className="character-avatar-placeholder">👤</span>
        )}
      </div>
      <span className="character-name">{characterName}</span>
    </div>
  )
}

export default EventModal
