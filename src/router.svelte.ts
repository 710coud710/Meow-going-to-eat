export type Route = { name: 'home' } | { name: 'play'; levelId: number | null }

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

export function parseRoute(path: string): Route {
  const play = /^\/play(?:\/(\d+))?\/?$/.exec(path)
  if (play) return { name: 'play', levelId: play[1] ? Number(play[1]) : null }
  return { name: 'home' }
}

const current = () => parseRoute(location.pathname.slice(BASE.length))

export const router = $state({ route: current() })

export function navigate(path: string) {
  history.pushState(null, '', BASE + path)
  router.route = current()
}

addEventListener('popstate', () => {
  router.route = current()
})
