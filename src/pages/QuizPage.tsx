import { useEffect, useReducer, useRef, useState } from 'preact/hooks'
import { Redirect, useNavigation } from '../lib/router'
import { MAIN_LOOK, BELT_LOOK, getTheme, themeOfCategory } from '../data/themes'
import { getRecentQuestions, rememberQuestion } from '../lib/recentQuestions'
import { answerPoints, readProgress, recordAnswer, recordGame } from '../lib/progress'
import { buildSession } from '../lib/session'
import { CATEGORY_LABELS } from '../types/quiz'
import type { AnswerIndex, AnswerRecord, Question, QuizConfig } from '../types/quiz'
import { Figure } from '../ui/Figure'
import { Icon } from '../ui/Icon'
import { Sparks } from '../ui/Sparks'

interface GameState {
  index: number
  answers: AnswerRecord[]
}

type GameAction = { type: 'ANSWER'; choice: AnswerIndex; question: Question } | { type: 'NEXT' }

function gameReducer(state: GameState, action: GameAction): GameState {
  const answered = state.answers.length > state.index
  if (action.type === 'NEXT') return answered ? { ...state, index: state.index + 1 } : state
  if (answered) return state // une seule réponse par question, même en cas de double touche
  const { choice, question } = action
  const record = { questionId: question.id, selectedIndex: choice, isCorrect: choice === question.correctIndex }
  return { ...state, answers: [...state.answers, record] }
}

export function QuizPage() {
  const config = (useNavigation().state as { config?: QuizConfig } | null)?.config
  if (!config) return <Redirect to="/" />
  return <Game config={{ ...config, count: config.count || 10 }} />
}

function Game({ config }: { config: QuizConfig }) {
  const { navigate } = useNavigation()
  const [before] = useState(readProgress)
  const [questions] = useState(() => buildSession(config, getRecentQuestions(), before.review))
  const [startedAt] = useState(() => Date.now())
  const [{ index, answers }, dispatch] = useReducer(gameReducer, { index: 0, answers: [] })
  const quitDialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)

  const question = questions[index]
  const answer = answers[index]
  const answered = answer !== undefined
  // Bonnes réponses d'affilée, jusqu'à la dernière donnée
  const run = answers.length - 1 - answers.map(a => a.isCorrect).lastIndexOf(false)

  // Le clavier et les lecteurs d'écran suivent la partie : question, puis bouton Continuer.
  useEffect(() => {
    if (answered) nextButton.current?.focus({ preventScroll: true })
    else {
      window.scrollTo(0, 0)
      heading.current?.focus({ preventScroll: true })
    }
  }, [index, answered])

  const look =
    (getTheme(config.themeId) ?? (question && themeOfCategory(question.category)))?.look ??
    (config.category ? BELT_LOOK : MAIN_LOOK)

  if (!question) return <Redirect to="/" />

  function choose(choice: AnswerIndex) {
    if (!question || answered) return
    rememberQuestion(question.id)
    recordAnswer(question, choice === question.correctIndex ? run + 1 : 0)
    dispatch({ type: 'ANSWER', choice, question })
  }

  function next() {
    if (index + 1 < questions.length) {
      dispatch({ type: 'NEXT' })
      return
    }
    const session = { config, questions, answers, startedAt, finishedAt: Date.now() }
    const gain = recordGame(before, questions.length, good)
    navigate('/result', { state: { session, gain }, replace: true })
  }

  const mood = !answer ? 'calm' : answer.isCorrect ? 'happy' : 'sad'
  const longText = question.explanation.length > 170
  const good = answers.filter(a => a.isCorrect).length

  return (
    <main className="screen game">
      <div className="game-top">
        <button type="button" className="icon-btn" aria-label="Quitter la partie" onClick={() => quitDialog.current?.showModal()}>
          <Icon name="x" />
        </button>
        <div
          className="progress"
          role="progressbar"
          aria-label="Progression"
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-valuenow={index + 1}
          aria-valuetext={`Question ${index + 1} sur ${questions.length}, ${good} bonnes réponses`}
        >
          {questions.map((q, i) => {
            const past = answers[i]
            return <span key={q.id} className={past ? (past.isCorrect ? 'ok' : 'ko') : i === index ? 'now' : ''} />
          })}
        </div>
        <span key={index} className="game-count" aria-hidden="true">{index + 1}/{questions.length}</span>
      </div>

      <div key={question.id} className="question-in">
        <p className="question-theme">{CATEGORY_LABELS[question.category]}</p>
        <h1 ref={heading} tabIndex={-1} className={question.text.length > 75 ? 'question long' : 'question'}>
          {question.text}
        </h1>
      </div>

      <div className="stage" aria-live="polite">
        {/* La grande figurine réagit, puis laisse sa place à l'explication. */}
        <Figure look={look} mood={mood} live className={answered ? 'leaving' : ''} />
        {answer && (
          <div className={`feedback ${answer.isCorrect ? 'ok' : 'ko'} ${longText ? 'long' : ''}`}>
            {answer.isCorrect && <span className="points">+{answerPoints(question.level, run)} points</span>}
            {!longText && <Figure look={look} mood={mood} live />}
            <div>
              <p className="feedback-title">
                <Icon name={answer.isCorrect ? 'check' : 'x'} />
                {answer.isCorrect ? 'Bonne réponse !' : 'Pas tout à fait'}
              </p>
              {!answer.isCorrect && (
                <p className="sr-only">La bonne réponse : {question.options[question.correctIndex]}.</p>
              )}
              <p>{question.explanation}</p>
            </div>
          </div>
        )}
      </div>

      <div className="stack">
        {question.options.map((option, i) => {
          const isGood = answered && i === question.correctIndex
          const isBad = answered && i === answer.selectedIndex && !isGood
          return (
            <button
              key={option}
              type="button"
              className={`answer ${isGood ? 'good' : isBad ? 'bad' : answered ? 'other' : ''}`}
              disabled={answered}
              onClick={() => choose(i as AnswerIndex)}
            >
              <span className="letter">{'ABCD'[i]}</span>
              <span className="label">{option}</span>
              {isGood && <Icon name="check" />}
              {isGood && answer.isCorrect && <Sparks />}
              {isBad && <Icon name="x" />}
            </button>
          )
        })}
      </div>

      <div className="game-foot">
        {answered ? (
          <button ref={nextButton} type="button" className="btn btn-primary btn-next" onClick={next}>
            {index + 1 < questions.length ? 'Continuer' : 'Voir mon résultat'}
          </button>
        ) : (
          <p className="game-hint">Touche une réponse</p>
        )}
      </div>

      <dialog ref={quitDialog} aria-labelledby="quit-title">
        <h2 id="quit-title">Abandonner la partie ?</h2>
        <p>Ta progression dans cette partie sera perdue.</p>
        <div className="stack">
          <button type="button" className="btn btn-primary" onClick={() => quitDialog.current?.close()}>
            Reprendre
          </button>
          <button type="button" className="btn btn-danger" onClick={() => navigate('/')}>
            Abandonner
          </button>
        </div>
      </dialog>
    </main>
  )
}
