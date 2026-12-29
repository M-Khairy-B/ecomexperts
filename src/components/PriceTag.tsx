import { formatPrice } from '../lib/pricing'
import { cx } from '../lib/cx'
import type { Price, Product } from '../types'

interface Props {
  appearance: 'card' | 'review'
  price: Price
  billing?: Product['billing']
}

export function PriceTag({ appearance, price, billing }: Props) {
  const onCard = appearance === 'card'

  return (
    <p className={cx(
        'relative flex flex-col text-right whitespace-nowrap',
        'sm:max-xl:flex-row sm:max-xl:flex-wrap sm:max-xl:justify-end sm:max-xl:gap-x-1.5 sm:max-xl:gap-y-0.5',
        onCard
          ? 'flex-1 gap-0.75 text-base leading-none font-normal tracking-wide text-price'
          : 'ml-1 text-sm leading-4 tracking-[0.07px]',
      )}>
      {price.compareAt !== undefined && (
        <s className={onCard ? 'text-red' : 'text-gray-600'}>
          <span className="sr-only">Was </span>
          {formatPrice(price.compareAt, billing)}
        </s>
      )}
      <span className={cx(!onCard && 'font-semibold text-purple')}>
        {price.compareAt !== undefined && <span className="sr-only">Now </span>}
        {formatPrice(price.amount, billing)}
      </span>
    </p>
  )
}
