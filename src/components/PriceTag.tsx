import { formatPrice } from '../lib/pricing'
import type { Price, Product } from '../types'
import styles from './PriceTag.module.css'

interface Props {
  appearance: 'card' | 'review'
  price: Price
  billing?: Product['billing']
}

export function PriceTag({ appearance, price, billing }: Props) {
  return (
    <p className={`${styles.price} ${styles[appearance]}`}>
      {price.compareAt !== undefined && (
        <s className={styles.compare}>
          <span className="visually-hidden">Was </span>
          {formatPrice(price.compareAt, billing)}
        </s>
      )}
      <span className={styles.amount}>
        {price.compareAt !== undefined && <span className="visually-hidden">Now </span>}
        {formatPrice(price.amount, billing)}
      </span>
    </p>
  )
}
