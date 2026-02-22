'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { MessageSquare, BookOpen, FileText, Users, Scale, Zap, LayoutDashboard } from 'lucide-react'
import { useAuthStore } from '@/lib/store'
import { getLevel } from '@/lib/utils'

interface DashboardLayoutProps {
    children: React.ReactNode
    params: { locale: string }
}

export default function DashboardLayout({ children, params: { locale } }: DashboardLayoutProps) {
    const t = useTranslations('nav')
    const pathname = usePathname()
    const { user } = useAuthStore()

    const navItems = [
        { href: `/${locale}/dashboard/chat`, icon: MessageSquare, label: t('chat') },
        { href: `/${locale}/dashboard/education`, icon: BookOpen, label: t('education') },
        { href: `/${locale}/dashboard/documents`, icon: FileText, label: t('documents') },
        { href: `/${locale}/dashboard/lawyers`, icon: Users, label: t('lawyers') },
    ]

    const level = user ? getLevel(user.xp) : null

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Sidebar */}
            <aside className="sidebar hidden md:flex flex-col w-56 shrink-0 pt-4 pb-4 overflow-y-auto">
                {/* Brand */}
                <Link href={`/${locale}`} className="flex items-center gap-2 px-4 mb-6">
                    <div className="logo-mark w-7 h-7 rounded-lg flex items-center justify-center">
                        <Scale className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="font-bold text-sm">
                        <span style={{ background: 'linear-gradient(135deg, #10b981, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Qanuni</span>
                        <span style={{ color: '#C1272D' }}>.ma</span>
                    </span>
                </Link>

                {/* Nav */}
                <nav className="flex flex-col gap-0.5 px-2 flex-1">
                    {navItems.map(({ href, icon: Icon, label }) => {
                        const active = pathname.startsWith(href)
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${active
                                        ? 'text-emerald-400'
                                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                                    }`}
                        style={active ? { background: 'rgba(0,98,51,0.15)', border: '1px solid rgba(0,122,64,0.25)' } : undefined}
                            >
                                <Icon className="w-4 h-4 shrink-0" />
                                {label}
                            </Link>
                        )
                    })}
                </nav>

                {/* User info */}
                {user && level && (
                    <div className="px-3 mt-4">
                        <div className="card py-3 px-3">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-gold-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                    {user.name[0].toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                                    <p className="text-[10px] text-slate-400">{level.name}</p>
                                </div>
                            </div>
                            {/* XP bar */}
                            <div className="flex items-center gap-1.5">
                                <Zap className="w-3 h-3 text-emerald-400 shrink-0" />
                                <div className="flex-1 h-1.5 bg-surface-muted rounded-full overflow-hidden">
                                    <div
                                        className="xp-bar h-full"
                                        style={{ width: `${Math.min(level.progress, 100)}%` }}
                                    />
                                </div>
                                <span className="text-[10px] text-slate-400 shrink-0">{user.xp} XP</span>
                            </div>
                        </div>
                    </div>
                )}
            </aside>

            {/* Main */}
            <main className="flex-1 overflow-y-auto">
                {children}
            </main>
        </div>
    )
}
