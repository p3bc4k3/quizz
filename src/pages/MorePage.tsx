import { useState } from 'preact/hooks'
import { KofiButton } from '../components/KofiButton'
import { getAppearance, setAppearance } from '../lib/appearance'
import type { Appearance } from '../lib/appearance'
import { Heading, TabScreen } from '../ui/Layout'

const CHOICES: { value: Appearance; label: string }[] = [
  { value: 'auto', label: 'Automatique' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
]

export function MorePage() {
  const [appearance, setChoice] = useState(getAppearance)
  return (
    <TabScreen>
      <Heading title="Plus" />
      <section className="card">
        <fieldset className="choices">
          <legend>Apparence</legend>
          <div>
            {CHOICES.map(c => (
              <button
                key={c.value}
                type="button"
                className="choice"
                aria-pressed={appearance === c.value}
                onClick={() => { setChoice(c.value); setAppearance(c.value) }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>
      </section>
      <KofiButton />
    </TabScreen>
  )
}
