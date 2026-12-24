import { useState } from 'preact/hooks'
import { Icon } from '../ui/Icon'

export function KofiButton() {
  const [open, setOpen] = useState(false)
  return (
    <section className="stack">
      <button type="button" className="tile" aria-expanded={open} onClick={() => setOpen(v => !v)}>
        <Icon name="heart" />
        <span>
          Soutenir le projet
          <small>Le quiz est gratuit. Un café aide à le faire vivre.</small>
        </span>
      </button>
      {open && (
        <iframe
          className="kofi-frame"
          src="https://ko-fi.com/pebcake/?hidefeed=true&widget=true&embed=true&preview=true"
          title="Soutenir le projet sur Ko-fi"
        />
      )}
    </section>
  )
}
