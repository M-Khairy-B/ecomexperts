import styles from './QuantityStepper.module.css'

interface Props {
  appearance: 'card' | 'review'
  /** What is being counted, for assistive tech. */
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

export function QuantityStepper({ appearance, label, value, min, max, onChange }: Props) {
  return (
    <div className={`${styles.stepper} ${styles[appearance]}`} role="group" aria-label={`Quantity of ${label}`}>
      <button
        type="button"
        // The design greys the card's minus at 1 as well as 0. It still works at 1.
        className={`${styles.button} ${appearance === 'card' && value <= 1 ? styles.muted : ''}`}
        aria-label={`Remove one ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <path d="M0 3.2h8v1.6H0z" fill="currentColor" />
        </svg>
      </button>
      <output className={styles.value}>{value}</output>
      <button
        type="button"
        className={styles.button}
        aria-label={`Add one ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <path d="M3.2 0h1.6v3.2H8v1.6H4.8V8H3.2V4.8H0V3.2h3.2z" fill="currentColor" />
        </svg>
      </button>
    </div>
  )
}
