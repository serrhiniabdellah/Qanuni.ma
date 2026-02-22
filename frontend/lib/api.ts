import axios, { AxiosError } from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

export const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 5000,
})

// Auth token interceptor
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('qanuni_token')
        if (token) config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// ─── Demo mode helpers ───────────────────────────────────────────────────────

function createDemoUser(name: string, email: string, role: string) {
    const user = {
        id: 'demo-' + Date.now(),
        name,
        email,
        role,
        plan: 'FREE',
        xp: 120,
        streak: 3,
    }
    const token = 'demo-token-' + Date.now()
    if (typeof window !== 'undefined') {
        localStorage.setItem('qanuni_demo', 'true')
        localStorage.setItem('qanuni_token', token)
    }
    return { data: { user, token } }
}

function isNetworkError(err: unknown): boolean {
    if (err instanceof AxiosError) {
        return !err.response || err.code === 'ECONNREFUSED' || err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED'
    }
    return false
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export const authApi = {
    login: async (email: string, password: string) => {
        try {
            return await api.post('/auth/login', { email, password })
        } catch (err) {
            if (isNetworkError(err)) return createDemoUser(email.split('@')[0], email, 'CITIZEN')
            throw err
        }
    },
    register: async (data: { name: string; email: string; password: string; role: string }) => {
        try {
            return await api.post('/auth/register', data)
        } catch (err) {
            if (isNetworkError(err)) return createDemoUser(data.name, data.email, data.role)
            throw err
        }
    },
    me: () => api.get('/auth/me'),
}

// ─── Chat ────────────────────────────────────────────────────────────────────

export const chatApi = {
    getConversations: async () => {
        try { return await api.get('/chat/conversations') }
        catch { return { data: [] } }
    },
    getConversation: (id: string) => api.get(`/chat/conversations/${id}`),
    sendMessage: async (conversationId: string | null, content: string) => {
        try {
            return await api.post('/chat/message', { conversationId, content })
        } catch (err) {
            if (isNetworkError(err)) {
                return {
                    data: {
                        content: `**Réponse de démonstration** *(backend non connecté)*\n\nVotre question : *"${content}"*\n\nJe suis **Qanuni**, votre assistant juridique marocain. En mode démo, je ne peux pas accéder à la base de données juridique complète.\n\n**Pour activer l'IA complète :**\n1. Configurez \`GROQ_API_KEY\` dans \`backend/.env\`\n2. Lancez le backend : \`cd backend && npm run dev\`\n\n> ⚠️ *Ceci n'est pas un conseil juridique professionnel. Consultez un avocat pour votre situation spécifique.*`,
                        sources: [
                            { title: 'Code du travail marocain', article: 'Dahir n° 1-03-194 du 14 rejeb 1424' },
                        ],
                        conversationId: conversationId || ('demo-conv-' + Date.now()),
                        messageId: 'demo-msg-' + Date.now(),
                    }
                }
            }
            throw err
        }
    },
    deleteConversation: async (id: string) => {
        try { return await api.delete(`/chat/conversations/${id}`) }
        catch { return { data: { success: true } } }
    },
}

// ─── Education ───────────────────────────────────────────────────────────────

export const educationApi = {
    getModules: async () => {
        try { return await api.get('/education/modules') }
        catch { return { data: [] } }
    },
    getModule: (id: string) => api.get(`/education/modules/${id}`),
    submitQuiz: (moduleId: string, answers: number[]) =>
        api.post(`/education/modules/${moduleId}/quiz`, { answers }),
    getProgress: async () => {
        try { return await api.get('/education/progress') }
        catch { return { data: [] } }
    },
    getLeaderboard: async () => {
        try { return await api.get('/education/leaderboard') }
        catch { return { data: [] } }
    },
}

// ─── Documents ───────────────────────────────────────────────────────────────

export const documentsApi = {
    generate: async (type: string, data: Record<string, string>) => {
        try { return await api.post('/documents/generate', { type, data }) }
        catch { return { data: { id: 'demo-doc-' + Date.now(), pdfBase64: null } } }
    },
    getDocuments: async () => {
        try { return await api.get('/documents') }
        catch { return { data: [] } }
    },
    download: (id: string) => api.get(`/documents/${id}/download`, { responseType: 'blob' }),
}

// ─── Lawyers ──────────────────────────────────────────────────────────────────

export const lawyersApi = {
    search: async (params: { city?: string; specialty?: string; q?: string }) => {
        try { return await api.get('/lawyers', { params }) }
        catch { return { data: [] } }
    },
    getLawyer: (id: string) => api.get(`/lawyers/${id}`),
}
