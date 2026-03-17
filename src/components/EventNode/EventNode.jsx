import React, { useState, useEffect } from 'react'
import { Handle, Position } from 'reactflow'
import './EventNode.css'
import { getEventImage } from '../../utils/imageUtils'

/**
 * 事件节点组件 - 4:3 剧照卡片版
 */
const EventNode = ({ data }) => {
  const { event, isHighlighted, isRelated, isDimmed } = data
  const [imageSrc, setImageSrc] = useState(null)
  const [imageError, setImageError] = useState(false)

  // 构建节点类名
  const nodeClassName = [
    'event-node',
    `event-type-${event.type}`,
    isHighlighted && 'highlighted',
    isRelated && 'related',
    isDimmed && 'dimmed',
  ]
    .filter(Boolean)
    .join(' ')

  // 加载图片（优先静态文件，回退到 localStorage）
  useEffect(() => {
    const { filePath, localStorageData } = getEventImage(event.id)

    // 先尝试静态文件路径
    const img = new Image()
    img.onload = () => {
      setImageSrc(filePath)
      setImageError(false)
    }
    img.onerror = () => {
      // 静态文件加载失败，尝试 localStorage
      if (localStorageData) {
        setImageSrc(localStorageData)
        setImageError(false)
      } else {
        setImageError(true)
      }
    }
    img.src = filePath
  }, [event.id])

  return (
    <div className={nodeClassName}>
      <Handle type="target" position={Position.Left} />

      {/* 剧照图片框（4:3，填满） */}
      <div className="event-image-box">
        {imageSrc && !imageError ? (
          <img src={imageSrc} alt={event.title} />
        ) : (
          <span className="image-placeholder">📷 暂无剧照</span>
        )}
      </div>

      {/* 事件标题（框外下方，垂直居中） */}
      <div className="event-title-below">{event.title}</div>

      <Handle type="source" position={Position.Right} />
    </div>
  )
}

export default EventNode
