export const FUNCTIONS = ['Engineering', 'Sales', 'Support', 'Marketing', 'Design', 'Operations', 'Other'] as const
export type TeamFunction = (typeof FUNCTIONS)[number]

export const CATEGORIES = ['Coding', 'Writing', 'Meetings', 'Support', 'Sales', 'Research', 'Design', 'Data', 'Automation', 'Other'] as const
export type Category = (typeof CATEGORIES)[number]

export interface Team { id: string; name: string; fn: TeamFunction }
export interface Person { id: string; name: string; teamId: string | null }
export interface Tool {
  id: string
  name: string
  category: Category
  seats: number
  /** Price per seat per month, in dollars. */
  price: number
  /** Day number the tool was added after a purchase. Absent for tools entered during setup. */
  addedOn?: number
}
export interface Org { name: string; teams: Team[]; people: Person[]; tools: Tool[] }

/** One person using one tool on one day. `day` is days since 1970-01-01. */
export interface UsageRow { personId: string; toolId: string; day: number; minutes: number }
export type UsageSource = 'none' | 'sample' | 'import'

export interface PurchaseRequest {
  id: string
  productId: string
  seats: number
  billing: 'monthly' | 'annual'
  startDay: number
  approver: string
  note: string
  createdDay: number
  /** Price per seat per month at the time of the request. */
  unitPrice: number
  addedToStack: boolean
}

export interface State {
  org: Org
  isSampleOrg: boolean
  usage: UsageRow[]
  usageSource: UsageSource
  shortlist: string[]
  requests: PurchaseRequest[]
}
