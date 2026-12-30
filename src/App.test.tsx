import { cleanup, render, screen } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { ALL_QUESTIONS } from './data/questions'
import { techniqueName } from './data/techniques'
import { dailyTechnique, namesOf } from './lib/guess'

const user = userEvent.setup()
const click = (name: RegExp) => user.click(screen.getByRole('button', { name }))
const follow = (name: RegExp) => user.click(screen.getByRole('link', { name }))
const position = () => screen.getByRole('progressbar').getAttribute('aria-valuetext')

async function answer(correct: boolean) {
  const text = screen.getByRole('heading', { level: 1 }).textContent
  const question = ALL_QUESTIONS.find(q => q.text === text)
  if (!question) throw new Error('Aucune question affichée')
  const good = question.options[question.correctIndex]
  const options = [...document.querySelectorAll<HTMLButtonElement>('.answer')]
  expect(options).toHaveLength(4)
  const target = options.find(b => (b.querySelector('.label')?.textContent === good) === correct)
  await user.click(target!)
  return question
}

async function playAll(total: number, wrong = 0) {
  for (let i = 1; i <= total; i++) {
    await answer(i > wrong)
    await click(i === total ? /Voir mon résultat/ : /^Continuer$/)
  }
}

function open(path: string) {
  window.history.replaceState(null, '', path)
  render(<App />)
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('lance une partie en une touche, corrige, puis rejoue', async () => {
  open('/')
  await follow(/Jouer maintenant/)
  expect(position()).toContain('Question 1 sur 10')
  const first = await answer(false)
  expect(screen.getByText('Pas tout à fait')).toBeTruthy()
  const feedback = document.querySelector('[aria-live]')?.textContent
  expect(feedback).toContain(first.explanation)
  expect(feedback).toContain(first.options[first.correctIndex])
  expect(document.activeElement?.textContent).toBe('Continuer')
  await click(/^Continuer$/)
  expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }))
  await answer(true)
  expect(screen.getByText('Bonne réponse !')).toBeTruthy()
  await click(/^Continuer$/)
  await playAll(8)
  expect(await screen.findByText('90%')).toBeTruthy()
  expect(screen.getByText('9/10')).toBeTruthy()
  expect(screen.getAllByText(/À retenir/)).toHaveLength(1)
  await follow(/Rejouer/)
  expect(position()).toContain('Question 1 sur 10')
})

it.each([5, 20])('lance un format de %i questions depuis l’accueil', async count => {
  open('/')
  await follow(new RegExp(`^${count}`))
  expect(position()).toContain(`sur ${count}`)
})

it('garde la durée du résultat quand la page est rechargée plus tard', async () => {
  open('/')
  await follow(/^5/)
  await playAll(5)
  const before = (await screen.findByText(/^\d\d:\d\d$/)).textContent
  cleanup()
  const later = Date.now() + 600_000
  vi.spyOn(Date, 'now').mockReturnValue(later)
  render(<App />)
  expect(screen.getByText(/^\d\d:\d\d$/).textContent).toBe(before)
})

it('règle une partie par thème, partie, niveau et longueur', async () => {
  open('/themes')
  await follow(/^Histoire/)
  await click(/Judo en France/)
  await click(/Débutant/)
  await click(/^5/)
  await follow(/C’est parti/)
  expect(position()).toContain('sur 5')
  expect(screen.getByText(/judo en france/i)).toBeTruthy()
})

it('demande le code du club avant les grades, puis ne le demande plus', async () => {
  open('/partie?ceinture=GRADE_VERTE')
  await user.type(screen.getByLabelText(/Code d’accès/), 'faux')
  await click(/Valider/)
  expect(screen.getByRole('alert').textContent).toContain('Code incorrect')
  await user.type(screen.getByLabelText(/Code d’accès/), 'Hagakure')
  await click(/Valider/)
  expect(screen.getAllByRole('link', { name: /Ceinture/ })).toHaveLength(8)
  cleanup()
  open('/grades')
  await follow(/Ceinture verte/)
  await follow(/C’est parti/)
  expect(position()).toContain('Question 1 sur 10')
})

it('confirme avant d’abandonner', async () => {
  open('/')
  await follow(/Confirmé/)
  await click(/Quitter la partie/)
  await click(/Reprendre/)
  expect(position()).toContain('Question 1 sur 10')
  await click(/Quitter la partie/)
  await click(/^Abandonner$/)
  expect(screen.getByRole('link', { name: /Jouer maintenant/ })).toBeTruthy()
})

it('passe d’une fiche de révision au thème', async () => {
  open('/revision')
  await follow(/Le judo en France/)
  expect(screen.getByRole('region').textContent).toContain('Kawaishi')
  for (let i = 1; i < 8; i++) await click(/^Continuer$/)
  await follow(/Me tester/)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Histoire')
})

it('retourne un mot et retient les cartes vues', async () => {
  open('/fiche?id=rc-japonais')
  const word = screen.getByRole('button', { name: /Hajime/ })
  await user.click(word)
  expect(word.getAttribute('aria-expanded')).toBe('true')
  await click(/^Continuer$/)
  await follow(/Fermer la fiche/)
  expect(screen.getByRole('link', { name: /Mots japonais/ }).textContent).toContain('2 cartes sur 8')
})

it('propose de lire la suite quand le texte d’une carte dépasse', async () => {
  const height = vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(400)
  open('/fiche?id=rc-japonais')
  expect((await screen.findAllByRole('button', { name: /Lire la suite/ })).length).toBeGreaterThan(0)
  height.mockRestore()
})

