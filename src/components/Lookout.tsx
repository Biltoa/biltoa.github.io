import Rellax from 'rellax'
import LazyLoad from 'vanilla-lazyload'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../data/profile'

export function Socials() {
  return (
    <div className="socials">
      <a href="https://github.com/Biltoa" target="_blank" rel="noreferrer" aria-label="GitHub">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.17c-3.23.7-3.91-1.37-3.91-1.37-.52-1.35-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.19 1.78 1.19 1.04 1.78 2.72 1.27 3.39.97.1-.75.4-1.27.74-1.56-2.58-.29-5.29-1.29-5.29-5.73 0-1.27.45-2.3 1.2-3.12-.12-.29-.52-1.47.12-3.08 0 0 .98-.31 3.2 1.19a11.1 11.1 0 0 1 5.81 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.61.24 2.79.12 3.08.75.82 1.2 1.85 1.2 3.12 0 4.45-2.72 5.43-5.3 5.72.42.36.79 1.06.79 2.15v3.21c0 .31.2.67.8.56A11.6 11.6 0 0 0 12 .7"/>
        </svg>
      </a>
      <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2M4.4 9v11h3.35V9Zm1.67-5.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 1 0 0-3.92M10 9v11h3.36v-5.44c0-3.69 3.98-3.98 3.98 0V20h3.35v-6.49c0-5.07-4.56-5.95-7.4-3V9Z"/>
        </svg>
      </a>
      <a href={'mailto:' + profile.email} aria-label="Email Ahmad">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="1.5" y="4" width="21" height="16" rx="2"/><path d="m2 5 10 8 10-8"/>
        </svg>
      </a>
    </div>
  )
}

function Ambience({ paused }: { paused: boolean }) {
  const track = useRef<HTMLAudioElement>(null)
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const audio = track.current!
    audio.volume = 0.36
    const sync = () => {
      if (enabled && !paused && !document.hidden) {
        audio.play().catch(error => {
          if (error.name !== 'AbortError') setEnabled(false)
        })
      } else audio.pause()
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [enabled, paused])

  return (
    <button className="ambience" aria-label="Forest sound" aria-pressed={enabled} onClick={() => setEnabled(!enabled)}>
      <audio ref={track} src="/audio/camp/ambience-night.mp3" loop preload="none" />
      <span className="waveform" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></span>
      Sound {enabled ? 'on' : 'off'}
    </button>
  )
}


function Layer({ asset, className }: { asset: string; className: string }) {
  return <img alt="" className={'scenery ' + className} data-src={'/media/forest/' + asset + '.svg'} />
}

export default function Lookout({ playing }: { playing: boolean }) {
  const lookout = useRef<HTMLElement>(null)
  useEffect(() => {
    const scene = lookout.current!
    const loader = new LazyLoad({ elements_selector: '.scenery' })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let parallax: ReturnType<typeof Rellax> | undefined
    function updateDepth() {
      const depth = Math.min(scene.offsetHeight, Math.max(0, window.scrollY))
      scene.style.setProperty('--depth', depth + 'px')
    }
    function configure() {
      window.removeEventListener('scroll', updateDepth)
      scene.style.removeProperty('--depth')
      parallax?.destroy()
      if (!reduced.matches) {
        updateDepth()
        window.addEventListener('scroll', updateDepth, { passive: true })
        parallax = new Rellax('.rellax', { speed: 4, vertical: true, horizontal: false, breakpoints: [480, 1024, 1248] })
      }
    }
    configure()
    reduced.addEventListener('change', configure)
    return () => {
      reduced.removeEventListener('change', configure)
      parallax?.destroy()
      window.removeEventListener('scroll', updateDepth)
      loader.destroy()
    }
  }, [])

  return (
    <section ref={lookout} className="lookout" id="home" aria-labelledby="name">
      <div className="vista">
        <div className="sun" />
        <Layer asset="peaks" className="peaks" />
        <Layer asset="summit" className="summit" />
        <Layer asset="cirrus" className="cloud cloud-left" />
        <Layer asset="cumulus" className="cloud cloud-middle" />
        <Layer asset="cirrus" className="cloud cloud-right" />
        <Layer asset="cumulus" className="cloud cloud-east" />
        <Layer asset="pines" className="forest far" />
        <div aria-hidden="true" className="birds pair-one"><i/><i/></div>
        <div aria-hidden="true" className="birds pair-two"><i/><i/></div>
        <div className="identity">
          <h1 id="name">{profile.name}</h1>
          <p><span/>{profile.role}<span/></p>
        </div>
        <Layer asset="woods" className="forest mid" />
        <Layer asset="overhang" className="bluff" />
        <Layer asset="foothills" className="forest near" />
        <Layer asset="woods" className="forest edge" />
        <Layer asset="spruce" className="tree fir-west" />
        <Layer asset="spruce" className="tree fir-east" />
      </div>
      <div className="rellax close-tree west" data-rellax-xs-speed="0.8" data-rellax-mobile-speed="1" data-rellax-tablet-speed="2" data-rellax-desktop-speed="4">
        <Layer asset="spruce" className="tree" />
      </div>
      <div className="rellax close-tree east" data-rellax-xs-speed="1.2" data-rellax-mobile-speed="3" data-rellax-tablet-speed="4" data-rellax-desktop-speed="5">
        <Layer asset="spruce" className="tree" />
      </div>
      <div className="lookout-actions">
        <Socials />
        <Link className="explore" to="/#about">
          <span>Scroll to explore</span>
          <svg width="26" height="21" viewBox="0 0 26 21" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="m2 2 11 8L24 2M2 10l11 8 11-8"/>
          </svg>
        </Link>
        <Ambience paused={playing} />
      </div>
    </section>
  )
}
