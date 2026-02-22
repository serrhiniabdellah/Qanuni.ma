import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const SYSTEM_PROMPT = `Tu es Qanuni, un assistant juridique expert en droit marocain.
Tu réponds aux citoyens marocains (étudiants, entrepreneurs, citoyens ordinaires).
Tu t'exprimes en français clair, accessible, sans jargon complexe.
Tu cites TOUJOURS les articles de loi marocains pertinents et leur source (Code du travail, Code de commerce, Moudawwana, Bulletin Officiel, etc.).
Tu rappelles toujours en fin de réponse que tu ne remplaces pas un avocat professionnel.
Si la question dépasse tes connaissances, tu recommandes de consulter un avocat.
Tu peux répondre en arabe si l'utilisateur écrit en arabe.
Format: Réponds de façon structurée avec des paragraphes clairs. Utilise des listes si nécessaire.`

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system'
    content: string
}

export interface GroqResponse {
    content: string
    sources: Array<{ title: string; article: string; url?: string }>
}

export async function generateLegalResponse(
    history: ChatMessage[],
    userMessage: string,
    ragContext?: string
): Promise<GroqResponse> {
    if (!process.env.GROQ_API_KEY) {
        // Demo fallback for development
        return {
            content: `**Réponse de démonstration** (configurez GROQ_API_KEY pour les vraies réponses)\n\nVotre question: "${userMessage}"\n\nJe suis Qanuni, votre assistant juridique marocain. Pour obtenir une réponse complète et sourcée sur le droit marocain, veuillez configurer votre clé API Groq dans le fichier .env du backend.\n\n⚠️ *Ceci n'est pas un avis juridique professionnel. Consultez un avocat pour votre situation spécifique.*`,
            sources: [
                { title: 'Code du travail marocain', article: 'Art. 1 - Champ d\'application' },
                { title: 'Bulletin Officiel', article: 'N° 5167 du 6 mai 2004' },
            ],
        }
    }

    const messages: ChatMessage[] = [
        { role: 'system', content: SYSTEM_PROMPT + (ragContext ? `\n\nContexte juridique pertinent:\n${ragContext}` : '') },
        ...history.slice(-10), // Keep last 10 messages for context
        { role: 'user', content: userMessage },
    ]

    const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: messages as any,
        temperature: 0.3,
        max_tokens: 2048,
    })

    const content = completion.choices[0]?.message?.content || 'Je n\'ai pas pu générer une réponse.'

    // Extract cited articles from response (simple pattern matching)
    const sources = extractSources(content)

    return { content, sources }
}

function extractSources(content: string): Array<{ title: string; article: string }> {
    const sources: Array<{ title: string; article: string }> = []
    const patterns = [
        /article\s+(\d+[-\w]*)\s+(?:du\s+)?(?:code\s+du\s+travail|dahir|loi\s+[\d-]+)/gi,
        /art\.\s*(\d+[-\w]*)/gi,
        /(code\s+du\s+travail|code\s+de\s+commerce|moudawwana|code\s+pénal)/gi,
        /bulletin\s+officiel\s+(?:n°\s*)?(\d+)/gi,
        /dahir\s+n°\s*([\d-]+)/gi,
    ]

    const seenArticles = new Set<string>()

    patterns.forEach((pattern) => {
        let match
        while ((match = pattern.exec(content)) !== null) {
            const article = match[0].trim()
            if (!seenArticles.has(article.toLowerCase())) {
                seenArticles.add(article.toLowerCase())
                sources.push({ title: 'Droit marocain', article })
            }
        }
    })

    return sources.slice(0, 6) // Max 6 sources
}
