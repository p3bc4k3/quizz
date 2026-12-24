import { useState } from 'preact/hooks'
import { REVISION_CARDS } from '../data/revisionCards'
import { MAIN_LOOK, themeOfCategory } from '../data/themes'
import { readSeen } from '../lib/fiches'
import { readProgress } from '../lib/progress'
import { Link } from '../lib/router'
import { Figure } from '../ui/Figure'
import { Heading, TabScreen } from '../ui/Layout'
import { Bar } from '../ui/Progress'
import { ReviewTile } from '../ui/ReviewTile'
import { Art } from '../ui/Slide'

export function RevisionPage() {
  const [review] = useState(() => readProgress().review.length)
  const [seen] = useState(readSeen)
  return (
    <TabScreen>
      <Heading title="Réviser" sub="Fais glisser les cartes, puis teste-toi." />
      <ReviewTile count={review} />
      <div className="theme-grid fiches">
        {REVISION_CARDS.map(card => {
          const theme = themeOfCategory(card.category)
          const total = card.slides.length
          const done = Math.min(seen[card.id] ?? 0, total)
          return (
            <Link key={card.id} className="tile theme-card" style={{ backgroundColor: theme?.color }} to={`/fiche?id=${card.id}`}>
              {card.cover ? <Art id={card.cover} /> : <Figure look={theme?.look ?? MAIN_LOOK} size={122} />}
              <span>
                {card.title}
                <small>{done === total ? 'Fiche lue' : done > 0 ? `${done} cartes sur ${total}` : `${total} cartes`}</small>
                {done > 0 && <Bar value={done / total} />}
              </span>
            </Link>
          )
        })}
      </div>
    </TabScreen>
  )
}
