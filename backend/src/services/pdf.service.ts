import PDFDocument from 'pdfkit'

type DocData = Record<string, string>

/** Generate a PDF buffer for a given document type and form data. */
export function generatePDF(type: string, data: DocData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ size: 'A4', margin: 60, info: { Title: type } })
        const chunks: Buffer[] = []
        doc.on('data', (c) => chunks.push(c))
        doc.on('end', () => resolve(Buffer.concat(chunks)))
        doc.on('error', reject)

        switch (type) {
            case 'CONTRAT_BAIL':
                buildContratBail(doc, data)
                break
            case 'MISE_EN_DEMEURE':
                buildMiseEnDemeure(doc, data)
                break
            case 'CONTRAT_TRAVAIL':
                buildContratTravail(doc, data)
                break
            case 'LETTRE_RECLAMATION':
                buildLettreReclamation(doc, data)
                break
            case 'STATUTS_SARL':
                buildStatutsSARL(doc, data)
                break
            default:
                doc.fontSize(12).text('Type de document non reconnu.')
        }

        doc.end()
    })
}

// ─── Shared helpers ───────────────────────────────────────────────────────────

function header(doc: InstanceType<typeof PDFDocument>, title: string, subtitle?: string) {
    doc
        .rect(0, 0, doc.page.width, 100)
        .fill('#0f172a')

    doc
        .fillColor('#10b981')
        .fontSize(20)
        .font('Helvetica-Bold')
        .text('Qanuni.ma', 60, 30)

    doc
        .fillColor('#94a3b8')
        .fontSize(9)
        .font('Helvetica')
        .text('Assistant Juridique Marocain', 60, 55)

    doc
        .fillColor('#ffffff')
        .fontSize(10)
        .font('Helvetica')
        .text(`Date : ${new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}`, 60, 75, { align: 'right' })

    doc
        .fillColor('#1e293b')
        .font('Helvetica-Bold')
        .fontSize(16)
        .text(title, 60, 125)

    if (subtitle) {
        doc.fillColor('#64748b').fontSize(10).font('Helvetica').text(subtitle, 60, 148)
    }

    doc.moveDown(subtitle ? 2.5 : 2)
    doc.fillColor('#000000').font('Helvetica').fontSize(11)
}

function sectionTitle(doc: InstanceType<typeof PDFDocument>, text: string) {
    doc.moveDown(0.5)
    doc
        .fillColor('#10b981')
        .font('Helvetica-Bold')
        .fontSize(11)
        .text(text.toUpperCase())
    doc.moveDown(0.3)
    doc
        .moveTo(60, doc.y)
        .lineTo(doc.page.width - 60, doc.y)
        .strokeColor('#e2e8f0')
        .lineWidth(0.5)
        .stroke()
    doc.moveDown(0.5)
    doc.fillColor('#1e293b').font('Helvetica').fontSize(10.5)
}

function field(doc: InstanceType<typeof PDFDocument>, label: string, value: string) {
    doc
        .font('Helvetica-Bold')
        .fillColor('#334155')
        .text(`${label} : `, { continued: true })
        .font('Helvetica')
        .fillColor('#0f172a')
        .text(value || '—')
    doc.moveDown(0.3)
}

function paragraph(doc: InstanceType<typeof PDFDocument>, text: string) {
    doc.fillColor('#1e293b').font('Helvetica').fontSize(10.5).text(text, { align: 'justify', lineGap: 3 })
    doc.moveDown(0.5)
}

function footer(doc: InstanceType<typeof PDFDocument>) {
    const bottom = doc.page.height - 60
    doc
        .moveTo(60, bottom)
        .lineTo(doc.page.width - 60, bottom)
        .strokeColor('#e2e8f0')
        .lineWidth(0.5)
        .stroke()
    doc
        .fillColor('#94a3b8')
        .fontSize(8)
        .font('Helvetica')
        .text(
            'Document généré par Qanuni.ma — Ce document a valeur indicative et ne remplace pas un conseil juridique professionnel. Consultez un avocat pour valider votre situation.',
            60,
            bottom + 8,
            { align: 'center', width: doc.page.width - 120 },
        )
}

