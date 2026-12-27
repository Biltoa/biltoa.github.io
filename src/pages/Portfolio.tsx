import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Lookout from '../components/Lookout'
import { profile } from '../data/profile'
import { projects } from '../data/projects'

const Player = lazy(() => import('../components/BookPlayer'))


const DriveScene = lazy(() => import('../components/DriveScene'))

function About({ playing, play }: { playing: boolean; play: (rect: DOMRect) => void }) {
  const drive = useRef<HTMLDivElement>(null)
  const demo = useRef<HTMLButtonElement>(null)
  const [nearby, setNearby] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), { rootMargin: '340px' })
    observer.observe(drive.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="profile-section content-width" id="about">
      <div className="introduction" data-reveal>
        <h2>Hey, I’m <em>Ahmad Bilto.</em><br />I build games and tools.</h2>
        <a className="action-link" href={profile.resumeUrl} target="_blank" rel="noreferrer">View my résumé</a>
      </div>
      <p className="bio" data-reveal>
        I’m a <strong>Unity developer</strong> based in Amman, Jordan. I’ve shipped <strong>ten games</strong> across mobile,
        Steam and PlayStation. I build the systems behind how a game feels, from the grip of a drifting car
        to the way a character moves. I also build <strong>Unity editor tools</strong> that help teams get art into games and builds into players’ hands.
      </p>
      <div id="gameplay" className="drive" ref={drive}>
        <div className="rellax roadside left" data-rellax-speed="2" data-rellax-percentage=".5" />
        <button ref={demo} className="demo" onClick={event => play(event.currentTarget.getBoundingClientRect())} aria-label="Play the Drift Controller demo">
          <img src="/media/build/straight.webp" loading="lazy" alt="" />
          {nearby && !playing && <Suspense fallback={null}><DriveScene /></Suspense>}
        </button>
        <div className="drive-copy" data-reveal>
          <h3>Take it for<br /><em>a spin</em></h3>
          <p>I wrote a custom drift controller in Unity. Feel how the weight shifts as you ease off the throttle, turn in and catch the slide.</p>
          <button className="action-link" onClick={() => play(demo.current!.getBoundingClientRect())}>Play the demo</button>
          <small>Desktop download is about 250 MB.</small>
        </div>
        <div className="rellax roadside right" data-rellax-speed="3" data-rellax-percentage=".5" />
      </div>
      <dl className="stats" data-reveal>
        {profile.stats.map(stat => (
          <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>
        ))}
      </dl>
      <details className="experience" data-reveal>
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

  function filter(name: string) {
    navigate((name === 'Featured' ? '/' : '/?show=' + name) + '#projects', { replace: true })
  }

  return (
    <section id="projects" className="content-width portfolio-projects">
      <div className="projects-heading" data-reveal>
        <div>
          <h2>Explore my<br /><em>projects</em></h2>
        </div>
        <div className="project-filters" role="group" aria-label="Filter projects">
          {filters.map(name => (
            <button key={name} aria-pressed={!tag && selected === name} onClick={() => filter(name)}>{name}</button>
          ))}
        </div>
      </div>
      {tag && <button className="tag-filter" onClick={() => filter('All')}>{tag} ×</button>}
      <div className="project-list">
        <div className="rellax roadside right" data-rellax-percentage=".5" data-rellax-speed="2" />
        <div className="rellax roadside left" data-rellax-percentage=".5" data-rellax-speed="3" />
        <div className={featured ? 'highlights' : 'project-grid'} key={search} aria-live="polite">
          {!matches.length && <p>No projects match this tag.</p>}
          {matches.map(p => (
            <Link data-reveal className="project-tile" key={p.slug} to={'/projects/' + p.slug + '/'}>
              <div className="project-art">
                <img src={p.thumb} alt="" loading="lazy" />
              </div>
              <div className="project-description">
                <small>{p.type === 'tool' ? 'Unity tool' : p.platforms.join(' / ')}</small>
                <h3>{p.title}{!featured && <span aria-hidden="true">↗</span>}</h3>
                {featured && (
                  <>
                    <p>{highlights[p.slug]}</p>
                    <span className="action-link">See details</span>
                  </>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
      {featured && <button className="action-link all-projects" onClick={() => filter('All')}>Explore all {projects.length} projects</button>}
    </section>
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
      <About playing={Boolean(from)} play={setFrom} />
      <Projects />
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
