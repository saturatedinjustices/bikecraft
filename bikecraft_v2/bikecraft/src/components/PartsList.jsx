// src/components/PartsList.jsx
import React from 'react'

export default function PartsList({ parts, activePart, customizations, onSelectPart }) {
  return (
    <div className="py-2">
      {parts.map((part) => {
        const isActive = activePart?.id === part.id
        const isCustomised = !!customizations?.[part.id]?.option
        return (
          <button
            key={part.id}
            onClick={() => onSelectPart(part)}
            className="w-full text-left px-4 py-2.5 flex items-center gap-3 transition-all duration-150"
            style={{
              background: isActive ? 'rgba(0,255,135,0.07)' : 'transparent',
              borderLeft: isActive
                ? '2px solid var(--neon-green)'
                : '2px solid transparent',
            }}
          >
            <span className="text-base w-5 text-center flex-shrink-0">{part.icon}</span>
            <div className="flex-1 min-w-0">
              <p
                className="text-xs font-body truncate"
                style={{ color: isActive ? '#fff' : '#aaa' }}
              >
                {part.label}
              </p>
              {isCustomised && (
                <p
                  className="text-[10px] font-mono truncate"
                  style={{ color: 'rgba(0,255,135,0.7)' }}
                >
                  ✓ {customizations[part.id].option.slice(0, 22)}…
                </p>
              )}
            </div>
            {isCustomised && !isActive && (
              <div
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ background: 'var(--neon-green)', opacity: 0.7 }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