// ─── Templates ────────────────────────────────────────────────────────────────

function buildContratBail(doc: InstanceType<typeof PDFDocument>, d: DocData) {
    header(doc, 'CONTRAT DE BAIL D\'HABITATION', 'Loi n° 67-12 relative aux baux d\'habitation')

    sectionTitle(doc, 'Parties au contrat')
    field(doc, 'Bailleur (propriétaire)', d.landlordName)
    field(doc, 'Locataire', d.tenantName)

    sectionTitle(doc, 'Description du bien loué')
    field(doc, 'Adresse du bien', d.address)

    sectionTitle(doc, 'Conditions financières')
    field(doc, 'Loyer mensuel', `${d.rent} MAD`)
    field(doc, 'Caution (2 mois)', `${parseInt(d.rent || '0') * 2} MAD`)

    sectionTitle(doc, 'Durée du bail')
    field(doc, 'Date de début', d.startDate)
    field(doc, 'Durée', `${d.duration} mois`)
    field(doc, 'Date de fin', computeEndDate(d.startDate, parseInt(d.duration || '0')))

    sectionTitle(doc, 'Clauses générales')
    paragraph(doc, `Le présent contrat est conclu conformément aux dispositions de la loi n° 67-12, pour une durée de ${d.duration} mois à compter du ${d.startDate || '---'}, renouvelable par tacite reconduction, sauf préavis de 3 mois donné par l'une ou l'autre des parties.`)
    paragraph(doc, `Le locataire s'engage à payer le loyer mensuel de ${d.rent} MAD avant le 5 de chaque mois, à entretenir le bien en bon état, et à ne pas sous-louer sans accord écrit du bailleur.`)
    paragraph(doc, `Toute révision du loyer ne peut intervenir qu'après 3 ans de contrat et est limitée à 8% du loyer en cours, conformément à l'article 5 de la loi 67-12.`)
    paragraph(doc, `En cas de litige, les parties s'engagent à tenter une résolution amiable avant tout recours judiciaire. À défaut, le tribunal de première instance du lieu du bien sera compétent.`)

    sectionTitle(doc, 'Signatures')
    doc.moveDown(1)
    doc.font('Helvetica').fontSize(10)
        .text('Bailleur :  ________________________', { continued: false })
    doc.moveDown(0.5)
        .text('Locataire :  ________________________')
    doc.moveDown(0.5)
        .text(`Date : ${new Date().toLocaleDateString('fr-FR')}`)

    footer(doc)
}

function buildMiseEnDemeure(doc: InstanceType<typeof PDFDocument>, d: DocData) {
    header(doc, 'MISE EN DEMEURE', 'Lettre recommandée avec accusé de réception')

    doc.fillColor('#1e293b').fontSize(10.5)
    field(doc, 'De', d.senderName)
    field(doc, 'À', d.recipientName)
    field(doc, 'Date', new Date().toLocaleDateString('fr-FR'))
    doc.moveDown(0.5)

    sectionTitle(doc, 'Objet')
    paragraph(doc, `MISE EN DEMEURE – ${d.subject}`)

    sectionTitle(doc, 'Corps de la lettre')
    paragraph(doc, `Je soussigné(e) ${d.senderName}, vous adresse par la présente une mise en demeure formelle concernant : ${d.subject}.`)
    if (d.description) paragraph(doc, d.description)
    paragraph(doc, `En conséquence, je vous mets en demeure de vous acquitter de la somme de ${d.amount} MAD dans un délai de ${d.deadline} jours à compter de la réception de la présente lettre.`)
    paragraph(doc, `À défaut de règlement dans ce délai, je me verrai contraint(e) de saisir les juridictions compétentes pour obtenir le recouvrement de cette somme, augmentée des intérêts légaux et des frais de procédure, conformément aux dispositions du Dahir des Obligations et Contrats (DOC).`)
    paragraph(doc, `Veuillez agréer, Madame/Monsieur, l'expression de mes salutations distinguées.`)

    doc.moveDown(1)
    doc.font('Helvetica').fontSize(10)
        .text(`Signature : ${d.senderName}`)
        .moveDown(0.3)
        .text(`Date : ${new Date().toLocaleDateString('fr-FR')}`)

    footer(doc)
}

