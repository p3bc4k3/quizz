export type Tier = 'bronze' | 'silver' | 'gold'

/** Métal des badges selon leur difficulté ; les autres, thèmes compris, sont en or. */
const TIERS: Record<string, Tier> = {
  'partie-1': 'bronze', 'jours-3': 'bronze', 'suite-5': 'bronze', 'devine-1': 'bronze',
  'partie-25': 'silver', 'jours-7': 'silver', 'suite-10': 'silver', 'devine-10': 'silver', 'parfait-1': 'silver', 'revoir-10': 'silver',
}

/** Aussi utilisé par scripts/figurines/badges.js, pour que le revers et le cadre aillent ensemble. */
export const badgeTier = (id: string): Tier => TIERS[id] ?? 'gold'
