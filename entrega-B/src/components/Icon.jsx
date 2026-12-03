/**
 * Authored line icons: 24px grid, 2px rounded stroke, one family for the whole page.
 * Decorative by default (aria-hidden); pass `title` to give an icon its own name.
 */
const paths = {
  // Services
  chance: (
    <>
      <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4a2 2 0 0 0 0-4z" />
      <path d="M9 9.5h.01M12 9.5h.01M15 9.5h.01M9 14h6" />
    </>
  ),
  loteria: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M12 8.6l1.1 2.2 2.4.35-1.75 1.7.42 2.4L12 14.1l-2.17 1.15.42-2.4-1.75-1.7 2.4-.35z" />
    </>
  ),
  baloto: (
    <>
      <circle cx="7.5" cy="15.5" r="4" />
      <circle cx="16.5" cy="15.5" r="4" />
      <circle cx="12" cy="7.5" r="4" />
    </>
  ),
  raspa: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M7 15c1.5-2 2.5-2 3.5 0s2 2 3.5 0 2-2 3 0" />
      <path d="M7 9h4" />
    </>
  ),
  giros: (
    <>
      <path d="M4 8h13l-3-3M20 16H7l3 3" />
    </>
  ),
  recaudos: (
    <>
      <path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  recargas: (
    <>
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M12.5 7.5L10 12h4l-2.5 4.5" />
    </>
  ),
  soat: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  tecnologia: (
    <>
      <rect x="3" y="4" width="13" height="10" rx="1.5" />
      <path d="M2 18h15" />
      <rect x="17.5" y="8" width="4.5" height="10" rx="1" />
    </>
  ),
  // UI
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  directions: (
    <>
      <path d="M12 2.5l9.5 9.5-9.5 9.5L2.5 12z" />
      <path d="M9 14v-2.5a1.5 1.5 0 0 1 1.5-1.5H15m-2-2l2 2-2 2" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </>
  ),
  arrow: <path d="M5 12h14m-5-5l5 5-5 5" />,
  store: (
    <>
      <path d="M4 10v10h16V10" />
      <path d="M3 10l1.5-6h15L21 10a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.2A6.5 6.5 0 0 1 21.5 20" />
    </>
  ),
  handshake: (
    <>
      <path d="M2.5 11.5l4-4 3 1.5 2.5-2 3 .5 4.5 4" />
      <path d="M6.5 7.5l-4 4 6 6a1.8 1.8 0 0 0 2.6 0l.4-.4a1.8 1.8 0 0 0 2.5 0l.5-.5a1.8 1.8 0 0 0 2.5 0l3.5-3.5-4.5-4.5" />
      <path d="M12 6l-3.5 3.5a1.4 1.4 0 0 0 2 2L13 9" />
    </>
  ),
  // Social (filled marks)
  facebook: <path d="M14 8.5V7c0-.8.5-1 1-1h2V2.5h-2.8C11 2.5 10.5 4.6 10.5 6v2.5H8V12h2.5v9.5H14V12h2.6l.4-3.5z" />,
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
  tiktok: <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2.2 4.4 5 4.6" />,
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.5 9.5v5l4-2.5z" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M4 20l1.2-3.6A8 8 0 1 1 8 19.1z" />
      <path d="M9.2 8.6c.2-.4.6-.5.9-.4l.8 1.8c.1.3 0 .6-.3.8l-.4.4c.5 1.1 1.5 2.1 2.6 2.6l.4-.4c.2-.3.5-.4.8-.3l1.8.8c.1.3 0 .7-.4.9-1 .7-2.1.6-3.6-.3a8.3 8.3 0 0 1-2.9-2.9c-.9-1.5-.9-2.6.3-3z" />
    </>
  ),
}

const filled = new Set(['facebook'])

export default function Icon({ name, size = 24, title, className }) {
  const isFilled = filled.has(name)
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? 'currentColor' : 'none'}
      stroke={isFilled ? 'none' : 'currentColor'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      {paths[name] ?? paths.chance}
    </svg>
  )
}
