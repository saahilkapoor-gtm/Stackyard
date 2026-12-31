import { useEffect, useMemo, useRef } from 'react'
import { Layout, Toasts } from './components/Layout'
import { productById } from './lib/catalog'
import { useRoute } from './lib/router'
import { useStore } from './lib/store'
import { Agent } from './pages/Agent'
import { Buy } from './pages/Buy'
import { Catalog } from './pages/Catalog'
import { Dashboard } from './pages/Dashboard'
import { MapPage } from './pages/MapPage'
import { NotFound } from './pages/NotFound'
import { Plan } from './pages/Plan'
import { ProductPage } from './pages/ProductPage'
import { Setup } from './pages/Setup'
import { Shortlist } from './pages/Shortlist'
import { Start } from './pages/Start'
import { ToolPage } from './pages/ToolPage'
import { Usage } from './pages/Usage'

export function App() {
  const route = useRoute()
  const { state } = useStore()
  const [section = '', id = ''] = route
  const isNew = !state.org.name && !state.org.people.length && !state.org.tools.length
  const key = section === 'agent' ? 'agent' : route.join('/')

  const page = useMemo(() => {
    const product = productById(id)
    switch (section) {
      case '': return <Dashboard />
      case 'tool': return state.org.tools.some((t) => t.id === id) ? <ToolPage key={id} id={id} /> : <NotFound what="tool" />
      case 'agent': return <Agent />
      case 'catalog': return <Catalog />
      case 'product': return product ? <ProductPage key={id} product={product} /> : <NotFound what="product" />
      case 'buy': return product ? <Buy key={id} product={product} /> : <NotFound what="product" />
      case 'shortlist': return <Shortlist />
      case 'map': return <MapPage />
      case 'plan': return <Plan />
      case 'usage': return <Usage />
      case 'setup': return <Setup step={id} />
      default: return <NotFound what="page" />
    }
  }, [section, id, state.org.tools])

  // On navigation: name the page, go to the top and move focus to the heading.
  const first = useRef(true)
  useEffect(() => {
    const h1 = document.querySelector<HTMLElement>('main h1')
    document.title = h1 && !(isNew && !section) ? `${h1.textContent} | Stackyard` : 'Stackyard'
    if (first.current) { first.current = false; return }
    scrollTo(0, 0)
    if (section !== 'agent') h1?.focus({ preventScroll: true })
  }, [key, isNew, section])

  return (
    <>
      {isNew && section !== 'setup' ? <Start /> : <Layout section={section}>{page}</Layout>}
      <Toasts />
    </>
  )
}
