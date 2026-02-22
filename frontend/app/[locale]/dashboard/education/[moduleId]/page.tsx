'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
    ArrowLeft, BookOpen, CheckCircle, Zap, Trophy, ChevronRight, Loader2
} from 'lucide-react'
import Link from 'next/link'
import { educationApi } from '@/lib/api'

interface Props { params: { locale: string; moduleId: string } }

interface Lesson { id: string; title: string; content: string }
interface Quiz { question: string; options: string[]; correct: number }

const DEMO_LESSONS: Record<string, Lesson[]> = {
    '1': [
        { id: 'l1', title: 'Le contrat de travail', content: 'Le contrat de travail est un accord par lequel une personne s\'engage à fournir une prestation de travail sous la direction d\'un employeur, en échange d\'une rémunération. Au Maroc, il peut être à durée déterminée (CDD) ou indéterminée (CDI).' },
        { id: 'l2', title: 'La période d\'essai', content: 'La période d\'essai permet à l\'employeur d\'évaluer les compétences du salarié et à ce dernier d\'apprécier les conditions du poste. Au Maroc, elle est régie par l\'article 13 du Code du travail.' },
        { id: 'l3', title: 'Le salaire et les congés', content: 'Le SMIG (Salaire Minimum Interprofessionnel Garanti) est fixé par décret. Chaque salarié bénéficie d\'un congé annuel payé d\'au moins 18 jours ouvrables après 6 mois de travail continu.' },
    ],
    '2': [
        { id: 'l1', title: 'Les formes de sociétés', content: 'Au Maroc, les principales formes de sociétés sont la SARL (Société à Responsabilité Limitée) et la SA (Société Anonyme). La SARL est la forme la plus courante pour les PME, avec un capital minimum de 10 000 MAD.' },
        { id: 'l2', title: 'Le fonds de commerce', content: 'Le fonds de commerce est un ensemble d\'éléments corporels et incorporels permettant l\'exploitation d\'une activité commerciale. Il comprend la clientèle, le droit au bail, le nom commercial, etc.' },
    ],
    '3': [
        { id: 'l1', title: 'Le mariage au Maroc', content: 'La Moudawwana réglemente le mariage au Maroc. L\'âge légal est 18 ans. Le mariage doit être enregistré par un adoul. La polygamie est soumise à conditions strictes et à l\'autorisation du juge.' },
        { id: 'l2', title: 'Le divorce', content: 'La Moudawwana de 2004 a réformé le divorce. La femme peut désormais demander le divorce judiciaire (tamlik). Le divorce peut être par consentement mutuel, pour préjudice, ou khul\' (divorce par compensation).' },
    ],
}

const DEMO_QUIZZES: Record<string, Quiz[]> = {
    '1': [
        { question: 'Quel est le préavis légal pour un CDI au Maroc pour moins d\'1 an d\'ancienneté ?', options: ['8 jours', '30 jours', '3 mois', 'Aucun préavis'], correct: 0 },
        { question: 'Le SMIG s\'applique à quel secteur ?', options: ['Secteur public uniquement', 'Agriculture uniquement', 'Secteur privé industriel et commercial', 'Tous les secteurs'], correct: 2 },
        { question: 'Combien de jours de congé annuel minimum pour 6 mois de travail ?', options: ['10 jours', '18 jours', '30 jours', '24 jours'], correct: 1 },
    ],
    '2': [
        { question: 'Quel est le capital minimum pour créer une SARL au Maroc ?', options: ['1 MAD', '10 000 MAD', '100 000 MAD', '300 000 MAD'], correct: 1 },
        { question: 'Combien d\'associés minimum pour une SA ?', options: ['1', '2', '5', '10'], correct: 2 },
    ],
    '3': [
        { question: 'Quel est l\'âge légal pour le mariage au Maroc ?', options: ['16 ans', '17 ans', '18 ans', '20 ans'], correct: 2 },
        { question: 'Qu\'est-ce que le khul\' ?', options: ['Un type de contrat de mariage', 'Le divorce par compensation', 'L\'autorisation de se remarier', 'La pension alimentaire'], correct: 1 },
    ],
}

const DEFAULT_LESSONS = DEMO_LESSONS['1']
const DEFAULT_QUIZZES = DEMO_QUIZZES['1']

