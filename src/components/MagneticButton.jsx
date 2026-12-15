const VARIANTS = {
  accent: { base: 'lime-gradient text-abyss', slide: 'bg-ink', label: '' },
  light: { base: 'bg-ink text-abyss', slide: 'bg-accent', label: '' },
  dark: { base: 'bg-abyss text-ink', slide: 'bg-accent', label: 'group-hover:text-abyss transition-colors duration-500' },
  ghost: { base: 'border border-ink/20 text-ink', slide: 'bg-ink', label: 'group-hover:text-abyss transition-colors duration-500' },
}

// Lien si `href`, bouton si `onClick`.
export default function MagneticButton({ children, href = '#tarifs', onClick, variant = 'accent', className = '', ...rest }) {
  const v = VARIANTS[variant]
  const cls = `group btn-magnetic ${v.base} ${className}`
  const inner = (
    <>
      <span className={`btn-slide ${v.slide}`} aria-hidden="true" />
      <span className={`btn-label ${v.label}`}>{children}</span>
    </>
  )
  return onClick ? (
    <button type="button" onClick={onClick} className={cls} {...rest}>
      {inner}
    </button>
  ) : (
    <a href={href} className={cls} {...rest}>
      {inner}
    </a>
  )
}
