const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })

export const money = (n: number) => (Math.abs(n - Math.round(n)) < 0.005 ? whole : cents).format(n)
export const count = (n: number, one: string, many = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`
export const hours = (minutes: number) => {
  if (minutes <= 0) return '0 h'
  const h = minutes / 60
  return h < 0.1 ? '<0.1 h' : `${h < 10 ? h.toFixed(1) : Math.round(h).toLocaleString('en-US')} h`
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase()
export const list = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
