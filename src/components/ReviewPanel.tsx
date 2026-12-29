import { useRef, type Dispatch, type Ref } from 'react'
import type { BuilderAction } from '../lib/builder'
import { assetUrl, catalog, maxQuantity, minQuantity } from '../lib/catalog'
import { calculateTotals, formatMoney, reviewGroups, type ReviewLine } from '../lib/pricing'
import type { BuilderState } from '../types'
import { PriceTag } from './PriceTag'
import { QuantityStepper } from './QuantityStepper'

interface Props {
  ref: Ref<HTMLElement>
  state: BuilderState
  dispatch: Dispatch<BuilderAction>
  saveStatus: 'idle' | 'saved' | 'failed'
  onSave: () => void
}

const TITLE = 'text-xl leading-none font-semibold tracking-wide text-ink'
const PRIMARY_BUTTON =
  'min-h-12 w-full rounded-[4px] bg-purple px-4 py-3.25 text-[17px] leading-5.5 font-bold text-white enabled:hover:bg-purple-dark disabled:opacity-50'
const LINE = 'flex items-center gap-3'
const THUMBNAIL = 'size-10.25 flex-none rounded-[5px] bg-white object-contain'
const LINE_NAME = 'min-w-0 flex-1 text-xs leading-4 tracking-[0.07px] text-obsidian sm:text-sm'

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
    <aside
      ref={ref}
      tabIndex={-1}
      className="grid min-w-0 content-start gap-1.25 bg-surface pt-3.75 outline-none sm:rounded-card"
      aria-labelledby="review-title"
    >
      <p className="px-3.75 text-xs leading-none tracking-widest text-label uppercase md:max-xl:hidden">
        Review
      </p>
      <div className="grid min-w-0 gap-2.5 px-5 pt-5 pb-7.75 md:max-xl:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] md:max-xl:gap-10 md:max-xl:px-10 md:max-xl:pb-10 xl:w-[390px]">
        <div className="grid min-w-0 content-start gap-2.5">
          <header className="grid gap-1.25">
            <h2 id="review-title" className={TITLE}>
              Your security system
            </h2>
            <p className="text-sm leading-copy tracking-wide text-ink-soft">
              Review your personalized protection system designed to keep what matters most safe.
            </p>
          </header>
          {groups.map(({ category, lines }) => (
            <section
              key={category.id}
              className="grid gap-2 border-t border-gray-400 pt-3.5"
              aria-labelledby={`review-${category.id}`}
            >
              <h3
                id={`review-${category.id}`}
                className="text-xs leading-4 font-normal tracking-[0.03em] text-gray-500 uppercase"
              >
                {category.label}
              </h3>
              <ul className="grid gap-3">
                {lines.map((line) => (
                  <Line key={line.key} line={line} dispatch={dispatch} />
                ))}
              </ul>
            </section>
          ))}
          <div className={`${LINE} border-t border-gray-400 pt-2.25`}>
            <img className={THUMBNAIL} src={assetUrl(shipping.icon)} alt="" />
            <span className={LINE_NAME}>{shipping.label}</span>
            <PriceTag appearance="review" price={shipping.price} />
          </div>
        </div>

        <div className="grid min-w-0 content-start">
          <div className="mb-3.5 flex items-center justify-between gap-3 md:max-xl:flex-wrap md:max-xl:justify-start">
            <img
              className="size-19.5 flex-none md:max-xl:size-26"
              src={assetUrl(guarantee.image)}
              alt={guarantee.alt}
            />
            <div className="hidden flex-[1_1_140px] gap-3 text-sm leading-copy md:max-xl:grid">
              <h3 className="text-[15px] font-semibold">{guarantee.title}</h3>
              <p>{guarantee.body}</p>
            </div>
            <div className="grid justify-items-end gap-2 md:max-xl:flex md:max-xl:flex-[1_0_100%] md:max-xl:flex-wrap md:max-xl:items-center md:max-xl:justify-between">
              {total > 0 && (
                <p className="rounded-[3px] bg-purple px-2 py-0.75 text-xs leading-3 tracking-tighter text-white">
                  as low as {formatMoney(monthly)}/mo
                </p>
              )}
              <p className="flex items-center gap-2">
                {savings > 0 && (
                  <s className="text-lg leading-5 text-gray-600">
                    <span className="sr-only">Was </span>
                    {formatMoney(compareAt)}
                  </s>
                )}
                <strong className="text-2xl leading-8 font-bold text-purple">
                  <span className="sr-only">Total </span>
                  {formatMoney(total)}
                </strong>
              </p>
            </div>
          </div>
          {savings > 0 && (
            <p className="mb-1 text-center text-xs leading-none font-semibold tracking-[-0.06px] text-green">
              Congrats! You’re saving {formatMoney(savings)} on your security bundle!
            </p>
          )}
          <button
            type="button"
            className={PRIMARY_BUTTON}
            disabled={total === 0}
            onClick={() => dialogRef.current?.showModal()}
          >
            Checkout
          </button>
          <button
            type="button"
            className="mt-2 justify-self-center text-sm leading-4.25 font-normal text-label italic underline"
            onClick={onSave}
          >
            Save my system for later
          </button>
          <p className="text-center text-xs leading-4 text-label not-empty:mt-1.5" role="status">
            {SAVE_MESSAGES[saveStatus]}
          </p>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="m-auto w-[min(400px,calc(100vw-40px))] rounded-card p-6 text-ink backdrop:bg-overlay"
        aria-labelledby="checkout-title"
      >
        <h2 id="checkout-title" className={TITLE}>
          Your system is ready
        </h2>
        <p className="mt-3 mb-5 text-sm leading-[1.4]">
          Your total is {formatMoney(total)}. This prototype stops here, so nothing was ordered.
        </p>
        <form method="dialog">
          <button className={PRIMARY_BUTTON}>Keep building</button>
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
      <li className={LINE}>
        <span className="flex flex-1 items-center gap-0.75 text-base leading-none font-bold text-obsidian">
          <img src={assetUrl(product.image)} alt="" />
          <span>
            {firstWord} <em className="text-purple not-italic">{rest.join(' ')}</em>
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
    <li className={LINE}>
      <img className={THUMBNAIL} src={assetUrl(image)} alt="" />
      <span className={LINE_NAME}>
        {product.name}
        {variantLabel && <span className="block text-xs text-gray-600">{variantLabel}</span>}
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
