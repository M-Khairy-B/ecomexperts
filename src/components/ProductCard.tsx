import type { Dispatch } from 'react'
import { activeLineKey, isProductSelected, type BuilderAction } from '../lib/builder'
import { assetUrl, maxQuantity, minQuantity } from '../lib/catalog'
import { cx } from '../lib/cx'
import type { BuilderState, Product } from '../types'
import { PriceTag } from './PriceTag'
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

  return (
    <article
      className={cx(
        'relative flex gap-3.25 rounded-card bg-white p-2.75 sm:max-xl:flex-col',
        // Three cards per row, then five, then the desktop design's two.
        'sm:flex-none sm:basis-[calc((100%-30px)/3)] lg:basis-[calc((100%-60px)/5)] xl:basis-[calc((100%-15px)/2)]',
        !product.compact && 'xl:gap-4.75',
        // The border is drawn on top so that selecting a card never shifts its content.
        isProductSelected(state, product) &&
          'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border-2 after:border-purple-border',
      )}
      aria-labelledby={`product-${product.id}`}
    >
      <div className="relative flex w-[101px] flex-none items-center sm:max-xl:w-full sm:max-xl:justify-center sm:max-xl:pt-3.5">
        {product.badge && (
          <span className="absolute top-0 left-0 z-1 rounded-card bg-purple px-1.5 py-0.5 text-xs leading-3.75 font-semibold text-white">
            {product.badge}
          </span>
        )}
        <img className="size-[101px] object-contain" src={assetUrl(product.image)} alt="" />
      </div>
      <div className={cx(
          'flex min-w-0 flex-1 flex-col justify-center gap-2.5 sm:max-xl:justify-start',
          product.compact && 'xl:flex-none xl:basis-[205px]',
        )}>
        <div className="grid gap-2">
          <h3
            id={`product-${product.id}`}
            className="text-base leading-none font-semibold tracking-wide text-ink"
          >
            {product.name}
          </h3>
          <p className="text-xs leading-copy tracking-wide text-ink-soft">
            {product.description}{' '}
            <a
              className="whitespace-nowrap text-link underline"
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
        <div className="flex items-center gap-2.5 sm:max-xl:mt-auto sm:max-xl:flex-wrap sm:max-xl:gap-1.5">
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
