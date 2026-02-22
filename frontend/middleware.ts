import { NextRequest, NextResponse } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'

const intlMiddleware = createIntlMiddleware({
    locales: ['fr', 'ar'],
    defaultLocale: 'fr',
    localePrefix: 'always',
})

export function middleware(request: NextRequest) {
    return intlMiddleware(request)
}

export const config = {
    matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
