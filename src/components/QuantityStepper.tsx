import { cx } from '../lib/cx'

type Appearance = 'card' | 'review'

interface Props {
  appearance: Appearance
  /** What is being counted, for assistive tech. */
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

export function QuantityStepper({ appearance, label, value, min, max, onChange }: Props) {
  const onCard = appearance === 'card'

  return (
    <div
      className={cx(
        'flex h-7 flex-none items-center',
        onCard ? 'w-20 justify-center gap-2.5' : 'w-18 justify-between',
      )}
      role="group"
      aria-label={`Quantity of ${label}`}
    >
      <StepButton
        appearance={appearance}
        label={`Remove one ${label}`}
        // The design greys the card's minus at 1 as well as 0. It still works at 1.
        muted={onCard && value <= 1}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        icon="M0 3.2h8v1.6H0z"
      />
      <output
        className={cx(
          'text-center text-obsidian tabular-nums',
          onCard ? 'text-base leading-5' : 'text-sm leading-4 font-semibold',
        )}
      >
        {value}
      </output>
      <StepButton
        appearance={appearance}
        label={`Add one ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        icon="M3.2 0h1.6v3.2H8v1.6H4.8V8H3.2V4.8H0V3.2h3.2z"
      />
    </div>
  )
}

interface StepButtonProps {
  appearance: Appearance
  label: string
  /** SVG path of the 8px icon. */
  icon: string
  muted?: boolean
  disabled: boolean
  onClick: () => void
}

const STEP_BUTTON_COLORS = {
  card: { normal: 'bg-gray-200 text-gray-700', greyed: 'border-2 border-gray-300 bg-white text-gray-400' },
  review: { normal: 'bg-white text-gray-700', greyed: 'border border-gray-400 bg-gray-100 text-gray-700' },
}

function StepButton({ appearance, label, icon, muted, disabled, onClick }: StepButtonProps) {
  return (
    <button
      type="button"
      className={cx(
        'relative grid size-5 flex-none place-items-center rounded-[4px]',
        // Larger touch target than the 20px box, without changing the layout.
        'after:absolute after:-inset-x-1.25 after:-inset-y-2',
        'enabled:hover:bg-gray-300 enabled:hover:text-gray-700',
        STEP_BUTTON_COLORS[appearance][muted || disabled ? 'greyed' : 'normal'],
      )}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
        <path d={icon} fill="currentColor" />
      </svg>
    </button>
  )
}
