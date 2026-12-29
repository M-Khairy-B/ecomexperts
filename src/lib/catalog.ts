import data from '../data/catalog.json'
import type { Catalog, Product, Variant } from '../types'

export const catalog = data as Catalog

const DEFAULT_MAX_QUANTITY = 10

export const maxQuantity = (product: Product) =>
  product.requiredQuantity ?? product.maxQuantity ?? DEFAULT_MAX_QUANTITY

export const minQuantity = (product: Product) => product.requiredQuantity ?? 0

/** Each variant is its own line; products without variants have a single line. */
export const lineKey = (product: Product, variant?: Variant) =>
  variant ? `${product.id}:${variant.id}` : product.id

export const productLines = (product: Product) =>
  product.variants?.length
    ? product.variants.map((variant) => ({ key: lineKey(product, variant), variant }))
    : [{ key: lineKey(product), variant: undefined }]

export const productsInStep = (stepId: string) =>
  catalog.products.filter((product) => product.stepId === stepId)

export const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`
