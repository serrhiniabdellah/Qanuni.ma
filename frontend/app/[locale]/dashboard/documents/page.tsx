'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslations } from 'next-intl'
import {
    FileText, Download, Eye, Clock, ChevronRight,
    Building2, Briefcase, AlertTriangle, MessageSquare, ScrollText,
    Check, Loader2, X
} from 'lucide-react'
import { documentsApi } from '@/lib/api'

const DOC_TYPES = [
    {
        key: 'CONTRAT_BAIL',
        icon: Building2,
        color: 'from-blue-500 to-blue-700',
        emoji: '🏠',
        fields: [
            { key: 'landlordName', label: 'Nom du bailleur', placeholder: 'Mohamed Alaoui', type: 'text' },
            { key: 'tenantName', label: 'Nom du locataire', placeholder: 'Fatima Zahra', type: 'text' },
            { key: 'address', label: 'Adresse du bien', placeholder: '12 rue Hassan II, Casablanca', type: 'text' },
            { key: 'rent', label: 'Loyer mensuel (MAD)', placeholder: '4500', type: 'number' },
            { key: 'startDate', label: 'Date de début', placeholder: '', type: 'date' },
            { key: 'duration', label: 'Durée (mois)', placeholder: '12', type: 'number' },
        ],
    },
    {
        key: 'MISE_EN_DEMEURE',
        icon: AlertTriangle,
        color: 'from-red-500 to-red-700',
        emoji: '⚠️',
        fields: [
            { key: 'senderName', label: 'Nom de l\'expéditeur', placeholder: 'Votre nom complet', type: 'text' },
            { key: 'recipientName', label: 'Nom du destinataire', placeholder: 'Nom du débiteur', type: 'text' },
            { key: 'subject', label: 'Objet de la demande', placeholder: 'Remboursement de somme due', type: 'text' },
            { key: 'amount', label: 'Montant dû (MAD)', placeholder: '15000', type: 'number' },
            { key: 'deadline', label: 'Délai accordé (jours)', placeholder: '15', type: 'number' },
            { key: 'description', label: 'Description des faits', placeholder: 'Décrivez la situation...', type: 'textarea' },
        ],
    },
    {
        key: 'CONTRAT_TRAVAIL',
        icon: Briefcase,
        color: 'from-emerald-500 to-emerald-700',
        emoji: '💼',
        fields: [
            { key: 'employerName', label: 'Nom de l\'employeur', placeholder: 'Société SARL XYZ', type: 'text' },
            { key: 'employeeName', label: 'Nom de l\'employé', placeholder: 'Nom de l\'employé', type: 'text' },
            { key: 'position', label: 'Poste occupé', placeholder: 'Développeur Web Senior', type: 'text' },
            { key: 'salary', label: 'Salaire mensuel net (MAD)', placeholder: '12000', type: 'number' },
            { key: 'startDate', label: 'Date de début', placeholder: '', type: 'date' },
            { key: 'contractType', label: 'Type de contrat', placeholder: 'CDI / CDD', type: 'text' },
        ],
    },
    {
        key: 'LETTRE_RECLAMATION',
        icon: MessageSquare,
        color: 'from-purple-500 to-purple-700',
        emoji: '📨',
        fields: [
            { key: 'senderName', label: 'Votre nom', placeholder: 'Votre nom complet', type: 'text' },
            { key: 'recipientName', label: 'Destinataire', placeholder: 'Entreprise / personne', type: 'text' },
            { key: 'subject', label: 'Objet de la réclamation', placeholder: 'Produit défectueux', type: 'text' },
            { key: 'description', label: 'Description de votre plainte', placeholder: 'Décrivez le problème...', type: 'textarea' },
        ],
    },
    {
        key: 'STATUTS_SARL',
        icon: ScrollText,
        color: 'from-yellow-500 to-orange-600',
        emoji: '🏢',
        fields: [
            { key: 'companyName', label: 'Dénomination sociale', placeholder: 'SARL AL BARAKA', type: 'text' },
            { key: 'capital', label: 'Capital social (MAD)', placeholder: '100000', type: 'number' },
            { key: 'activity', label: 'Objet social', placeholder: 'Commerce de détail...', type: 'text' },
            { key: 'address', label: 'Siège social', placeholder: 'Adresse complète', type: 'text' },
            { key: 'managerName', label: 'Nom du gérant', placeholder: 'Nom du gérant', type: 'text' },
        ],
    },
]

interface DocumentsPageProps { params: { locale: string } }

