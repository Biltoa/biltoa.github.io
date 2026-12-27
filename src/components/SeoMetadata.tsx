import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getProject } from '../data/projects'
import {
  HOME_DESCRIPTION,
  HOME_IMAGE,
  HOME_TITLE,
  SITE_ORIGIN,
  homeStructuredData,
  previewAlt,
  projectImage,
  projectStructuredData,
} from '../data/seo'

// Vite measures the same files for the static HTML and client-side routes.
declare const __PREVIEW_SIZES__: Record<string, { width: number; height: number }>

function setContent(selector: string, content: string) {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content)
}

/** Keeps head metadata correct after client-side navigation between projects. */
export default function SeoMetadata() {
  const { pathname } = useLocation()

  useEffect(() => {
    const slug = pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1]
    const project = slug ? getProject(decodeURIComponent(slug)) : undefined
    const isProject = Boolean(project)
    const title = project ? `${project.title} | Ahmad Bilto` : HOME_TITLE
    const description = project?.description ?? HOME_DESCRIPTION
    const canonical = project ? `${SITE_ORIGIN}/projects/${project.slug}/` : `${SITE_ORIGIN}/`
    const image = project ? projectImage(project) : HOME_IMAGE
    const { width, height } = __PREVIEW_SIZES__[image]
    const imageAlt = previewAlt(project)

    document.title = title
    document.querySelector<HTMLLinkElement>('#canonical-link')?.setAttribute('href', canonical)
    setContent('#meta-description', description)
    setContent('#og-title', title)
    setContent('#og-description', description)
    setContent('#og-type', isProject ? 'article' : 'profile')
    setContent('#og-url', canonical)
    setContent('#og-image', image)
    setContent('#og-image-width', String(width))
    setContent('#og-image-height', String(height))
    setContent('#og-image-alt', imageAlt)
    setContent('#twitter-title', title)
    setContent('#twitter-description', description)
    setContent('#twitter-image', image)
    setContent('#twitter-image-alt', imageAlt)

    const structuredData = document.querySelector<HTMLScriptElement>('#structured-data')
    if (structuredData) {
      structuredData.textContent = JSON.stringify(
        project ? projectStructuredData(project) : homeStructuredData(),
      )
    }
  }, [pathname])

  return null
}
