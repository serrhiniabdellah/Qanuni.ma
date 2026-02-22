'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslations } from 'next-intl'
import ReactMarkdown from 'react-markdown'
import {
    Send, Plus, MessageSquare, Trash2, Scale, Loader2,
    ExternalLink, Shield, BookOpen, ChevronRight, Sparkles, FileText
} from 'lucide-react'
import { chatApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import { truncate } from '@/lib/utils'

interface Message {
    id: string
    role: 'USER' | 'ASSISTANT'
    content: string
    sources?: Array<{ title: string; article: string; url?: string }>
    createdAt: string
}

interface Conversation {
    id: string
    title: string
    createdAt: string
}

const ROLE_SUGGESTIONS: Record<string, string[]> = {
    CITIZEN: [
        "Quels sont mes droits en tant que locataire ?",
        "Comment déposer une plainte au tribunal ?",
        "Quelle est la procédure de divorce au Maroc ?",
        "Mes droits en cas de licenciement abusif",
    ],
    STUDENT: [
        "Quelles sont les sources du droit marocain ?",
        "Expliquez-moi le Code du statut personnel",
        "Comment fonctionne la procédure civile ?",
        "Les principes du droit pénal marocain",
    ],
    ENTREPRENEUR: [
        "Comment créer une SARL au Maroc ?",
        "Obligations de l'employeur au Maroc",
        "Contrat de travail : clauses obligatoires",
        "Droits d'auteur et propriété intellectuelle",
    ],
}

interface ChatPageProps { params: { locale: string } }

export default function ChatPage({ params: { locale } }: ChatPageProps) {
    const t = useTranslations('chat')
    const { user } = useAuthStore()
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [activeConvId, setActiveConvId] = useState<string | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [sidebarLoading, setSidebarLoading] = useState(true)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const suggestions = ROLE_SUGGESTIONS[user?.role || 'CITIZEN']

    useEffect(() => {
        loadConversations()
    }, [])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const loadConversations = async () => {
        try {
            const { data } = await chatApi.getConversations()
            setConversations(data)
        } catch { }
        setSidebarLoading(false)
    }

    const loadConversation = async (id: string) => {
        setActiveConvId(id)
        try {
            const { data } = await chatApi.getConversation(id)
            setMessages(data.messages)
        } catch { }
    }

    const newChat = () => {
        setActiveConvId(null)
        setMessages([])
        setInput('')
    }

    const sendMessage = useCallback(async (content: string) => {
        if (!content.trim() || loading) return
        setInput('')
        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'USER',
            content,
            createdAt: new Date().toISOString(),
        }
        setMessages((prev) => [...prev, userMsg])
        setLoading(true)

        try {
            const { data } = await chatApi.sendMessage(activeConvId, content)
            if (!activeConvId) {
                setActiveConvId(data.conversationId)
                await loadConversations()
            }
            const aiMsg: Message = {
                id: data.messageId,
                role: 'ASSISTANT',
                content: data.content,
                sources: data.sources,
                createdAt: new Date().toISOString(),
            }
            setMessages((prev) => [...prev, aiMsg])
        } catch {
            const errMsg: Message = {
                id: Date.now().toString(),
                role: 'ASSISTANT',
                content: '⚠️ Une erreur est survenue. Vérifiez votre connexion et réessayez.',
                createdAt: new Date().toISOString(),
            }
            setMessages((prev) => [...prev, errMsg])
        } finally {
            setLoading(false)
        }
    }, [activeConvId, loading])

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage(input)
        }
    }

    const deleteConversation = async (id: string) => {
        await chatApi.deleteConversation(id)
        setConversations((prev) => prev.filter((c) => c.id !== id))
        if (activeConvId === id) newChat()
    }

    return (
        <div className="flex h-full">
            {/* Sidebar */}
            <aside className="hidden lg:flex flex-col w-64 border-r border-surface-border bg-surface/50 shrink-0">
                <div className="p-3 border-b border-surface-border">
                    <button onClick={newChat} className="btn-primary w-full justify-center py-2.5 text-sm gap-2">
                        <Plus className="w-4 h-4" />
                        {t('newChat')}
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                    <p className="text-xs text-slate-500 uppercase tracking-wider px-2 py-2">{t('conversations')}</p>
                    {sidebarLoading ? (
                        <div className="space-y-2 px-1">
                            {[...Array(3)].map((_, i) => <div key={i} className="h-10 rounded-lg shimmer-bg" />)}
                        </div>
                    ) : conversations.length === 0 ? (
                        <p className="text-xs text-slate-500 px-2 py-4">{t('noConversations')}</p>
                    ) : (
                        conversations.map((conv) => (
                            <div
                                key={conv.id}
                                className={`group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-all duration-200 ${activeConvId === conv.id
                                        ? 'bg-emerald-500/15 text-emerald-400'
                                        : 'hover:bg-white/5 text-slate-300'
                                    }`}
                                onClick={() => loadConversation(conv.id)}
                            >
                                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                                <span className="text-xs flex-1 truncate">{truncate(conv.title, 30)}</span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id) }}
                                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-400 transition-all"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </aside>

            {/* Main chat area */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <div className="border-b border-surface-border px-6 py-4 flex items-center justify-between glass">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
                            <Scale className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h1 className="text-sm font-semibold text-white">{t('title')}</h1>
                            <p className="text-[10px] text-slate-500 flex items-center gap-1">
                                <Shield className="w-2.5 h-2.5" /> {t('disclaimer')}
                            </p>
                        </div>
                    </div>
                    <Link href={`/${locale}/dashboard/documents`} className="btn-outline !py-1.5 !px-3 !text-xs gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        {t('generateDoc')}
                    </Link>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6">
                    {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center pb-20">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center mb-6 glow-emerald animate-float">
                                <Scale className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2">{t('title')}</h2>
                            <p className="text-slate-400 text-sm mb-8 max-w-sm">
                                Posez votre question juridique et obtenez une réponse sourcée sur le droit marocain.
                            </p>
                            {/* Suggestions */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-2xl w-full">
                                {suggestions.map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => sendMessage(s)}
                                        className="text-left px-4 py-3 rounded-xl border border-surface-border hover:border-emerald-500/40 hover:bg-emerald-500/5 text-sm text-slate-300 hover:text-slate-100 transition-all duration-200 flex items-center gap-2"
                                    >
                                        <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <>
                            {messages.map((msg, i) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className={`flex gap-3 ${msg.role === 'USER' ? 'justify-end' : 'justify-start'} max-w-3xl ${msg.role === 'USER' ? 'ml-auto' : 'mr-auto'
                                        } w-full`}
                                >
                                    {msg.role === 'ASSISTANT' && (
                                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shrink-0 mt-1">
                                            <Scale className="w-3.5 h-3.5 text-white" />
                                        </div>
                                    )}
                                    <div className={`max-w-[85%] ${msg.role === 'USER' ? 'items-end' : 'items-start'} flex flex-col gap-2`}>
                                        <div className={`px-4 py-3 text-sm leading-relaxed ${msg.role === 'USER' ? 'chat-user text-white' : 'chat-ai text-slate-200'}`}>
                                            <ReactMarkdown className="prose prose-sm prose-invert max-w-none">
                                                {msg.content}
                                            </ReactMarkdown>
                                        </div>
                                        {/* Sources */}
                                        {msg.sources && msg.sources.length > 0 && (
                                            <div className="w-full">
                                                <p className="text-xs text-slate-500 mb-1.5 flex items-center gap-1">
                                                    <BookOpen className="w-3 h-3" /> {t('sources')}
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {msg.sources.map((src, si) => (
                                                        <div key={si} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-card border border-surface-border text-xs text-slate-300">
                                                            <Scale className="w-3 h-3 text-emerald-400 shrink-0" />
                                                            <span>{src.article}</span>
                                                            {src.url && <ExternalLink className="w-3 h-3 text-slate-500 hover:text-emerald-400 cursor-pointer" />}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {msg.role === 'USER' && (
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center shrink-0 mt-1 text-xs font-bold text-white">
                                            {user?.name?.[0]?.toUpperCase() || 'U'}
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                            {loading && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex gap-3 max-w-3xl w-full"
                                >
                                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shrink-0">
                                        <Scale className="w-3.5 h-3.5 text-white" />
                                    </div>
                                    <div className="chat-ai px-4 py-3">
                                        <div className="flex items-center gap-2 text-emerald-400 text-sm">
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            {t('thinking')}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                            <div ref={messagesEndRef} />
                        </>
                    )}
                </div>

                {/* Input */}
                <div className="p-4 border-t border-surface-border glass">
                    <div className="max-w-3xl mx-auto flex items-end gap-3">
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={(e) => {
                                setInput(e.target.value)
                                e.target.style.height = 'auto'
                                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
                            }}
                            onKeyDown={handleKeyDown}
                            placeholder={t('placeholder')}
                            rows={1}
                            className="input-base resize-none overflow-hidden flex-1 py-3 leading-relaxed"
                            style={{ minHeight: '48px' }}
                        />
                        <button
                            onClick={() => sendMessage(input)}
                            disabled={!input.trim() || loading}
                            className="btn-primary py-3 px-4 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
