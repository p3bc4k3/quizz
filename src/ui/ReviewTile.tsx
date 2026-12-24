import { Link } from '../lib/router'
import { plural } from '../lib/text'
import { Icon } from './Icon'

/** Lance une partie avec les questions ratées. Absent quand il n'y en a pas. */
export function ReviewTile({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <Link className="tile review-tile" to="/quiz" state={{ config: { review: true, count: Math.min(count, 10) } }}>
      <Icon name="redo" />
      <span>
        À revoir
        <small>{plural(count, 'question')} à retenter</small>
      </span>
      <Icon name="play" size={20} />
    </Link>
  )
}
