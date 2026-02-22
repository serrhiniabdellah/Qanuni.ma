'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    Scale, MessageSquare, BookOpen, FileText, Users,
    ArrowRight, Star, Shield, Zap, Award, ChevronRight,
    Check, Sparkles, Globe, Calculator, Phone, MapPin,
    GraduationCap, Briefcase, Home, Car, Heart, Crown,
    Landmark, Scroll, Gavel, Moon, Sun
} from 'lucide-react'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'

/* ─────────────────────── static data ─────────────────────── */
const STATS = [
    { value: '50K+', label: 'Questions répondues', labelAr: 'سؤال تمت الإجابة عليه' },
    { value: '12K+', label: 'Utilisateurs actifs', labelAr: 'مستخدم نشط' },
    { value: '8K+', label: 'Documents générés', labelAr: 'وثيقة قانونية' },
    { value: '200+', label: 'Avocats référencés', labelAr: 'محامٍ مسجل' },
]

const TOOLS = [
    {
        icon: Briefcase,
        color: '#006233',
        title: 'Droit du travail',
        titleAr: 'قانون الشغل',
        desc: 'Contrats CDI/CDD, licenciement, SMIG, congés annuels — droits du salarié marocain.',
        link: 'chat',
    },
    {
        icon: Car,
        color: '#1a6b3a',
        title: 'Accidents de transport',
        titleAr: 'حوادث السير',
        desc: "Indemnisations AVP, responsabilité civile, procédures d'assurance CNIA.",
        link: 'chat',
    },
    {
        icon: Home,
        color: '#006233',
        title: 'Droit immobilier',
        titleAr: 'قانون العقار',
        desc: 'Contrats de bail, conditions de résiliation, droits du locataire et du propriétaire.',
        link: 'documents',
    },
    {
        icon: Heart,
        color: '#C1272D',
        title: 'Droit de la famille',
        titleAr: 'مدوّنة الأسرة',
        desc: 'Mariage, divorce (Moudawwana), héritage, garde des enfants.',
        link: 'chat',
    },
    {
        icon: Calculator,
        color: '#1a6b3a',
        title: 'Accidents du travail',
        titleAr: 'حوادث الشغل',
        desc: "Calcul d'indemnités, CNSS, procédures de déclaration d'accident.",
        link: 'chat',
    },
    {
        icon: Scale,
        color: '#006233',
        title: 'Droit commercial',
        titleAr: 'القانون التجاري',
        desc: 'Création de SARL, registre de commerce, faillite, contrats commerciaux.',
        link: 'documents',
    },
]

const DOCUMENTS = [
    { icon: FileText, label: 'Contrat de bail', labelAr: 'عقد كراء', color: '#006233' },
    { icon: FileText, label: 'Mise en demeure', labelAr: 'إنذار قانوني', color: '#C1272D' },
    { icon: FileText, label: 'Contrat de travail', labelAr: 'عقد الشغل', color: '#006233' },
    { icon: FileText, label: 'Statuts SARL', labelAr: 'نظام أساسي ش.م.م', color: '#1a6b3a' },
    { icon: FileText, label: 'Lettre de réclamation', labelAr: 'رسالة مطالبة', color: '#C1272D' },
]

const TESTIMONIALS = [
    {
        name: 'Fatima Zahra B.',
        role: 'Étudiante en droit',
        roleAr: 'طالبة في القانون',
        city: 'Casablanca',
        text: "Qanuni.ma m'a aidé à comprendre le Code du travail en quelques heures. Excellent outil !",
        avatar: 'F',
    },
    {
        name: 'Youssef M.',
        role: 'Entrepreneur',
        roleAr: 'رجل أعمال',
        city: 'Rabat',
        text: "J'ai créé ma SARL grâce aux templates. L'assistant IA m'a guidé étape par étape.",
        avatar: 'Y',
    },
    {
        name: 'Khadija A.',
        role: 'Citoyenne',
        roleAr: 'مواطنة',
        city: 'Marrakech',
        text: "Enfin une plateforme en français et en arabe ! J'ai compris mes droits en tant que locataire.",
        avatar: 'K',
    },
]

const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
}

/* ─────────────────────── Moroccan Decorative Elements ─────────────────────── */

/**
 * Traditional Moroccan 8-pointed star (khātam) - enhanced version
 */
