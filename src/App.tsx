import { useReducer, useRef, useState } from 'react'
import styles from './App.module.css'
import { BuilderStep } from './components/BuilderStep'
import { ReviewPanel } from './components/ReviewPanel'
import { builderReducer } from './lib/builder'
import { catalog } from './lib/catalog'
import { loadSystem, saveSystem } from './lib/storage'
import type { BuilderState } from './types'

type SaveResult = { state: BuilderState; ok: boolean }

export default function App() {
  const [state, dispatch] = useReducer(builderReducer, null, () => loadSystem() ?? catalog.initialState)
  const [saveResult, setSaveResult] = useState<SaveResult | null>(null)
  const reviewRef = useRef<HTMLElement>(null)

  // The message only applies to the exact configuration that was saved.
  const saveStatus = saveResult?.state !== state ? 'idle' : saveResult.ok ? 'saved' : 'failed'

  const goToNext = (stepIndex: number) => {
    const next = catalog.steps[stepIndex + 1]
    if (!next) {
      reviewRef.current?.focus({ preventScroll: true })
      reviewRef.current?.scrollIntoView({ block: 'start' })
      return
    }
    dispatch({ type: 'toggleStep', stepId: next.id })
    requestAnimationFrame(() => {
      const header = document.getElementById(`step-${next.id}-header`)
      header?.focus({ preventScroll: true })
      header?.scrollIntoView({ block: 'nearest' })
    })
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Let’s get started!</h1>
      <div className={styles.steps}>
        {catalog.steps.map((step, index) => (
          <BuilderStep
            key={step.id}
            step={step}
            index={index}
            state={state}
            dispatch={dispatch}
            onNext={() => goToNext(index)}
          />
        ))}
      </div>
      <ReviewPanel
        ref={reviewRef}
        state={state}
        dispatch={dispatch}
        saveStatus={saveStatus}
        onSave={() => setSaveResult({ state, ok: saveSystem(state) })}
      />
    </main>
  )
}
