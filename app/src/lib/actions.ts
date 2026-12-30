import { today } from './dates'
import { norm, uid } from './format'
import { productById } from './catalog'
import type { PurchaseRequest, State } from './types'

export const toggleShortlist = (id: string) => (s: State): State => ({
  ...s, shortlist: s.shortlist.includes(id) ? s.shortlist.filter((x) => x !== id) : [...s.shortlist, id],
})

/** Turns a simulated request into a tool in the org, or adds its seats to a tool you already have. */
export const addToStack = (request: PurchaseRequest) => (s: State): State => {
  const product = productById(request.productId)!
  const owned = s.org.tools.find((t) => norm(t.name) === norm(product.name))
  const tools = owned
    ? s.org.tools.map((t) => {
        if (t !== owned) return t
        const seats = t.seats + request.seats
        return { ...t, seats, price: Math.round(((t.seats * t.price + request.seats * request.unitPrice) / seats) * 100) / 100 }
      })
    : [...s.org.tools, { id: uid(), name: product.name, category: product.category, seats: request.seats, price: request.unitPrice, addedOn: today() }]
  return { ...s, org: { ...s.org, tools }, requests: s.requests.map((r) => (r.id === request.id ? { ...r, addedToStack: true } : r)) }
}
