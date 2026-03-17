import React, { useCallback, useState, useMemo } from 'react'
import ReactFlow, {
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
} from 'reactflow'
import 'reactflow/dist/style.css'
import './PlotTimeline.css'

import { events } from '../../data/events'
import { storylines } from '../../data/config'
import EventNode from '../EventNode'
import EventModal from '../EventModal'

// 注册自定义节点类型
const nodeTypes = {
  event: EventNode,
}

/**
 * 主时间轴组件
 * 使用React Flow实现横向时间轴 + 纵向故事线布局
 */
const PlotTimeline = () => {
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [highlightedEvents, setHighlightedEvents] = useState(new Set())
  const [hoveredEvent, setHoveredEvent] = useState(null)

  // 计算节点位置和数据
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    console.log('🔍 开始生成节点和连线')
    console.log('📊 事件总数:', events.length)
    console.log('📊 故事线配置:', storylines)

    const nodes = []
    const edges = []

    // 按故事线分组事件
    const eventsByStoryline = {}
    Object.keys(storylines).forEach(key => {
      eventsByStoryline[key] = []
    })

    events.forEach(event => {
      const mainStoryline = event.storylines[0]
      if (eventsByStoryline[mainStoryline]) {
        eventsByStoryline[mainStoryline].push(event)
      }
    })

  // 布局参数 - 严格的泳道布局
    const LANE_HEIGHT = 300  // 每条故事线的垂直间距（增大避免交叉）
    const EVENT_SPACING = 280  // 每个事件之间的水平间距（确保不重叠，节点max-width是220px）
    const START_X = 150
    const START_Y = 150

    // 为每个故事线创建节点（泳道布局）
    Object.entries(storylines).forEach(([key, storyline], laneIndex) => {
      const laneEvents = eventsByStoryline[key] || []
      const yPosition = START_Y + laneIndex * LANE_HEIGHT

      // 按该故事线内的事件顺序排列，确保不重叠
      laneEvents.forEach((event, eventIndex) => {
        const xPosition = START_X + eventIndex * EVENT_SPACING

        nodes.push({
          id: event.id,
          type: 'event',
          position: { x: xPosition, y: yPosition },
          data: {
            event,
            isHighlighted: false,
            isRelated: false,
            isDimmed: false,
          },
        })
      })
    })

    // 创建节点ID映射，用于验证连线
    const nodeIds = new Set(nodes.map(node => node.id))

    // 创建连线（因果关系）
    events.forEach(event => {
      if (event.cause && event.cause.length > 0) {
        event.cause.forEach(causeId => {
          // 验证source和target节点是否都存在
          if (causeId && nodeIds.has(causeId) && nodeIds.has(event.id)) {
            edges.push({
              id: `${causeId}-${event.id}`,
              source: causeId,
              target: event.id,
              type: 'smoothstep',
              animated: false,
              style: {
                stroke: 'var(--color-primary)',
                strokeWidth: 2,
              },
            })
          } else {
            console.warn(`⚠️ 跳过无效连线: ${causeId} → ${event.id}`, {
              causeExists: nodeIds.has(causeId),
              targetExists: nodeIds.has(event.id),
              causeId,
              targetId: event.id
            })
          }
        })
      }
    })

    console.log('✅ 节点生成完成，总数:', nodes.length)
    console.log('✅ 连线生成完成，总数:', edges.length)
    if (nodes.length > 0) {
      console.log('📍 第一个节点示例:', nodes[0])
    }

    return { nodes, edges }
  }, [])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  // 节点点击处理
  const handleNodeClick = useCallback((event, node) => {
    const eventData = node.data.event
    handleEventClick(eventData)
  }, [])

  // 点击事件处理
  const handleEventClick = useCallback((event) => {
    setSelectedEvent(event)
    highlightRelatedEvents(event)
  }, [])

  // 鼠标悬停处理
  const handleNodeMouseEnter = useCallback((event, node) => {
    const eventData = node.data.event
    setHoveredEvent(eventData)
    highlightRelatedEvents(eventData, true)
  }, [])

  const handleNodeMouseLeave = useCallback(() => {
    setHoveredEvent(null)
    if (!selectedEvent) {
      clearHighlight()
    }
  }, [selectedEvent])

  // 高亮相关事件
  const highlightRelatedEvents = useCallback((event, isHover = false) => {
    const relatedIds = new Set()

    // 添加直接前因
    if (event.cause) {
      event.cause.forEach(id => relatedIds.add(id))
    }

    // 添加直接后果
    if (event.effect) {
      event.effect.forEach(id => relatedIds.add(id))
    }

    // 添加当前事件
    relatedIds.add(event.id)

    setHighlightedEvents(relatedIds)

    // 更新节点状态
    setNodes(nodes =>
      nodes.map(node => ({
        ...node,
        data: {
          ...node.data,
          isHighlighted: node.id === event.id,
          isRelated: relatedIds.has(node.id) && node.id !== event.id,
          isDimmed: !relatedIds.has(node.id),
        },
      }))
    )

    // 更新连线状态
    setEdges(edges =>
      edges.map(edge => ({
        ...edge,
        animated: relatedIds.has(edge.source) && relatedIds.has(edge.target),
        style: {
          ...edge.style,
          stroke: relatedIds.has(edge.source) && relatedIds.has(edge.target)
            ? 'var(--color-primary-light)'
            : 'var(--color-primary)',
          strokeWidth: relatedIds.has(edge.source) && relatedIds.has(edge.target) ? 3 : 2,
          opacity: relatedIds.has(edge.source) && relatedIds.has(edge.target) ? 1 : 0.3,
        },
      }))
    )
  }, [setNodes, setEdges])

  // 清除高亮
  const clearHighlight = useCallback(() => {
    setHighlightedEvents(new Set())
    setNodes(nodes =>
      nodes.map(node => ({
        ...node,
        data: {
          ...node.data,
          isHighlighted: false,
          isRelated: false,
          isDimmed: false,
        },
      }))
    )
    setEdges(edges =>
      edges.map(edge => ({
        ...edge,
        animated: false,
        style: {
          ...edge.style,
          strokeWidth: 2,
          opacity: 1,
        },
      }))
    )
  }, [setNodes, setEdges])

  // 关闭模态框
  const handleCloseModal = useCallback(() => {
    setSelectedEvent(null)
    clearHighlight()
  }, [clearHighlight])

  return (
    <div className="plot-timeline">
      {/* React Flow画布 */}
      <div className="react-flow-wrapper">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onNodeMouseEnter={handleNodeMouseEnter}
          onNodeMouseLeave={handleNodeMouseLeave}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.1}
          maxZoom={2}
          defaultViewport={{ x: 50, y: 50, zoom: 0.6 }} // 调整默认视图，让节点清晰可见
        >
          <Background color="var(--color-primary)" gap={20} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(node) => {
              const storyline = node.data.event.storylines[0]
              return `var(--color-storyline-${storyline})`
            }}
            maskColor="rgba(0, 0, 0, 0.6)"
          />
        </ReactFlow>

        {/* 故事线图例 - 移到左下角 */}
        <div className="storyline-legend-overlay">
          {Object.entries(storylines).map(([key, storyline]) => (
            <div key={key} className="legend-item">
              <span
                className="legend-color"
                style={{ backgroundColor: `var(--color-storyline-${key})` }}
              ></span>
              <span className="legend-name">{storyline.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 事件详情模态框 */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={handleCloseModal}
          onEventClick={handleEventClick}
        />
      )}
    </div>
  )
}

export default PlotTimeline
