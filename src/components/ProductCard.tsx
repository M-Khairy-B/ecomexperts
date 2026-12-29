import type { Dispatch } from 'react'
import { activeLineKey, isProductSelected, type BuilderAction } from '../lib/builder'
import { assetUrl, maxQuantity, minQuantity } from '../lib/catalog'
import type { BuilderState, Product } from '../types'
import { PriceTag } from './PriceTag'
import styles from './ProductCard.module.css'
import { QuantityStepper } from './QuantityStepper'
import { VariantPicker } from './VariantPicker'

interface Props {
  product: Product
  state: BuilderState
  dispatch: Dispatch<BuilderAction>
}

export function ProductCard({ product, state, dispatch }: Props) {
  const key = activeLineKey(state, product)
  const variant = product.variants?.find((v) => key.endsWith(`:${v.id}`))
  const className = [
    styles.card,
    isProductSelected(state, product) && styles.selected,
    product.compact && styles.compact,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={className} aria-labelledby={`product-${product.id}`}>
      <div className={styles.media}>
        {product.badge && <span className={styles.badge}>{product.badge}</span>}
        <img src={assetUrl(product.image)} alt="" />
      </div>
      <div className={styles.content}>
        <div className={styles.text}>
          <h3 id={`product-${product.id}`} className={styles.name}>
            {product.name}
          </h3>
          <p className={styles.description}>
            {product.description}{' '}
            <a
              href={product.learnMoreUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Learn more about ${product.name}`}
            >
              Learn More
            </a>
          </p>
        </div>
        {product.variants && (
          <VariantPicker
            product={product}
            variants={product.variants}
            selectedId={state.activeVariants[product.id]}
            onSelect={(variantId) => dispatch({ type: 'selectVariant', productId: product.id, variantId })}
          />
        )}
        <div className={styles.footer}>
          <QuantityStepper
            appearance="card"
            label={variant ? `${product.name}, ${variant.label}` : product.name}
            value={state.quantities[key] ?? 0}
            min={minQuantity(product)}
            max={maxQuantity(product)}
            onChange={(quantity) => dispatch({ type: 'setQuantity', product, key, quantity })}
          />
          <PriceTag appearance="card" price={product.price} billing={product.billing} />
        </div>
      </div>
    </article>
  )
}
