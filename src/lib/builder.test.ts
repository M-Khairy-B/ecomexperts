import { describe, expect, it } from 'vitest'
import type { BuilderState } from '../types'
import { activeLineKey, builderReducer, parseBuilderState, selectedCount } from './builder'
import { catalog } from './catalog'
import { calculateTotals, reviewGroups } from './pricing'

const initial = catalog.initialState
const product = (id: string) => catalog.products.find((p) => p.id === id)!
const setQuantity = (state: BuilderState, id: string, key: string, quantity: number) =>
  builderReducer(state, { type: 'setQuantity', product: product(id), key, quantity })
const selectVariant = (state: BuilderState, productId: string, variantId: string) =>
  builderReducer(state, { type: 'selectVariant', productId, variantId })
const lines = (state: BuilderState) => reviewGroups(state).flatMap((group) => group.lines)

describe('seeded state', () => {
  it('matches the totals in the design', () => {
    expect(calculateTotals(reviewGroups(initial))).toEqual({
      total: 18789,
      compareAt: 23881,
      savings: 5092,
      monthly: 1919,
    })
  })

  it('groups lines in the order of the design', () => {
    expect(reviewGroups(initial).map((group) => group.category.label)).toEqual([
      'Cameras',
      'Sensors',
      'Accessories',
      'Plan',
    ])
  })

  it('only refers to steps, products and variants that exist', () => {
    expect(parseBuilderState(initial)).toEqual(initial)
  })
})

describe('variants', () => {
  it('keeps a separate quantity per variant', () => {
    const cam = product('cam-floodlight-v2')
    let state = setQuantity(initial, cam.id, 'cam-floodlight-v2:white', 2)
    state = selectVariant(state, cam.id, 'black')

    const key = activeLineKey(state, cam)
    expect(key).toBe('cam-floodlight-v2:black')
    expect(state.quantities[key] ?? 0).toBe(0)
    expect(lines(state).find((line) => line.key === 'cam-floodlight-v2:white')?.quantity).toBe(2)
  })

  it('gives each chosen variant its own labelled line but counts one product', () => {
    const state = setQuantity(initial, 'cam-v4', 'cam-v4:black', 1)
    expect(lines(state).filter((l) => l.product.id === 'cam-v4').map((l) => l.variantLabel)).toEqual([
      'White',
      'Black',
    ])
    expect(selectedCount(state, 'cameras')).toBe(2)
  })
})

describe('quantities', () => {
  it('removes a line at zero and never goes below it', () => {
    const state = setQuantity(initial, 'cam-v4', 'cam-v4:white', -3)
    expect(state.quantities['cam-v4:white']).toBe(0)
    expect(lines(state).some((line) => line.product.id === 'cam-v4')).toBe(false)
    expect(selectedCount(state, 'cameras')).toBe(1)
  })

  it('does not change a required product', () => {
    expect(setQuantity(initial, 'sense-hub', 'sense-hub', 0)).toBe(initial)
  })
})

describe('parseBuilderState', () => {
  it('restores a saved system exactly', () => {
    let state = selectVariant(initial, 'cam-v4', 'grey')
    state = setQuantity(state, 'cam-v4', 'cam-v4:grey', 3)
    state = builderReducer(state, { type: 'toggleStep', stepId: 'sensors' })
    expect(parseBuilderState(JSON.parse(JSON.stringify(state)))).toEqual(state)
  })

  it('drops unknown entries, clamps quantities and keeps required products', () => {
    const state = parseBuilderState({
      openStepId: 'gone',
      activeVariants: { 'cam-v4': 'pink' },
      quantities: { 'cam-v4:white': 999, 'cam-v4:pink': 1, 'motion-sensor': '2', deleted: 4 },
    })
    expect(state).toEqual({
      openStepId: null,
      activeVariants: {},
      quantities: { 'cam-v4:white': 10, 'sense-hub': 1 },
    })
  })

  it('rejects data that is not a saved system', () => {
    expect(parseBuilderState(null)).toBeNull()
    expect(parseBuilderState([])).toBeNull()
    expect(parseBuilderState({ quantities: {} })).toBeNull()
  })
})
