import { Link } from 'react-router-dom'
import { profile } from '../data/profile'
import { Socials } from './Lookout'

export default function Footer() {
  return (
    <footer id="contact" className="reach-out">
      <div className="content-width" data-reveal>
        <div>
          <h2>Let’s work<br />together</h2>
          <a className="email-link" href={'mailto:' + profile.email}>{profile.email}</a>
        </div>
        <nav aria-label="Footer">
          <h3>Explore</h3>
          <Link to="/#about">About me</Link>
          <Link to="/#gameplay">Play the demo</Link>
          <Link to="/?show=All#projects">All projects</Link>
        </nav>
        <div>
          <h3>Get in touch</h3>
          <Socials />
          <a href={profile.resumeUrl} target="_blank" rel="noreferrer">View résumé ↗</a>
        </div>
      </div>
      <div className="colophon content-width">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <Link to="/#home">Back to top ↑</Link>
      </div>
    </footer>
  )
}