function buildContratTravail(doc: InstanceType<typeof PDFDocument>, d: DocData) {
    header(doc, `CONTRAT DE TRAVAIL – ${(d.contractType || 'CDI').toUpperCase()}`, 'Code du travail marocain – Loi n° 65-99')

    sectionTitle(doc, 'Parties')
    field(doc, 'Employeur', d.employerName)
    field(doc, 'Employé(e)', d.employeeName)
    field(doc, 'Poste', d.position)

    sectionTitle(doc, 'Conditions d\'emploi')
    field(doc, 'Type de contrat', d.contractType || 'CDI')
    field(doc, 'Date de début', d.startDate)
    field(doc, 'Salaire mensuel net', `${d.salary} MAD`)

    sectionTitle(doc, 'Clauses légales')
    paragraph(doc, `${d.employerName} (ci-après « l'Employeur ») engage ${d.employeeName} (ci-après « le Salarié ») au poste de ${d.position}, à compter du ${d.startDate}, dans le cadre d'un contrat à ${d.contractType || 'durée indéterminée (CDI)'}.`)
    paragraph(doc, `La durée légale du travail est fixée à 44 heures par semaine (Art. 184 du Code du travail). Toute heure supplémentaire sera majorée conformément aux articles 196 et 197 (25% en journée, 50% la nuit et les jours fériés).`)
    paragraph(doc, `Le Salarié bénéficiera des congés annuels payés de 18 jours ouvrables par an (Art. 231 CT), des avantages sociaux CNSS et AMO, et de toutes les protections prévues par la loi 65-99.`)
    paragraph(doc, `La période d'essai est de 3 mois renouvelable une fois pour les cadres, 1,5 mois pour les employés, 15 jours pour les ouvriers, conformément à l'article 14 du Code du travail.`)
    paragraph(doc, `En cas de rupture du contrat, les délais de préavis suivants s'appliquent : 8 jours (< 1 an), 1 mois (1-5 ans), 2 mois (> 5 ans), sauf faute grave.`)

    sectionTitle(doc, 'Signatures')
    doc.moveDown(1)
    doc.font('Helvetica').fontSize(10)
        .text('L\'Employeur :  ________________________', { continued: false })
    doc.moveDown(0.5)
        .text('Le Salarié(e) :  ________________________')
    doc.moveDown(0.5)
        .text(`Date : ${new Date().toLocaleDateString('fr-FR')}`)

    footer(doc)
}

function buildLettreReclamation(doc: InstanceType<typeof PDFDocument>, d: DocData) {
    header(doc, 'LETTRE DE RÉCLAMATION', 'Loi n° 31-08 relative à la protection du consommateur')

    doc.fillColor('#1e293b').fontSize(10.5)
    field(doc, 'Expéditeur', d.senderName)
    field(doc, 'Destinataire', d.recipientName)
    field(doc, 'Date', new Date().toLocaleDateString('fr-FR'))
    doc.moveDown(0.5)

    sectionTitle(doc, 'Objet')
    paragraph(doc, `Réclamation : ${d.subject}`)

    sectionTitle(doc, 'Corps de la lettre')
    paragraph(doc, `Je me permets de vous adresser la présente lettre afin de porter officiellement à votre connaissance ma réclamation concernant : ${d.subject}.`)
    if (d.description) paragraph(doc, d.description)
    paragraph(doc, `Conformément aux dispositions de la loi n° 31-08 édictant les mesures de protection du consommateur, je vous demande de bien vouloir traiter cette réclamation dans un délai raisonnable et de me faire parvenir votre réponse dans les 30 jours suivant la réception de la présente.`)
    paragraph(doc, `En l'absence de réponse satisfaisante dans ce délai, je me réserve le droit de saisir les autorités compétentes (Service de Protection du Consommateur – SPC) ou d'engager les poursuites judiciaires appropriées.`)
    paragraph(doc, `Dans l'attente de votre retour, je reste à votre disposition pour tout complément d'information. Veuillez agréer l'expression de mes salutations distinguées.`)

    doc.moveDown(1)
    doc.font('Helvetica').fontSize(10)
        .text(`Signature : ${d.senderName}`)
        .moveDown(0.3)
        .text(`Date : ${new Date().toLocaleDateString('fr-FR')}`)

    footer(doc)
}

