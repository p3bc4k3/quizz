import { useState } from 'preact/hooks'
import { Link } from '../lib/router'
import { REVISION_CARDS } from '../data/revisionCards'
import { readProgress } from '../lib/progress'
import { MAIN_LOOK, themeOfCategory } from '../data/themes'
import { Figure } from '../ui/Figure'
import { Icon } from '../ui/Icon'
import { Heading, TabScreen } from '../ui/Layout'
import { ReviewTile } from '../ui/ReviewTile'

export function RevisionPage() {
  const [openId, setOpenId] = useState<string | null>(null)
  const [review] = useState(() => readProgress().review.length)
  return (
    <TabScreen>
      <Heading title="Réviser" sub="Lis une fiche, puis teste-toi sur le thème." />
      <ReviewTile count={review} />
      <div className="stack">
        {REVISION_CARDS.map(card => {
          const open = openId === card.id
          const theme = themeOfCategory(card.category)
          return (
            <article key={card.id} className="sheet-card">
              <button
                type="button"
                className="tile"
                aria-expanded={open}
                aria-controls={`panel-${card.id}`}
                onClick={() => setOpenId(open ? null : card.id)}
              >
                <Figure look={theme?.look ?? MAIN_LOOK} size={62} />
                <span>{card.title}</span>
                <Icon name="down" size={20} />
              </button>
              {open && (
                <div id={`panel-${card.id}`} role="region" aria-label={card.title} className="sheet-body">
                  <p>{card.content}</p>
                  {theme && (
                    <Link className="btn btn-primary" to={`/partie?theme=${theme.id}`}>
                      <Icon name="play" size={20} />
                      Me tester sur ce thème
                    </Link>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </TabScreen>
  )
}
