'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Scale, MessageSquare, BookOpen, FileText, Users,
    Menu, X, Globe, ChevronDown, LogOut, User, Zap
} from 'lucide-react'
import { useAuthStore } from '@/lib/store'
import { getLevel } from '@/lib/utils'

interface NavbarProps {
    locale: string
}

export default function Navbar({ locale }: NavbarProps) {
    const t = useTranslations('nav')
    const { user, logout } = useAuthStore()
    const pathname = usePathname()
    const [mobileOpen, setMobileOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    const isRTL = locale === 'ar'
    const otherLocale = locale === 'fr' ? 'ar' : 'fr'
    const otherLocalePath = pathname.replace(`/${locale}`, `/${otherLocale}`)

    const navLinks = [
        { href: `/${locale}/dashboard/chat`, label: t('chat'), icon: MessageSquare },
        { href: `/${locale}/dashboard/education`, label: t('education'), icon: BookOpen },
        { href: `/${locale}/dashboard/documents`, label: t('documents'), icon: FileText },
        { href: `/${locale}/dashboard/lawyers`, label: t('lawyers'), icon: Users },
    ]

    const level = user ? getLevel(user.xp) : null

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-surface-border">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
                {/* Logo */}
                <Link href={`/${locale}`} className="flex items-center gap-2.5 shrink-0 group">
                    <div className="logo-mark w-9 h-9 rounded-xl flex items-center justify-center flex-col overflow-hidden">
                        <Scale className="w-4.5 h-4.5 text-white" style={{ width: '18px', height: '18px' }} />
                    </div>
                    <div className="hidden sm:block">
                        <div className="flex items-baseline gap-0.5">
                            <span className="font-black text-lg tracking-tight" style={{ background: 'linear-gradient(135deg, #10b981, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Qanuni</span>
                            <span className="text-maRed-500 font-bold text-lg" style={{ color: '#C1272D' }}>.ma</span>
                        </div>
                        <p className="text-[9px] text-slate-500 leading-none -mt-0.5 tracking-wide uppercase">المساعدة القانونية الذكية</p>
                    </div>
                </Link>

                {/* Desktop nav links */}
                {user && (
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(({ href, label, icon: Icon }) => {
                            const active = pathname.startsWith(href)
                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${active
                                            ? 'bg-emerald-500/20 text-emerald-400'
                                            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                                        }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {label}
                                </Link>
                            )
                        })}
                    </div>
                )}

                {/* Right side */}
                <div className="flex items-center gap-2 shrink-0">
                    {/* Locale switcher */}
                    <Link
                        href={otherLocalePath}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all duration-200 border border-surface-border"
                    >
                        <Globe className="w-3.5 h-3.5" />
                        {otherLocale === 'ar' ? 'العربية' : 'Français'}
                    </Link>

                    {user ? (
                        /* User menu */
                        <div className="relative">
                            <button
                                onClick={() => setProfileOpen(!profileOpen)}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all duration-200"
                            >
                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-gold-500 flex items-center justify-center text-xs font-bold text-white">
                                    {user.name[0].toUpperCase()}
                                </div>
                                <div className="hidden sm:block text-left">
                                    <p className="text-xs font-medium text-slate-200">{user.name}</p>
                                    {level && (
                                        <p className="text-[10px] text-emerald-400 flex items-center gap-0.5">
                                            <Zap className="w-2.5 h-2.5" />{user.xp} XP
                                        </p>
                                    )}
                                </div>
                                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
                            </button>

                            <AnimatePresence>
                                {profileOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                        transition={{ duration: 0.15 }}
                                        className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-full mt-2 w-48 card py-1 shadow-xl z-50`}
                                    >
                                        <Link
                                            href={`/${locale}/dashboard/profile`}
                                            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-slate-100 hover:bg-white/5 transition-colors"
                                            onClick={() => setProfileOpen(false)}
                                        >
                                            <User className="w-4 h-4" />
                                            {t('profile')}
                                        </Link>
                                        <div className="border-t border-surface-border my-1" />
                                        <button
                                            onClick={() => { logout(); setProfileOpen(false) }}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            {t('logout')}
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                href={`/${locale}/login`}
                                className="px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-slate-100 transition-colors"
                            >
                                {t('login')}
                            </Link>
                            <Link href={`/${locale}/register`} className="btn-primary !px-4 !py-1.5 !text-xs">
                                {t('register')}
                            </Link>
                        </div>
                    )}

                    {/* Mobile menu toggle */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="md:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
                    >
                        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden border-t border-surface-border bg-surface/95 backdrop-blur-lg overflow-hidden"
                    >
                        <div className="px-4 py-3 flex flex-col gap-1">
                            {user &&
                                navLinks.map(({ href, label, icon: Icon }) => (
                                    <Link
                                        key={href}
                                        href={href}
                                        className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:text-slate-100 hover:bg-white/5 transition-colors"
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {label}
                                    </Link>
                                ))
                            }
                            {!user && (
                                <>
                                    <Link href={`/${locale}/login`} className="btn-outline !justify-center !py-2.5 mt-2" onClick={() => setMobileOpen(false)}>
                                        {t('login')}
                                    </Link>
                                    <Link href={`/${locale}/register`} className="btn-primary !justify-center !py-2.5" onClick={() => setMobileOpen(false)}>
                                        {t('register')}
                                    </Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    )
}
