import type { Project } from './projects'

export const SITE_ORIGIN = 'https://ahmadbilto.com'
export const HOME_TITLE = 'Ahmad Bilto | Unity Gameplay & Tools Developer'
export const HOME_DESCRIPTION =
  'Unity gameplay and tools developer with 10 shipped titles across mobile, Steam, and PlayStation. Creator of a multiplayer driving game with 200K+ downloads.'
export const HOME_IMAGE = `${SITE_ORIGIN}/social-card.png?v=3`

export function projectImage(project: Project) {
  return project.thumb ? new URL(project.thumb, SITE_ORIGIN).href : HOME_IMAGE
}

export function previewAlt(project?: Project) {
  return project?.thumb
    ? `${project.title} by Ahmad Bilto`
    : 'Ahmad Bilto, Unity Gameplay and Tools Developer, over a forest at sunset'
}

export function homeStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${SITE_ORIGIN}/#profile`,
    url: `${SITE_ORIGIN}/`,
    name: HOME_TITLE,
    image: HOME_IMAGE,
    description: HOME_DESCRIPTION,
    mainEntity: {
      '@type': 'Person',
      '@id': `${SITE_ORIGIN}/#ahmad-bilto`,
      name: 'Ahmad Bilto',
      url: `${SITE_ORIGIN}/`,
      jobTitle: 'Unity Gameplay & Tools Developer',
      homeLocation: {
        '@type': 'Place',
        name: 'Amman, Jordan',
      },
      sameAs: ['https://linkedin.com/in/ahmad-bilto', 'https://github.com/Biltoa'],
      knowsAbout: [
        'Unity',
        'C#',
        'Gameplay programming',
        'Unity editor tools',
        'Game performance optimization',
        'iOS games',
        'Android games',
        'Steam games',
        'PlayStation games',
      ],
    },
  }
}

export function projectStructuredData(project: Project) {
  const url = `${SITE_ORIGIN}/projects/${project.slug}/`
  return {
    '@context': 'https://schema.org',
    '@type': project.type === 'game' ? 'VideoGame' : 'CreativeWork',
    '@id': `${url}#project`,
    url,
    name: project.title,
    description: project.description,
    image: projectImage(project),
    dateCreated: String(project.year),
    creator: {
      '@type': 'Person',
      '@id': `${SITE_ORIGIN}/#ahmad-bilto`,
      name: 'Ahmad Bilto',
    },
    ...(project.type === 'game'
      ? {
          gamePlatform: project.platforms,
          applicationCategory: 'Game',
          operatingSystem: project.platforms.join(', '),
        }
      : {}),
  }
}
