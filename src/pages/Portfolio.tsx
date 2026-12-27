import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Lookout, { Socials } from '../components/Lookout'
import { profile } from '../data/profile'
import { projects } from '../data/projects'

const Player = lazy(() => import('../components/BookPlayer'))

function About({ play }: { play: (rect: DOMRect) => void }) {
  return (
    <section className="profile-section content-width" id="about">
      <h2>Hey, I’m <em>Ahmad.</em></h2>
      <div className="intro">
        <div>
          <p>I’m a Unity developer based in Amman, Jordan. I build the systems behind how a game feels, from the grip of a drifting car to the way a character moves.</p>
          <p>I’ve shipped ten games across mobile, Steam and PlayStation. I also build Unity editor tools that help artists get assets into games and developers get builds out the door.</p>
          <div className="profile-links">
            <a className="action-link" href={profile.resumeUrl} target="_blank" rel="noreferrer">View résumé <span>↗</span></a>
            <Link className="text-link" to="/#projects">Browse projects ↓</Link>
          </div>
        </div>
        <div id="gameplay">
          <button className="demo" onClick={event => play(event.currentTarget.getBoundingClientRect())} aria-label="Play the Drift Controller demo">
            <img src="/media/build/straight.webp" loading="lazy" alt="" />
            <span className="play-icon"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M6 3 21 12 6 21Z" fill="currentColor"/></svg></span>
            <span className="demo-caption">Drift Controller <small>Play demo ↗</small></span>
          </button>
          <p>Try the drift physics in your browser. Desktop download is about 250 MB.</p>
        </div>
      </div>
      <dl className="stats">
        {profile.stats.map(stat => (
          <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>
        ))}
      </dl>
      <details className="experience">
        <summary>Work experience</summary>
        {profile.experience.map(job => (
          <article key={job.company}>
            <div><h3>{job.company}</h3><strong>{job.role}</strong><p>{job.period}</p></div>
            <ul>{job.points.map(point => <li key={point}>{point}</li>)}</ul>
          </article>
        ))}
      </details>
    </section>
  )
}

const highlights: Record<string, string> = {
  'realistic-hajwala': 'I built and published this multiplayer driving game on my own. Players can tune cars, drift and cruise with friends. The game has passed 200,000 downloads.',
  'nav-mcp': 'I built one desktop app to control multiple Unity editors. It groups 92 operations into six tools so automation clients can read a scene and make changes in a single undo step.',
  'highway-drifter-online': 'At Mad Hook, I rebuilt the controls for touch, keyboard and gamepad. I also tuned the handling and optimized rendering for the PlayStation release.',
}
const filters = ['Featured', 'Games', 'Tools', 'All']

function Projects() {
  const { search } = useLocation()
  const navigate = useNavigate()
  const query = new URLSearchParams(search)
  const tag = query.get('tags')
  const selected = filters.find(value => value === query.get('show')) ?? 'Featured'
  const featured = !tag && selected === 'Featured'
  const matches = tag ? projects.filter(p => p.tags.includes(tag))
    : featured ? Object.keys(highlights).map(slug => projects.find(p => p.slug === slug)!)
    : projects.filter(p => selected === 'All' || p.type === (selected === 'Games' ? 'game' : 'tool'))

  const gallery = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!featured || !gallery.current) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('in-view')
        observer.unobserve(entry.target)
      }
    })
    gallery.current.querySelectorAll('.project-tile').forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [featured])

  function filter(name: string) {
    navigate((name === 'Featured' ? '/' : '/?show=' + name) + '#projects', { replace: true })
  }

  return (
    <section id="projects" className="content-width portfolio-projects">
      <div className="projects-heading">
        <div>
          <p className="kicker">Games &amp; tools</p>
          <h2>Projects</h2>
        </div>
        <div className="project-filters" role="group" aria-label="Filter projects">
          {filters.map(name => (
            <button key={name} aria-pressed={!tag && selected === name} onClick={() => filter(name)}>{name}</button>
          ))}
        </div>
      </div>
      {tag && <button className="tag-filter" onClick={() => filter('All')}>{tag} ×</button>}
      <div className={featured ? 'highlights' : 'project-grid'} ref={gallery} aria-live="polite">
        {!matches.length && <p>No projects match this tag.</p>}
        {matches.map(p => (
          <Link className="project-tile" key={p.slug} to={'/projects/' + p.slug + '/'}>
            <div><img src={p.thumb} alt="" loading="lazy" /></div>
            <div className="project-description">
              <small>{p.type === 'tool' ? 'Unity tool' : p.platforms.join(' / ')}</small>
              <h3>{p.title}{!featured && <span aria-hidden="true">↗</span>}</h3>
              {featured && (
                <>
                  <p>{highlights[p.slug]}</p>
                  <span className="text-link">See project ↗</span>
                </>
              )}
            </div>
          </Link>
        ))}
      </div>
      {featured && <button className="action-link all-projects" onClick={() => filter('All')}>View all {projects.length} projects <span>↑</span></button>}
    </section>
  )
}

function Contact() {
  return (
    <footer id="contact" className="reach-out">
      <p className="kicker">Contact</p>
      <h2>Let’s talk.</h2>
      <a className="email-link" href={'mailto:' + profile.email}>{profile.email} ↗</a>
      <Socials />
      <div className="colophon content-width">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <Link to="/#home">Back to top ↑</Link>
      </div>
    </footer>
  )
}

export default function Portfolio() {
  const [from, setFrom] = useState<DOMRect | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!from) return
    const modal = dialog.current!
    modal.showModal()
    return () => modal.close()
  }, [from])

  return (
    <>
      <Lookout playing={Boolean(from)} />
      <About play={setFrom} />
      <Projects />
      <Contact />
      {from && (
        <dialog ref={dialog} className="player-dialog" aria-label="Drift Controller" onCancel={() => setFrom(null)}>
          <Suspense fallback={<button onClick={() => setFrom(null)}>Cancel loading</button>}>
            <Player from={{ x: from.x, y: from.y, w: from.width, h: from.height }} onClose={() => setFrom(null)} />
          </Suspense>
        </dialog>
      )}
    </>
  )
}