it('retient l’apparence choisie', async () => {
  open('/plus')
  await click(/Clair/)
  expect(document.documentElement.dataset.theme).toBe('light')
  cleanup()
  open('/plus')
  expect(screen.getByRole('button', { name: /Clair/ }).getAttribute('aria-pressed')).toBe('true')
})

it.each(['/quiz', '/result', '/inconnue'])('ramène %s à l’accueil sans partie', path => {
  open(path)
  expect(screen.getByRole('link', { name: /Jouer maintenant/ })).toBeTruthy()
})

async function guess(id: string) {
  await user.type(screen.getByRole('textbox', { name: /Nom de la technique/ }), id)
  await user.click(screen.getAllByRole('button', { name: new RegExp(`^${techniqueName(id)}(?!-)`) })[0]!)
}

it('devine la technique du jour par indices, et la retrouve après un rechargement', async () => {
  const target = dailyTechnique('indices')
  const wrong = namesOf('tout').filter(t => t.id !== target.id).slice(0, 4)
  open('/')
  await follow(/Par indices/)
  await guess(wrong[0]!.id)
  expect(document.querySelectorAll('.guess')).toHaveLength(1)
  expect(document.querySelectorAll('.clue')).toHaveLength(4)
  expect(screen.getByText('Indice dans 1 essai')).toBeTruthy()
  cleanup()
  open('/devine?mode=indices')
  expect(document.querySelectorAll('.guess')).toHaveLength(1)
  for (const t of wrong.slice(1)) await guess(t.id)
  expect(screen.queryByText('Indice 1')).toBeNull() // l'indice attend qu'on le demande
  await click(/Voir un indice/)
  expect(screen.getByRole('button', { name: /Indice 3/ })).toHaveProperty('disabled', true)
  await guess(target.id)
  expect(await screen.findByRole('heading', { name: 'Victoire !' }, { timeout: 3000 })).toBeTruthy()
  expect(screen.getByText(/Tu as deviné/).textContent).toContain(`${techniqueName(target.id)} en 5 essais`)
})

it('devine par description jusqu’à trouver, sans jamais donner la réponse, puis joue sans limite', async () => {
  const target = dailyTechnique('description')
  open('/devine?mode=description')
  expect(screen.getByText(target.steps[1])).toBeTruthy()
  const wrong = namesOf('tout').filter(t => t.id !== target.id)
  for (const t of wrong.slice(0, 3)) await guess(t.id)
  expect(document.querySelectorAll('.try')).toHaveLength(3)
  expect(document.body.textContent).not.toMatch(/raté|réponse|abandon/i)
  expect(document.body.textContent).not.toContain(techniqueName(target.id))
  await guess(wrong[3]!.id)
  expect(document.querySelectorAll('.four button')).toHaveLength(4)
  await guess(target.id)
  await screen.findByRole('heading', { name: 'Victoire !' }, { timeout: 3000 })
  await click(/Jouer sans limite/)
  expect(screen.getByText(/Partie libre/)).toBeTruthy()
  expect(document.querySelectorAll('.try')).toHaveLength(0)
  expect(screen.queryByText(target.steps[1])).toBeNull()
  await click(/Revenir à la technique du jour/)
  expect(screen.getByRole('heading', { name: 'Victoire !' })).toBeTruthy()
})

it('ouvre la liste des techniques sans rien taper, et ajoute les rares en partie libre', async () => {
  open('/devine?mode=indices')
  await click(/Voir la liste/)
  expect(screen.getAllByRole('listitem').length).toBeGreaterThan(40)
  await click(/Voir la liste/)
  await click(/Jouer sans limite/)
  await click(/Ajouter les techniques rares/)
  await user.type(screen.getByRole('textbox', { name: /Nom de la technique/ }), 'ura-nage')
  expect(screen.getByRole('button', { name: /^Ura-nage/ })).toBeTruthy()
})

it('laisse choisir le travail à deviner, et le retient', async () => {
  open('/devine?mode=indices')
  await follow(/Ne-waza/)
  await user.type(screen.getByRole('textbox', { name: /Nom de la technique/ }), 'goshi')
  expect(screen.getByText('Aucune technique ne correspond.')).toBeTruthy()
  cleanup()
  open('/devine?mode=description')
  expect(screen.getByRole('link', { name: 'Ne-waza' }).getAttribute('aria-current')).toBe('page')
  expect(screen.getByText(dailyTechnique('description', 'ne').steps[1])).toBeTruthy()
})

it('revient en arrière avec le bouton du téléphone', async () => {
  open('/')
  await follow(/Thèmes/)
  await follow(/^Histoire/)
  window.history.back()
  expect(await screen.findByRole('heading', { name: 'Thèmes' })).toBeTruthy()
})

it('garde la progression, montre les gains et fait revoir les questions ratées', async () => {
  open('/')
  await follow(/^5/)
  await playAll(5, 2)
  expect(document.querySelector('.gain')?.textContent).toContain('Nouveau badge : Premier salut')
  await follow(/Accueil/)
  expect(screen.getByRole('link', { name: /1\s*jour d’affilée/ })).toBeTruthy()
  await follow(/À revoir/)
  expect(position()).toContain('Question 1 sur 2')
  await playAll(2)
  await follow(/Jouer une partie/)
  expect(position()).toContain('Question 1 sur 10')
  cleanup()
  open('/progres')
  expect(screen.getByRole('heading', { name: /Badges/ }).textContent).toMatch(/[1-9]\d* sur 22/)
  cleanup()
  open('/plus')
  await click(/Effacer ma progression/)
  await click(/^Effacer$/)
  cleanup()
  open('/')
  expect(screen.queryByRole('link', { name: /À revoir/ })).toBeNull()
  expect(screen.getByRole('link', { name: /Niveau blanc\s*0 point/ })).toBeTruthy()
})
