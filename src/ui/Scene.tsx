import type { ReactNode } from 'react'

const CLOUD = 'a14 14 0 0 1 14-14h20a12 12 0 0 1 12 12h16a10 10 0 0 1 10 10 6 6 0 0 1-6 6h-64a8 8 0 0 1-2-14z'

/** Décor japonais : soleil levant, mont Fuji, torii et vagues. Purement décoratif. */
export function Scene({ children }: { children?: ReactNode }) {
  return (
    <div className="scene" aria-hidden="true">
      <svg viewBox="0 0 350 330" preserveAspectRatio="xMidYMax slice" fill="none">
        <circle className="scene-sun" cx="232" cy="112" r="86" />
        <path className="scene-far" d="M60 262L196 92q10-10 24-4 14-6 24 4l136 170z" />
        <path className="scene-snow" d="M196 92q10-10 24-4 14-6 24 4l37 46-15-6-13 16-16-16-17 18-16-18-15 14-14-10-15 6z" />
        <path className="scene-cloud" d={`M268 64${CLOUD}`} />
        <g className="scene-gate">
          <path d="M8 172q64 14 130 0l3 14q-68 14-136 0z" />
          <path d="M22 200h102v10H22zM32 184h13l-4 104H26zM101 184h13l6 104h-15zM67 184h12v20H67z" />
        </g>
        <path className="scene-ground" d="M0 270q90-22 176-8t174-6v80H0z" />
      </svg>
      {children}
    </div>
  )
}
