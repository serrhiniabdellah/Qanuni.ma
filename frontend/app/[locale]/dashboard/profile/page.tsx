'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
    User, Mail, Lock, LogOut, Shield, BookOpen, Zap,
    ChevronRight, Flame, Award, Save, Loader2
} from 'lucide-react'
import { useAuthStore } from '@/lib/store'
import { getLevel } from '@/lib/utils'

interface ProfilePageProps { params: { locale: string } }

const ROLE_LABELS: Record<string, string> = {
    CITIZEN: 'Citoyen',
    STUDENT: 'Étudiant',
    ENTREPRENEUR: 'Entrepreneur',
    LAWYER: 'Avocat',
}

export default function ProfilePage({ params: { locale } }: ProfilePageProps) {
    const router = useRouter()
    const { user, setUser, logout } = useAuthStore()
    const [name, setName] = useState(user?.name || '')
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    const level = user ? getLevel(user.xp) : null

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        await new Promise(r => setTimeout(r, 800))
        if (user) setUser({ ...user, name })
        setSaving(false)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
    }

    const handleLogout = () => {
        logout()
        if (typeof window !== 'undefined') {
            localStorage.removeItem('qanuni_token')
            localStorage.removeItem('qanuni_demo')
        }
        router.push(`/${locale}`)
    }

    if (!user) {
        router.push(`/${locale}/login`)
        return null
    }

    return (
        <div className="min-h-full">
            {/* Header */}
            <div className="border-b border-surface-border px-6 py-5 glass">
                <h1 className="text-xl font-bold text-white">Mon profil</h1>
                <p className="text-sm text-slate-400 mt-0.5">Gérez vos informations et préférences</p>
            </div>

            <div className="p-6 max-w-3xl mx-auto space-y-6">
                {/* Avatar + stats */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card flex items-center gap-5"
                >
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-2xl font-black text-white shrink-0 shadow-lg shadow-emerald-900/40">
                        {user.name[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h2 className="text-lg font-bold text-white truncate">{user.name}</h2>
                        <p className="text-sm text-slate-400">{user.email}</p>
                        <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                            {ROLE_LABELS[user.role] || user.role}
                        </span>
                    </div>
                    <div className="hidden sm:flex flex-col items-end gap-1 shrink-0">
                        <span className="flex items-center gap-1 text-sm font-bold text-emerald-400">
                            <Zap className="w-4 h-4" /> {user.xp} XP
                        </span>
                        <span className="flex items-center gap-1 text-sm font-medium text-orange-400">
                            <Flame className="w-4 h-4" /> {user.streak} jours
                        </span>
                    </div>
                </motion.div>

                {/* Level progress */}
                {level && (
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="card"
                    >
                        <div className="flex items-center gap-2 mb-3">
                            <Award className="w-4 h-4 text-gold-400" />
                            <span className="text-sm font-medium text-white">Niveau : {level.name}</span>
                            <span className="ml-auto text-xs text-slate-500">{user.xp} / {level.next} XP</span>
                        </div>
                        <div className="h-2.5 bg-surface-muted rounded-full overflow-hidden">
                            <motion.div
                                className="xp-bar h-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(level.progress, 100)}%` }}
                                transition={{ duration: 1, delay: 0.4 }}
                            />
                        </div>
                    </motion.div>
                )}

                {/* Edit profile form */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="card"
                >
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <User className="w-4 h-4 text-emerald-400" /> Informations personnelles
                    </h3>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Nom complet</label>
                            <input
                                type="text"
                                className="input-base"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Adresse email</label>
                            <input
                                type="email"
                                className="input-base opacity-60"
                                value={user.email}
                                disabled
                            />
                            <p className="text-[10px] text-slate-500 mt-1">L'email ne peut pas être modifié pour l'instant.</p>
                        </div>
                        <button
                            type="submit"
                            disabled={saving || name === user.name}
                            className="btn-primary disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                            {saved ? 'Sauvegardé ✓' : 'Sauvegarder'}
                        </button>
                    </form>
                </motion.div>

                {/* Quick links */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="card divide-y divide-surface-border"
                >
                    {[
                        { icon: BookOpen, label: 'Mes modules d\'apprentissage', href: `/${locale}/dashboard/education`, color: 'text-blue-400' },
                        { icon: Lock, label: 'Changer le mot de passe', href: '#', color: 'text-slate-400' },
                        { icon: Shield, label: 'Confidentialité & données', href: '#', color: 'text-slate-400' },
                    ].map(({ icon: Icon, label, href, color }) => (
                        <a
                            key={label}
                            href={href}
                            className="flex items-center gap-3 py-3.5 text-sm text-slate-300 hover:text-white transition-colors group"
                        >
                            <Icon className={`w-4 h-4 ${color} shrink-0`} />
                            <span className="flex-1">{label}</span>
                            <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
                        </a>
                    ))}
                </motion.div>

                {/* Danger zone */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="card border-red-500/20"
                >
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors font-medium"
                    >
                        <LogOut className="w-4 h-4" />
                        Se déconnecter
                    </button>
                </motion.div>
            </div>
        </div>
    )
}
