// src/components/PartPanel.jsx
import React, { useState } from 'react'
import { useBikeStore } from '../lib/store'
import { getAmazonSearchUrl, getCRCSearchUrl } from '../data/bikeParts'

function StarRating({ rating, maxStars = 5 }) {
  return (
    <div className="flex gap-0.5 items-center">
      {Array.from({ length: maxStars }).map((_, i) => (
        <svg key={i} className="w-3 h-3" viewBox="0 0 20 20"
          fill={i < rating ? '#fbbf24' : 'none'} stroke="#fbbf24" strokeWidth="1">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-xs text-gray-400 ml-1 font-mono">{rating}.0</span>
    </div>
  )
}

function getSimulatedProducts(part) {
  const query = part.searchQuery || part.label.toLowerCase()
  const seed = part.id.charCodeAt(0) + part.id.charCodeAt(1 % part.id.length)
  return [
    {
      id: 1,
      title: `${part.label} — Budget Pick`,
      subtitle: 'Great entry-level option',
      price: (29.99 + (seed % 50)).toFixed(2),
      rating: 3,
      reviews: 200 + (seed * 7) % 600,
      prime: false,
      shop: 'Amazon UK',
      url: getAmazonSearchUrl(query),
      badge: null,
    },
    {
      id: 2,
      title: `${part.label} — Best Seller`,
      subtitle: 'Most popular choice',
      price: (79.99 + (seed % 100)).toFixed(2),
      rating: 4,
      reviews: 1000 + (seed * 13) % 3000,
      prime: true,
      shop: 'Amazon UK',
      url: getAmazonSearchUrl(query),
      badge: 'Best Seller',
    },
    {
      id: 3,
      title: `${part.label} — Pro Grade`,
      subtitle: 'Race-spec performance',
      price: (149.99 + (seed % 200)).toFixed(2),
      rating: 5,
      reviews: 50 + (seed * 3) % 200,
      prime: true,
      shop: 'Chain Reaction Cycles',
      url: getCRCSearchUrl(query),
      badge: 'Pro Pick',
    },
    {
      id: 4,
      title: `${part.label} — Mid Range`,
      subtitle: 'Best value for money',
      price: (55.99 + (seed % 70)).toFixed(2),
      rating: 4,
      reviews: 300 + (seed * 9) % 700,
      prime: false,
      shop: 'Chain Reaction Cycles',
      url: getCRCSearchUrl(query),
      badge: null,
    },
  ]
}

const COLOR_NAMES = {
  '#1a1a1a': 'Stealth Black', '#c0c0c0': 'Silver', '#ff0000': 'Racing Red',
  '#0000ff': 'Royal Blue', '#00ff00': 'Lime', '#ff6b2b': 'Burnt Orange',
  '#8b5cf6': 'Ultraviolet', '#fbbf24': 'Gold', '#ffffff': 'White',
  '#111111': 'Matte Black', '#444444': 'Gunmetal', '#2563eb': 'Cobalt Blue',
}

export default function PartPanel({ part, onClose }) {
  const { customizations, setPartCustomization } = useBikeStore()
  const current = customizations[part.id] || {}
  const [selectedOption, setSelectedOption] = useState(current.option || null)
  const [selectedColor, setSelectedColor] = useState(current.color || part.color || '#1a1a1a')
  const [customHex, setCustomHex] = useState('')
  const [activeTab, setActiveTab] = useState('configure')
  const products = getSimulatedProducts(part)
  const selectedOptionData = part.options?.find(o => o.label === selectedOption)

  const handleOptionSelect = (option) => {
    setSelectedOption(option.label)
    setPartCustomization(part.id, { option: option.label, price: option.priceModifier, color: selectedColor })
  }

  const handleColorSelect = (color) => {
    setSelectedColor(color)
    setPartCustomization(part.id, { color, option: selectedOption, price: selectedOptionData?.priceModifier || 0 })
  }

  const handleCustomHex = (e) => {
    const val = e.target.value
    setCustomHex(val)
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) handleColorSelect(val)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{part.icon}</span>
            <h3 className="font-display text-xl text-white tracking-wider truncate">{part.label}</h3>
          </div>
          <p className="text-xs text-gray-500 font-mono">{part.category} · {part.description}</p>
          {selectedOption && (
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono px-2 py-0.5 rounded"
                style={{ background: 'rgba(0,255,135,0.1)', color: 'var(--neon-green)', border: '1px solid rgba(0,255,135,0.3)' }}>
                ✓ {selectedOption}
              </span>
              {selectedOptionData?.priceModifier > 0 && (
                <span className="text-xs font-mono text-gray-400">+£{selectedOptionData.priceModifier.toLocaleString()}</span>
              )}
            </div>
          )}
        </div>
        <button onClick={onClose} className="text-gray-600 hover:text-gray-300 transition-colors p-1 ml-2 flex-shrink-0">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        {[{ id: 'configure', label: '⚙ Configure' }, { id: 'products', label: '🛒 Buy Parts' }].map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className="flex-1 py-2.5 text-xs font-mono transition-all duration-200"
            style={{
              color: activeTab === tab.id ? 'var(--neon-green)' : '#666',
              borderBottom: activeTab === tab.id ? '2px solid var(--neon-green)' : '2px solid transparent',
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'configure' ? (
          <div className="p-4 space-y-6">
            {/* Options */}
            {part.options && part.options.length > 0 && (
              <div>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-3">Component Options</p>
                <div className="space-y-2">
                  {part.options.map((option) => (
                    <button key={option.label} onClick={() => handleOptionSelect(option)}
                      className="w-full text-left px-3 py-3 rounded-lg transition-all duration-200"
                      style={{
                        background: selectedOption === option.label ? 'rgba(0,255,135,0.08)' : 'rgba(255,255,255,0.02)',
                        border: selectedOption === option.label ? '1px solid rgba(0,255,135,0.4)' : '1px solid rgba(255,255,255,0.06)',
                      }}>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-white font-body">{option.label}</span>
                        <div className="flex items-center gap-2">
                          {option.priceModifier === 0 ? (
                            <span className="text-xs font-mono text-gray-500">Included</span>
                          ) : (
                            <span className="text-xs font-mono font-semibold"
                              style={{ color: option.priceModifier > 0 ? '#00d4ff' : 'var(--neon-green)' }}>
                              {option.priceModifier > 0 ? `+£${option.priceModifier.toLocaleString()}` : `−£${Math.abs(option.priceModifier).toLocaleString()}`}
                            </span>
                          )}
                          {selectedOption === option.label && (
                            <svg className="w-3 h-3 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="var(--neon-green)" strokeWidth="2.5">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colour */}
            {part.colorOptions && part.colorOptions.length > 0 && (
              <div>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-3">Colour</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {part.colorOptions.map((color) => (
                    <button key={color} onClick={() => handleColorSelect(color)} title={COLOR_NAMES[color] || color}
                      className="w-8 h-8 rounded-full transition-all duration-200"
                      style={{
                        backgroundColor: color,
                        border: selectedColor === color ? '2px solid var(--neon-green)' : '2px solid rgba(255,255,255,0.1)',
                        boxShadow: selectedColor === color ? `0 0 10px ${color}80` : 'none',
                        transform: selectedColor === color ? 'scale(1.2)' : 'scale(1)',
                      }} />
                  ))}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-5 h-5 rounded-full border border-white/20" style={{ backgroundColor: selectedColor }} />
                  <span className="text-xs font-mono text-gray-400">{COLOR_NAMES[selectedColor] || selectedColor}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded border border-white/10 flex-shrink-0" style={{ backgroundColor: customHex.length === 7 ? customHex : selectedColor }} />
                  <input type="text" value={customHex} onChange={handleCustomHex}
                    placeholder="#hex colour" maxLength={7}
                    className="flex-1 text-xs font-mono text-gray-300 rounded px-2 py-1.5 focus:outline-none"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <input type="color" value={selectedColor}
                    onChange={e => { handleColorSelect(e.target.value); setCustomHex(e.target.value) }}
                    className="w-8 h-8 rounded cursor-pointer" style={{ border: 'none', background: 'transparent' }} />
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Products tab */
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-mono text-gray-500 uppercase tracking-widest">Search Results</p>
              <span className="text-xs font-mono text-gray-600">2 shops</span>
            </div>
            <p className="text-xs text-gray-600 font-mono mb-3">Tap to view live prices & buy</p>
            {products.map((product) => (
              <a key={product.id} href={product.url} target="_blank" rel="noopener noreferrer"
                className="block rounded-xl p-3 transition-all duration-200 group no-underline"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.3)'; e.currentTarget.style.background = 'rgba(0,212,255,0.04)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      {product.badge && (
                        <span className="text-xs font-mono px-1.5 py-0.5 rounded"
                          style={{
                            background: product.badge === 'Best Seller' ? 'rgba(251,191,36,0.15)' : 'rgba(0,255,135,0.1)',
                            color: product.badge === 'Best Seller' ? '#fbbf24' : 'var(--neon-green)',
                            border: `1px solid ${product.badge === 'Best Seller' ? 'rgba(251,191,36,0.3)' : 'rgba(0,255,135,0.2)'}`,
                          }}>
                          {product.badge}
                        </span>
                      )}
                      {product.prime && <span className="text-xs font-bold" style={{ color: '#00a8e0' }}>⚡ Prime</span>}
                    </div>
                    <p className="text-sm text-white font-body leading-tight">{product.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{product.subtitle}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-base font-display text-white tracking-wide">£{product.price}</p>
                    <p className="text-xs font-mono text-gray-500">{product.shop}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StarRating rating={product.rating} />
                    <span className="text-xs text-gray-500 font-mono">({product.reviews.toLocaleString()})</span>
                  </div>
                  <span className="text-xs font-mono" style={{ color: '#00d4ff' }}>View →</span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
