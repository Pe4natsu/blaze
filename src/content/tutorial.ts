import type { DiceSettings, Placement, Selection } from '@/types/game'
import type { GameState } from '@/types/room'

export interface TutorialView {
  game: GameState
  /** The game when the step began. */
  start: GameState
  selection: Selection | null
}

export interface TutorialStep {
  title: string
  /** What the player has to do. */
  task: string
  /** How this helps to design the game, shown once the task is done. */
  tip: string
  page: 'match' | 'cards'
  /** CSS selector of exactly what to use now. It glows until the task is done. */
  target: string | ((view: TutorialView) => string)
  /** What must be on the table first, in case earlier steps were skipped. */
  needs?: 'card' | 'teams' | 'match'
  /** Without it, clicking the target is enough. */
  isDone?: (game: GameState, start: GameState) => boolean
}

const LIBRARY_CARDS = '[aria-label="Bibliothèque de cartes"] li button'
const TABLE_CARDS = '[data-table] .token'
const FREE_SPOTS = '[data-table] .is-droppable'
const button = (name: string) => `[data-tutorial="${name}"]`

const countGoals = ({ match }: GameState) => match.score.red + match.score.blue

const hasOtherDice = (now: DiceSettings, before: DiceSettings) =>
  now.count !== before.count || now.sides !== before.sides

const findNewCards = ({ cards }: GameState, start: GameState) =>
  cards.filter((card) => !start.cards.some(({ id }) => id === card.id))

