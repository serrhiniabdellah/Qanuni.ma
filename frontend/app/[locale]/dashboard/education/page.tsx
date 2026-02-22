'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import {
    BookOpen, Zap, Flame, Trophy, Lock, CheckCircle, Clock,
    ChevronRight, Award, Star
} from 'lucide-react'
import Link from 'next/link'
import { educationApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import { getLevel } from '@/lib/utils'

interface Module {
    id: string
    title: string
    titleAr: string
    category: string
    level: string
    description: string
    _count?: { lessons: number; quizzes: number }
    progress?: { completed: boolean; score: number }
}

const CATEGORY_COLORS: Record<string, string> = {
    DROIT_TRAVAIL: 'from-blue-500 to-blue-700',
    DROIT_COMMERCIAL: 'from-yellow-500 to-orange-600',
    DROIT_FAMILLE: 'from-pink-500 to-pink-700',
    DROIT_PENAL: 'from-red-500 to-red-700',
    DROIT_IMMOBILIER: 'from-purple-500 to-purple-700',
    DROIT_CONSOMMATEUR: 'from-teal-500 to-teal-700',
    PROCEDURE_CIVILE: 'from-slate-500 to-slate-700',
}

const BADGES = [
    { id: 'first_question', name: 'Premier pas', icon: '🏅', desc: '1ère question posée', unlocked: true },
    { id: 'streak_7', name: 'Studieux', icon: '📚', desc: '7 jours de streak', unlocked: false },
    { id: 'travail', name: 'Expert Travail', icon: '⚖️', desc: 'Module travail complété', unlocked: false },
    { id: 'commercial', name: 'Entrepreneur avisé', icon: '🏢', desc: 'Module commercial complété', unlocked: false },
    { id: 'xp_1000', name: 'Juriste en herbe', icon: '🎓', desc: '1000 XP atteints', unlocked: false },
]

interface EducationPageProps { params: { locale: string } }

export default function EducationPage({ params: { locale } }: EducationPageProps) {
    const t = useTranslations('education')
    const { user } = useAuthStore()
    const [modules, setModules] = useState<Module[]>([])
    const [loading, setLoading] = useState(true)
    const [activeCategory, setActiveCategory] = useState('ALL')
    const [leaderboard, setLeaderboard] = useState<any[]>([])

    const level = user ? getLevel(user.xp) : null

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const [mods, lb] = await Promise.all([
                educationApi.getModules(),
                educationApi.getLeaderboard(),
            ])
            setModules(mods.data)
            setLeaderboard(lb.data.slice(0, 5))
        } catch {
            // Fallback mock data for demo
            setModules(DEMO_MODULES)
            setLeaderboard(DEMO_LEADERBOARD)
        }
        setLoading(false)
    }

    const categories = ['ALL', ...Array.from(new Set(modules.map((m) => m.category)))]
    const filtered = activeCategory === 'ALL' ? modules : modules.filter((m) => m.category === activeCategory)

    return (
        <div className="min-h-full">
            {/* Header */}
            <div className="border-b border-surface-border px-6 py-5 glass">
                <h1 className="text-xl font-bold text-white">{t('title')}</h1>
                <p className="text-sm text-slate-400 mt-0.5">{t('subtitle')}</p>
            </div>

            <div className="p-6">
                {/* XP + Streak Cards */}
                {user && level && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                        <div className="card">
                            <p className="text-xs text-slate-400 mb-1 flex items-center gap-1"><Zap className="w-3 h-3 text-emerald-400" /> {t('myProgress')}</p>
                            <p className="text-2xl font-black gradient-text">{user.xp} XP</p>
                            <p className="text-xs text-slate-400 mt-1">{level.name}</p>
                            <div className="mt-3">
                                <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                                    <span>{user.xp} XP</span><span>{level.next} XP</span>
                                </div>
                                <div className="h-2 bg-surface-muted rounded-full overflow-hidden">
                                    <motion.div
                                        className="xp-bar h-full"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(level.progress, 100)}%` }}
                                        transition={{ duration: 1, delay: 0.3 }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="card flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-2xl">
                                🔥
                            </div>
                            <div>
                                <p className="text-3xl font-black text-white">{user.streak}</p>
                                <p className="text-xs text-slate-400">{t('streak')}</p>
                            </div>
                        </div>

                        <div className="card">
                            <p className="text-xs text-slate-400 mb-3 flex items-center gap-1"><Award className="w-3 h-3 text-gold-400" /> {t('badges')}</p>
                            <div className="flex flex-wrap gap-2">
                                {BADGES.map((b) => (
                                    <span
                                        key={b.id}
                                        title={b.desc}
                                        className={`text-xl transition-all ${b.unlocked ? '' : 'grayscale opacity-30'}`}
                                    >
                                        {b.icon}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Modules grid */}
                    <div className="lg:col-span-3">
                        {/* Category filter */}
                        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${activeCategory === cat
                                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                            : 'text-slate-400 hover:text-slate-200 border border-transparent hover:border-surface-border'
                                        }`}
                                >
                                    {cat === 'ALL' ? 'Tous' : t(`categories.${cat}`)}
                                </button>
                            ))}
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[...Array(6)].map((_, i) => <div key={i} className="h-44 rounded-2xl shimmer-bg" />)}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {filtered.map((mod, i) => {
                                    const completed = mod.progress?.completed
                                    const colorClass = CATEGORY_COLORS[mod.category] || 'from-emerald-500 to-emerald-700'
                                    return (
                                        <motion.div
                                            key={mod.id}
                                            initial={{ opacity: 0, y: 16 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.3, delay: i * 0.05 }}
                                        >
                                            <Link
                                                href={`/${locale}/dashboard/education/${mod.id}`}
                                                className="card glass-hover block h-full"
                                            >
                                                <div className="flex items-start gap-3 mb-3">
                                                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center shrink-0`}>
                                                        <BookOpen className="w-5 h-5 text-white" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                                                            <span className="badge badge-emerald text-[10px]">{t(`level.${mod.level}`)}</span>
                                                            <span className="badge badge-blue text-[10px]">{t(`categories.${mod.category}`)}</span>
                                                            {completed && <span className="badge badge-gold text-[10px]">Complété ✓</span>}
                                                        </div>
                                                        <h3 className="font-semibold text-white text-sm leading-tight truncate">{mod.title}</h3>
                                                    </div>
                                                    {completed ? (
                                                        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                                                    ) : (
                                                        <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{mod.description}</p>
                                                <div className="flex items-center gap-3 mt-3 text-xs text-slate-500">
                                                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {mod._count?.lessons || 0} leçons</span>
                                                    <span className="flex items-center gap-1"><Star className="w-3 h-3 text-gold-400" /> {mod._count?.quizzes || 0} quiz</span>
                                                    <span className="ml-auto flex items-center gap-1 text-emerald-400"><Zap className="w-3 h-3" />+{(mod._count?.lessons || 0) * 10 + (mod._count?.quizzes || 0) * 20} XP</span>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Leaderboard */}
                    <div className="lg:col-span-1">
                        <div className="card sticky top-4">
                            <h3 className="font-semibold text-white text-sm mb-4 flex items-center gap-2">
                                <Trophy className="w-4 h-4 text-gold-400" />
                                {t('leaderboard')}
                            </h3>
                            <div className="space-y-3">
                                {(leaderboard.length > 0 ? leaderboard : DEMO_LEADERBOARD).map((entry, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-slate-400 text-black' : i === 2 ? 'bg-amber-700 text-white' : 'bg-surface-muted text-slate-400'
                                            }`}>{i + 1}</span>
                                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                            {entry.name?.[0]}
                                        </div>
                                        <span className="text-xs text-slate-300 flex-1 truncate">{entry.name}</span>
                                        <span className="text-xs text-emerald-400 font-medium">{entry.xp} XP</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// Demo data fallback
const DEMO_MODULES: Module[] = [
    { id: '1', title: 'Droit du Travail Marocain', titleAr: 'قانون الشغل المغربي', category: 'DROIT_TRAVAIL', level: 'DEBUTANT', description: 'Maîtrisez le Code du travail marocain : contrats, congés, licenciements, droits et obligations.', _count: { lessons: 8, quizzes: 5 } },
    { id: '2', title: 'Droit Commercial & Entreprise', titleAr: 'القانون التجاري', category: 'DROIT_COMMERCIAL', level: 'INTERMEDIAIRE', description: 'Créez et gérez votre entreprise : sociétés, contrats commerciaux, propriété intellectuelle.', _count: { lessons: 10, quizzes: 6 } },
    { id: '3', title: 'Code de la Famille (Moudawwana)', titleAr: 'مدونة الأسرة', category: 'DROIT_FAMILLE', level: 'DEBUTANT', description: 'Comprenez la Moudawwana : mariage, divorce, filiation, héritage selon le droit marocain.', _count: { lessons: 7, quizzes: 4 } },
    { id: '4', title: 'Procédure Civile', titleAr: 'المسطرة المدنية', category: 'PROCEDURE_CIVILE', level: 'AVANCE', description: 'Naviguer les tribunaux marocains : compétences, procédures, voies de recours.', _count: { lessons: 12, quizzes: 7 } },
    { id: '5', title: 'Droit Immobilier', titleAr: 'القانون العقاري', category: 'DROIT_IMMOBILIER', level: 'INTERMEDIAIRE', description: 'Baux, propriété foncière, servitudes et règles de l\'urbanisme au Maroc.', _count: { lessons: 6, quizzes: 4 } },
    { id: '6', title: 'Protection du Consommateur', titleAr: 'حماية المستهلك', category: 'DROIT_CONSOMMATEUR', level: 'DEBUTANT', description: 'Vos droits en tant que consommateur : garanties, remboursements, pratiques déloyales.', _count: { lessons: 5, quizzes: 3 } },
]

const DEMO_LEADERBOARD = [
    { name: 'Bilal K.', xp: 5240 },
    { name: 'Salma E.', xp: 4890 },
    { name: 'Omar B.', xp: 4320 },
    { name: 'Najwa A.', xp: 3780 },
    { name: 'Karim M.', xp: 3200 },
]
