import type { BuilderState, Category, Price, Product, Variant } from '../types'
import { catalog, productLines } from './catalog'

export interface ReviewLine {
  key: string
  product: Product
  variant?: Variant
  /** Set only when the name alone would not identify the line. */
  variantLabel?: string
  quantity: number
  price: Price
}

export interface ReviewGroup {
  category: Category
  lines: ReviewLine[]
}

export interface Totals {
  total: number
  compareAt: number
  savings: number
  monthly: number
}

const multiply = (price: Price, quantity: number): Price => ({
  amount: price.amount * quantity,
  compareAt: price.compareAt === undefined ? undefined : price.compareAt * quantity,
})

function linesForProduct(state: BuilderState, product: Product): ReviewLine[] {
  const chosen = productLines(product).filter(({ key }) => (state.quantities[key] ?? 0) > 0)
  return chosen.map(({ key, variant }) => ({
    key,
    product,
    variant,
    variantLabel:
      variant && (chosen.length > 1 || variant !== product.variants?.[0]) ? variant.label : undefined,
    quantity: state.quantities[key],
    price: multiply(product.bundlePrice ?? product.price, state.quantities[key]),
  }))
}

export const reviewGroups = (state: BuilderState): ReviewGroup[] =>
  catalog.categories
    .map((category) => ({
      category,
      lines: catalog.products
        .filter((product) => product.categoryId === category.id)
        .flatMap((product) => linesForProduct(state, product)),
    }))
    .filter((group) => group.lines.length > 0)

/** Like the design, shipping's struck-through price is not part of the savings. */
export function calculateTotals(groups: ReviewGroup[]): Totals {
  const prices = groups.flatMap((group) => group.lines.map((line) => line.price))
  const total = prices.reduce((sum, price) => sum + price.amount, 0)
  const compareAt = prices.reduce((sum, price) => sum + (price.compareAt ?? price.amount), 0)
  return {
    total,
    compareAt,
    savings: compareAt - total,
    monthly: Math.round(total * catalog.financing.monthlyRate),
  }
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatMoney = (cents: number) => currency.format(cents / 100)

export const formatPrice = (cents: number, billing?: Product['billing']) =>
  cents === 0 ? 'FREE' : `${formatMoney(cents)}${billing === 'monthly' ? '/mo' : ''}`