function hasChangedPlacement(
  { match }: GameState,
  start: GameState,
  isChanged: (now: Placement, before: Placement | undefined) => boolean,
): boolean {
  return match.placements.some((now) =>
    isChanged(
      now,
      start.match.placements.find((before) => before.id === now.id),
    ),
  )
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Placez une carte',
    task: 'Sous la table, glissez une carte sur une place. Vous pouvez aussi cliquer sur la carte, puis sur la place.',
    tip: "Placez vous-même les cartes que vous voulez tester. Le reste de l'équipe peut être choisi au hasard.",
    page: 'match',
    target: ({ selection }) => (selection?.type === 'library' ? FREE_SPOTS : LIBRARY_CARDS),
    isDone: ({ match }, start) => match.placements.length > start.match.placements.length,
  },
  {
    title: 'Retirez-la',
    task: 'Glissez la carte hors de la table. Vous pouvez aussi la sélectionner, puis cliquer sur "Retirer".',
    tip: 'Enlevez une carte entre deux essais pour voir si elle manque vraiment au jeu.',
    page: 'match',
    target: ({ selection }) => (selection?.type === 'inspect' ? button('remove') : TABLE_CARDS),
    needs: 'card',
    isDone: ({ match }, start) => match.placements.length < start.match.placements.length,
  },
  {
    title: 'Complétez les équipes',
    task: 'Cliquez sur "Compléter au hasard" pour Rouge et pour Bleu.',
    tip: "Un essai commence en quelques secondes, avec des équipes auxquelles vous n'auriez pas pensé.",
    page: 'match',
    target: '[aria-label$="au hasard"]:not(:disabled)',
    isDone: ({ match }) => match.placements.length === 22,
  },
  {
    title: 'Commencez le match',
    task: 'Cliquez sur "Commencer le match", au-dessus de la table.',
    tip: "L'application n'applique ni règle ni effet : c'est vous qui décidez. Une nouvelle règle se teste donc tout de suite, sans rien programmer.",
    page: 'match',
    target: button('start-match'),
    needs: 'teams',
    isDone: ({ match }) => match.phase === 'play',
  },
  {
    title: 'Changez de dés',
    task: 'Choisissez un autre nombre de dés ou de faces, puis lancez-les.',
    tip: 'Les dés règlent la part de hasard : deux dés à 6 faces tombent souvent près de 7, un dé à 12 faces donne chaque résultat aussi souvent.',
    page: 'match',
    target: ({ game, start }) =>
      hasOtherDice(game.match.dice, start.match.dice)
        ? button('roll')
        : '[aria-label="Dés"] select',
    isDone: ({ match }, start) =>
      match.rollCount > start.match.rollCount && hasOtherDice(match.dice, start.match.dice),
  },
  {
    title: 'Activez une carte',
    task: 'Cliquez sur une carte de la table pour lire son effet, puis sur "Activer".',
    tip: 'Une carte activée devient grise. Vous voyez ainsi lesquelles servent à chaque tour, et lesquelles ne servent jamais.',
    page: 'match',
    target: ({ selection }) => (selection?.type === 'inspect' ? button('activate') : TABLE_CARDS),
    needs: 'match',
    isDone: ({ match }) => match.placements.some((p) => p.isActivated),
  },
  {
    title: 'Déplacez une carte',
    task: 'Glissez une carte vers une autre place de son équipe. Si la place est prise, les deux cartes sont échangées.',
    tip: 'Essayez plusieurs formations avec les mêmes cartes : 10 joueurs se répartissent librement entre défense, milieu et attaque.',
    page: 'match',
    target: ({ selection }) => {
      if (!selection) return TABLE_CARDS
      return selection.type === 'move' ? FREE_SPOTS : button('move')
    },
    needs: 'match',
    isDone: (game, start) =>
      hasChangedPlacement(
        game,
        start,
        (now, before) => !!before && (now.bar !== before.bar || now.slot !== before.slot),
      ),
  },
  {
    title: 'Marquez un but',
    task: "Cliquez sur + à côté du score d'une équipe.",
    tip: "Vous comptez les buts à la main, alors rien ne vous empêche d'essayer un but qui vaut 2 points.",
    page: 'match',
    target: '[aria-label^="Ajouter un but"]',
    needs: 'match',
    isDone: (game, start) => countGoals(game) > countGoals(start),
  },
  {
    title: 'Terminez le tour',
    task: 'Cliquez sur "Fin du tour".',
    tip: 'Les dés et les activations sont effacés, et le numéro du tour augmente : vous saurez combien de tours dure une partie.',
    page: 'match',
    target: button('end-turn'),
    needs: 'match',
    isDone: ({ match }, start) => match.turn > start.match.turn,
  },
  {
    title: 'Remplacez une carte en plein match',
    task: 'Cliquez sur "Modifier les équipes", puis glissez une carte du bas sur une carte de la table.',
    tip: 'Changez une carte et reprenez au même tour, avec le même score, pour comparer les deux sur la même situation.',
    page: 'match',
    target: ({ game, selection }) => {
      if (game.match.phase === 'play') return button('edit-teams')
      return selection?.type === 'library' ? FREE_SPOTS : LIBRARY_CARDS
    },
    needs: 'match',
    isDone: (game, start) =>
      hasChangedPlacement(game, start, (now, before) => now.cardId !== before?.cardId),
  },
  {
    title: 'Inventez une carte',
    task: 'Cliquez sur "Nouvelle carte", puis donnez-lui un nom et un effet.',
    tip: 'Un effet est trop fort ? Changez son texte pendant le match : la carte est corrigée partout, sans rien réimprimer.',
    page: 'cards',
    target: ({ game, start }) =>
      findNewCards(game, start).length > 0
        ? '[aria-label="Éditeur de carte"] :is(input, textarea[rows="4"])'
        : '[aria-label="Liste des cartes"] > button',
    isDone: (game, start) => findNewCards(game, start).some((card) => card.effect.trim()),
  },
  {
    title: 'Gardez une version de vos cartes',
    task: 'Cliquez sur "Enregistrer dans un fichier".',
    tip: 'Avec un fichier par version, vous pouvez tenter une idée risquée, puis revenir en arrière avec "Charger un fichier".',
    page: 'cards',
    target: button('save-cards'),
  },
  {
    title: 'Gardez une trace de la partie',
    task: 'Le journal a noté toutes vos actions. Cliquez sur "Télécharger" pour en faire un PDF.',
    tip: 'Relisez-le après un essai : quelles cartes ont tout changé, et à quel tour le match a-t-il basculé ?',
    page: 'match',
    target: '[aria-label="Télécharger le journal en PDF"]',
    needs: 'teams',
  },
  {
    title: 'Recommencez',
    task: 'Cliquez sur "Nouveau match", puis confirmez.',
    tip: 'Le score, les tours et le journal repartent de zéro, mais les équipes restent : rejouez le même match avec une seule règle changée.',
    page: 'match',
    target: button('new-match'),
    needs: 'match',
    isDone: ({ match }) => match.turn === 0,
  },
]
