const CACHE = '__CACHE__'
const PRECACHE = __PRECACHE__

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE.map(url => new Request(url, { cache: 'reload' })))))
})

self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
    const { request } = event
    // Cache API only stores http(s); Firebase API calls (Firestore streams, Auth) must always hit the network.
    const url = new URL(request.url)
    if (request.method !== 'GET' || request.headers.has('range') || !url.protocol.startsWith('http') || (url.hostname.endsWith('googleapis.com') && url.hostname !== 'fonts.googleapis.com')) return
    if (request.mode === 'navigate') {
        const network = () => fetch(request.url, { cache: 'no-cache' }).catch(() => caches.match('/index.html'))
        // Static pages (/muscleup.html) have an extension; everything else is an SPA route.
        event.respondWith(/\.\w+$/.test(url.pathname) ? network() : caches.match('/index.html').then(cached => cached || network()))
        return
    }
    event.respondWith(caches.match(request).then(cached => {
        if (cached && url.pathname.startsWith('/assets/')) return cached
        const network = fetch(request).then(response => {
            if (response.status === 200 || response.type === 'opaque') {
                const copy = response.clone()
                caches.open(CACHE).then(cache => cache.put(request, copy))
            }
            return response
        })
        return cached ? network.catch(() => cached) : network
    }))
})
