'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Scale, Heart, Shield } from 'lucide-react'

interface FooterProps { locale: string }

export default function Footer({ locale }: FooterProps) {
    const t = useTranslations('landing.footer')
    const tn = useTranslations('nav')

    return (
        <footer className="border-t border-surface-border" style={{ background: '#090d18' }}>
            {/* Moroccan flag stripe */}
            <div className="flag-stripe" />
            <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-2">
                        <Link href={`/${locale}`} className="flex items-center gap-2.5 mb-4 group">
                            <div className="logo-mark w-9 h-9 rounded-xl flex items-center justify-center">
                                <Scale className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <div className="flex items-baseline gap-0.5">
                                    <span className="font-black text-lg gradient-text">Qanuni</span>
                                    <span className="font-bold text-lg" style={{ color: '#C1272D' }}>.ma</span>
                                </div>
                                <p className="text-[9px] text-slate-600 uppercase tracking-wide -mt-0.5">المساعدة القانونية الذكية</p>
                            </div>
                        </Link>
                        <p className="text-sm text-slate-400 max-w-xs leading-relaxed">{t('description')}</p>
                        <div className="flex items-start gap-2 mt-3 p-3 rounded-lg" style={{ background: 'rgba(193,39,45,0.06)', border: '1px solid rgba(193,39,45,0.2)' }}>
                            <Shield className="w-3.5 h-3.5 text-maRed-400 shrink-0 mt-0.5" style={{ color: '#C1272D' }} />
                            <p className="text-xs text-slate-500 leading-relaxed">{t('disclaimer')}</p>
                        </div>
                    </div>

                    {/* Platform links */}
                    <div>
                        <h3 className="text-sm font-semibold text-slate-200 mb-4">Plateforme</h3>
                        <ul className="space-y-2">
                            {[
                                { href: `/${locale}/dashboard/chat`, label: tn('chat') },
                                { href: `/${locale}/dashboard/education`, label: tn('education') },
                                { href: `/${locale}/dashboard/documents`, label: tn('documents') },
                                { href: `/${locale}/dashboard/lawyers`, label: tn('lawyers') },
                            ].map(({ href, label }) => (
                                <li key={href}>
                                    <Link href={href} className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal links */}
                    <div>
                        <h3 className="text-sm font-semibold text-slate-200 mb-4">Légal</h3>
                        <ul className="space-y-2">
                            <li><Link href="#" className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">{t('links.legal')}</Link></li>
                            <li><Link href="#" className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">{t('links.privacy')}</Link></li>
                            <li><Link href="#" className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">{t('links.terms')}</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-surface-border mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <p className="text-xs text-slate-500">© 2026 Qanuni.ma — Tous droits réservés</p>
                        <span className="text-slate-700">·</span>
                        <p className="text-xs text-slate-600">جميع الحقوق محفوظة</p>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        Développé avec <Heart className="w-3 h-3 fill-current" style={{ color: '#C1272D' }} /> au Maroc 🇲🇦
                    </p>
                </div>
            </div>
        </footer>
    )
}
