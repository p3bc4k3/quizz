import type { ReactNode } from 'react'
import { BELT_COLORS } from './Belt'
import type { BeltColor } from './Belt'

/** Personnages originaux de ShareJudo : grosse tête, petit corps, Japon des samouraïs. */
export type FigureName =
  | 'samourai' | 'judoka' | 'sensei' | 'calligraphe' | 'arbitre' | 'ronin' | 'moine' | 'champion'
export type Mood = 'calm' | 'happy' | 'sad'

export interface FigureLook {
  figure: FigureName
  belt: BeltColor
}

const INK = '#1B1A20'
const HAIR = '#26232B'
const GOLD = '#F2B84B'
const RED = '#C8352B'

interface Character {
  skin: string
  /** Veste, revers et pantalon. */
  jacket: string
  lapel: string
  trousers: string
  behind?: ReactNode
  /** Cheveux, casque ou chapeau, par-dessus le visage. */
  head: ReactNode
  /** Armure ou objet, par-dessus le corps. */
  gear?: ReactNode
}

const FRINGE = 'M32 98C26 52 56 30 100 30s74 22 68 68c-8-6-13-16-15-27-30 9-76 9-106 0-2 11-7 21-15 27z'

const helmet = (bowl: string, rim: string, plate: string) => (
  <>
    <path d="M30 84C26 40 58 20 100 20s74 20 70 64c-22-9-46-13-70-13s-48 4-70 13z" fill={bowl} />
    <path d="M100 20v50M66 27c-6 14-9 29-10 46M134 27c6 14 9 29 10 46" stroke={INK} strokeOpacity=".3" strokeWidth="4" />
    <path d="M24 88c22-14 49-20 76-20s54 6 76 20l-5 11c-22-10-46-15-71-15s-49 5-71 15z" fill={rim} />
    <path d="M100 62C74 56 56 34 58 4c10 22 24 34 42 34s32-12 42-34c2 30-16 52-42 58z" fill={plate} />
    <circle cx="100" cy="50" r="8" fill={RED} />
  </>
)

const neckGuard = (color: string, lace: string) => (
  <>
    <path d="M32 76L10 132c-2 7 3 12 10 12h160c7 0 12-5 10-12l-22-56z" fill={color} />
    <path d="M21 110h158M15 127h170" stroke={lace} strokeWidth="5" strokeDasharray="7 6" />
  </>
)

const armour = (color: string, lace: string) => (
  <>
    <path d="M42 150q-14 3-17 26l22 6 10-28zM158 150q14 3 17 26l-22 6-10-28z" fill={color} />
    <path d="M31 166l20 5M169 166l-20 5" stroke={lace} strokeWidth="4" strokeDasharray="5 4" />
    <path d="M64 150h72v28H64z" fill={color} />
    <path d="M66 159h68M66 169h68" stroke={lace} strokeWidth="4" strokeDasharray="6 5" />
  </>
)

