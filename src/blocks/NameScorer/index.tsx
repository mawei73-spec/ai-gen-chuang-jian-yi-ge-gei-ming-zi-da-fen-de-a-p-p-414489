'use client'

import { useState } from 'react'
import cx from '@/component/cx'

// Deterministic hash for consistent scoring per name
function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash)
}

function getDimensionScore(name: string, seed: number): number {
  const hash = hashString(name + seed)
  return (hash % 35) + 65 // 65–99
}

interface Dimension {
  label: string
  score: number
  emoji: string
  comment: string
}

const DIMENSION_POOLS = [
  {
    label: '发音流畅度',
    emoji: '🎵',
    comments: ['朗朗上口，悦耳动听', '音节优美，韵律感强', '发音顺畅，易于记忆'],
  },
  {
    label: '独特性',
    emoji: '✨',
    comments: ['个性十足，独一无二', '别具一格，辨识度极高', '与众不同，令人过目不忘'],
  },
  {
    label: '气质指数',
    emoji: '👑',
    comments: ['气场强大，贵气逼人', '优雅从容，气质非凡', '从容大气，自带光环'],
  },
  {
    label: '吉祥指数',
    emoji: '🍀',
    comments: ['吉星高照，福运绵绵', '好运连连，财源广进', '吉祥如意，万事顺遂'],
  },
  {
    label: '霸气值',
    emoji: '🔥',
    comments: ['霸气侧漏，无人能敌', '威严十足，令人信服', '气势如虹，所向披靡'],
  },
]

function getNameDimensions(name: string): Dimension[] {
  const baseHash = hashString(name)
  return DIMENSION_POOLS.map((pool, i) => {
    const score = getDimensionScore(name, i + 1)
    return {
      label: pool.label,
      emoji: pool.emoji,
      score,
      comment: pool.comments[(baseHash + i) % pool.comments.length],
    }
  })
}

function getOverallScore(dims: Dimension[]): number {
  return Math.round(dims.reduce((sum, d) => sum + d.score, 0) / dims.length)
}

function getRating(score: number) {
  if (score >= 97) return { label: '神级名字', color: 'text-yellow-300', bar: 'bg-yellow-400', glow: 'shadow-yellow-400/50' }
  if (score >= 93) return { label: '传说级', color: 'text-purple-300', bar: 'bg-purple-400', glow: 'shadow-purple-400/50' }
  if (score >= 88) return { label: '史诗级', color: 'text-blue-300', bar: 'bg-blue-400', glow: 'shadow-blue-400/50' }
  if (score >= 82) return { label: '优秀', color: 'text-green-300', bar: 'bg-green-400', glow: 'shadow-green-400/50' }
  if (score >= 75) return { label: '良好', color: 'text-brand', bar: 'bg-brand', glow: 'shadow-brand/50' }
  return { label: '还不错', color: 'text-text-secondary', bar: 'bg-layer-3', glow: '' }
}

function getPersonality(name: string): string {
  const pool = [
    '你天生自带主角光环，命中注定与众不同。',
    '你的名字预示着你将在人生舞台上大放异彩。',
    '这个名字的主人，注定是别人故事里的传奇角色。',
    '气场全开，遇见你就像遇见了一阵清风。',
    '你的名字自带BGM，出场就是高光时刻。',
    '独特的名字，独特的灵魂，你就是那个不一样的烟火。',
  ]
  return pool[hashString(name) % pool.length]
}

function getLuckyInfo(name: string) {
  const colors = ['红色', '紫色', '金色', '蓝色', '翡翠绿', '玫瑰粉']
  const numbers = [3, 6, 7, 8, 9, 18, 28, 88]
  const directions = ['东南方', '正北方', '西南方', '正东方', '东北方', '正西方']
  const h = hashString(name)
  return {
    color: colors[h % colors.length],
    number: numbers[(h >> 4) % numbers.length],
    direction: directions[(h >> 8) % directions.length],
  }
}

