import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
    return new Intl.DateTimeFormat('fr-MA', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(date))
}

export function truncate(str: string, length: number): string {
    if (str.length <= length) return str
    return str.slice(0, length) + '…'
}

export function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

export const LEVEL_THRESHOLDS = {
    DEBUTANT: 0,
    APPRENTI: 500,
    JURISTE: 2000,
    EXPERT: 5000,
    MAITRE: 10000,
}

export function getLevel(xp: number): { name: string; next: number; progress: number } {
    if (xp >= 10000) return { name: 'Maître du Droit', next: 10000, progress: 100 }
    if (xp >= 5000) return { name: 'Expert', next: 10000, progress: ((xp - 5000) / 5000) * 100 }
    if (xp >= 2000) return { name: 'Juriste', next: 5000, progress: ((xp - 2000) / 3000) * 100 }
    if (xp >= 500) return { name: 'Apprenti Juriste', next: 2000, progress: ((xp - 500) / 1500) * 100 }
    return { name: 'Débutant', next: 500, progress: (xp / 500) * 100 }
}

export const MOROCCAN_CITIES = [
    'Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir',
    'Meknès', 'Oujda', 'Kénitra', 'Tétouan', 'Safi', 'El Jadida',
    'Mohammedia', 'Beni Mellal', 'Nador',
]

export const LEGAL_SPECIALTIES = [
    'Droit du Travail', 'Droit Commercial', 'Droit de la Famille',
    'Droit Pénal', 'Droit Immobilier', 'Droit des Affaires',
    'Droit Administratif', 'Propriété Intellectuelle',
]
