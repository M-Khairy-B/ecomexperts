import type { BuilderState, Product } from '../types'
import { catalog, lineKey, maxQuantity, minQuantity, productLines, productsInStep } from './catalog'

export type BuilderAction =
  | { type: 'setQuantity'; product: Product; key: string; quantity: number }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'toggleStep'; stepId: string }

const clamp = (product: Product, quantity: number) =>
  Math.min(maxQuantity(product), Math.max(minQuantity(product), Math.trunc(quantity)))

export function builderReducer(state: BuilderState, action: BuilderAction): BuilderState {
  switch (action.type) {
    case 'setQuantity': {
      const quantity = clamp(action.product, action.quantity)
      if (quantity === (state.quantities[action.key] ?? 0)) return state
      return { ...state, quantities: { ...state.quantities, [action.key]: quantity } }
    }
    case 'selectVariant':
      if (state.activeVariants[action.productId] === action.variantId) return state
      return {
        ...state,
        activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
      }
    case 'toggleStep':
      return { ...state, openStepId: state.openStepId === action.stepId ? null : action.stepId }
  }
}

/** The variant the card's stepper edits. Before a pick, that is the first one. */
export const activeVariant = (state: BuilderState, product: Product) =>
  product.variants?.find((variant) => variant.id === state.activeVariants[product.id]) ??
  product.variants?.[0]

export const activeLineKey = (state: BuilderState, product: Product) =>
  lineKey(product, activeVariant(state, product))

export const isProductSelected = (state: BuilderState, product: Product) =>
  productLines(product).some(({ key }) => (state.quantities[key] ?? 0) > 0)

/** Distinct products, not units or variants. */
export const selectedCount = (state: BuilderState, stepId: string) =>
  productsInStep(stepId).filter((product) => isProductSelected(state, product)).length

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * Rebuilds a valid state from untrusted input. Anything the current catalog
 * doesn't recognise is dropped, so an old save can't break a newer catalog.
 */
export function parseBuilderState(value: unknown): BuilderState | null {
  if (!isRecord(value) || !isRecord(value.quantities) || !isRecord(value.activeVariants)) return null

  const state: BuilderState = {
    openStepId: catalog.steps.find((step) => step.id === value.openStepId)?.id ?? null,
    activeVariants: {},
    quantities: {},
  }
  for (const product of catalog.products) {
    const variant = product.variants?.find((v) => v.id === (value.activeVariants as Record<string, unknown>)[product.id])
    if (variant) state.activeVariants[product.id] = variant.id

    for (const { key } of productLines(product)) {
      const saved = value.quantities[key]
      const quantity = clamp(product, typeof saved === 'number' && Number.isFinite(saved) ? saved : 0)
      if (quantity > 0) state.quantities[key] = quantity
    }
  }
  return state
}
