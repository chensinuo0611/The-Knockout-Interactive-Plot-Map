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
import { storylines, characters } from '../../data/config'
import { getSwimlanesByChapter, getEventOrderIndex } from '../../data/swimlanes'
import EventNode from '../EventNode'
import ChapterNode from '../ChapterNode'
import SwimlaneLabelNode from '../SwimlaneLabelNode'
import EventModal from '../EventModal'

// 注册自定义节点类型
const nodeTypes = {
  event: EventNode,
  chapter: ChapterNode,
  swimlaneLabel: SwimlaneLabelNode,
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

  // 生成事件视图的节点和连线 - 使用泳道布局
  const generateEventView = useMemo(() => {
    if (!selectedChapter) return { nodes: [], edges: [], swimlaneData: [] }

    // 获取该章节的泳道配置
    const chapterSwimlanes = getSwimlanesByChapter(selectedChapter.id)

    const chapterEvents = events.filter(event =>
      selectedChapter.eventIds.includes(event.id)
    )

    const nodes = []
    const edges = []

    // 如果没有泳道配置，使用旧的自动分组逻辑
    if (!chapterSwimlanes) {
      // 旧逻辑：自动按人物分组
      const characterOccurrence = {}
      chapterEvents.forEach(event => {
        event.characters.forEach(charId => {
          if (characters[charId]) {
            characterOccurrence[charId] = (characterOccurrence[charId] || 0) + 1
          }
        })
      })

      const mainCharacters = Object.entries(characterOccurrence)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([charId]) => charId)

      console.log('🎭 主要人物:', mainCharacters)

      const eventsByCharacter = {}
      mainCharacters.forEach(charId => {
        eventsByCharacter[charId] = []
      })

      chapterEvents.forEach(event => {
        const mainChar = event.characters.find(id => mainCharacters.includes(id)) || event.characters[0]
        if (mainChar && eventsByCharacter[mainChar]) {
          eventsByCharacter[mainChar].push(event)
        }
      })

      mainCharacters.forEach((charId, index) => {
        const count = eventsByCharacter[charId]?.length || 0
        console.log(`泳道${index + 1} - ${characters[charId]?.name}: ${count}个事件`)
      })

      const LANE_HEIGHT = 250
      const START_X = 300
      const START_Y = 100
      const CARD_WIDTH = 240
      const MIN_SPACING = 30

      mainCharacters.forEach((charId, laneIndex) => {
        const laneEvents = eventsByCharacter[charId] || []
        if (laneEvents.length === 0) return

        const baseY = START_Y + laneIndex * LANE_HEIGHT

        console.log(`📍 泳道${laneIndex + 1} (${characters[charId]?.name}) Y坐标: ${baseY}`)

        const sortedEvents = [...laneEvents].sort((a, b) => a.episode - b.episode)

        const positions = []
        sortedEvents.forEach((event, index) => {
          let xPosition = START_X + event.episode * 120

          let hasCollision = true
          let attempts = 0
          const maxAttempts = 20

          while (hasCollision && attempts < maxAttempts) {
            hasCollision = false

            for (const pos of positions) {
              const distance = Math.abs(xPosition - pos.x)
              if (distance < CARD_WIDTH + MIN_SPACING) {
                xPosition = pos.x + CARD_WIDTH + MIN_SPACING
                hasCollision = true
              }
            }

            attempts++
          }

          positions.push({ x: xPosition, event })

          console.log(`  事件 ${event.id} (${event.title}): x=${xPosition}, y=${baseY}`)

          nodes.push({
            id: event.id,
            type: 'event',
            position: { x: xPosition, y: baseY },
            data: {
              event,
              isHighlighted: false,
              isRelated: false,
              isDimmed: false,
            },
          })
        })
      })

      console.log(`✅ 总共创建了 ${nodes.length} 个节点`)

      const nodeIds = new Set(nodes.map(n => n.id))
      const edgeSet = new Set()

      chapterEvents.forEach(event => {
        if (event.cause && event.cause.length > 0) {
          event.cause.forEach(causeId => {
            if (nodeIds.has(causeId) && nodeIds.has(event.id)) {
              const edgeId = `${causeId}-${event.id}`
              if (!edgeSet.has(edgeId)) {
                edgeSet.add(edgeId)
                edges.push({
                  id: edgeId,
                  source: causeId,
                  target: event.id,
                  type: 'smoothstep',
                  animated: false,
                  style: {
                    stroke: '#666666',
                    strokeWidth: 2,
                    opacity: 0.5,
                  },
                })
              }
            }
          })
        }
      })

      return { nodes, edges, swimlaneData: mainCharacters.map(charId => ({ characters: [charId] })) }
    }

    // 新逻辑：使用泳道配置
    console.log('🏊 使用泳道配置:', chapterSwimlanes)

    const LANE_HEIGHT = 250
    const LABEL_X = 20 // 泳道标签的X位置（左侧固定）
    const START_X = 300 // 增大起始X坐标，确保泳道标签和事件卡片之间有足够间距
    const START_Y = 100
    const CARD_WIDTH = 240
    const MIN_SPACING = 30
    const EVENT_SPACING = 300 // 事件之间的基础间距

    // 垂直居中对齐计算
    const EVENT_HEIGHT = 180 // 事件节点图片框高度（用于与泳道标签居中对齐）
    const LABEL_HEIGHT = 76  // 泳道标签节点高度（约估）
    const LABEL_OFFSET = (EVENT_HEIGHT - LABEL_HEIGHT) / 2 // 居中偏移 = (180 - 76) / 2 = 52

    // 按泳道布局事件
    chapterSwimlanes.lanes.forEach((swimlane, laneIndex) => {
      const laneEvents = chapterEvents.filter(event => swimlane.eventIds.includes(event.id))

      const baseY = START_Y + laneIndex * LANE_HEIGHT

      // 为每个泳道添加标签节点（人物头像和名称）
      nodes.push({
        id: `swimlane-label-${swimlane.id}`,
        type: 'swimlaneLabel',
        position: { x: LABEL_X, y: baseY + LABEL_OFFSET }, // 垂直居中对齐
        data: {
          swimlane,
        },
        draggable: false, // 不可拖拽
        selectable: false, // 不可选中
        focusable: false, // 不可聚焦
      })

      if (laneEvents.length === 0) return

      console.log(`📍 泳道${laneIndex + 1} (${swimlane.name}) Y坐标: ${baseY}`)

      // 按照章节配置的事件顺序排序
      const sortedEvents = [...laneEvents].sort((a, b) => {
        const orderA = getEventOrderIndex(selectedChapter.id, a.id)
        const orderB = getEventOrderIndex(selectedChapter.id, b.id)
        return orderA - orderB
      })

      console.log(`  排序后的事件:`, sortedEvents.map(e => `${e.id}(${getEventOrderIndex(selectedChapter.id, e.id)})`).join(', '))

      // 防碰撞算法：计算每个事件的X位置
      const positions = []
      sortedEvents.forEach((event, index) => {
        // 使用事件在章节中的顺序索引来计算X坐标
        const orderIndex = getEventOrderIndex(selectedChapter.id, event.id)
        let xPosition = START_X + orderIndex * EVENT_SPACING

        let hasCollision = true
        let attempts = 0
        const maxAttempts = 20

        while (hasCollision && attempts < maxAttempts) {
          hasCollision = false

          for (const pos of positions) {
            const distance = Math.abs(xPosition - pos.x)
            if (distance < CARD_WIDTH + MIN_SPACING) {
              xPosition = pos.x + CARD_WIDTH + MIN_SPACING
              hasCollision = true
            }
          }

          attempts++
        }

        positions.push({ x: xPosition, event })

        console.log(`  事件 ${event.id} (${event.title}): 顺序=${orderIndex}, x=${xPosition}, y=${baseY}`)

        nodes.push({
          id: event.id,
          type: 'event',
          position: { x: xPosition, y: baseY },
          data: {
            event,
            isHighlighted: false,
            isRelated: false,
            isDimmed: false,
          },
        })
      })
    })

    console.log(`✅ 总共创建了 ${nodes.length} 个节点`)

    // 创建连线
    const nodeIds = new Set(nodes.map(n => n.id))
    const edgeSet = new Set()

    chapterEvents.forEach(event => {
      if (event.cause && event.cause.length > 0) {
        event.cause.forEach(causeId => {
          if (nodeIds.has(causeId) && nodeIds.has(event.id)) {
            const edgeId = `${causeId}-${event.id}`
            if (!edgeSet.has(edgeId)) {
              edgeSet.add(edgeId)
              edges.push({
                id: edgeId,
                source: causeId,
                target: event.id,
                type: 'smoothstep',
                animated: false,
                style: {
                  stroke: '#666666',
                  strokeWidth: 2,
                  opacity: 0.5,
                },
              })
            }
          }
        })
      }
    })

    return { nodes, edges, swimlaneData: chapterSwimlanes.lanes }
  }, [selectedChapter])

  // 根据当前视图选择节点和连线
  const { nodes: initialNodes, edges: initialEdges, swimlaneData } = useMemo(() => {
    return currentView === 'chapters' ? { ...generateChapterView, swimlaneData: [] } : generateEventView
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
      nodes.map(node => {
        // 泳道标签节点不需要修改状态
        if (node.type === 'swimlaneLabel') {
          return node
        }

        return {
          ...node,
          data: {
            ...node.data,
            isHighlighted: node.id === event.id,
            isRelated: relatedIds.has(node.id) && node.id !== event.id,
            isDimmed: !relatedIds.has(node.id),
          },
        }
      })
    )

    setEdges(edges =>
      edges.map(edge => {
        const isRelated = relatedIds.has(edge.source) && relatedIds.has(edge.target)
        return {
          ...edge,
          animated: isRelated,
          style: {
            stroke: isRelated ? '#f5d875' : '#666666',
            strokeWidth: isRelated ? 4 : 2,
            opacity: isRelated ? 1 : 0.5,
          },
        }
      })
    )
  }, [setNodes, setEdges])

  // 事件节点点击 - 显示详情
  const handleEventClick = useCallback((event, node) => {
    const eventData = node.data.event
    setSelectedEvent(eventData)
    highlightRelatedEvents(eventData)
  }, [highlightRelatedEvents])

  // 节点鼠标进入 - 高亮相关事件和连线
  const handleNodeMouseEnter = useCallback((event, node) => {
    // 忽略泳道标签节点
    if (node.type === 'swimlaneLabel') {
      return
    }

    if (currentView === 'events' && node.data.event) {
      highlightRelatedEvents(node.data.event)
    }
  }, [currentView, highlightRelatedEvents])

  // 节点鼠标离开 - 清除高亮（除非已经打开了模态框）
  const handleNodeMouseLeave = useCallback(() => {
    if (currentView === 'events' && !selectedEvent) {
      // 重置所有节点状态（跳过泳道标签节点）
      setNodes(nodes =>
        nodes.map(node => {
          if (node.type === 'swimlaneLabel') {
            return node
          }

          return {
            ...node,
            data: {
              ...node.data,
              isHighlighted: false,
              isRelated: false,
              isDimmed: false,
            },
          }
        })
      )

      // 重置所有边状态
      setEdges(edges =>
        edges.map(edge => ({
          ...edge,
          animated: false,
          style: {
            stroke: '#666666',
            strokeWidth: 2,
            opacity: 0.5,
          },
        }))
      )
    }
  }, [currentView, selectedEvent, setNodes, setEdges])

  // 节点点击路由
  const handleNodeClick = useCallback((event, node) => {
    // 忽略泳道标签节点的点击
    if (node.type === 'swimlaneLabel') {
      return
    }

    if (currentView === 'chapters') {
      handleChapterClick(event, node)
    } else {
      handleEventClick(event, node)
    }
  }, [currentView, handleChapterClick, handleEventClick])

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
      nodes.map(node => {
        if (node.type === 'swimlaneLabel') {
          return node
        }

        return {
          ...node,
          data: {
            ...node.data,
            isHighlighted: false,
            isRelated: false,
            isDimmed: false,
          },
        }
      })
    )
    setEdges(edges =>
      edges.map(edge => ({
        ...edge,
        animated: false,
        style: {
          stroke: '#666666',
          strokeWidth: 2,
          opacity: 0.5,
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
          >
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
          defaultViewport={{ x: 50, y: 50, zoom: currentView === 'chapters' ? 0.8 : 0.6 }}
        >
          <Background color="var(--gold-dim)" gap={20} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(node) => {
              if (node.type === 'chapter') {
                return node.data.chapter.color
              }
              if (node.type === 'swimlaneLabel') {
                return 'rgba(201, 165, 90, 0.5)' // 泳道标签用金色
              }
              const storyline = node.data.event?.storylines?.[0]
              return storyline ? `var(--color-storyline-${storyline})` : '#666666'
            }}
            maskColor="rgba(0, 0, 0, 0.6)"
          />
        </ReactFlow>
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
