import { Mail } from 'lucide-react'
import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export const CONTACT_FORM_ID = 'contact-form'
export const SCROLL_TO_FORM_KEY = 'scroll-to-contact-form'

interface ContactButtonProps {
  className?: string
  large?: boolean
  onClick?: () => void
}

export function ContactButton({
  className = '',
  onClick,
}: ContactButtonProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const handleClick = useCallback(() => {
    onClick?.()

    if (pathname === '/contacto') {
      document
        .getElementById(CONTACT_FORM_ID)
        ?.scrollIntoView({ behavior: 'smooth' })
      return
    }

    sessionStorage.setItem(SCROLL_TO_FORM_KEY, '1')
    navigate('/contacto')
  }, [navigate, pathname, onClick])

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`group relative inline-flex items-center justify-center gap-2.5 font-semibold rounded-xl bg-gradient-to-b from-primary to-primary-solid text-white border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-10px_rgba(194,94,68,0.55)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_14px_32px_-10px_rgba(194,94,68,0.72)] hover:from-primary-hover hover:to-primary transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary px-6 py-3 text-base ${className}`}
    >
      <Mail
        className="w-4 h-4 opacity-90 transition-transform duration-200 group-hover:-translate-y-px"
        aria-hidden="true"
      />
      <span>Solicitar App</span>
    </button>
  )
}
