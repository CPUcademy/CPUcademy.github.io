const images: HTMLImageElement[] = []

// Pages wait for these images so a late one never pushes the layout; capped so a slow network can't hide the page.
export default function preloadImages(sources: string[]) {
  const loaded = sources.map(src => {
    const image = new Image()
    image.src = src
    images.push(image)
    return image.decode().catch(() => {})
  })
  return Promise.race([Promise.all(loaded), new Promise(resolve => setTimeout(resolve, 2000))])
}
