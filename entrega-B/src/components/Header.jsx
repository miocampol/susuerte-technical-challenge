import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import styles from './Header.module.css'

const LINKS = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#puntos', label: 'Puntos de venta' },
  { href: '#aliado', label: 'Sé nuestro aliado' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    const onResize = () => window.innerWidth >= 860 && setOpen(false)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <header className={`${styles.header} on-blue`}>
      <div className={`container ${styles.bar}`}>
        <a href="#inicio" className={styles.logo} aria-label="Susuerte, ir al inicio">
          <img src="/img/logo-susuerte-footer.webp" alt="" width="640" height="206" />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="menu-principal"
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? 'close' : 'menu'} size={26} />
          <span className="sr-only">{open ? 'Cerrar menú' : 'Abrir menú'}</span>
        </button>

        <nav id="menu-principal" aria-label="Principal" className={styles.nav} data-open={open}>
          <ul>
            {LINKS.map((link, i) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={i === LINKS.length - 1 ? styles.cta : styles.link}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
