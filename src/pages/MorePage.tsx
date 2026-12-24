import { useState } from 'preact/hooks'
import { KofiButton } from '../components/KofiButton'
import { getAppearance, setAppearance } from '../lib/appearance'
import type { Appearance } from '../lib/appearance'
import { getMotion, setMotion } from '../lib/motion'
import type { Motion } from '../lib/motion'
import { Choices, Heading, TabScreen } from '../ui/Layout'

const CHOICES: { value: Appearance; label: string }[] = [
  { value: 'auto', label: 'Automatique' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
]

const MOTIONS: { value: Motion; label: string }[] = [
  { value: 'auto', label: 'Automatique' },
  { value: 'full', label: 'Toutes' },
  { value: 'reduced', label: 'Réduites' },
]

export function MorePage() {
  const [appearance, setChoice] = useState(getAppearance)
  const [motion, setMotionChoice] = useState(getMotion)
  return (
    <TabScreen>
      <Heading title="Plus" />
      <section className="card settings">
        <Choices legend="Apparence" index={CHOICES.findIndex(c => c.value === appearance)}>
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
        </Choices>
        <Choices legend="Animations" index={MOTIONS.findIndex(m => m.value === motion)}>
          {MOTIONS.map(m => (
            <button
              key={m.value}
              type="button"
              className="choice"
              aria-pressed={motion === m.value}
              onClick={() => { setMotionChoice(m.value); setMotion(m.value) }}
            >
              {m.label}
            </button>
          ))}
        </Choices>
        <p className="note">Automatique suit le réglage de ton appareil.</p>
      </section>
      <KofiButton />
    </TabScreen>
  )
}
