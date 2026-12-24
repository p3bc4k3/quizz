import type { ComponentChildren } from 'preact'
import torii from '../assets/figurines/torii.webp'

/** Décor japonais : soleil levant, mont Fuji, torii. Purement décoratif. */
export function Scene({ children }: { children?: ComponentChildren }) {
  return (
    <div className="scene" aria-hidden="true">
      <svg viewBox="0 0 350 330" preserveAspectRatio="xMidYMax slice" fill="none">
        <defs>
          <radialGradient id="sun" cx=".36" cy=".3" r=".8">
            <stop stop-color="#FF7A5C" /><stop offset=".5" stop-color="#D9382B" /><stop offset="1" stop-color="#8E1E17" />
          </radialGradient>
          <linearGradient id="far" x1="0" x2="1">
            <stop className="scene-far-light" /><stop offset=".48" className="scene-far" /><stop offset=".6" className="scene-far-dark" />
          </linearGradient>
          <linearGradient id="snow" x1="0" x2="1">
            <stop stop-color="#FFFFFF" /><stop offset=".55" stop-color="#F1EFF6" /><stop offset="1" stop-color="#B9BEDB" />
          </linearGradient>
          <linearGradient id="ground" x2="0" y2="1">
            <stop className="scene-ground-light" /><stop offset=".6" className="scene-ground" />
          </linearGradient>
        </defs>
        <circle fill="url(#sun)" cx="232" cy="112" r="86" />
        <path fill="url(#far)" d="M60 262L196 92q10-10 24-4 14-6 24 4l136 170z" />
        <path fill="url(#snow)" d="M196 92q10-10 24-4 14-6 24 4l37 46-15-6-13 16-16-16-17 18-16-18-15 14-14-10-15 6z" />
        <path className="scene-mist" d="M-20 236q60-26 130-8t130-6 130-2v60H-20z" />
        <path fill="url(#ground)" d="M0 262q90-22 176-8t174-6v90H0z" />
      </svg>
      <img className="scene-gate" alt="" src={torii} width={440} height={500} />
      {children}
    </div>
  )
}