export default function NameScorer() {
  const [input, setInput] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [showResult, setShowResult] = useState(false)

  const handleScore = () => {
    const trimmed = input.trim()
    if (!trimmed) return
    setShowResult(false)
    setLoading(true)
    setTimeout(() => {
      setName(trimmed)
      setLoading(false)
      setShowResult(true)
    }, 1200)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleScore()
  }

  const dims = name ? getNameDimensions(name) : []
  const overall = dims.length ? getOverallScore(dims) : 0
  const rating = getRating(overall)
  const lucky = name ? getLuckyInfo(name) : null
  const personality = name ? getPersonality(name) : ''

  return (
    <div className="min-h-screen bg-layer-1 flex flex-col items-center justify-start px-4 py-16">
      {/* Header */}
      <div className="text-center mb-12 animate-fade-in">
        <div className="text-6xl mb-4">🔮</div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-3">
          名字<span className="text-brand">颜值</span>打分仪
        </h1>
        <p className="text-text-secondary text-lg">
          输入你的名字，AI 为你深度解析专属能量值
        </p>
      </div>

      {/* Input Area */}
      <div className="w-full max-w-lg animate-slide-up">
        <div className="bg-layer-2 rounded-2xl p-6 shadow-xl border border-layer-3">
          <label className="block text-text-secondary text-sm mb-2 font-medium">
            请输入名字
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="例如：李晓明 / Alex / 凌云"
              maxLength={20}
              className="flex-1 bg-layer-1 border border-layer-3 rounded-xl px-4 py-3 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-brand transition-colors text-lg"
            />
            <button
              onClick={handleScore}
              disabled={!input.trim() || loading}
              className={cx(
                'px-6 py-3 rounded-xl font-bold text-white transition-all duration-200',
                input.trim() && !loading
                  ? 'bg-brand hover:bg-brand-hover shadow-lg shadow-brand/30 active:scale-95'
                  : 'bg-layer-3 text-text-tertiary cursor-not-allowed'
              )}
            >
              {loading ? '分析中…' : '开始打分'}
            </button>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mt-12 text-center animate-fade-in">
          <div className="text-5xl animate-bounce mb-4">🔮</div>
          <p className="text-text-secondary text-lg">正在汇聚宇宙能量，深度解析中…</p>
        </div>
      )}

      {/* Results */}
      {showResult && name && (
        <div className="w-full max-w-2xl mt-10 space-y-6 animate-slide-up">

          {/* Overall Score Card */}
          <div
            className={cx(
              'bg-layer-2 rounded-2xl p-8 text-center border border-layer-3 shadow-2xl',
              rating.glow && `shadow-lg ${rating.glow}`
            )}
          >
            <p className="text-text-tertiary text-sm mb-1 uppercase tracking-widest">综合评分</p>
            <div className={cx('text-8xl font-black mb-2', rating.color)}>
              {overall}
            </div>
            <div className={cx('text-2xl font-bold mb-3', rating.color)}>
              {rating.label}
            </div>
            <p className="text-text-secondary text-base italic">"{personality}"</p>
          </div>

          {/* Dimensions */}
          <div className="bg-layer-2 rounded-2xl p-6 border border-layer-3">
            <h2 className="text-text-primary font-bold text-lg mb-5">📊 多维度解析</h2>
            <div className="space-y-5">
              {dims.map((d) => (
                <div key={d.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-text-secondary text-sm">
                      {d.emoji} {d.label}
                    </span>
                    <span className="text-text-primary font-bold">{d.score}</span>
                  </div>
                  <div className="h-2.5 bg-layer-1 rounded-full overflow-hidden">
                    <div
                      className={cx('h-full rounded-full transition-all duration-700', rating.bar)}
                      style={{ width: `${d.score}%` }}
                    />
                  </div>
                  <p className="text-text-tertiary text-xs mt-1">{d.comment}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Lucky Info */}
          {lucky && (
            <div className="bg-layer-2 rounded-2xl p-6 border border-layer-3">
              <h2 className="text-text-primary font-bold text-lg mb-4">🎯 专属幸运元素</h2>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-layer-1 rounded-xl p-4">
                  <div className="text-2xl mb-1">🎨</div>
                  <div className="text-text-tertiary text-xs mb-1">幸运色</div>
                  <div className="text-text-primary font-semibold text-sm">{lucky.color}</div>
                </div>
                <div className="bg-layer-1 rounded-xl p-4">
                  <div className="text-2xl mb-1">🔢</div>
                  <div className="text-text-tertiary text-xs mb-1">幸运数字</div>
                  <div className="text-text-primary font-semibold text-sm">{lucky.number}</div>
                </div>
                <div className="bg-layer-1 rounded-xl p-4">
                  <div className="text-2xl mb-1">🧭</div>
                  <div className="text-text-tertiary text-xs mb-1">旺运方位</div>
                  <div className="text-text-primary font-semibold text-sm">{lucky.direction}</div>
                </div>
              </div>
            </div>
          )}

          {/* Try Again */}
          <div className="text-center pb-6">
            <button
              onClick={() => { setInput(''); setShowResult(false); setName('') }}
              className="text-text-tertiary hover:text-text-secondary text-sm underline underline-offset-4 transition-colors"
            >
              换个名字再试试 →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
