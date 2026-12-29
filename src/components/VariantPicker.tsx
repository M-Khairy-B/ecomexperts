import { assetUrl } from '../lib/catalog'
import type { Product, Variant } from '../types'
import styles from './VariantPicker.module.css'

interface Props {
  product: Product
  variants: Variant[]
  /** Undefined until the shopper picks one, as on untouched cards in the design. */
  selectedId?: string
  onSelect: (variantId: string) => void
}

export function VariantPicker({ product, variants, selectedId, onSelect }: Props) {
  return (
    <fieldset className={styles.picker}>
      <legend className="visually-hidden">{product.name} color</legend>
      {variants.map((variant) => (
        <label key={variant.id} className={styles.chip}>
          <input
            type="radio"
            className="visually-hidden"
            name={`variant-${product.id}`}
            value={variant.id}
            checked={variant.id === selectedId}
            onChange={() => onSelect(variant.id)}
          />
          <img src={assetUrl(variant.swatch)} alt="" />
          {variant.label}
        </label>
      ))}
    </fieldset>
  )
}
