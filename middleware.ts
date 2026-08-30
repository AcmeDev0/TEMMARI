import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/studio')) {
    const expectedPassword = process.env.STUDIO_PASSWORD
    const expectedUser = process.env.STUDIO_USERNAME ?? 'admin'

    if (!expectedPassword) {
      return new NextResponse('Studio access is not configured', {status: 503})
    }

    const basicAuth = request.headers.get('authorization')

    if (basicAuth?.startsWith('Basic ')) {
      try {
        const authValue = basicAuth.slice('Basic '.length)
        const [user, password] = atob(authValue).split(':')

        if (user === expectedUser && password === expectedPassword) {
          return NextResponse.next()
        }
      } catch {
        // Invalid Basic Auth values fall through to the authentication response.
      }
    }

    return new NextResponse('Authentication required', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Temmari Studio"',
      },
    })
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/studio/:path*',
}