function MoroccanStar({ size = 48, color = '#006233', opacity = 1 }: { size?: number; color?: string; opacity?: number }) {
    const c = size / 2
    const r = size * 0.42
    const makePoints = (offset: number) =>
        Array.from({ length: 8 }, (_, i) => {
            const a = (i * 45 + offset) * (Math.PI / 180)
            const dist = i % 2 === 0 ? r : r * 0.6
            return `${c + dist * Math.cos(a)},${c + dist * Math.sin(a)}`
        }).join(' ')
    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ opacity }} aria-hidden>
            <polygon points={makePoints(-90)} fill="none" stroke={color} strokeWidth={size * 0.035} />
            <polygon points={makePoints(-90 + 22.5)} fill="none" stroke={color} strokeWidth={size * 0.018} opacity={0.5} />
        </svg>
    )
}

/**
 * Moroccan Arch (Arc en fer à cheval) - Moorish architectural element
 */
function MoroccanArch({ width = 200, height = 120, color = '#006233', strokeWidth = 2 }: { width?: number; height?: number; color?: string; strokeWidth?: number }) {
    return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
            <defs>
                <linearGradient id="archGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={color} stopOpacity="0.3" />
                    <stop offset="50%" stopColor={color} stopOpacity="0.8" />
                    <stop offset="100%" stopColor={color} stopOpacity="0.3" />
                </linearGradient>
            </defs>
            {/* Horseshoe arch shape */}
            <path
                d={`M 0 ${height} L 0 ${height * 0.4} Q 0 0 ${width * 0.2} 0 Q ${width * 0.5} 0 ${width * 0.5} ${height * 0.25} Q ${width * 0.5} 0 ${width * 0.8} 0 Q ${width} 0 ${width} ${height * 0.4} L ${width} ${height}`}
                fill="none"
                stroke="url(#archGradient)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
            />
            {/* Inner decorative line */}
            <path
                d={`M ${width * 0.05} ${height} L ${width * 0.05} ${height * 0.45} Q ${width * 0.05} ${height * 0.05} ${width * 0.22} ${height * 0.05} Q ${width * 0.5} ${height * 0.05} ${width * 0.5} ${height * 0.28} Q ${width * 0.5} ${height * 0.05} ${width * 0.78} ${height * 0.05} Q ${width * 0.95} ${height * 0.05} ${width * 0.95} ${height * 0.45} L ${width * 0.95} ${height}`}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth * 0.5}
                strokeOpacity="0.4"
            />
        </svg>
    )
}

/**
 * Traditional Moroccan geometric border pattern (Arabesque)
 */
function MoroccanBorder({ color = '#006233' }: { color?: string }) {
    return (
        <svg width="100%" height="24" viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden>
            <defs>
                <pattern id="moroccanBorder" x="0" y="0" width="40" height="24" patternUnits="userSpaceOnUse">
                    <path
                        d="M20 0 L20 8 M10 8 L30 8 M5 12 L35 12 M0 16 L40 16 M10 20 L30 20"
                        stroke={color}
                        strokeWidth="1"
                        strokeOpacity="0.4"
                        fill="none"
                    />
                    <circle cx="20" cy="12" r="3" fill={color} fillOpacity="0.3" />
                    <circle cx="0" cy="12" r="2" fill={color} fillOpacity="0.2" />
                    <circle cx="40" cy="12" r="2" fill={color} fillOpacity="0.2" />
                </pattern>
            </defs>
            <rect width="100%" height="24" fill={`url(#moroccanBorder)`} />
        </svg>
    )
}

/**
 * Crescent moon and star - Symbol of Morocco
 */
function MoroccoSymbol({ size = 40, color = '#006233' }: { size?: number; color?: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
            <defs>
                <linearGradient id="symbolGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#006233" />
                    <stop offset="100%" stopColor="#C1272D" />
                </linearGradient>
            </defs>
            {/* Crescent */}
            <path
                d="M20 5 A12 12 0 1 0 20 35 A9 9 0 1 1 20 5"
                fill={color}
                fillOpacity="0.8"
            />
            {/* Star */}
            <polygon
                points="28,8 29.5,12 34,12.5 30.5,15.5 31.5,20 28,17.5 24.5,20 25.5,15.5 22,12.5 26.5,12"
                fill="#C1272D"
            />
        </svg>
    )
}

