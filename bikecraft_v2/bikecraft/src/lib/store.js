// src/lib/store.js
import { create } from 'zustand'

export const useBikeStore = create((set, get) => ({
  // Auth
  user: null,
  setUser: (user) => set({ user }),

  // Bike selection
  selectedBrand: null,
  selectedModel: null,
  setSelectedBrand: (brand) => set({ selectedBrand: brand, selectedModel: null, customizations: {} }),
  setSelectedModel: (model) => set({ selectedModel: model, customizations: {} }),

  // Active part being edited
  activePart: null,
  setActivePart: (part) => set({ activePart: part }),

  // Customizations: { partId: { label, color, option, price } }
  customizations: {},
  setPartCustomization: (partId, data) =>
    set((state) => ({
      customizations: {
        ...state.customizations,
        [partId]: { ...state.customizations[partId], ...data },
      },
    })),
  clearCustomizations: () => set({ customizations: {}, activePart: null }),

  // Saved builds
  savedBuilds: [],
  setSavedBuilds: (builds) => set({ savedBuilds: builds }),

  // UI state
  panelOpen: false,
  setPanelOpen: (open) => set({ panelOpen: open }),

  // Computed total upgrade price (without base)
  getUpgradesTotal: () => {
    const { customizations } = get()
    return Object.values(customizations).reduce((sum, part) => sum + (part?.price || 0), 0)
  },

  // Kept for backwards compatibility
  getTotalPrice: () => {
    const { customizations } = get()
    return Object.values(customizations).reduce((sum, part) => sum + (part?.price || 0), 0)
  },
}))
