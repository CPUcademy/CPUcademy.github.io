// The site used to be a PWA: browsers that still have its service worker fetch this one, which removes itself and the old cache.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        await Promise.all((await caches.keys()).map(key => caches.delete(key)))
        await self.registration.unregister()
        for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url).catch(() => {})
    })())
})
