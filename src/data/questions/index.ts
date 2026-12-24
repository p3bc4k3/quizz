import type { Question } from '../../types/quiz'
import { histoire } from './histoire'
import { histoireFrance } from './histoireFrance'
import { codeMoral } from './codeMoral'
import { reglesDojo } from './reglesDojo'
import { gradesCeintures } from './gradesCeintures'
import { vocabulaireJaponais } from './vocabulaireJaponais'
import { arbitrageVie } from './arbitrageVie'
import { programmeGrades } from './programmeGrades'

// Pour ajouter des questions : complète le fichier du thème concerné.
// `npm test` contrôle ensuite le format de chaque question.
export const ALL_QUESTIONS: Question[] = [
  ...histoire,
  ...histoireFrance,
  ...codeMoral,
  ...reglesDojo,
  ...gradesCeintures,
  ...vocabulaireJaponais,
  ...arbitrageVie,
  ...programmeGrades,
]
