/** All money values are integer cents, so totals never pick up float error. */
export interface Price {
  amount: number
  compareAt?: number
}

export interface Variant {
  id: string
  label: string
  swatch: string
}

export interface Step {
  id: string
  title: string
  icon: string
}

export interface Category {
  id: string
  label: string
}

export interface Product {
  id: string
  stepId: string
  categoryId: string
  name: string
  description: string
  learnMoreUrl: string
  image: string
  /** Square image for the review panel; falls back to `image`. */
  thumbnail?: string
  badge?: string
  /** Unit price shown on the product card. */
  price: Price
  /** Unit price charged in the review panel, when it differs from the card. */
  bundlePrice?: Price
  billing?: 'monthly'
  variants?: Variant[]
  maxQuantity?: number
  /** Fixed quantity the shopper cannot change. */
  requiredQuantity?: number
  /** Uses the narrower text column some cards have in the design. */
  compact?: boolean
}

export interface BuilderState {
  openStepId: string | null
  /** Product id -> variant the shopper has picked. */
  activeVariants: Record<string, string>
  /** Line key (see `lineKey`) -> quantity. */
  quantities: Record<string, number>
}

export interface Catalog {
  steps: Step[]
  categories: Category[]
  products: Product[]
  shipping: { label: string; icon: string; price: Price }
  financing: { monthlyRate: number }
  guarantee: { image: string; alt: string; title: string; body: string }
  initialState: BuilderState
}
