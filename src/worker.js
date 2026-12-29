import routes from '../generated/routes.json'
import { resolveLanguage } from './routing.js'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const match = ['GET', 'HEAD'].includes(request.method) && resolveLanguage(routes, url, request.headers)
    if (!match) return env.ASSETS.fetch(request)
    if (match.location)
      return new Response(null, { status: 302, headers: { ...match.headers, Location: match.location } })

    url.pathname = match.rewrite
    const asset = await env.ASSETS.fetch(new Request(url, request))
    const response = new Response(asset.body, asset)
    for (const [key, value] of Object.entries(match.headers)) response.headers.set(key, value)
    return response
  },
}
