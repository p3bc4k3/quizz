import { readStorage, writeStorage } from './storage'

const KEY = 'grades_unlocked'
// Simple accès club : ce code est lisible dans le site, il ne protège rien de confidentiel.
const CODE = 'hagakure'

let unlockedNow = false // si le stockage du téléphone est bloqué

export function isClubUnlocked(): boolean {
  return unlockedNow || readStorage(KEY) === '1'
}

export function unlockClub(code: string): boolean {
  if (code.trim().toLowerCase() !== CODE) return false
  unlockedNow = true
  writeStorage(KEY, '1')
  return true
}
