import { productById } from './catalog'
import { weekday } from './dates'
import type { Org, TeamFunction, UsageRow } from './types'

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
function random(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** share: seats in use. habit: chance of use on a workday. minutes: on a used day. drift: change in habit over the period. */
interface Profile { share: number; habit: number; minutes: number; drift: number }
const PROFILES: Record<string, Profile> = {
  forgewren: { share: 0.9, habit: 0.8, minutes: 80, drift: 0.1 },
  draftpine: { share: 0.62, habit: 0.5, minutes: 26, drift: 0.05 },
  huddlefern: { share: 0.88, habit: 0.7, minutes: 38, drift: 0.12 },
  minutewick: { share: 0.55, habit: 0.42, minutes: 20, drift: -0.2 },
  pipewren: { share: 0.7, habit: 0.55, minutes: 24, drift: -0.15 },
  canvasgrouse: { share: 0.8, habit: 0.62, minutes: 52, drift: 0 },
  sourcelark: { share: 0.36, habit: 0.3, minutes: 18, drift: -0.12 },
}
const GUESSES: Profile[] = [
  { share: 0.95, habit: 0.75, minutes: 50, drift: 0.1 },
  { share: 0.7, habit: 0.5, minutes: 28, drift: 0 },
  { share: 0.35, habit: 0.22, minutes: 15, drift: -0.15 },
  { share: 0.8, habit: 0.6, minutes: 35, drift: 0.05 },
]

export const SAMPLE_DAYS = 60

/** Invents usage for the given org. The same org always gets the same pattern. */
export function sampleUsage(org: Org, lastDay: number): UsageRow[] {
  const rows: UsageRow[] = []
  const fnOf = (teamId: string | null): TeamFunction => org.teams.find((t) => t.id === teamId)?.fn ?? 'Other'
  org.tools.forEach((tool, index) => {
    const product = productById(tool.name.trim().toLowerCase())
    const profile = (product && PROFILES[product.id]) || GUESSES[index % GUESSES.length]
    const fits = (fn: TeamFunction) => (!product || !product.teams.length || product.teams.includes(fn) ? 0 : 1)
    const people = org.people
      .map((p) => ({ p, rank: fits(fnOf(p.teamId)) + hash(p.name + tool.name) / 4294967296 }))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, Math.max(1, Math.round(profile.share * tool.seats)))
    for (const { p } of people) {
      const next = random(hash(`${p.name}/${tool.name}`))
      const personal = 0.75 + next() * 0.5
      for (let i = 0; i < SAMPLE_DAYS; i++) {
        const day = lastDay - SAMPLE_DAYS + 1 + i
        const weekend = weekday(day) === 0 || weekday(day) === 6
        const chance = Math.min(0.97, profile.habit * personal + profile.drift * (i / SAMPLE_DAYS - 0.5) * 2) * (weekend ? 0.08 : 1)
        const roll = next()
        const spread = 0.5 + next()
        if (roll < chance) rows.push({ personId: p.id, toolId: tool.id, day, minutes: Math.max(2, Math.round(profile.minutes * personal * spread)) })
      }
    }
  })
  return rows
}

export function sampleOrg(): Org {
  const teams: [string, TeamFunction, string[]][] = [
    ['Engineering', 'Engineering', ['Teodor Quill', 'Marisol Tennant', 'Ilse Brackley', 'Kwame Harrowgate', 'Yuna Delacroft', 'Piotr Lindqvale', 'Safiya Morrow', 'Dario Pellwick', 'Anneke Rusk']],
    ['Sales', 'Sales', ['Imara Voss', 'Mirela Osei', 'Callum Ferreday', 'Bea Thornquist']],
    ['Support', 'Support', ['Noor Castellane', 'Eitan Walsgrave', 'Lucia Penhallow']],
    ['Design', 'Design', ['Rui Castlemaine', 'Freya Oduwole', 'Tomas Ashgrove']],
    ['Operations', 'Operations', ['Nneka Albright', 'Sunniva Park', 'Jonah Pell']],
    ['Marketing', 'Marketing', ['Leocadia Finch', 'Amir Stonebridge']],
  ]
  const tool = (id: string, seats: number) => {
    const x = productById(id)!
    return { id, name: x.name, category: x.category, seats, price: x.price }
  }
  return {
    name: 'Quillmoor Robotics',
    teams: teams.map(([name, fn]) => ({ id: name.toLowerCase(), name, fn })),
    people: teams.flatMap(([team, , names]) => names.map((name) => ({ id: name.toLowerCase().replace(/\W+/g, '-'), name, teamId: team.toLowerCase() }))),
    tools: [tool('forgewren', 9), tool('draftpine', 24), tool('huddlefern', 24), tool('minutewick', 8), tool('pipewren', 6), tool('canvasgrouse', 5), tool('sourcelark', 12)],
  }
}
