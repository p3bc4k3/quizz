import type { ComponentChildren } from 'preact'

const PATHS = {
  x: <><path d="M6 6l12 12M18 6L6 18"/></>,
  play: <><path d="M8 5l11 7-11 7z"/></>,
  grid: <><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 21H20"/></>,
  more: <><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></>,
  open: <><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></>,
  check: <><path d="M5 12.5l4.5 4.5L19 7.5"/></>,
  right: <><path d="M9 5l7 7-7 7"/></>,
  back: <><path d="M15 5l-7 7 7 7"/></>,
  redo: <><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5"/></>,
  share: <><path d="M12 15V4M8 7.5L12 4l4 3.5M5 13v6h14v-6"/></>,
  heart: <><path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></>,
  home: <><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></>,
  down: <><path d="M5 9l7 7 7-7"/></>,
  fall: <><path d="M12 5v14M6 13l6 6 6-6"/></>,
  up: <><path d="M12 19V5M6 11l6-6 6 6"/></>,
  near: <><path d="M5 9.5q3.5-3 7 0t7 0M5 15.5q3.5-3 7 0t7 0"/></>,
  half: <><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></>,
  trophy: <><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 14v4M8 20h8"/></>,
  flame: <><path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5 0 1.5.5 2.5 1.5 3C10 9 10 6 12 3z"/></>,
  bolt: <><path d="M13 3L5 13.5h6L10 21l9-11h-6.5z"/></>,
  star: <><path d="M12 4l2.5 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/></>,
  eye: <><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.5"/></>,
} satisfies Record<string, ComponentChildren>

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {PATHS[name]}
    </svg>
  )
}