const CHARACTERS: Record<FigureName, Character> = {
  samourai: {
    skin: '#F3C9A2', jacket: '#2F3A6B', lapel: '#F6F5F2', trousers: '#232A4D',
    behind: neckGuard('#8E231C', GOLD),
    head: helmet(RED, '#8E231C', GOLD),
    gear: armour(RED, GOLD),
  },
  judoka: {
    skin: '#C98F62', jacket: '#F6F5F2', lapel: '#D9D6CF', trousers: '#F6F5F2',
    head: (
      <>
        <path d={FRINGE} fill={HAIR} />
        <path d="M31 66c22-7 46-10 69-10s47 3 69 10v17c-22-7-46-10-69-10s-47 3-69 10z" fill="#FFFFFF" />
        <circle cx="100" cy="64.5" r="8" fill={RED} />
        <path d="M167 68l24-10-5 14 10 9-29 1z" fill="#FFFFFF" />
      </>
    ),
  },
  sensei: {
    skin: '#EDBE94', jacket: '#F6F5F2', lapel: '#D9D6CF', trousers: '#4B4A57',
    behind: <path d="M82 34q-4-24 18-26 22 2 18 26z" fill="#ECEBEF" />,
    head: (
      <>
        <path d="M32 100C24 58 44 38 66 34c-8 12-14 26-15 42-4 12-10 20-19 24zM168 100c8-42-12-62-34-66 8 12 14 26 15 42 4 12 10 20 19 24z" fill="#ECEBEF" />
        <path d="M84 30h32v8H84z" fill={RED} />
        <path d="M56 80q14-10 28-3M144 80q-14-10-28-3" stroke="#ECEBEF" strokeWidth="8" strokeLinecap="round" />
        <path d="M100 116c-14-6-30 0-34 12 12 2 16 2 20 0 0 18 6 32 14 40 8-8 14-22 14-40 4 2 8 2 20 0-4-12-20-18-34-12z" fill="#ECEBEF" />
      </>
    ),
  },
  calligraphe: {
    skin: '#F6D2B3', jacket: '#7B4BB8', lapel: '#F9C6D3', trousers: '#5B3391',
    behind: (
      <>
        <circle cx="100" cy="24" r="22" fill={HAIR} />
        <path d="M66 12l66 24" stroke={GOLD} strokeWidth="6" strokeLinecap="round" />
        <path d="M30 74h140v66q-10 12-24 6H54q-14 6-24-6z" fill={HAIR} />
      </>
    ),
    head: (
      <>
        <path d="M30 104C24 54 56 30 100 30s76 24 70 74c-7-8-10-18-11-30H41c-1 12-4 22-11 30z" fill={HAIR} />
        <g fill="#F48FB1">
          {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="146" cy="36" rx="6" ry="9" transform={`rotate(${a} 146 46)`} />)}
        </g>
        <circle cx="146" cy="46" r="5" fill={GOLD} />
      </>
    ),
    gear: (
      <>
        <path d="M172 178l12-54" stroke="#B9793F" strokeWidth="7" strokeLinecap="round" />
        <path d="M180 126l9 2c4-10 3-17-1-24-6 6-9 13-8 22z" fill={INK} />
        <circle cx="172" cy="176" r="9" fill="#F6D2B3" />
      </>
    ),
  },
  arbitre: {
    skin: '#E8B58A', jacket: '#2C6E9B', lapel: '#F6F5F2', trousers: '#1D4B6E',
    behind: <path d="M70 40C66 10 82-2 108 2c18 2 26 12 22 38z" fill={INK} />,
    head: (
      <>
        <path d={FRINGE} fill={HAIR} />
        <path d="M58 44c0-16 84-16 84 0v8c-26-7-58-7-84 0z" fill={INK} />
        <path d="M58 48q42-12 84 0" stroke={GOLD} strokeWidth="4" />
        <path d="M36 88l14 48M164 88l-14 48" stroke={RED} strokeWidth="4" />
      </>
    ),
    gear: (
      <>
        <path d="M174 186v-34" stroke={GOLD} strokeWidth="7" strokeLinecap="round" />
        <path d="M174 156c-26-2-26-20-14-27-10-14 4-27 14-23 10-4 24 9 14 23 12 7 12 25-14 27z" fill={INK} stroke={GOLD} strokeWidth="4" />
        <circle cx="174" cy="131" r="8" fill={RED} />
        <circle cx="174" cy="178" r="9" fill="#E8B58A" />
      </>
    ),
  },
  ronin: {
    skin: '#A86E45', jacket: '#4F6F52', lapel: '#E9DFC6', trousers: '#33443A',
    head: (
      <>
        <path d={FRINGE} fill={HAIR} />
        <path d="M100 4C70 18 32 48 6 78c26 8 60 11 94 11s68-3 94-11C168 48 130 18 100 4z" fill="#DDB56A" />
        <path d="M100 4L52 85M100 4l48 81M100 4v84M44 44q56 14 112 0M24 63q76 20 152 0" stroke="#A97B35" strokeWidth="3.5" />
      </>
    ),
  },
  moine: {
    skin: '#F0C39B', jacket: '#D9772B', lapel: '#F6E2B8', trousers: '#A8551B',
    behind: <path d="M22 146C6 62 40 16 100 16s94 46 78 130q-78 22-156 0z" fill="#F6F5F2" />,
    head: (
      <path d="M22 146C6 62 40 16 100 16s94 46 78 130l-24-6c14-16 14-50 4-62-34-10-82-10-116 0-10 12-10 46 4 62z" fill="#F6F5F2" stroke="#D9D6CF" strokeWidth="3" />
    ),
    gear: (
      <>
        <path d="M66 150q34 40 68 0" stroke="#6E3B1D" strokeWidth="9" strokeDasharray="0.1 11" strokeLinecap="round" />
      </>
    ),
  },
  champion: {
    skin: '#D9A373', jacket: '#F6F5F2', lapel: '#D9D6CF', trousers: '#F6F5F2',
    behind: neckGuard('#2A2932', GOLD),
    head: helmet('#3A3944', GOLD, '#FFD879'),
    gear: (
      <>
        <path d="M76 144l24 26 24-26" stroke={RED} strokeWidth="8" />
        <circle cx="100" cy="174" r="14" fill={GOLD} stroke="#A87008" strokeWidth="3" />
        <path d="M100 166l2.5 5.5 6 .6-4.5 4 1.300 5.900-5.300-3-5.300 3 1.300-5.900-4.5-4 6-.6z" fill="#A87008" />
      </>
    ),
  },
}

