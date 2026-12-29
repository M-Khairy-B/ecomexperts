import type { BuilderState } from '../types'
import { parseBuilderState } from './builder'

const STORAGE_KEY = 'bundle-builder:v1'

/** Returns false when storage is unavailable or full. */
export function saveSystem(state: BuilderState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function loadSystem(): BuilderState | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? parseBuilderState(JSON.parse(saved)) : null
  } catch {
    return null
  }
}
