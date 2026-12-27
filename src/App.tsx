import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Footer from './components/Footer'
import SeoMetadata from './components/SeoMetadata'
import Portfolio from './pages/Portfolio'
import ProjectDetail from './pages/ProjectDetail'
import { MOBILE_EXPERIENCE } from './lib/graphics'

const sections = ['home', 'about', 'projects', 'contact']

function Navigation() {
  const { pathname, hash, key } = useLocation()
  const action = useNavigationType()
  const [current, setCurrent] = useState('home')
  const [compact, setCompact] = useState(false)
  const landing = pathname === '/'
  const positions = useRef(new Map<string, number>())

  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => { history.scrollRestoration = previous }
  }, [])

  useLayoutEffect(() => {
    if (!landing) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    // Returning from a project should restore the selected tile, even on a long list.
    const saved = positions.current.get(key)
    if (action === 'POP' && saved !== undefined) {
      window.scrollTo({ top: saved, behavior: 'instant' })
      return
    }
    const target = document.getElementById(hash.slice(1) || 'home')
    target?.scrollIntoView({ behavior: action === 'PUSH' ? 'auto' : 'instant' })
  }, [pathname, hash, key, action, landing])

  useLayoutEffect(() => {
    if (!landing) return
    const targets = sections.map(id => document.getElementById(id)!)
    function update() {
      positions.current.set(key, window.scrollY)
      setCompact(window.scrollY > Math.min(400, window.innerHeight * .46))
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      const visible = targets.filter(el => el.getBoundingClientRect().top <= window.innerHeight * 0.33)
      setCurrent(atEnd ? 'contact' : visible[visible.length - 1]?.id || 'home')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [landing, key])

  const navLink = (id: string) => (
    <Link to={'/#' + id} aria-current={(landing ? current : 'projects') === id ? 'location' : undefined}>
      {id}
    </Link>
  )
  return (
    <header className={'masthead' + (compact || !landing ? ' compact' : '')}>
      <nav aria-label="Main navigation">
        {navLink('home')}
        {navLink('about')}
        <Link className="monogram" to="/#home" aria-label="Ahmad Bilto home">
          <svg viewBox="0 0 88 52" fill="currentColor" aria-hidden="true">
            <path d="M0 48 31 4h12l9 44H40l-6-30-10 15h9l2 9H18l-4 6Z"/>
            <path className="monogram-b" fillRule="evenodd" d="M47 4h25c14 0 17 15 6 22 10 6 5 22-8 22H56l-2-10h15c5 0 6-8 0-8H52l-2-9h19c5 0 6-8 1-8H49Z"/>
          </svg>
        </Link>
        {navLink('projects')}
        {navLink('contact')}
      </nav>
    </header>
  )
}

export default function App() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view')
          observer.unobserve(entry.target)
        }
      }
    }, { rootMargin: '0px 0px -10%' })
    const targets = document.querySelectorAll('[data-reveal], .detail-body h2, .detail-body .panel, .gallery figure')
    targets.forEach(el => {
      if (el.classList.contains('in-view')) return
      el.classList.add('awaiting-view')
      observer.observe(el)
    })
    return () => observer.disconnect()
  }, [pathname, search])

  useLayoutEffect(() => {
    document.documentElement.dataset.surface = 'work'
    document.documentElement.dataset.mobile = String(MOBILE_EXPERIENCE)
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SeoMetadata />
      <Navigation />
      <main id="main">
        <Routes>
          <Route path="/" element={<Portfolio />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="/projects" element={<Navigate to={'/' + search + '#projects'} replace />} />
          <Route path="/gameplay" element={<Navigate to="/#gameplay" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
