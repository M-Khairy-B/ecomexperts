import { useReducer, useRef, useState } from 'react'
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
    <main className="grid gap-5 sm:mx-auto sm:max-w-[1244px] sm:gap-[29px] sm:px-6 sm:py-[49px] xl:grid-cols-[768px_399px] xl:items-start xl:justify-center">
      {/* The design only shows this heading on phones. */}
      <h1 className="mt-[31px] text-center text-3xl leading-[1.2] font-bold sm:sr-only">Let’s get started!</h1>
      <div className="grid min-w-0 content-start gap-3.25">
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
