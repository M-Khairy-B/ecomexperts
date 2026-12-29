import { assetUrl } from '../lib/catalog'
import type { Product, Variant } from '../types'

interface Props {
  product: Product
  variants: Variant[]
  /** Undefined until the shopper picks one, as on untouched cards in the design. */
  selectedId?: string
  onSelect: (variantId: string) => void
}

export function VariantPicker({ product, variants, selectedId, onSelect }: Props) {
  return (
    <fieldset className="flex min-w-0 flex-wrap gap-1.5">
      <legend className="sr-only">{product.name} color</legend>
      {variants.map((variant) => (
        <label
          key={variant.id}
          className="relative flex h-6.5 min-w-16.25 cursor-pointer items-center justify-center gap-0.75 rounded-[2px] border-[0.5px] border-gray-450 bg-white px-0.75 py-px text-2xs leading-none tracking-wide text-ink not-has-checked:hover:border-gray-600 has-checked:border-green has-checked:bg-green-tint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-purple"
        >
          <input
            type="radio"
            className="sr-only"
            name={`variant-${product.id}`}
            value={variant.id}
            checked={variant.id === selectedId}
            onChange={() => onSelect(variant.id)}
          />
          <img className="h-5.5 w-6 object-contain" src={assetUrl(variant.swatch)} alt="" />
          {variant.label}
        </label>
      ))}
    </fieldset>
  )
}
