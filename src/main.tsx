import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider, type LoaderFunctionArgs } from 'react-router-dom'
import App from './App'
import Home from './components/pages/Home'
import ErrorPage from './components/pages/ErrorPage'
import LicenseAndSources from './components/pages/LicenseAndSources'
import TutorialLesson from './components/pages/TutorialLesson'
import TutorialCategory from './components/pages/TutorialCategory'
import { findPage } from './content'
import './components/pages/Search.css'

// load the lesson before switching pages, so it shows at once instead of behind a loading placeholder
const loadLesson = async ({ params }: LoaderFunctionArgs) => {
  await findPage(params.category, params.topic, params.slug)?.load()
  return null
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'search', lazy: async () => ({ Component: (await import('./components/pages/Search')).default }) },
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

// Content glides in on a visit, but stands still on a refresh
if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type !== 'reload') document.documentElement.dataset.glide = ''

// Render once the page and, on a refresh, its images are loaded: until then the copy index.html has put back stays on screen
const { refreshImages = [] } = window as { refreshImages?: HTMLImageElement[] }
const images = Promise.race([Promise.all(refreshImages.map(image => image.decode().catch(() => {}))), new Promise(done => setTimeout(done, 500))])
const render = () => createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
const start = () => images.then(render)
if (router.state.initialized) start()
else {
  const stop = router.subscribe(({ initialized }) => {
    if (!initialized) return
    stop()
    start()
  })
}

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