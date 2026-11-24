import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import type { NextFetchEvent, NextRequest } from 'next/server'

const clerkFreePublicPaths = new Set([
  '/about',
  '/courses',
  '/events',
  '/hysky-monthly',
  '/podcast',
  '/sponsors',
  '/donate',
])

const isPublicRoute = createRouteMatcher([
  '/',
  '/about',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/not-authorized',
  '/donate',
  '/courses',
  '/events(.*)',
  '/hysky-monthly',
  '/news(.*)',
  '/robots.txt',
  '/sitemap.xml',
  '/flying-hy(.*)',
  '/sponsors',
  '/invoice(.*)',
  '/api/webhooks(.*)',
  '/api/oembed',
  '/api/presence',
  '/api/messages(.*)',
])

const protectedProxy = clerkMiddleware(async (auth, request) => {
  const isPublicCourseDetail = /^\/courses\/(h2-aircraft-certification|h2-safety-for-aviation|h2-aviation-policy)\/?$/.test(request.nextUrl.pathname)

  if (!isPublicRoute(request) && !isPublicCourseDetail) {
    await auth.protect()
  }
})

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  const hostname = (request.headers.get('host') ?? '').split(':')[0].toLowerCase()
  if (hostname === 'news.hysky.org' || hostname === 'hysky.news' || hostname === 'www.hysky.news') {
    return new NextResponse(null, { status: 404 })
  }

  const pathname = request.nextUrl.pathname
  const isPublicDetail = /^\/(courses|events)\/[^/]+\/?$/.test(pathname)
  const isNewsPage = pathname === '/news' || pathname.startsWith('/news/')
  const isSeoFile = pathname === '/robots.txt' || pathname === '/sitemap.xml'

  if (clerkFreePublicPaths.has(pathname) || isPublicDetail || isNewsPage || isSeoFile) {
    return NextResponse.next()
  }

  return protectedProxy(request, event)
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
    '/__clerk/(.*)',
  ],
}