function buildStatutsSARL(doc: InstanceType<typeof PDFDocument>, d: DocData) {
    header(doc, `STATUTS DE LA SOCIÉTÉ ${(d.companyName || '').toUpperCase()}`, 'SARL – Loi n° 5-96 sur la société à responsabilité limitée')

    sectionTitle(doc, 'Article 1 – Forme')
    paragraph(doc, `Il est constitué entre les soussignés une société à responsabilité limitée (SARL) régie par la loi n° 5-96 sur la société en nom collectif, la société en commandite simple, la société en commandite par actions, la société à responsabilité limitée et la société en participation, ainsi que par les présents statuts.`)

    sectionTitle(doc, 'Article 2 – Dénomination sociale')
    paragraph(doc, `La société prend la dénomination : ${d.companyName || '---'}`)

    sectionTitle(doc, 'Article 3 – Objet social')
    paragraph(doc, `La société a pour objet : ${d.activity || '---'}`)
    paragraph(doc, `Et généralement, toutes opérations commerciales, industrielles, financières, mobilières et immobilières se rattachant directement ou indirectement à cet objet ou susceptibles d'en faciliter la réalisation.`)

    sectionTitle(doc, 'Article 4 – Siège social')
    field(doc, 'Siège social', d.address)
    paragraph(doc, `Il pourra être transféré en tout autre endroit par décision de la gérance, sous réserve de ratification par l'assemblée générale des associés.`)

    sectionTitle(doc, 'Article 5 – Capital social')
    field(doc, 'Montant du capital', `${d.capital} MAD`)
    paragraph(doc, `Le capital social est fixé à ${d.capital} MAD (${numberToWords(parseInt(d.capital || '0'))} dirhams). Il est divisé en parts sociales de 100 MAD chacune, entièrement souscrites et libérées en numéraire par les associés fondateurs.`)

    sectionTitle(doc, 'Article 6 – Gérance')
    field(doc, 'Gérant', d.managerName)
    paragraph(doc, `La société est gérée par ${d.managerName}, désigné(e) comme gérant(e) pour une durée indéterminée. Le gérant est investi des pouvoirs les plus étendus pour agir en toute circonstance au nom de la société, dans les limites de l'objet social et des attributions expressément définies par l'assemblée des associés.`)

    sectionTitle(doc, 'Article 7 – Durée')
    paragraph(doc, `La société est constituée pour une durée de quatre-vingt-dix-neuf (99) ans à compter de la date de son immatriculation au Registre du Commerce, sauf dissolution anticipée ou prorogation décidée par l'assemblée générale extraordinaire des associés.`)

    sectionTitle(doc, 'Article 8 – Exercice social')
    paragraph(doc, `L'exercice social commence le 1er janvier et se termine le 31 décembre de chaque année. Le premier exercice commence à la date d'immatriculation au Registre du Commerce et se termine le 31 décembre suivant.`)

    sectionTitle(doc, 'Signatures des associés fondateurs')
    doc.moveDown(1)
    doc.font('Helvetica').fontSize(10)
        .text(`Gérant – ${d.managerName} :  ________________________`)
    doc.moveDown(0.5)
        .text(`Date : ${new Date().toLocaleDateString('fr-FR')}`)
        .moveDown(0.5)
        .text('Lieu : ________________________')

    footer(doc)
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function computeEndDate(startDate: string, months: number): string {
    if (!startDate || !months) return '—'
    try {
        const d = new Date(startDate)
        d.setMonth(d.getMonth() + months)
        return d.toLocaleDateString('fr-FR')
    } catch { return '—' }
}

function numberToWords(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} million`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)} mille`
    return String(n)
}
