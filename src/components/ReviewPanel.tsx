import { useRef, type Dispatch, type Ref } from 'react'
import type { BuilderAction } from '../lib/builder'
import { assetUrl, catalog, maxQuantity, minQuantity } from '../lib/catalog'
import { calculateTotals, formatMoney, reviewGroups, type ReviewLine } from '../lib/pricing'
import type { BuilderState } from '../types'
import { PriceTag } from './PriceTag'
import { QuantityStepper } from './QuantityStepper'
import styles from './ReviewPanel.module.css'

interface Props {
  ref: Ref<HTMLElement>
  state: BuilderState
  dispatch: Dispatch<BuilderAction>
  saveStatus: 'idle' | 'saved' | 'failed'
  onSave: () => void
}

const SAVE_MESSAGES = {
  idle: '',
  saved: 'Saved. Your system will be here when you come back.',
  failed: 'Your browser blocked saving. Check its storage settings and try again.',
}

export function ReviewPanel({ ref, state, dispatch, saveStatus, onSave }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const groups = reviewGroups(state)
  const { total, compareAt, savings, monthly } = calculateTotals(groups)
  const { shipping, guarantee } = catalog

  return (
    <aside ref={ref} tabIndex={-1} className={styles.review} aria-labelledby="review-title">
      <p className={styles.eyebrow}>Review</p>
      <div className={styles.inner}>
        <div className={styles.summary}>
          <header className={styles.intro}>
            <h2 id="review-title" className={styles.title}>
              Your security system
            </h2>
            <p className={styles.subtitle}>
              Review your personalized protection system designed to keep what matters most safe.
            </p>
          </header>
          {groups.map(({ category, lines }) => (
            <section key={category.id} className={styles.group} aria-labelledby={`review-${category.id}`}>
              <h3 id={`review-${category.id}`} className={styles.category}>
                {category.label}
              </h3>
              <ul className={styles.lines}>
                {lines.map((line) => (
                  <Line key={line.key} line={line} dispatch={dispatch} />
                ))}
              </ul>
            </section>
          ))}
          <div className={`${styles.group} ${styles.line}`}>
            <img className={styles.thumbnail} src={assetUrl(shipping.icon)} alt="" />
            <span className={styles.name}>{shipping.label}</span>
            <PriceTag appearance="review" price={shipping.price} />
          </div>
        </div>

        <div className={styles.checkout}>
          <div className={styles.totals}>
            <img className={styles.guarantee} src={assetUrl(guarantee.image)} alt={guarantee.alt} />
            <div className={styles.returns}>
              <h3>{guarantee.title}</h3>
              <p>{guarantee.body}</p>
            </div>
            <div className={styles.amounts}>
              {total > 0 && <p className={styles.financing}>as low as {formatMoney(monthly)}/mo</p>}
              <p className={styles.total}>
                {savings > 0 && (
                  <s>
                    <span className="visually-hidden">Was </span>
                    {formatMoney(compareAt)}
                  </s>
                )}
                <strong>
                  <span className="visually-hidden">Total </span>
                  {formatMoney(total)}
                </strong>
              </p>
            </div>
          </div>
          {savings > 0 && (
            <p className={styles.savings}>
              Congrats! You’re saving {formatMoney(savings)} on your security bundle!
            </p>
          )}
          <button
            type="button"
            className={styles.button}
            disabled={total === 0}
            onClick={() => dialogRef.current?.showModal()}
          >
            Checkout
          </button>
          <button type="button" className={styles.save} onClick={onSave}>
            Save my system for later
          </button>
          <p className={styles.status} role="status">
            {SAVE_MESSAGES[saveStatus]}
          </p>
        </div>
      </div>

      <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="checkout-title">
        <h2 id="checkout-title" className={styles.title}>
          Your system is ready
        </h2>
        <p>Your total is {formatMoney(total)}. This prototype stops here, so nothing was ordered.</p>
        <form method="dialog">
          <button className={styles.button}>Keep building</button>
        </form>
      </dialog>
    </aside>
  )
}

function Line({ line, dispatch }: { line: ReviewLine; dispatch: Dispatch<BuilderAction> }) {
  const { key, product, variant, variantLabel, quantity, price } = line

  if (product.categoryId === 'plan') {
    const [firstWord, ...rest] = product.name.split(' ')
    return (
      <li className={styles.line}>
        <span className={styles.plan}>
          <img src={assetUrl(product.image)} alt="" />
          <span>
            {firstWord} <em>{rest.join(' ')}</em>
          </span>
        </span>
        <PriceTag appearance="review" price={price} billing={product.billing} />
      </li>
    )
  }

  // Non-default variants use their swatch, the only picture of that color.
  const image =
    variant && variant !== product.variants?.[0] ? variant.swatch : (product.thumbnail ?? product.image)

  return (
    <li className={styles.line}>
      <img className={styles.thumbnail} src={assetUrl(image)} alt="" />
      <span className={styles.name}>
        {product.name}
        {variantLabel && <span className={styles.variant}>{variantLabel}</span>}
      </span>
      <QuantityStepper
        appearance="review"
        label={variant ? `${product.name}, ${variant.label}` : product.name}
        value={quantity}
        min={minQuantity(product)}
        max={maxQuantity(product)}
        onChange={(next) => dispatch({ type: 'setQuantity', product, key, quantity: next })}
      />
      <PriceTag appearance="review" price={price} billing={product.billing} />
    </li>
  )
}
