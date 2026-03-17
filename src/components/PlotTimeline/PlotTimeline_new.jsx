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
import { chapters, getChapterById } from '../../data/chapters'
import { storylines } from '../../data/config'
import EventNode from '../EventNode'
import ChapterNode from '../ChapterNode'
import EventModal from '../EventModal'

// 注册自定义节点类型
const nodeTypes = {
  event: EventNode,
  chapter: ChapterNode,
}

/**
 * 主时间轴组件 - 支持两层视图
 * Layer 1: 章节视图（默认）
 * Layer 2: 事件视图（点击章节后展开）
 */
const PlotTimeline = () => {
  // 视图状态
  const [currentView, setCurrentView] = useState('chapters') // 'chapters' | 'events'
  const [selectedChapter, setSelectedChapter] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [highlightedEvents, setHighlightedEvents] = useState(new Set())

  // 生成章节视图的节点和连线
  const generateChapterView = useMemo(() => {
    const nodes = []
    const edges = []

    const CHAPTER_SPACING = 450
    const START_X = 200
    const START_Y = 300

    chapters.forEach((chapter, index) => {
      const xPosition = START_X + index * CHAPTER_SPACING

      nodes.push({
        id: chapter.id,
        type: 'chapter',
        position: { x: xPosition, y: START_Y },
        data: {
          chapter,
          isHighlighted: false,
          isDimmed: false,
        },
      })

      // 创建章节之间的连线
      if (index > 0) {
        edges.push({
          id: `${chapters[index - 1].id}-${chapter.id}`,
          source: chapters[index - 1].id,
          target: chapter.id,
          type: 'smoothstep',
          animated: true,
          style: {
            stroke: chapter.color,
            strokeWidth: 3,
          },
        })
      }
    })

    return { nodes, edges }
  }, [])

  // 生成事件视图的节点和连线
  const generateEventView = useMemo(() => {
    if (!selectedChapter) return { nodes: [], edges: [] }

    const chapterEvents = events.filter(event =>
      selectedChapter.eventIds.includes(event.id)
    )

    const nodes = []
    const edges = []

    // 按故事线分组
    const eventsByStoryline = {}
    Object.keys(storylines).forEach(key => {
      eventsByStoryline[key] = []
    })

    chapterEvents.forEach(event => {
      const mainStoryline = event.storylines[0]
      if (eventsByStoryline[mainStoryline]) {
        eventsByStoryline[mainStoryline].push(event)
      }
    })

    const LANE_HEIGHT = 280
    const EVENT_SPACING = 300
    const START_X = 150
    const START_Y = 150

    // 创建节点
    Object.entries(storylines).forEach(([key, storyline], laneIndex) => {
      const laneEvents = eventsByStoryline[key] || []
      if (laneEvents.length === 0) return

      const yPosition = START_Y + laneIndex * LANE_HEIGHT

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

    // 创建连线（只连接当前章节内的事件）
    const nodeIds = new Set(nodes.map(n => n.id))

    chapterEvents.forEach(event => {
      if (event.cause && event.cause.length > 0) {
        event.cause.forEach(causeId => {
          if (nodeIds.has(causeId) && nodeIds.has(event.id)) {
            edges.push({
              id: `${causeId}-${event.id}`,
              source: causeId,
              target: event.id,
              type: 'smoothstep',
              animated: false,
              style: {
                stroke: 'var(--gold-standard)',
                strokeWidth: 2,
              },
            })
          }
        })
      }
    })

    return { nodes, edges }
  }, [selectedChapter])

  // 根据当前视图选择节点和连线
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    return currentView === 'chapters' ? generateChapterView : generateEventView
  }, [currentView, generateChapterView, generateEventView])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  // 更新节点和边当视图切换时
  React.useEffect(() => {
    setNodes(initialNodes)
    setEdges(initialEdges)
  }, [initialNodes, initialEdges, setNodes, setEdges])

  // 章节节点点击 - 切换到事件视图
  const handleChapterClick = useCallback((event, node) => {
    const chapter = chapters.find(c => c.id === node.id)
    if (chapter) {
      setSelectedChapter(chapter)
      setCurrentView('events')
    }
  }, [])

  // 事件节点点击 - 显示详情
  const handleEventClick = useCallback((event, node) => {
    const eventData = node.data.event
    setSelectedEvent(eventData)
    highlightRelatedEvents(eventData)
  }, [])

  // 节点点击路由
  const handleNodeClick = useCallback((event, node) => {
    if (currentView === 'chapters') {
      handleChapterClick(event, node)
    } else {
      handleEventClick(event, node)
    }
  }, [currentView, handleChapterClick, handleEventClick])

  // 高亮相关事件
  const highlightRelatedEvents = useCallback((event) => {
    const relatedIds = new Set()

    if (event.cause) {
      event.cause.forEach(id => relatedIds.add(id))
    }
    if (event.effect) {
      event.effect.forEach(id => relatedIds.add(id))
    }
    relatedIds.add(event.id)

    setHighlightedEvents(relatedIds)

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

    setEdges(edges =>
      edges.map(edge => ({
        ...edge,
        animated: relatedIds.has(edge.source) && relatedIds.has(edge.target),
        style: {
          ...edge.style,
          stroke: relatedIds.has(edge.source) && relatedIds.has(edge.target)
            ? 'var(--gold-brilliant)'
            : 'var(--gold-standard)',
          strokeWidth: relatedIds.has(edge.source) && relatedIds.has(edge.target) ? 3 : 2,
          opacity: relatedIds.has(edge.source) && relatedIds.has(edge.target) ? 1 : 0.3,
        },
      }))
    )
  }, [setNodes, setEdges])

  // 返回章节视图
  const handleBackToChapters = useCallback(() => {
    setCurrentView('chapters')
    setSelectedChapter(null)
    setSelectedEvent(null)
    setHighlightedEvents(new Set())
  }, [])

  // 章节导航切换
  const handleChapterNav = useCallback((chapter) => {
    setSelectedChapter(chapter)
    setCurrentView('events')
    setSelectedEvent(null)
    setHighlightedEvents(new Set())
  }, [])

  // 关闭模态框
  const handleCloseModal = useCallback(() => {
    setSelectedEvent(null)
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

  return (
    <div className="plot-timeline">
      {/* 顶部章节导航条 */}
      <div className="chapter-navigation">
        {chapters.map(chapter => (
          <button
            key={chapter.id}
            className={`chapter-nav-item ${selectedChapter?.id === chapter.id ? 'active' : ''}`}
            onClick={() => handleChapterNav(chapter)}
            style={{ borderColor: chapter.color }}
          >
            <span className="chapter-nav-icon">{chapter.icon}</span>
            <span className="chapter-nav-title">{chapter.title}</span>
          </button>
        ))}
      </div>

      {/* 返回按钮（仅在事件视图显示） */}
      {currentView === 'events' && (
        <button className="back-button" onClick={handleBackToChapters}>
          ← 返回章节视图
        </button>
      )}

      {/* 当前位置指示 */}
      {currentView === 'events' && selectedChapter && (
        <div className="current-location">
          <span className="location-icon">{selectedChapter.icon}</span>
          <span className="location-text">{selectedChapter.title}</span>
          <span className="location-subtitle"> - {selectedChapter.subtitle}</span>
        </div>
      )}

      {/* React Flow画布 */}
      <div className="react-flow-wrapper">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.1}
          maxZoom={2}
          defaultViewport={{ x: 50, y: 50, zoom: currentView === 'chapters' ? 0.8 : 0.6 }}
        >
          <Background color="var(--gold-dim)" gap={20} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(node) => {
              if (node.type === 'chapter') {
                return node.data.chapter.color
              }
              const storyline = node.data.event.storylines[0]
              return `var(--color-storyline-${storyline})`
            }}
            maskColor="rgba(0, 0, 0, 0.6)"
          />
        </ReactFlow>

        {/* 故事线图例 - 仅在事件视图显示 */}
        {currentView === 'events' && (
          <div className="storyline-legend-overlay">
            {Object.entries(storylines).map(([key, storyline]) => {
              // 只显示当前章节有事件的故事线
              const hasEvents = events.some(
                e => selectedChapter.eventIds.includes(e.id) && e.storylines[0] === key
              )
              if (!hasEvents) return null

              return (
                <div key={key} className="legend-item">
                  <span
                    className="legend-color"
                    style={{ backgroundColor: `var(--color-storyline-${key})` }}
                  ></span>
                  <span className="legend-name">{storyline.name}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* 事件详情模态框 */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={handleCloseModal}
          onEventClick={(evt) => {
            setSelectedEvent(evt)
            highlightRelatedEvents(evt)
          }}
        />
      )}
    </div>
  )
}

export default PlotTimeline
