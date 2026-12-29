import type { Card } from '@/types/game'

/** Effects are left empty on purpose: players decide them. */
export const SAMPLE_CARDS: Card[] = [
  {
    id: 'sample-wall',
    name: 'Le Mur',
    effect: '',
    description: 'Un gardien qui n\'a jamais lu le mot "espace".',
  },
  {
    id: 'sample-sweeper',
    name: 'Libéro',
    effect: '',
    description: 'Passe derrière tout le monde pour nettoyer.',
  },
  {
    id: 'sample-bruiser',
    name: 'Le Dur',
    effect: '',
    description: 'Arrive en retard, et fait exprès.',
  },
  {
    id: 'sample-playmaker',
    name: 'Meneur de jeu',
    effect: '',
    description: "Voit des passes qui n'existent pas encore.",
  },
  {
    id: 'sample-engine',
    name: 'Le Moteur',
    effect: '',
    description: 'Court encore après le coup de sifflet final.',
  },
  {
    id: 'sample-winger',
    name: 'Ailier',
    effect: '',
    description: 'Connaît chaque centimètre de la ligne de touche.',
  },
  {
    id: 'sample-striker',
    name: 'Buteur',
    effect: '',
    description: 'Vit pour le bruit de la balle au fond du but.',
  },
  {
    id: 'sample-captain',
    name: 'Capitaine',
    effect: '',
    description: "Discute avec l'arbitre pour vous l'éviter.",
  },
]
