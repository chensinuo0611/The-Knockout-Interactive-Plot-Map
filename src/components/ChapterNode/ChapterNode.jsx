import React, { useMemo } from 'react'
import { Handle, Position } from 'reactflow'
import './ChapterNode.css'

/**
 * 章节节点组件 - 用于Layer 1的章节视图
 */
const ChapterNode = ({ data }) => {
  const { chapter, isHighlighted, isDimmed } = data

  // 计算节点样式类名
  const nodeClassName = useMemo(() => {
    const classes = ['chapter-node']
    if (isHighlighted) classes.push('highlighted')
    if (isDimmed) classes.push('dimmed')
    return classes.join(' ')
  }, [isHighlighted, isDimmed])

  return (
    <div
      className={nodeClassName}
      style={{ borderColor: chapter.color }}
    >
      {/* 左侧连接点 */}
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: chapter.color }}
      />

      {/* 章节标题 */}
      <div className="chapter-title">{chapter.title}</div>

      {/* 章节副标题 */}
      <div className="chapter-subtitle">{chapter.subtitle}</div>

      {/* 事件数量徽章 */}
      <div className="chapter-badge">
        {chapter.eventIds.length} 个事件
      </div>

      {/* 点击提示 */}
      <div className="chapter-hint">点击展开 →</div>

      {/* 右侧连接点 */}
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: chapter.color }}
      />
    </div>
  )
}

export default ChapterNode
