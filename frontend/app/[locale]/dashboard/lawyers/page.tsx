'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import {
    Search, MapPin, Star, Phone, Mail, MessageCircle,
    Shield, Badge, Filter, ChevronDown, X
} from 'lucide-react'
import { lawyersApi } from '@/lib/api'
import { MOROCCAN_CITIES, LEGAL_SPECIALTIES } from '@/lib/utils'

interface Lawyer {
    id: string
    name: string
    city: string
    specialties: string[]
    barNumber: string
    rating: number
    reviewCount: number
    verified: boolean
    phone: string
    email: string
    profileImage?: string
}

const DEMO_LAWYERS: Lawyer[] = [
    { id: '1', name: 'Maître Rachid Benali', city: 'Casablanca', specialties: ['Droit du Travail', 'Droit Commercial'], barNumber: 'BAR-CAS-1234', rating: 4.8, reviewCount: 47, verified: true, phone: '+212 6 61 23 45 67', email: 'r.benali@avocat.ma' },
    { id: '2', name: 'Maître Leila Ezzoubeir', city: 'Rabat', specialties: ['Droit de la Famille', 'Droit Pénal'], barNumber: 'BAR-RAB-5678', rating: 4.9, reviewCount: 83, verified: true, phone: '+212 6 62 34 56 78', email: 'l.ezzoubeir@avocat.ma' },
    { id: '3', name: 'Maître Youssef Tahiri', city: 'Marrakech', specialties: ['Droit Immobilier', 'Droit des Affaires'], barNumber: 'BAR-MAR-9012', rating: 4.7, reviewCount: 35, verified: true, phone: '+212 6 63 45 67 89', email: 'y.tahiri@avocat.ma' },
    { id: '4', name: 'Maître Nadia Chraibi', city: 'Fès', specialties: ['Droit Commercial', 'Propriété Intellectuelle'], barNumber: 'BAR-FES-3456', rating: 4.6, reviewCount: 22, verified: false, phone: '+212 6 64 56 78 90', email: 'n.chraibi@avocat.ma' },
    { id: '5', name: 'Maître Omar Kettani', city: 'Tanger', specialties: ['Droit Pénal', 'Droit Administratif'], barNumber: 'BAR-TAN-7890', rating: 4.5, reviewCount: 61, verified: true, phone: '+212 6 65 67 89 01', email: 'o.kettani@avocat.ma' },
    { id: '6', name: 'Maître Fatima Serghini', city: 'Casablanca', specialties: ['Droit du Travail', 'Droit de la Famille'], barNumber: 'BAR-CAS-2345', rating: 5.0, reviewCount: 120, verified: true, phone: '+212 6 66 78 90 12', email: 'f.serghini@avocat.ma' },
]