export default function ModuleDetailPage({ params: { locale, moduleId } }: Props) {
    const router = useRouter()
    const [lessons] = useState<Lesson[]>(DEMO_LESSONS[moduleId] || DEFAULT_LESSONS)
    const [quizzes] = useState<Quiz[]>(DEMO_QUIZZES[moduleId] || DEFAULT_QUIZZES)
    const [activeLesson, setActiveLesson] = useState(0)
    const [showQuiz, setShowQuiz] = useState(false)
    const [answers, setAnswers] = useState<number[]>([])
    const [submitted, setSubmitted] = useState(false)
    const [loading, setLoading] = useState(false)
    const [xpEarned, setXpEarned] = useState(0)
    const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set())

    const markLessonDone = (idx: number) => {
        setCompletedLessons(prev => new Set([...prev, idx]))
        if (idx < lessons.length - 1) setActiveLesson(idx + 1)
        else setShowQuiz(true)
    }

    const handleAnswer = (qIdx: number, aIdx: number) => {
        if (submitted) return
        const newAnswers = [...answers]
        newAnswers[qIdx] = aIdx
        setAnswers(newAnswers)
    }

    const handleSubmitQuiz = async () => {
        if (answers.length < quizzes.length) return
        setLoading(true)
        try {
            await educationApi.submitQuiz(moduleId, answers)
        } catch { /* demo mode */ }
        const correct = quizzes.filter((q, i) => answers[i] === q.correct).length
        setXpEarned(correct * 30 + lessons.length * 10)
        setSubmitted(true)
        setLoading(false)
    }

    return (
        <div className="min-h-full">
            {/* Header */}
            <div className="border-b border-surface-border px-6 py-4 glass flex items-center gap-3">
                <Link href={`/${locale}/dashboard/education`} className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                </Link>
                <div>
                    <h1 className="text-base font-bold text-white">Module de formation</h1>
                    <p className="text-xs text-slate-400">{completedLessons.size}/{lessons.length} leçons complétées</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <Zap className="w-3.5 h-3.5" />
                    +{lessons.length * 10 + quizzes.length * 30} XP possible
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 min-h-[calc(100vh-64px)]">
                {/* Sidebar — lesson list */}
                <div className="lg:col-span-1 border-r border-surface-border p-4 space-y-1">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">Leçons</p>
                    {lessons.map((l, i) => (
                        <button
                            key={l.id}
                            onClick={() => { setShowQuiz(false); setActiveLesson(i) }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-sm transition-all ${activeLesson === i && !showQuiz
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                                }`}
                        >
                            {completedLessons.has(i)
                                ? <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                                : <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] shrink-0 ${activeLesson === i && !showQuiz ? 'border-emerald-500 text-emerald-400' : 'border-slate-600 text-slate-500'}`}>{i + 1}</span>
                            }
                            <span className="truncate text-xs">{l.title}</span>
                        </button>
                    ))}

                    {/* Quiz button */}
                    <button
                        onClick={() => { if (completedLessons.size === lessons.length) setShowQuiz(true) }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-sm transition-all mt-2 ${showQuiz
                            ? 'bg-gold-500/15 text-yellow-300 border border-yellow-500/20'
                            : completedLessons.size === lessons.length
                                ? 'text-slate-300 hover:text-white hover:bg-white/5'
                                : 'text-slate-600 cursor-not-allowed'
                            }`}
                    >
                        <Trophy className="w-4 h-4 text-yellow-400 shrink-0" />
                        <span className="text-xs font-medium">Quiz final</span>
                        {completedLessons.size < lessons.length && (
                            <span className="ml-auto text-[10px] text-slate-600">Terminez les leçons</span>
                        )}
                    </button>
                </div>

                {/* Main content */}
                <div className="lg:col-span-3 p-6">
                    <AnimatePresence mode="wait">
                        {!showQuiz ? (
                            <motion.div
                                key={`lesson-${activeLesson}`}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                                className="max-w-2xl"
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="badge badge-blue text-[11px]">Leçon {activeLesson + 1}</span>
                                </div>
                                <h2 className="text-xl font-bold text-white mb-4">{lessons[activeLesson].title}</h2>
                                <div className="card mb-6">
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                                            <BookOpen className="w-4 h-4 text-white" />
                                        </div>
                                        <p className="text-slate-300 leading-relaxed text-sm">
                                            {lessons[activeLesson].content}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => markLessonDone(activeLesson)}
                                    disabled={completedLessons.has(activeLesson)}
                                    className="btn-primary disabled:opacity-60"
                                >
                                    {completedLessons.has(activeLesson)
                                        ? <><CheckCircle className="w-4 h-4 mr-2" /> Leçon complétée</>
                                        : activeLesson < lessons.length - 1
                                            ? <><ChevronRight className="w-4 h-4 mr-2" /> Leçon suivante</>
                                            : <><Trophy className="w-4 h-4 mr-2" /> Passer au quiz</>
                                    }
                                </button>
                            </motion.div>
                        ) : submitted ? (
                            <motion.div
                                key="result"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="max-w-lg mx-auto text-center py-12"
                            >
                                <div className="text-6xl mb-4">🎉</div>
                                <h2 className="text-2xl font-black text-white mb-2">Module complété !</h2>
                                <p className="text-slate-400 mb-6">Vous avez répondu correctement à {quizzes.filter((q, i) => answers[i] === q.correct).length}/{quizzes.length} questions.</p>
                                <div className="flex items-center justify-center gap-2 text-3xl font-black text-emerald-400 mb-8">
                                    <Zap className="w-7 h-7" /> +{xpEarned} XP
                                </div>
                                <Link href={`/${locale}/dashboard/education`} className="btn-primary">
                                    <ArrowLeft className="w-4 h-4 mr-2" /> Retour aux modules
                                </Link>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="quiz"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="max-w-2xl space-y-6"
                            >
                                <div>
                                    <span className="badge badge-gold text-[11px]">Quiz final</span>
                                    <h2 className="text-xl font-bold text-white mt-2">Testez vos connaissances</h2>
                                    <p className="text-sm text-slate-400">{quizzes.length} questions · {quizzes.length * 30} XP possible</p>
                                </div>
                                {quizzes.map((q, qi) => (
                                    <div key={qi} className="card">
                                        <p className="text-sm font-semibold text-white mb-4">{qi + 1}. {q.question}</p>
                                        <div className="space-y-2">
                                            {q.options.map((opt, oi) => (
                                                <button
                                                    key={oi}
                                                    onClick={() => handleAnswer(qi, oi)}
                                                    className={`w-full text-left px-4 py-3 rounded-xl text-sm border transition-all duration-200 ${answers[qi] === oi
                                                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                                        : 'border-surface-border text-slate-300 hover:border-slate-500 hover:bg-white/5'
                                                        }`}
                                                >
                                                    <span className="font-medium mr-2">{['A', 'B', 'C', 'D'][oi]}.</span> {opt}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                <button
                                    onClick={handleSubmitQuiz}
                                    disabled={answers.length < quizzes.length || loading}
                                    className="btn-primary disabled:opacity-50"
                                >
                                    {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trophy className="w-4 h-4 mr-2" />}
                                    Soumettre le quiz
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}
