// src/components/PriceSummary.jsx
import React, { useState } from 'react'
import { useBikeStore } from '../lib/store'
import { BIKE_PARTS } from '../data/bikeParts'

export default function PriceSummary({ basePrice = 0 }) {
  const { customizations } = useBikeStore()
  const [expanded, setExpanded] = useState(false)

  const upgradesTotal = Object.entries(customizations).reduce((sum, [, v]) => sum + (v?.price || 0), 0)
  const total = basePrice + upgradesTotal

  // Build breakdown by category
  const breakdown = BIKE_PARTS
    .filter(part => customizations[part.id]?.price > 0)
    .map(part => ({
      label: part.label,
      icon: part.icon,
      category: part.category,
      option: customizations[part.id].option,
      price: customizations[part.id].price,
    }))

  return (
    <div>
      {/* Expandable upgrades */}
      {breakdown.length > 0 && (
        <div className="mb-2">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between text-xs font-mono py-1.5 px-2 rounded transition-colors"
            style={{ color: '#666', background: 'rgba(255,255,255,0.02)' }}
          >
            <span>{breakdown.length} upgrade{breakdown.length !== 1 ? 's' : ''} selected</span>
            <span>{expanded ? '▲' : '▼'}</span>
          </button>
          {expanded && (
            <div className="mt-1 space-y-1 max-h-40 overflow-y-auto">
              {breakdown.map((item) => (
                <div key={item.label} className="flex items-center justify-between px-2 py-1 rounded"
                  style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <span className="text-xs font-mono text-gray-400 truncate flex-1 mr-2">
                    {item.icon} {item.label}
                  </span>
                  <span className="text-xs font-mono flex-shrink-0" style={{ color: '#00d4ff' }}>
                    +£{item.price.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Totals */}
      <div className="space-y-1 mb-3">
        <div className="flex justify-between text-xs font-mono text-gray-500">
          <span>Base price</span>
          <span>£{basePrice.toLocaleString()}</span>
        </div>
        {upgradesTotal > 0 && (
          <div className="flex justify-between text-xs font-mono" style={{ color: '#00d4ff' }}>
            <span>Upgrades</span>
            <span>+£{upgradesTotal.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between font-display text-lg pt-1 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)', color: 'var(--neon-green)' }}>
          <span>TOTAL</span>
          <span>£{total.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}