interface LawyerCardProps { lawyer: Lawyer }
function LawyerCard({ lawyer }: LawyerCardProps) {
    const t = useTranslations('lawyers')
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="card glass-hover"
        >
            <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                    {lawyer.name.split(' ').pop()?.[0] || 'A'}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                            <h3 className="font-bold text-white text-sm">{lawyer.name}</h3>
                            <div className="flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                <span className="text-xs text-slate-400">{lawyer.city}</span>
                                {lawyer.verified && (
                                    <span className="badge badge-emerald ml-1 text-[10px]">
                                        <Shield className="w-2.5 h-2.5 mr-0.5" /> {t('verified')}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="text-sm font-bold text-white">{lawyer.rating.toFixed(1)}</span>
                            <span className="text-xs text-slate-500">({lawyer.reviewCount})</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                        {lawyer.specialties.map((s) => (
                            <span key={s} className="badge badge-blue text-[10px]">{s}</span>
                        ))}
                    </div>
                    <p className="text-xs text-slate-500 mt-1.5">Barreau: {lawyer.barNumber}</p>
                </div>
            </div>
            <div className="flex gap-2 mt-4">
                <a
                    href={`https://wa.me/${lawyer.phone.replace(/\s/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary !py-2 !px-3 !text-xs flex-1 justify-center gap-1.5"
                >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
                <a
                    href={`mailto:${lawyer.email}`}
                    className="btn-outline !py-2 !px-3 !text-xs flex-1 justify-center gap-1.5"
                >
                    <Mail className="w-3.5 h-3.5" /> Email
                </a>
                <a
                    href={`tel:${lawyer.phone}`}
                    className="btn-outline !py-2 !px-3 !text-xs !px-2 justify-center"
                >
                    <Phone className="w-3.5 h-3.5" />
                </a>
            </div>
        </motion.div>
    )
}

interface LawyersPageProps { params: { locale: string } }

export default function LawyersPage({ params: { locale } }: LawyersPageProps) {
    const t = useTranslations('lawyers')
    const [lawyers, setLawyers] = useState<Lawyer[]>(DEMO_LAWYERS)
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState('')
    const [cityFilter, setCityFilter] = useState('')
    const [specialtyFilter, setSpecialtyFilter] = useState('')
    const [showFilters, setShowFilters] = useState(false)

    useEffect(() => {
        loadLawyers()
    }, [cityFilter, specialtyFilter])

    const loadLawyers = async () => {
        setLoading(true)
        try {
            const { data } = await lawyersApi.search({ city: cityFilter, specialty: specialtyFilter, q: search })
            setLawyers(Array.isArray(data) && data.length > 0 ? data : DEMO_LAWYERS)
        } catch {
            setLawyers(DEMO_LAWYERS)
        }
        setLoading(false)
    }

    const filtered = lawyers.filter((l) => {
        const q = search.toLowerCase()
        return (
            l.name.toLowerCase().includes(q) ||
            l.city.toLowerCase().includes(q) ||
            l.specialties.some((s) => s.toLowerCase().includes(q))
        )
    })

    const clearFilters = () => {
        setCityFilter('')
        setSpecialtyFilter('')
        setSearch('')
    }

    const hasFilters = cityFilter || specialtyFilter || search

    return (
        <div className="min-h-full">
            {/* Header */}
            <div className="border-b border-surface-border px-6 py-5 glass">
                <h1 className="text-xl font-bold text-white">{t('title')}</h1>
                <p className="text-sm text-slate-400 mt-0.5">{t('subtitle')}</p>
            </div>

            <div className="p-6">
                {/* Search + Filter bar */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder={t('search')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="input-base pl-10"
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`btn-outline gap-2 shrink-0 ${showFilters ? 'border-emerald-500/50' : ''}`}
                    >
                        <Filter className="w-4 h-4" />
                        {t('filter')}
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                    </button>
                    {hasFilters && (
                        <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-red-400 transition-colors shrink-0">
                            <X className="w-4 h-4" />
                            Effacer
                        </button>
                    )}
                </div>

                {/* Filter dropdowns */}
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6"
                    >
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">{t('city')}</label>
                            <select
                                value={cityFilter}
                                onChange={(e) => setCityFilter(e.target.value)}
                                className="input-base"
                            >
                                <option value="">{t('city')} — Toutes</option>
                                {MOROCCAN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">{t('specialty')}</label>
                            <select
                                value={specialtyFilter}
                                onChange={(e) => setSpecialtyFilter(e.target.value)}
                                className="input-base"
                            >
                                <option value="">{t('specialty')} — Toutes</option>
                                {LEGAL_SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </motion.div>
                )}

                {/* Results */}
                <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm text-slate-400">
                        <span className="font-semibold text-white">{filtered.length}</span> avocat{filtered.length !== 1 ? 's' : ''} trouvé{filtered.length !== 1 ? 's' : ''}
                    </p>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[...Array(4)].map((_, i) => <div key={i} className="h-44 rounded-2xl shimmer-bg" />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-16 text-slate-500">
                        <Shield className="w-12 h-12 mx-auto mb-4 opacity-30" />
                        <p>{t('noResults')}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filtered.map((lawyer) => (
                            <LawyerCard key={lawyer.id} lawyer={lawyer} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