/**
 * Enhanced Zellige tile banner with more authentic patterns
 */
function ZellijeBanner({ variant = 'dark', height = 140 }: { variant?: 'dark' | 'accent'; height?: number }) {
    const T = 80
    const a = 12
    const R = Math.round(a * Math.SQRT2)
    const s = R - a

    const localStar = `0,${-R} ${s},${-a} ${a},${-a} ${a},${-s} ${R},0 ${a},${s} ${a},${a} ${s},${a} 0,${R} ${-s},${a} ${-a},${a} ${-a},${s} ${-R},0 ${-a},${-s} ${-a},${-a} ${-s},${-a}`

    const star = (cx: number, cy: number) =>
        localStar.split(' ').map(p => {
            const [x, y] = p.split(',').map(Number)
            return `${cx + x},${cy + y}`
        }).join(' ')

    const centres: [number, number][] = [
        [40, 40], [40, 0], [T, 40], [40, T], [0, 40],
        [0, 0], [T, 0], [T, T], [0, T],
    ]

    const uid = variant === 'dark' ? 'zd' : 'za'
    const bgColor = variant === 'dark' ? '#0c1b30' : '#09101e'
    const groutCol = variant === 'dark' ? '#0c1b30' : '#0a1320'

    const palette = ['#006233', '#C1272D', '#d4a574', '#1a5f7a', '#006233', '#C1272D', '#d4a574', '#1a5f7a', '#006233']

    return (
        <div style={{ position: 'relative', width: '100%', height, overflow: 'hidden', flexShrink: 0 }}>
            {/* Decorative side elements */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30 hidden lg:block">
                <MoroccanStar size={32} color={variant === 'dark' ? '#006233' : '#d4a574'} />
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30 hidden lg:block">
                <MoroccanStar size={32} color={variant === 'dark' ? '#C1272D' : '#d4a574'} />
            </div>

            <svg
                width="100%" height="100%"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMid slice"
                style={{ display: 'block' }}
            >
                <defs>
                    <clipPath id={`${uid}-clip`}><rect width={T} height={T} /></clipPath>

                    <pattern id={uid} x="0" y="0" width={T} height={T} patternUnits="userSpaceOnUse">
                        <rect width={T} height={T} fill={groutCol} />

                        <g clipPath={`url(#${uid}-clip)`}>
                            {variant === 'dark'
                                ? centres.map(([cx, cy], i) => (
                                    <polygon
                                        key={i}
                                        points={star(cx, cy)}
                                        fill="#152840"
                                        stroke="#2a5580"
                                        strokeWidth="0.9"
                                        strokeLinejoin="miter"
                                    />
                                ))
                                : centres.map(([cx, cy], i) => (
                                    <polygon
                                        key={i}
                                        points={star(cx, cy)}
                                        fill={palette[i % palette.length]}
                                        fillOpacity="0.22"
                                        stroke={palette[i % palette.length]}
                                        strokeWidth="0.9"
                                        strokeOpacity="0.7"
                                        strokeLinejoin="miter"
                                    />
                                ))
                            }

                            {variant === 'dark' && [[20, 20], [60, 20], [60, 60], [20, 60]].map(([ox, oy], i) => {
                                const v = [
                                    [ox - s, oy - a], [ox + s, oy - a],
                                    [ox + a, oy - s], [ox + a, oy + s],
                                    [ox + s, oy + a], [ox - s, oy + a],
                                    [ox - a, oy + s], [ox - a, oy - s],
                                ]
                                return (
                                    <polygon
                                        key={i}
                                        points={v.map(([x, y]) => `${x},${y}`).join(' ')}
                                        fill="#1a3456"
                                        stroke="#2a5580"
                                        strokeWidth="0.6"
                                    />
                                )
                            })}

                            {variant === 'dark' && (
                                <g stroke="#0f2540" strokeWidth="0.5" fill="none" opacity="0.6">
                                    <line x1="17" y1="40" x2="23" y2="40" />
                                    <line x1="57" y1="40" x2="63" y2="40" />
                                    <line x1="40" y1="17" x2="40" y2="23" />
                                    <line x1="40" y1="57" x2="40" y2="63" />
                                    <line x1="12" y1="12" x2="28" y2="28" />
                                    <line x1="68" y1="12" x2="52" y2="28" />
                                    <line x1="68" y1="68" x2="52" y2="52" />
                                    <line x1="12" y1="68" x2="28" y2="52" />
                                </g>
                            )}
                        </g>
                    </pattern>

                    <linearGradient id={`${uid}-gy`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0b0f1a" stopOpacity="1" />
                        <stop offset="20%" stopColor="#0b0f1a" stopOpacity="0" />
                        <stop offset="80%" stopColor="#0b0f1a" stopOpacity="0" />
                        <stop offset="100%" stopColor="#0b0f1a" stopOpacity="1" />
                    </linearGradient>

                    {variant === 'accent' && (
                        <linearGradient id={`${uid}-gx`} x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#006233" stopOpacity="0.07" />
                            <stop offset="50%" stopColor="#C1272D" stopOpacity="0.04" />
                            <stop offset="100%" stopColor="#006233" stopOpacity="0.07" />
                        </linearGradient>
                    )}
                </defs>

                <rect width="100%" height="100%" fill={`url(#${uid})`} />
                {variant === 'accent' && <rect width="100%" height="100%" fill={`url(#${uid}-gx)`} />}
                <rect width="100%" height="100%" fill={`url(#${uid}-gy)`} />
            </svg>
        </div>
    )
}

/** Bilingual section heading with ornamental star divider - enhanced */
function SectionHeading({ fr, ar, sub }: { fr: string; ar: string; sub?: string }) {
    return (
        <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-4">
                <div className="h-px flex-1 max-w-16" style={{ background: 'linear-gradient(to right, transparent, #006233)' }} />
                <MoroccanStar size={28} color="#006233" opacity={0.7} />
                <div className="h-px flex-1 max-w-16" style={{ background: 'linear-gradient(to left, transparent, #006233)' }} />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-1">{fr}</h2>
            <p className="text-base font-semibold mb-2" style={{ color: '#4ade80' }} dir="rtl">{ar}</p>
            {sub && <p className="text-slate-400 text-sm max-w-xl mx-auto">{sub}</p>}
            <div className="mt-4">
                <MoroccanBorder color="#006233" />
            </div>
        </div>
    )
}

/**
 * Moroccan-inspired decorative card with arch
 */
function MoroccanCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`relative ${className}`}>
            {/* Arch decoration at top */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-40">
                <MoroccanArch width={120} height={60} color="#006233" strokeWidth={1.5} />
            </div>
            {children}
        </div>
    )
}

