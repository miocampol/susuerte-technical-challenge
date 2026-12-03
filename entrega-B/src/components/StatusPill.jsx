import styles from './StatusPill.module.css'

/** Open / closing soon / closed badge. Always carries text, never color alone. */
export default function StatusPill({ status, compact = false }) {
  if (!status || status.state === 'unknown') return null
  return (
    <span className={styles.pill} data-state={status.state}>
      <span className={styles.dot} aria-hidden="true" />
      <span>
        <strong>{status.label}</strong>
        {!compact && status.detail && <span className={styles.detail}> · {status.detail}</span>}
      </span>
    </span>
  )
}
