import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Seeding lawyers...')

    // Clear existing
    await prisma.lawyer.deleteMany()

    const lawyers = [
        // Casablanca
        { name: 'Maître Rachid Benali', email: 'r.benali@avocat.ma', phone: '+212661234567', city: 'Casablanca', specialties: ['Droit du Travail', 'Droit Commercial'], barNumber: 'BAR-CAS-1234', rating: 4.8, reviewCount: 47, verified: true },
        { name: 'Maître Fatima Serghini', email: 'f.serghini@avocat.ma', phone: '+212667890123', city: 'Casablanca', specialties: ['Droit du Travail', 'Droit de la Famille'], barNumber: 'BAR-CAS-2345', rating: 5.0, reviewCount: 120, verified: true },
        { name: 'Maître Karim Lahlou', email: 'k.lahlou@avocat.ma', phone: '+212668901234', city: 'Casablanca', specialties: ['Droit des Affaires', 'Droit Fiscal'], barNumber: 'BAR-CAS-3456', rating: 4.7, reviewCount: 58, verified: true },
        { name: 'Maître Houda Berrada', email: 'h.berrada@avocat.ma', phone: '+212669012345', city: 'Casablanca', specialties: ['Droit Immobilier', 'Droit Commercial'], barNumber: 'BAR-CAS-4567', rating: 4.6, reviewCount: 34, verified: true },
        { name: 'Maître Samir Fassi', email: 's.fassi@avocat.ma', phone: '+212660123456', city: 'Casablanca', specialties: ['Droit Pénal', 'Droit Administratif'], barNumber: 'BAR-CAS-5678', rating: 4.4, reviewCount: 29, verified: false },
        // Rabat
        { name: 'Maître Leila Ezzoubeir', email: 'l.ezzoubeir@avocat.ma', phone: '+212662345678', city: 'Rabat', specialties: ['Droit de la Famille', 'Droit Pénal'], barNumber: 'BAR-RAB-5678', rating: 4.9, reviewCount: 83, verified: true },
        { name: 'Maître Ahmed Bennani', email: 'a.bennani@avocat.ma', phone: '+212663456789', city: 'Rabat', specialties: ['Droit Administratif', 'Droit Public'], barNumber: 'BAR-RAB-6789', rating: 4.8, reviewCount: 67, verified: true },
        { name: 'Maître Sophia El Alaoui', email: 's.elalaoui@avocat.ma', phone: '+212664567890', city: 'Rabat', specialties: ['Droit Constitutionnel', 'Droits de l\'Homme'], barNumber: 'BAR-RAB-7890', rating: 4.9, reviewCount: 44, verified: true },
        { name: 'Maître Younes Cherkaoui', email: 'y.cherkaoui@avocat.ma', phone: '+212665678901', city: 'Rabat', specialties: ['Droit du Travail', 'Sécurité Sociale'], barNumber: 'BAR-RAB-8901', rating: 4.5, reviewCount: 21, verified: false },
        // Marrakech
        { name: 'Maître Youssef Tahiri', email: 'y.tahiri@avocat.ma', phone: '+212663456789', city: 'Marrakech', specialties: ['Droit Immobilier', 'Droit des Affaires'], barNumber: 'BAR-MAR-9012', rating: 4.7, reviewCount: 35, verified: true },
        { name: 'Maître Imane Benhima', email: 'i.benhima@avocat.ma', phone: '+212666789012', city: 'Marrakech', specialties: ['Droit de la Famille', 'Droit du Travail'], barNumber: 'BAR-MAR-0123', rating: 4.6, reviewCount: 41, verified: true },
        { name: 'Maître Mehdi Ziani', email: 'm.ziani@avocat.ma', phone: '+212667890124', city: 'Marrakech', specialties: ['Droit Pénal', 'Droit Commercial'], barNumber: 'BAR-MAR-1234', rating: 4.3, reviewCount: 19, verified: false },
        // Fès
        { name: 'Maître Nadia Chraibi', email: 'n.chraibi@avocat.ma', phone: '+212664567891', city: 'Fès', specialties: ['Droit Commercial', 'Propriété Intellectuelle'], barNumber: 'BAR-FES-3456', rating: 4.6, reviewCount: 22, verified: false },
        { name: 'Maître Abdellatif Ouali', email: 'a.ouali@avocat.ma', phone: '+212668901235', city: 'Fès', specialties: ['Droit Administratif', 'Droit Public'], barNumber: 'BAR-FES-4567', rating: 4.7, reviewCount: 38, verified: true },
        { name: 'Maître Khadija Rifai', email: 'k.rifai@avocat.ma', phone: '+212669012346', city: 'Fès', specialties: ['Droit de la Famille', 'Moudawwana'], barNumber: 'BAR-FES-5678', rating: 4.8, reviewCount: 56, verified: true },
        // Tanger
        { name: 'Maître Omar Kettani', email: 'o.kettani@avocat.ma', phone: '+212665678902', city: 'Tanger', specialties: ['Droit Pénal', 'Droit Administratif'], barNumber: 'BAR-TAN-7890', rating: 4.5, reviewCount: 61, verified: true },
        { name: 'Maître Sara El Idrissi', email: 's.elidrissi@avocat.ma', phone: '+212660123457', city: 'Tanger', specialties: ['Droit International', 'Droit des Affaires'], barNumber: 'BAR-TAN-8901', rating: 4.8, reviewCount: 73, verified: true },
        { name: 'Maître Khalid Bensouda', email: 'k.bensouda@avocat.ma', phone: '+212661234568', city: 'Tanger', specialties: ['Droit Maritime', 'Droit Commercial'], barNumber: 'BAR-TAN-9012', rating: 4.4, reviewCount: 28, verified: false },
        // Agadir
        { name: 'Maître Aicha Boulahia', email: 'a.boulahia@avocat.ma', phone: '+212662345679', city: 'Agadir', specialties: ['Droit du Tourisme', 'Droit Immobilier'], barNumber: 'BAR-AGA-1234', rating: 4.6, reviewCount: 33, verified: true },
        { name: 'Maître Hassan Amrani', email: 'h.amrani@avocat.ma', phone: '+212663456790', city: 'Agadir', specialties: ['Droit Agricole', 'Droit Rural'], barNumber: 'BAR-AGA-2345', rating: 4.5, reviewCount: 17, verified: true },
        // Meknès
        { name: 'Maître Zineb Guerraoui', email: 'z.guerraoui@avocat.ma', phone: '+212664567892', city: 'Meknès', specialties: ['Droit Commercial', 'Droit Fiscal'], barNumber: 'BAR-MEK-3456', rating: 4.7, reviewCount: 44, verified: true },
        // Oujda
        { name: 'Maître Driss Tazi', email: 'd.tazi@avocat.ma', phone: '+212665678903', city: 'Oujda', specialties: ['Droit Pénal', 'Droit de la Famille'], barNumber: 'BAR-OUJ-4567', rating: 4.3, reviewCount: 25, verified: false },
    ]

    for (const lawyer of lawyers) {
        await prisma.lawyer.create({ data: lawyer })
    }

    console.log(`✅ Seeded ${lawyers.length} lawyers successfully.`)
}

main()
    .catch((e) => { console.error(e); process.exit(1) })
    .finally(() => prisma.$disconnect())
