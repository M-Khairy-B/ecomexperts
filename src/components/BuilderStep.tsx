import type { Dispatch } from 'react'
import { selectedCount, type BuilderAction } from '../lib/builder'
import { assetUrl, catalog, productsInStep } from '../lib/catalog'
import { cx } from '../lib/cx'
import type { BuilderState, Step } from '../types'
import { ProductCard } from './ProductCard'

interface Props {
  step: Step
  index: number
  state: BuilderState
  dispatch: Dispatch<BuilderAction>
  onNext: () => void
}

export function BuilderStep({ step, index, state, dispatch, onNext }: Props) {
  const open = state.openStepId === step.id
  const nextStep = catalog.steps[index + 1]
  const headerId = `step-${step.id}-header`
  const panelId = `step-${step.id}-panel`

  return (
    <section className={cx('grid gap-1.25', open && 'bg-surface pt-3.75 sm:rounded-card')}>
      <p className={cx(
          'px-3.75 leading-none tracking-widest text-label uppercase',
          open ? 'text-xs' : 'text-2xs',
        )}>
        Step {index + 1} of {catalog.steps.length}
      </p>
      <div className={cx('min-w-0 border-hairline', open ? 'border-t-[0.5px]' : 'border-y-[0.5px]')}>
        <h2>
          <button
            type="button"
            id={headerId}
            className={cx(
              'flex w-full items-center gap-1 px-3.75 pt-[19.5px] text-left font-medium text-purple',
              open ? 'pb-3.75' : 'pb-[19.5px]',
            )}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => dispatch({ type: 'toggleStep', stepId: step.id })}
          >
            <span className="mr-1 grid size-6.5 flex-none place-items-center">
              <img className="max-w-none" src={assetUrl(step.icon)} alt="" />
            </span>
            <span className="flex-1 text-lg leading-none font-semibold text-obsidian sm:text-xl">{step.title}</span>
            <span className={cx('flex-none text-sm leading-4', !open && 'sm:hidden')}>
              {selectedCount(state, step.id)} selected
            </span>
            <svg
              className={cx('flex-none', !open && 'rotate-180')}
              width="12"
              height="12"
              viewBox="0 0 12 12"
              aria-hidden="true"
            >
              <path d="M6 2.5 11 9.5H1z" fill="currentColor" />
            </svg>
          </button>
        </h2>
        <div
          id={panelId}
          role="region"
          aria-labelledby={headerId}
          className="grid justify-items-center gap-3.75 px-3.75 pb-5"
          hidden={!open}
        >
          <div className="flex w-full flex-col gap-3.75 sm:flex-row sm:flex-wrap sm:justify-center">
            {productsInStep(step.id).map((product) => (
              <ProductCard key={product.id} product={product} state={state} dispatch={dispatch} />
            ))}
          </div>
          <button
            type="button"
            className="min-h-9.75 rounded-[7px] border border-purple px-6 py-1.25 text-lg leading-6 font-semibold text-purple hover:bg-purple-tint"
            onClick={onNext}
          >
            {nextStep ? `Next: ${nextStep.title}` : 'Review your system'}
          </button>
        </div>
      </div>
    </section>
  )
}
