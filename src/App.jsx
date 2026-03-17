import React, { useState, useEffect } from 'react'
import PlotTimeline from './components/PlotTimeline'
import ImageManager from './components/ImageManager/ImageManager'
import CharacterManager from './components/CharacterManager/CharacterManager'

function App() {
  const [currentPage, setCurrentPage] = useState('timeline')

  useEffect(() => {
    // 监听 hash 变化
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1) // 移除 #
      setCurrentPage(hash || 'timeline')
    }

    handleHashChange() // 初始化
    window.addEventListener('hashchange', handleHashChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  // 路由渲染
  const renderPage = () => {
    switch (currentPage) {
      case 'admin':
        return <ImageManager />
      case 'characters':
        return <CharacterManager />
      default:
        return <PlotTimeline />
    }
  }

  return (
    <div className="app">
      {renderPage()}
    </div>
  )
}

export default App