export default function DocumentsPage({ params: { locale } }: DocumentsPageProps) {
    const t = useTranslations('documents')
    const [selected, setSelected] = useState<typeof DOC_TYPES[0] | null>(null)
    const [formData, setFormData] = useState<Record<string, string>>({})
    const [loading, setLoading] = useState(false)
    const [generated, setGenerated] = useState<{ id: string; pdfBase64?: string | null } | null>(null)
    const [step, setStep] = useState<'select' | 'form' | 'done'>('select')

    const handleGenerate = async () => {
        if (!selected) return
        setLoading(true)
        try {
            const { data } = await documentsApi.generate(selected.key, formData)
            setGenerated(data)
            setStep('done')
        } catch {
            setGenerated({ id: 'demo-' + Date.now(), pdfBase64: null })
            setStep('done')
        }
        setLoading(false)
    }

    const handleDownload = () => {
        if (!generated?.pdfBase64) return
        const binary = atob(generated.pdfBase64)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
        const blob = new Blob([bytes], { type: 'application/pdf' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${selected?.key || 'document'}-qanuni.pdf`
        a.click()
        URL.revokeObjectURL(url)
    }

    const reset = () => {
        setSelected(null)
        setFormData({})
        setGenerated(null)
        setStep('select')
    }

    return (
        <div className="min-h-full">
            {/* Header */}
            <div className="border-b border-surface-border px-6 py-5 glass">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-white">{t('title')}</h1>
                        <p className="text-sm text-slate-400 mt-0.5">{t('subtitle')}</p>
                    </div>
                    {step !== 'select' && (
                        <button onClick={reset} className="btn-outline !py-1.5 !px-3 !text-xs gap-1.5">
                            <X className="w-3.5 h-3.5" /> Revenir
                        </button>
                    )}
                </div>
            </div>

            <div className="p-6 max-w-4xl mx-auto">
                <AnimatePresence mode="wait">
                    {/* Step 1: Select type */}
                    {step === 'select' && (
                        <motion.div
                            key="select"
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16 }}
                            transition={{ duration: 0.3 }}
                        >
                            <h2 className="text-sm font-medium text-slate-300 mb-4">{t('selectType')}</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {DOC_TYPES.map((doc) => {
                                    const Icon = doc.icon
                                    return (
                                        <button
                                            key={doc.key}
                                            onClick={() => { setSelected(doc); setStep('form') }}
                                            className="card glass-hover text-left group"
                                        >
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${doc.color} flex items-center justify-center`}>
                                                    <Icon className="w-5 h-5 text-white" />
                                                </div>
                                                <span className="text-2xl">{doc.emoji}</span>
                                            </div>
                                            <h3 className="font-semibold text-white text-sm mb-1">{t(`types.${doc.key}`)}</h3>
                                            <p className="text-xs text-slate-400">{doc.fields.length} champs requis</p>
                                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 mt-3 transition-colors" />
                                        </button>
                                    )
                                })}
                            </div>
                        </motion.div>
                    )}

                    {/* Step 2: Form */}
                    {step === 'form' && selected && (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${selected.color} flex items-center justify-center`}>
                                    <selected.icon className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h2 className="font-bold text-white">{t(`types.${selected.key}`)}</h2>
                                    <p className="text-xs text-slate-400">Remplissez les champs pour générer votre document</p>
                                </div>
                            </div>

                            <div className="card max-w-2xl">
                                <div className="space-y-4">
                                    {selected.fields.map((field) => (
                                        <div key={field.key}>
                                            <label className="block text-sm font-medium text-slate-300 mb-1.5">{field.label}</label>
                                            {field.type === 'textarea' ? (
                                                <textarea
                                                    className="input-base min-h-[80px] resize-y"
                                                    placeholder={field.placeholder}
                                                    value={formData[field.key] || ''}
                                                    onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                                                />
                                            ) : (
                                                <input
                                                    type={field.type}
                                                    className="input-base"
                                                    placeholder={field.placeholder}
                                                    value={formData[field.key] || ''}
                                                    onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button onClick={reset} className="btn-outline flex-1 justify-center">
                                        Annuler
                                    </button>
                                    <button
                                        onClick={handleGenerate}
                                        disabled={loading}
                                        className="btn-primary flex-1 justify-center disabled:opacity-60"
                                    >
                                        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileText className="w-4 h-4 mr-2" />}
                                        {t('generate')}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 3: Done */}
                    {step === 'done' && (
                        <motion.div
                            key="done"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4 }}
                            className="text-center py-12"
                        >
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center mx-auto mb-6 glow-emerald">
                                <Check className="w-10 h-10 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Document généré !</h2>
                            <p className="text-slate-400 mb-8">Votre document est prêt à être téléchargé.</p>
                            <div className="flex gap-3 justify-center flex-wrap">
                                {generated?.pdfBase64 ? (
                                    <button onClick={handleDownload} className="btn-primary gap-2">
                                        <Download className="w-4 h-4" />
                                        {t('download')}
                                    </button>
                                ) : (
                                    <button className="btn-primary gap-2 opacity-50 cursor-not-allowed" disabled title="Connectez-vous pour télécharger le PDF">
                                        <Download className="w-4 h-4" />
                                        {t('download')} (connexion requise)
                                    </button>
                                )}
                                <button onClick={reset} className="btn-outline gap-2">
                                    <FileText className="w-4 h-4" />
                                    Nouveau document
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
