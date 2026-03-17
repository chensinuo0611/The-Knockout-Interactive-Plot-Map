import React, { useState, useEffect } from 'react'
import './SwimlaneLabelNode.css'
import { characters } from '../../data/config'
import { getCharacterAvatar } from '../../utils/imageUtils'

/**
 * 泳道标签节点 - 显示人物头像和泳道名称
 */
const SwimlaneLabelNode = ({ data }) => {
  const { swimlane } = data
  const swimlaneCharacters = swimlane.characters || []
  const swimlaneName = swimlane.name || ''

  return (
    <div className="swimlane-label-node">
      {/* 人物头像组 */}
      <div className="label-avatar-group">
        {swimlaneCharacters.map((charId, charIndex) => {
          const character = characters[charId]
          if (!character) return null

          return (
            <CharacterAvatar
              key={charId}
              characterId={charId}
              characterName={character.name}
              marginLeft={charIndex > 0 ? '-10px' : '0'}
              zIndex={swimlaneCharacters.length - charIndex}
            />
          )
        })}
      </div>

      {/* 泳道名称 */}
      {swimlaneName ? (
        <div className="label-name">{swimlaneName}</div>
      ) : swimlaneCharacters.length === 1 ? (
        <div className="label-name">{characters[swimlaneCharacters[0]]?.name}</div>
      ) : (
        <div className="label-name">
          {swimlaneCharacters.map(id => characters[id]?.name).filter(Boolean).join(' / ')}
        </div>
      )}
    </div>
  )
}

/**
 * 人物头像组件 - 单独处理图片加载逻辑
 */
const CharacterAvatar = ({ characterId, characterName, marginLeft, zIndex }) => {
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
    <div
      className="label-avatar-circle"
      style={{ marginLeft, zIndex }}
    >
      {avatarSrc && !imageError ? (
        <img src={avatarSrc} alt={characterName} />
      ) : (
        <span className="label-avatar-placeholder">👤</span>
      )}
    </div>
  )
}

export default SwimlaneLabelNode
