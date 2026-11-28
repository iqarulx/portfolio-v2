// Records one visit per browser session. Skips the admin area.
export default defineNuxtPlugin(() => {
  const router = useRouter()
  const visitors = useState<number | null>('visitors', () => null)
  const send = (path: string) => {
    if (path.startsWith('/admin') || import.meta.dev) return // never pollute real stats from local dev
    try {
      if (sessionStorage.getItem('v_tracked')) return
      sessionStorage.setItem('v_tracked', '1')
    } catch {}
    $fetch('/api/track', {
      method: 'POST',
      body: {
        path,
        referrer: document.referrer,
        language: navigator.language,
        screen: `${screen.width}x${screen.height}`,
      },
    }).then((r: any) => { if (typeof r?.count === 'number') visitors.value = r.count }).catch(() => {})
  }
  router.isReady().then(() => send(router.currentRoute.value.fullPath))
})
