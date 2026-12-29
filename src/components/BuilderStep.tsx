import type { Dispatch } from 'react'
import { selectedCount, type BuilderAction } from '../lib/builder'
import { assetUrl, catalog, productsInStep } from '../lib/catalog'
import type { BuilderState, Step } from '../types'
import styles from './BuilderStep.module.css'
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
    <section className={`${styles.step} ${open ? styles.open : ''}`}>
      <p className={styles.eyebrow}>
        Step {index + 1} of {catalog.steps.length}
      </p>
      <div className={styles.body}>
        <h2 className={styles.heading}>
          <button
            type="button"
            id={headerId}
            className={styles.header}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => dispatch({ type: 'toggleStep', stepId: step.id })}
          >
            <span className={styles.icon}>
              <img src={assetUrl(step.icon)} alt="" />
            </span>
            <span className={styles.title}>{step.title}</span>
            <span className={styles.count}>{selectedCount(state, step.id)} selected</span>
            <svg className={styles.chevron} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M6 2.5 11 9.5H1z" fill="currentColor" />
            </svg>
          </button>
        </h2>
        <div id={panelId} role="region" aria-labelledby={headerId} className={styles.panel} hidden={!open}>
          <div className={styles.cards}>
            {productsInStep(step.id).map((product) => (
              <ProductCard key={product.id} product={product} state={state} dispatch={dispatch} />
            ))}
          </div>
          <button type="button" className={styles.next} onClick={onNext}>
            {nextStep ? `Next: ${nextStep.title}` : 'Review your system'}
          </button>
        </div>
      </div>
    </section>
  )
}
