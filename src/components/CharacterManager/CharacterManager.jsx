import React, { useState, useEffect } from 'react'
import { characters } from '../../data/config'
import './CharacterManager.css'

/**
 * 人物头像管理页面 - 为每个角色上传头像
 */
const CharacterManager = () => {
  const [avatars, setAvatars] = useState({})

  // 从 localStorage 加载已保存的头像
  useEffect(() => {
    const savedAvatars = {}
    Object.keys(characters).forEach(charId => {
      const savedAvatar = localStorage.getItem(`character-avatar-${charId}`)
      if (savedAvatar) {
        savedAvatars[charId] = savedAvatar
      }
    })
    setAvatars(savedAvatars)
  }, [])

  // 处理头像上传
  const handleAvatarUpload = (charId, file) => {
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64String = reader.result
      // 保存到 localStorage
      localStorage.setItem(`character-avatar-${charId}`, base64String)
      // 更新状态
      setAvatars(prev => ({
        ...prev,
        [charId]: base64String
      }))
    }
    reader.readAsDataURL(file)
  }

  // 删除头像
  const handleAvatarRemove = (charId) => {
    localStorage.removeItem(`character-avatar-${charId}`)
    setAvatars(prev => {
      const newAvatars = { ...prev }
      delete newAvatars[charId]
      return newAvatars
    })
  }

  // 导出所有头像数据
  const handleExportData = () => {
    const dataStr = JSON.stringify(avatars, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'character-avatars-backup.json'
    link.click()
  }

  // 导入头像数据
  const handleImportData = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result)
        // 保存到 localStorage
        Object.entries(importedData).forEach(([charId, avatarData]) => {
          localStorage.setItem(`character-avatar-${charId}`, avatarData)
        })
        setAvatars(importedData)
        alert('导入成功！')
      } catch (error) {
        alert('导入失败：' + error.message)
      }
    }
    reader.readAsText(file)
  }

  // 统计上传进度
  const uploadedCount = Object.keys(avatars).length
  const totalCount = Object.keys(characters).length
  const progress = Math.round((uploadedCount / totalCount) * 100)

  return (
    <div className="character-manager">
      <header className="manager-header">
        <div className="header-title">
          <h1>👤 狂飙人物头像管理</h1>
          <div className="progress-bar-container">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <span className="progress-text">
              {uploadedCount}/{totalCount} ({progress}%)
            </span>
          </div>
        </div>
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

      <div className="characters-grid">
        {Object.entries(characters).map(([charId, character]) => (
          <div key={charId} className="character-card">
            <div className="character-preview">
              {avatars[charId] ? (
                <img src={avatars[charId]} alt={character.name} />
              ) : (
                <div className="placeholder">
                  <span className="placeholder-icon">👤</span>
                  <span className="placeholder-text">暂无头像</span>
                </div>
              )}
            </div>

            <div className="character-info">
              <div className="character-id">ID: {charId}</div>
              <h3 className="character-name">{character.name}</h3>
              <div
                className="character-color-tag"
                style={{
                  backgroundColor: character.color,
                  color: '#fff',
                  textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                }}
              >
                代表色: {character.color}
              </div>

              <div className="character-actions">
                <label className="btn-upload">
                  {avatars[charId] ? '更换头像' : '上传头像'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleAvatarUpload(charId, e.target.files[0])}
                    style={{ display: 'none' }}
                  />
                </label>
                {avatars[charId] && (
                  <button
                    className="btn-remove"
                    onClick={() => handleAvatarRemove(charId)}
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

export default CharacterManager
