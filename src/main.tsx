import { StrictMode, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider, type LoaderFunctionArgs } from 'react-router-dom'
import App from './App'
import Home from './components/pages/Home'
import ErrorPage from './components/pages/ErrorPage'
import LicenseAndSources from './components/pages/LicenseAndSources'
import TutorialLesson from './components/pages/TutorialLesson'
import TutorialCategory from './components/pages/TutorialCategory'
import { findPage } from './content'

const Search = lazy(() => import('./components/pages/Search'))

// load the lesson before switching pages, so it shows at once instead of behind a loading placeholder
const loadLesson = async ({ params }: LoaderFunctionArgs) => {
  await findPage(params.category, params.topic, params.slug)?.load()
  return null
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    HydrateFallback: () => null,
    children: [
      { index: true, element: <Home /> },
      { path: 'search', element: <Search /> },
      { path: 'license-and-sources', element: <LicenseAndSources /> },
      { path: 'tutorials/:category', element: <TutorialCategory /> },
      { path: 'tutorials/:category/:slug', element: <TutorialLesson />, loader: loadLesson },
      { path: 'tutorials/:category/:topic/:slug', element: <TutorialLesson />, loader: loadLesson },
      { path: '*', element: <ErrorPage /> }
    ],
  },
])

// A deploy removed the old chunks: reload once to get the new ones. Offline, or right after such a reload, let the error show instead of looping.
window.addEventListener('vite:preloadError', () => {
  if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem('chunk-reload')) < 10000) return
  sessionStorage.setItem('chunk-reload', String(Date.now()))
  location.reload()
})

const root = document.getElementById('root')!
const savedScroll = JSON.parse(sessionStorage.getItem('react-router-scroll-positions') ?? '{}')[history.state?.key ?? 'default']

// ScrollRestoration scrolls one frame after the first paint: hide that frame instead of flashing the top of the page
if (savedScroll > 0) {
  root.style.visibility = 'hidden'
  const show = () => {
    root.style.removeProperty('visibility')
    window.removeEventListener('scroll', restored)
  }
  const restored = () => { if (scrollY) show() }
  window.addEventListener('scroll', restored)
  setTimeout(show, 500)
}

createRoot(root).render(<StrictMode><RouterProvider router={router} /></StrictMode>)

if (window.matchMedia('(display-mode: standalone)').matches) {
  document.addEventListener('click', e => {
    const link = (e.target as Element).closest('a[target="_blank"]') as HTMLAnchorElement | null
    if (!link || link.origin !== location.origin) return
    e.preventDefault()
    location.href = link.href
  })
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'))
}