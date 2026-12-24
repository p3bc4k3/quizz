import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { ALL_QUESTIONS } from './data/questions'

const user = userEvent.setup()
const click = (name: RegExp) => user.click(screen.getByRole('button', { name }))

function currentQuestion() {
  const texts = [...document.querySelectorAll('p')].map(p => p.textContent)
  const question = ALL_QUESTIONS.find(q => texts.includes(q.text))
  if (!question) throw new Error('Aucune question affichée')
  return question
}

async function answer(correct: boolean) {
  const question = currentQuestion()
  const good = question.options[question.correctIndex]
  const options = screen.getAllByRole('button', { name: /^[A-D]\./ })
  const target = options.find(b => (b.textContent?.slice(2) === good) === correct)
  await user.click(target!)
  return { question, good }
}

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('joue un quiz rapide jusqu’au résultat, puis rejoue', async () => {
  render(<App />)
  await click(/Commencer/)
  await click(/Quiz rapide/)
  for (let i = 1; i <= 10; i++) {
    expect(screen.getByText(`Question ${i} sur 10`)).toBeTruthy()
    const { question } = await answer(i !== 1)
    expect(screen.getByText(i === 1 ? /Pas tout à fait/ : /Bonne réponse !/)).toBeTruthy()
    expect(document.querySelector('[aria-live]')?.textContent).toContain(question.explanation)
    await click(i === 10 ? /Voir mon résultat/ : /Question suivante/)
  }
  expect(await screen.findByText('90%')).toBeTruthy()
  expect(screen.getByRole('button', { name: /Partager/ })).toBeTruthy()
  await click(/Rejouer/)
  expect(screen.getByText('Question 1 sur 10')).toBeTruthy()
})

it('garde la durée du résultat quand la page est rechargée plus tard', async () => {
  render(<App />)
  await click(/Commencer/)
  await click(/Quiz rapide/)
  for (let i = 1; i <= 10; i++) {
    await answer(true)
    await click(i === 10 ? /Voir mon résultat/ : /Question suivante/)
  }
  const before = (await screen.findByText(/^\d\d:\d\d$/)).textContent
  cleanup()
  const later = Date.now() + 600_000
  vi.spyOn(Date, 'now').mockReturnValue(later)
  render(<App />)
  expect(screen.getByText(/^\d\d:\d\d$/).textContent).toBe(before)
})

it('demande le code du club une seule fois pour les grades', async () => {
  render(<App />)
  await click(/Commencer/)
  await click(/Par thème/)
  await click(/Programme des grades/)
  await user.type(screen.getByPlaceholderText(/Code d'accès/), 'faux')
  await click(/Valider/)
  expect(screen.getByText(/Code incorrect/)).toBeTruthy()
  await user.type(screen.getByPlaceholderText(/Code d'accès/), 'Hagakure')
  await click(/Valider/)
  await click(/Retour/)
  await click(/Programme des grades/)
  await click(/Ceinture verte/)
  expect(screen.getByText('Question 1 sur 10')).toBeTruthy()
})

it('confirme avant d’abandonner', async () => {
  render(<App />)
  await click(/Commencer/)
  await click(/Par niveau/)
  await click(/Confirmé/)
  await click(/Abandonner le quiz/)
  await click(/^Continuer$/)
  expect(screen.getByText('Question 1 sur 10')).toBeTruthy()
  await click(/Abandonner le quiz/)
  await click(/^Abandonner$/)
  expect(screen.getByRole('button', { name: /Commencer/ })).toBeTruthy()
})

it('ouvre les fiches de révision', async () => {
  render(<App />)
  await click(/Réviser la culture judo/)
  await click(/Le judo en France/)
  expect(screen.getByRole('region').textContent).toContain('Kawaishi')
})
