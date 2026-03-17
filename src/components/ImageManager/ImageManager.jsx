import React, { useState, useEffect } from 'react'
import { events } from '../../data/events'
import './ImageManager.css'

/**
 * 图片管理页面 - 为每个事件上传剧照
 */
const ImageManager = () => {
  const [images, setImages] = useState({})

  // 从 localStorage 加载已保存的图片
  useEffect(() => {
    const savedImages = {}
    events.forEach(event => {
      const savedImage = localStorage.getItem(`event-image-${event.id}`)
      if (savedImage) {
        savedImages[event.id] = savedImage
      }
    })
    setImages(savedImages)
  }, [])

  // 处理图片上传
  const handleImageUpload = (eventId, file) => {
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64String = reader.result
      // 保存到 localStorage
      localStorage.setItem(`event-image-${eventId}`, base64String)
      // 更新状态
      setImages(prev => ({
        ...prev,
        [eventId]: base64String
      }))
    }
    reader.readAsDataURL(file)
  }

  // 删除图片
  const handleImageRemove = (eventId) => {
    localStorage.removeItem(`event-image-${eventId}`)
    setImages(prev => {
      const newImages = { ...prev }
      delete newImages[eventId]
      return newImages
    })
  }

  // 导出所有图片数据
  const handleExportData = () => {
    const dataStr = JSON.stringify(images, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'event-images-backup.json'
    link.click()
  }

  // 导入图片数据
  const handleImportData = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result)
        // 保存到 localStorage
        Object.entries(importedData).forEach(([eventId, imageData]) => {
          localStorage.setItem(`event-image-${eventId}`, imageData)
        })
        setImages(importedData)
        alert('导入成功！')
      } catch (error) {
        alert('导入失败：' + error.message)
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="image-manager">
      <header className="manager-header">
        <h1>🎬 狂飙剧照管理</h1>
        <div className="manager-actions">
          <button className="btn-export" onClick={handleExportData}>
            💾 导出数据
          </button>
          <label className="btn-import">
            📥 导入数据
            <input
              type="file"
              accept=".json"
              onChange={handleImportData}
              style={{ display: 'none' }}
            />
          </label>
          <a href="/" className="btn-back">← 返回主页</a>
        </div>
      </header>

      <div className="events-grid">
        {events.map(event => (
          <div key={event.id} className="event-card">
            <div className="event-preview">
              {images[event.id] ? (
                <img src={images[event.id]} alt={event.title} />
              ) : (
                <div className="placeholder">📷 暂无剧照</div>
              )}
            </div>

            <div className="event-info">
              <div className="event-id">ID: {event.id}</div>
              <h3 className="event-name">{event.title}</h3>
              <p className="event-episode">
                {event.episode > 0 ? `第${event.episode}集` : '故事背景'}
              </p>

              <div className="event-actions">
                <label className="btn-upload">
                  {images[event.id] ? '更换图片' : '上传图片'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(event.id, e.target.files[0])}
                    style={{ display: 'none' }}
                  />
                </label>
                {images[event.id] && (
                  <button
                    className="btn-remove"
                    onClick={() => handleImageRemove(event.id)}
                  >
                    删除
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ImageManager
