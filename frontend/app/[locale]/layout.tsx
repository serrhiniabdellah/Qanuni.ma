import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import type { Metadata } from 'next'
import '../globals.css'

export const metadata: Metadata = {
    title: 'Qanuni.ma — Assistant Juridique Marocain',
    description: 'Posez vos questions juridiques et obtenez des réponses claires, sourcées sur le droit marocain.',
    keywords: 'droit marocain, assistant juridique, avocat, loi maroc',
    openGraph: {
        title: 'Qanuni.ma',
        description: 'Vos droits, expliqués simplement.',
        locale: 'fr_MA',
        type: 'website',
    },
}

const locales = ['fr', 'ar']

export function generateStaticParams() {
    return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
    children,
    params: { locale },
}: {
    children: React.ReactNode
    params: { locale: string }
}) {
    if (!locales.includes(locale)) notFound()

    const messages = await getMessages()
    const isRTL = locale === 'ar'

    return (
        <html lang={locale} dir={isRTL ? 'rtl' : 'ltr'}>
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Noto+Sans+Arabic:wght@300;400;500;600;700;800;900&display=swap"
                    rel="stylesheet"
                />
                <link rel="manifest" href="/manifest.json" />
                <meta name="theme-color" content="#10b981" />
            </head>
            <body className={isRTL ? 'font-arabic' : ''}>
                <NextIntlClientProvider messages={messages}>
                    {children}
                </NextIntlClientProvider>
            </body>
        </html>
    )
}