/* ─────────────────────── page ─────────────────────── */
interface LandingPageProps { params: { locale: string } }

export default function LandingPage({ params: { locale } }: LandingPageProps) {
    const [mounted, setMounted] = useState(false)
    useEffect(() => setMounted(true), [])
    if (!mounted) return null

    return (
        <div className="min-h-screen" style={{ background: '#0b0f1a' }}>
            <Navbar locale={locale} />

            {/* ══ Moroccan tricolor top bar with enhanced styling ══ */}
            <div className="flag-stripe relative">
                <div className="absolute inset-0 flex justify-between px-8 opacity-30">
                    <MoroccanStar size={20} color="#fff" opacity={0.5} />
                    <MoroccanStar size={20} color="#fff" opacity={0.5} />
                </div>
            </div>

            {/* ══════════════ HERO ══════════════ */}
            <section className="relative pt-28 pb-16 px-4 overflow-hidden">
                {/* Zellige tile background — full coverage */}
                <div className="absolute inset-0 pointer-events-none">
                    <ZellijeBanner variant="dark" height={9999} />
                    {/* Radial green spotlight */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full blur-[120px]"
                        style={{ background: 'radial-gradient(ellipse, rgba(0,98,51,0.22) 0%, transparent 65%)' }} />
                    <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full blur-3xl"
                        style={{ background: 'radial-gradient(circle, rgba(193,39,45,0.1) 0%, transparent 70%)' }} />
                    {/* Decorative corner elements */}
                    <div className="absolute top-20 left-8 opacity-20 hidden lg:block">
                        <MoroccanStar size={64} color="#d4a574" />
                    </div>
                    <div className="absolute bottom-40 right-8 opacity-20 hidden lg:block">
                        <MoroccanStar size={48} color="#C1272D" />
                    </div>
                </div>

                <div className="max-w-5xl mx-auto relative z-10">
                    {/* Official badge with Morocco symbol */}
                    <div className="flex justify-center mb-8">
                        <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full"
                            style={{ background: 'rgba(0,98,51,0.13)', border: '1px solid rgba(0,122,64,0.4)' }}>
                            <MoroccoSymbol size={24} color="#006233" />
                            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Assistance Juridique · المساعدة القانونية</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: 'rgba(0,98,51,0.4)', color: '#4ade80' }}>GRATUIT</span>
                        </div>
                    </div>

                    {/* Split headline with decorative elements */}
                    <div className="text-center mb-6 relative">
                        {/* Decorative arches on sides */}
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 opacity-20 hidden xl:block">
                            <MoroccanArch width={100} height={80} color="#006233" />
                        </div>
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-20 hidden xl:block">
                            <MoroccanArch width={100} height={80} color="#C1272D" />
                        </div>

                        <h1 className="text-5xl sm:text-6xl md:text-7xl font-black leading-[1.05] mb-3">
                            <span className="text-white">Votre droit marocain</span>
                            <br />
                            <span style={{
                                background: 'linear-gradient(135deg, #006233 0%, #10b981 50%, #34d399 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>expliqué simplement</span>
                        </h1>
                        <p className="text-2xl sm:text-3xl font-bold mt-2" dir="rtl"
                            style={{ color: '#34d399', fontFamily: 'Georgia, serif', letterSpacing: '0.02em' }}>
                            حقوقك القانونية بكل وضوح
                        </p>
                    </div>

                    {/* Subtitle */}
                    <p className="text-center text-slate-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
                        Intelligence artificielle spécialisée en droit marocain — Droit du travail, Moudawwana, Immobilier, Commerce.
                        <span className="block text-sm mt-1 text-slate-500" dir="rtl">ذكاء اصطناعي متخصص في القانون المغربي</span>
                    </p>

                    {/* CTA buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
                        <Link href={`/${locale}/register`}
                            className="flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl font-bold text-base text-white shadow-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                            style={{
                                background: 'linear-gradient(135deg, #006233 0%, #008a47 100%)',
                                boxShadow: '0 4px 24px rgba(0,98,51,0.45)',
                            }}>
                            Commencer gratuitement
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link href={`/${locale}/dashboard/chat`}
                            className="flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl font-bold text-base text-emerald-400 transition-all duration-200 hover:bg-white/5"
                            style={{ border: '1.5px solid rgba(0,122,64,0.5)' }}>
                            Poser une question juridique
                            <MessageSquare className="w-5 h-5" />
                        </Link>
                    </div>

                    {/* Trust bar */}
                    <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-xs text-slate-500 mb-14">
                        {[
                            { icon: Shield, text: 'Conforme au droit marocain en vigueur', color: '#006233' },
                            { icon: Globe, text: 'Français · العربية', color: '#006233' },
                            { icon: Zap, text: 'Réponse en < 10 secondes', color: '#f59e0b' },
                            { icon: Award, text: 'Données 100% confidentielles', color: '#006233' },
                        ].map(({ icon: Icon, text, color }) => (
                            <span key={text} className="flex items-center gap-1.5">
                                <Icon className="w-3.5 h-3.5 shrink-0" style={{ color }} />
                                {text}
                            </span>
                        ))}
                    </div>

                    {/* Stats grid with decorative border */}
                    <motion.div
                        initial="hidden" animate="visible" variants={fadeUp}
                        transition={{ duration: 0.5, delay: 0.15 }}
                        className="relative"
                    >
                        {/* Corner decorations */}
                        <div className="absolute -top-4 -left-4 opacity-40 hidden lg:block">
                            <MoroccanStar size={24} color="#d4a574" />
                        </div>
                        <div className="absolute -bottom-4 -right-4 opacity-40 hidden lg:block">
                            <MoroccanStar size={24} color="#d4a574" />
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {STATS.map(({ value, label, labelAr }) => (
                                <div key={label} className="rounded-2xl text-center py-5 px-4 relative"
                                    style={{ background: 'rgba(0,98,51,0.08)', border: '1px solid rgba(0,98,51,0.2)' }}>
                                    <p className="text-3xl font-black mb-0.5"
                                        style={{ background: 'linear-gradient(135deg,#10b981,#34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                        {value}
                                    </p>
                                    <p className="text-xs text-slate-400">{label}</p>
                                    <p className="text-[10px] text-slate-600 mt-0.5" dir="rtl">{labelAr}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ── Accent zellige divider ── */}
            <ZellijeBanner variant="accent" height={120} />

            {/* ══════════════ TOOLS ══════════════ */}
            <section className="py-20 px-4">
                <div className="max-w-6xl mx-auto">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.5 }}>
                        <SectionHeading
                            fr="Domaines juridiques couverts"
                            ar="المجالات القانونية المغطّاة"
                            sub="L'application couvre les principales branches du droit marocain en vigueur."
                        />
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {TOOLS.map(({ icon: Icon, color, title, titleAr, desc, link }, i) => (
                            <motion.div
                                key={title}
                                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                                transition={{ duration: 0.4, delay: i * 0.07 }}
                            >
                                <Link href={`/${locale}/dashboard/${link}`}
                                    className="group flex gap-4 p-5 rounded-2xl transition-all duration-200 hover:scale-[1.02] hover:-translate-y-0.5 block relative"
                                    style={{
                                        background: 'rgba(13,20,35,0.8)',
                                        border: '1px solid rgba(0,98,51,0.2)',
                                        boxShadow: '0 2px 16px rgba(0,0,0,0.3)',
                                    }}>
                                    {/* Decorative corner */}
                                    <div className="absolute top-2 right-2 opacity-20">
                                        <MoroccanStar size={16} color={color} />
                                    </div>

                                    <div className="shrink-0 w-14 h-14 rounded-xl flex items-center justify-center"
                                        style={{ background: `${color}22`, border: `1.5px solid ${color}55` }}>
                                        <Icon className="w-7 h-7" style={{ color }} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2 mb-1">
                                            <h3 className="font-bold text-white text-sm leading-tight">{title}</h3>
                                            <span className="text-xs shrink-0" style={{ color: '#34d399' }} dir="rtl">{titleAr}</span>
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                                        <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold transition-all duration-200"
                                            style={{ color }}>
                                            Consulter <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                        </span>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══════════════ DOCUMENT TEMPLATES ══════════════ */}
            <section className="py-20 px-4" style={{ background: 'rgba(0,98,51,0.04)' }}>
                <div className="max-w-6xl mx-auto">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.5 }}>
                        <SectionHeading
                            fr="Documents juridiques prêts à l'emploi"
                            ar="وثائق قانونية جاهزة للاستخدام"
                            sub="Générez vos documents légaux en quelques clics, conformes au droit marocain."
                        />
                    </motion.div>

                    <motion.div
                        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="flex flex-wrap justify-center gap-4 mb-10"
                    >
                        {DOCUMENTS.map(({ icon: Icon, label, labelAr, color }) => (
                            <Link key={label} href={`/${locale}/dashboard/documents`}
                                className="flex items-center gap-3 px-5 py-3.5 rounded-xl transition-all duration-200 hover:scale-[1.03] relative group"
                                style={{
                                    background: 'rgba(13,20,35,0.9)',
                                    border: `1px solid ${color}33`,
                                    boxShadow: '0 2px 12px rgba(0,0,0,0.25)',
                                }}>
                                {/* Hover decoration */}
                                <div className="absolute -top-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-60 transition-opacity">
                                    <MoroccanStar size={16} color={color} />
                                </div>

                                <div className="w-9 h-9 rounded-lg flex items-center justify-center"
                                    style={{ background: `${color}1a` }}>
                                    <Icon className="w-5 h-5" style={{ color }} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-white leading-tight">{label}</p>
                                    <p className="text-[11px] text-slate-500" dir="rtl">{labelAr}</p>
                                </div>
                            </Link>
                        ))}
                    </motion.div>

                    <div className="text-center">
                        <Link href={`/${locale}/dashboard/documents`}
                            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-sm transition-all duration-200 hover:scale-[1.02]"
                            style={{ background: 'rgba(0,98,51,0.15)', border: '1px solid rgba(0,98,51,0.4)', color: '#4ade80' }}>
                            Voir tous les modèles de documents
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── Dark zellige divider ── */}
            <ZellijeBanner variant="dark" height={110} />

            {/* ══════════════ HOW IT WORKS ══════════════ */}
            <section className="py-20 px-4">
                <div className="max-w-5xl mx-auto">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.5 }}>
                        <SectionHeading fr="Comment ça fonctionne ?" ar="كيف يعمل؟" />
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { step: '01', icon: MessageSquare, fr: 'Posez votre question', ar: 'اطرح سؤالك', desc: 'Décrivez votre situation juridique en français ou en arabe, librement.' },
                            { step: '02', icon: Scale, fr: 'IA analyse le droit marocain', ar: 'الذكاء الاصطناعي يحلّل القانون', desc: 'Notre assistant consulte le Code du travail, la Moudawwana, le Code pénal et plus encore.' },
                            { step: '03', icon: Shield, fr: 'Recevez une réponse claire', ar: 'احصل على إجابة واضحة', desc: "Explication simple + articles de loi + si nécessaire, contact d'un avocat." },
                        ].map(({ step, icon: Icon, fr, ar, desc }, i) => (
                            <motion.div key={step}
                                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                                transition={{ duration: 0.4, delay: i * 0.12 }}
                                className="relative rounded-2xl p-7"
                                style={{
                                    background: 'rgba(13,20,35,0.7)',
                                    border: '1px solid rgba(0,98,51,0.2)',
                                }}>
                                {/* Decorative element */}
                                <div className="absolute top-3 right-3 opacity-30">
                                    <MoroccanStar size={20} color={i === 1 ? '#C1272D' : '#006233'} />
                                </div>

                                <div className="text-5xl font-black mb-4 leading-none select-none" style={{ color: 'rgba(0,98,51,0.2)' }}>{step}</div>
                                <div className="w-10 h-10 rounded-xl mb-4 flex items-center justify-center"
                                    style={{ background: 'rgba(0,98,51,0.15)', border: '1px solid rgba(0,98,51,0.35)' }}>
                                    <Icon className="w-5 h-5" style={{ color: '#4ade80' }} />
                                </div>
                                <h3 className="font-bold text-white text-base mb-0.5">{fr}</h3>
                                <p className="text-xs font-medium mb-3" style={{ color: '#34d399' }} dir="rtl">{ar}</p>
                                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
                                {i < 2 && (
                                    <div className="absolute -right-3 top-1/2 -translate-y-1/2 hidden md:flex w-6 h-6 items-center justify-center rounded-full z-10"
                                        style={{ background: '#0b0f1a', border: '1px solid rgba(0,98,51,0.4)' }}>
                                        <ChevronRight className="w-3.5 h-3.5" style={{ color: '#006233' }} />
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══════════════ TESTIMONIALS ══════════════ */}
            <section className="py-20 px-4" style={{ background: 'rgba(0,98,51,0.04)' }}>
                <div className="max-w-6xl mx-auto">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.5 }}>
                        <SectionHeading fr="Ce que disent nos utilisateurs" ar="ما يقوله مستخدمونا" />
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {TESTIMONIALS.map((item, i) => (
                            <motion.div key={item.name}
                                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                                transition={{ duration: 0.4, delay: i * 0.1 }}
                                className="rounded-2xl p-6 relative"
                                style={{ background: 'rgba(13,20,35,0.8)', border: '1px solid rgba(0,98,51,0.18)' }}>
                                {/* Quote decoration */}
                                <div className="absolute top-4 right-4 opacity-20">
                                    <span className="text-4xl font-serif" style={{ color: '#d4a574' }}>"</span>
                                </div>

                                <div className="flex gap-1 mb-4">
                                    {[...Array(5)].map((_, j) => (
                                        <Star key={j} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                    ))}
                                </div>
                                <p className="text-slate-300 text-sm leading-relaxed mb-5 italic">"{item.text}"</p>
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0"
                                        style={{ background: 'linear-gradient(135deg,#006233,#10b981)' }}>
                                        {item.avatar}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-white text-xs">{item.name}</p>
                                        <p className="text-[11px] text-slate-500">{item.role} · {item.city}</p>
                                        <p className="text-[10px] text-slate-600" dir="rtl">{item.roleAr}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Accent zellige divider ── */}
            <ZellijeBanner variant="accent" height={120} />

            {/* ══════════════ ABOUT ══════════════ */}
            <section className="py-20 px-4">
                <div className="max-w-3xl mx-auto text-center relative">
                    {/* Side decorations */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 opacity-20 hidden lg:block">
                        <MoroccanArch width={80} height={100} color="#006233" />
                    </div>
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-20 hidden lg:block">
                        <MoroccanArch width={80} height={100} color="#C1272D" />
                    </div>

                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.5 }}>
                        <div className="flex justify-center mb-6">
                            <MoroccoSymbol size={56} color="#006233" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">À propos de Qanuni.ma</h2>
                        <div className="mb-6">
                            <MoroccanBorder color="#d4a574" />
                        </div>
                        <p className="text-slate-400 leading-relaxed mb-4">
                            Qanuni.ma a pour objectif de faciliter l'accès au droit marocain pour tous les citoyens.
                            Notre plateforme propose une assistance juridique intelligente couvrant notamment :
                        </p>
                        <ul className="text-left inline-block text-sm text-slate-300 space-y-2 mb-6">
                            {[
                                'Le contentieux social et le droit du travail (Code du travail, CNSS)',
                                'Les accidents de transport et les indemnisations AVP',
                                'Le droit de la famille et la Moudawwana marocaine',
                                "L'immobilier, les baux et la propriété foncière",
                                "Le droit commercial et la création d'entreprise (SARL, SA)",
                            ].map(item => (
                                <li key={item} className="flex items-start gap-2.5">
                                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#006233', marginTop: '7px' }} />
                                    {item}
                                </li>
                            ))}
                        </ul>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            L'application Qanuni.ma est disponible gratuitement pendant sa phase de développement.
                        </p>
                        <p className="text-xs text-slate-600 mt-1" dir="rtl">
                            تطبيق قانوني.ما متاح مجاناً خلال مرحلة التطوير
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* ══════════════ CTA BANNER ══════════════ */}
            <section className="py-16 px-4">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                        transition={{ duration: 0.5 }}
                        className="relative rounded-3xl overflow-hidden p-10 sm:p-14 text-center"
                        style={{
                            background: 'linear-gradient(135deg, rgba(0,98,51,0.2) 0%, rgba(0,122,64,0.12) 60%, rgba(193,39,45,0.06) 100%)',
                            border: '1px solid rgba(0,98,51,0.4)',
                        }}
                    >
                        {/* Decorative elements */}
                        <div className="absolute top-4 left-4 opacity-20">
                            <MoroccanStar size={32} color="#d4a574" />
                        </div>
                        <div className="absolute bottom-4 right-4 opacity-20">
                            <MoroccanStar size={32} color="#d4a574" />
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <MoroccanStar size={400} color="#006233" opacity={0.04} />
                        </div>

                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
                            style={{ background: 'linear-gradient(135deg,#006233,#008a47)', boxShadow: '0 4px 20px rgba(0,98,51,0.5)' }}>
                            <Scale className="w-7 h-7 text-white" />
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-black text-white mb-1">
                            Commencez gratuitement{' '}
                            <span style={{
                                background: 'linear-gradient(135deg,#10b981,#34d399)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>aujourd'hui</span>
                        </h2>
                        <p className="text-xl font-semibold mb-4" style={{ color: '#4ade80' }} dir="rtl">ابدأ مجاناً اليوم</p>
                        <p className="text-slate-400 max-w-lg mx-auto mb-8 text-sm">
                            Rejoignez des milliers de citoyens marocains qui comprennent désormais leurs droits grâce à Qanuni.ma.
                        </p>
                        <Link href={`/${locale}/register`}
                            className="inline-flex items-center gap-2.5 px-10 py-4 rounded-xl font-bold text-white text-base transition-all duration-200 hover:scale-[1.03]"
                            style={{
                                background: 'linear-gradient(135deg,#006233,#008a47)',
                                boxShadow: '0 4px 24px rgba(0,98,51,0.5)',
                            }}>
                            Créer mon compte gratuitement
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <p className="text-xs text-slate-600 mt-6 flex items-center gap-2 justify-center">
                            <MoroccoSymbol size={16} color="#006233" />
                            Conforme au droit marocain en vigueur · 2026
                        </p>
                    </motion.div>
                </div>
            </section>

            <Footer locale={locale} />
        </div>
    )
}
