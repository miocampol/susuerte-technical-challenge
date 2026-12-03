import Icon from './Icon.jsx'
import styles from './Footer.module.css'

const SOCIAL = [
  { name: 'facebook', label: 'Facebook' },
  { name: 'instagram', label: 'Instagram' },
  { name: 'tiktok', label: 'TikTok' },
  { name: 'youtube', label: 'YouTube' },
  { name: 'whatsapp', label: 'WhatsApp' },
]

export default function Footer() {
  return (
    <footer className={`${styles.footer} on-blue`}>
      <div className={`container ${styles.top}`}>
        <div className={styles.brand}>
          <img src="/img/logo-susuerte-footer.webp" alt="Susuerte. ¡Siempre te da más!" width="640" height="206" loading="lazy" />
        </div>

        <nav aria-label="Pie de página" className={styles.links}>
          <a href="#servicios">Servicios</a>
          <a href="#puntos">Puntos de venta</a>
          <a href="#aliado">Sé nuestro aliado</a>
        </nav>

        <ul className={styles.social} aria-label="Redes sociales">
          {SOCIAL.map((s) => (
            <li key={s.name}>
              <a href="#" aria-label={`Susuerte en ${s.label}`}>
                <Icon name={s.name} size={22} />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.responsible}>
        <div className={`container ${styles.responsibleInner}`}>
          <span className={styles.badge} aria-hidden="true">
            +18
          </span>
          <p>
            <strong>Juega con responsabilidad.</strong> Prohibida la venta a menores de 18 años.
          </p>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <p>© 2026 Susuerte S.A.</p>
        <p>Página de práctica: puntos, direcciones y horarios ficticios.</p>
      </div>
    </footer>
  )
}
