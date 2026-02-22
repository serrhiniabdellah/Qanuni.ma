'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { Scale, Eye, EyeOff, Loader2, AlertCircle, BookOpen, Zap, Shield } from 'lucide-react'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'

interface RegisterPageProps { params: { locale: string } }

const PROFILES = [
  { key: 'CITIZEN', icon: Shield, label: 'Citoyen', desc: 'Droits personnels, famille, logement', color: 'from-emerald-500 to-emerald-700' },
  { key: 'STUDENT', icon: BookOpen, label: 'Étudiant', desc: 'Modules éducatifs, quiz, certificats', color: 'from-blue-500 to-blue-700' },
  { key: 'ENTREPRENEUR', icon: Zap, label: 'Entrepreneur', desc: 'Entreprise, travail, contrats', color: 'from-yellow-500 to-yellow-700' },
]

export default function RegisterPage({ params: { locale } }: RegisterPageProps) {
  const t = useTranslations('auth.register')
  const router = useRouter()
  const { setUser, setToken } = useAuthStore()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CITIZEN' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await authApi.register(form)
      setToken(data.token)
      setUser(data.user)
      router.push(`/${locale}/dashboard/chat`)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la création du compte.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="absolute inset-0 bg-surface">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-emerald-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-blue-500/6 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href={`/${locale}`} className="inline-flex items-center gap-2 mb-6">
            <div className="logo-mark w-10 h-10 rounded-xl flex items-center justify-center glow-emerald">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">
              <span style={{ background: 'linear-gradient(135deg, #10b981, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Qanuni</span>
              <span style={{ color: '#C1272D' }}>.ma</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white">{t('title')}</h1>
          <p className="text-slate-400 mt-1 text-sm">{t('subtitle')}</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />{error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">{t('name')}</label>
              <input
                type="text"
                className="input-base"
                placeholder="Mohamed Alaoui"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">{t('email')}</label>
              <input
                type="email"
                className="input-base"
                placeholder="vous@exemple.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">{t('password')}</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-base pr-10"
                  placeholder="Min. 8 caractères"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={8}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Profile selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">{t('profile')}</label>
              <div className="grid grid-cols-1 gap-2.5">
                {PROFILES.map(({ key, icon: Icon, label, desc, color }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setForm({ ...form, role: key })}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-200 ${
                      form.role === key
                        ? 'border-emerald-500/60 bg-emerald-500/10'
                        : 'border-surface-border hover:border-surface-muted'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center shrink-0`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{label}</p>
                      <p className="text-xs text-slate-400">{desc}</p>
                    </div>
                    {form.role === key && (
                      <div className="ml-auto w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-white fill-white">
                          <path d="M10 3L5 8L2 5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : t('submit')}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
            {t('hasAccount')}{' '}
            <Link href={`/${locale}/login`} className="text-emerald-400 hover:underline font-medium">{t('login')}</Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