function Face({ mood }: { mood: Mood }) {
  return (
    <>
      <circle cx="52" cy="122" r="9" fill="#E4572E" fillOpacity=".28" />
      <circle cx="148" cy="122" r="9" fill="#E4572E" fillOpacity=".28" />
      {mood === 'happy' ? (
        <path d="M58 108q12-17 24 0M118 108q12-17 24 0" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="70" cy="105" r="12" fill={INK} />
          <circle cx="130" cy="105" r="12" fill={INK} />
          <circle cx="74" cy="100" r="3.5" fill="#FFFFFF" />
          <circle cx="134" cy="100" r="3.5" fill="#FFFFFF" />
        </>
      )}
      <path
        d={mood === 'happy' ? 'M88 120q12 14 24 0z' : mood === 'sad' ? 'M91 128q9-8 18 0' : 'M92 123q8 6 16 0'}
        fill={mood === 'happy' ? INK : 'none'}
        stroke={INK}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  )
}

/** Figurine de la charte, purement décorative. */
export function Figure({ look, mood = 'calm', size }: { look: FigureLook; mood?: Mood; size?: number }) {
  const c = CHARACTERS[look.figure]
  const belt = BELT_COLORS[look.belt]
  const edge = look.belt === 'black' ? '#77757F' : INK
  return (
    <svg className="figure" aria-hidden="true" height={size} viewBox="0 0 200 236" fill="none">
      <ellipse cx="100" cy="226" rx="62" ry="8" fill="#000000" fillOpacity=".22" />
      {c.behind}
      <path d="M62 190h34l2 32H56zM104 190h34l6 32h-42z" fill={c.trousers} />
      <path d="M100 192v26" stroke={INK} strokeOpacity=".25" strokeWidth="3" />
      <path d="M54 224q0-9 12-9h28v9zM146 224q0-9-12-9h-28v9z" fill={c.skin} />
      <circle cx="33" cy="184" r="10" fill={c.skin} />
      <circle cx="167" cy="184" r="10" fill={c.skin} />
      <path d="M66 138h68c22 0 36 16 42 40l-20 8-14-20v34H58v-34l-14 20-20-8c6-24 20-40 42-40z" fill={c.jacket} />
      <path d="M58 166v26M142 166v26" stroke={INK} strokeOpacity=".2" strokeWidth="3" />
      <path d="M78 138l24 46M122 138l-26 46" stroke={c.lapel} strokeWidth="11" />
      <g fill={belt} stroke={edge} strokeOpacity=".55" strokeWidth="2">
        <path d="M57 180h86v13H57z" />
        <path d="M95 190l-12 22 9 4 12-22zM105 190l12 22-9 4-12-22z" />
        <rect x="90" y="177" width="20" height="18" rx="5" />
      </g>
      {c.gear}
      <rect x="32" y="38" width="136" height="108" rx="48" fill={c.skin} />
      <Face mood={mood} />
      {c.head}
    </svg>
  )
}
