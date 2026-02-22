/**
 * Local RAG (Retrieval-Augmented Generation) service
 * Uses a keyword-based search over a Moroccan legal knowledge base.
 * No external vector DB required.
 */

export interface LegalChunk {
    id: string
    title: string
    source: string
    article?: string
    content: string
    keywords: string[]
}

// ─── Moroccan Legal Knowledge Base ───────────────────────────────────────────

const KNOWLEDGE_BASE: LegalChunk[] = [
    // ── Code du travail ──────────────────────────────────────────────────────
    {
        id: 'cdt-1',
        title: 'Code du travail – Contrat de travail',
        source: 'Code du travail marocain (Loi n° 65-99)',
        article: 'Art. 16-20',
        keywords: ['contrat', 'travail', 'emploi', 'embauche', 'salarié', 'employeur', 'CDI', 'CDD'],
        content: `Le contrat de travail peut être conclu pour une durée indéterminée (CDI) ou une durée déterminée (CDD). Le CDD est autorisé dans des cas limitatifs : remplacement d'un salarié, accroissement temporaire d'activité, emplois saisonniers. La durée maximale du CDD est de 1 an renouvelable une seule fois; au-delà, il est réputé CDI. Tout licenciement d'un salarié en CDI doit être justifié par un motif valable (Art. 35). Le préavis est de 8 jours pour moins d'1 an d'ancienneté, 1 mois pour 1-5 ans, 2 mois au-delà.`,
    },
    {
        id: 'cdt-2',
        title: 'Code du travail – Salaire minimum (SMIG/SMAG)',
        source: 'Code du travail marocain (Loi n° 65-99)',
        article: 'Art. 356-374',
        keywords: ['salaire', 'SMIG', 'SMAG', 'minimum', 'paie', 'rémunération', 'salaire minimum'],
        content: `Le SMIG (secteur non-agricole) est fixé par décret et révisé périodiquement. En 2024, il est de 17,10 DH/heure (environ 2 968 DH/mois pour 191h). Le SMAG (secteur agricole) est de 88,27 DH/jour. Tout employeur qui verse un salaire inférieur au SMIG est passible d'amende. Le salaire doit être payé au moins une fois par mois pour les salariés permanents, et deux fois par mois pour les journaliers (Art. 368).`,
    },
    {
        id: 'cdt-3',
        title: 'Code du travail – Congés annuels et repos',
        source: 'Code du travail marocain (Loi n° 65-99)',
        article: 'Art. 231-262',
        keywords: ['congé', 'vacances', 'repos', 'annuel', 'congés payés', 'ferie', 'férié'],
        content: `Tout salarié a droit à un congé annuel payé de 1,5 jours ouvrables par mois de service, soit 18 jours pour 12 mois. Ce droit est porté à 2 jours par mois (24 jours/an) pour les salariés de moins de 18 ans. Des jours supplémentaires sont accordés en fonction de l'ancienneté: 1 jour après 5 ans, 2 jours après 10 ans, 3 jours après 15 ans, 4 jours après 20 ans. Les jours fériés légaux au Maroc sont au nombre de 13 jours.`,
    },
    {
        id: 'cdt-4',
        title: 'Code du travail – Licenciement et indemnités',
        source: 'Code du travail marocain (Loi n° 65-99)',
        article: 'Art. 35-63',
        keywords: ['licenciement', 'indemnité', 'licencier', 'renvoi', 'rupture', 'fin de contrat', 'faute grave'],
        content: `En cas de licenciement abusif (sans motif valable), le salarié a droit à: indemnité de licenciement (1,5 mois de salaire par année d'ancienneté jusqu'à 5 ans, puis 2 mois jusqu'à 10 ans, 2,5 mois de 10 à 15 ans, 3 mois au-delà), dommages et intérêts (1 mois de salaire par année d'ancienneté, max 36 mois). La faute grave (vol, violence, divulgation de secrets) exonère l'employeur de l'indemnité de licenciement. Le salarié licencié a droit à un certificat de travail.`,
    },
    {
        id: 'cdt-5',
        title: 'Code du travail – Durée du travail et heures supplémentaires',
        source: 'Code du travail marocain (Loi n° 65-99)',
        article: 'Art. 184-200',
        keywords: ['heures supplémentaires', 'durée travail', 'temps de travail', '44 heures', 'overtime'],
        content: `La durée normale de travail est de 44 heures par semaine (2 288 heures par an) dans les secteurs non-agricoles. Les heures supplémentaires sont majorées de 25% les jours ouvrables (diurnes), 50% les jours ouvrables (nocturnes), 50% les jours de repos hebdomadaire (diurnes), 100% les jours de repos hebdomadaire (nocturnes). L'employeur doit obtenir l'autorisation de l'inspecteur du travail pour les heures supplémentaires dépassant 80 heures/trimestre.`,
    },
    // ── Droit commercial ─────────────────────────────────────────────────────
    {
        id: 'cc-1',
        title: 'Code de commerce – Création d\'entreprise et registre du commerce',
        source: 'Code de commerce marocain (Loi n° 15-95)',
        article: 'Art. 1-50',
        keywords: ['entreprise', 'création', 'registre', 'commerce', 'RC', 'immatriculation', 'commerçant', 'société'],
        content: `Toute personne physique ou morale exerçant une activité commerciale doit s'immatriculer au Registre du Commerce (RC) dans les 3 mois du début d'activité. Le dossier comprend: formulaire M0, copie CIN, certificat négatif (disponible en ligne sur portail OMPIC), bail commercial ou attestation de domiciliation, statuts (pour les sociétés). Le délai de traitement est d'environ 2-3 jours ouvrables. L'absence d'immatriculation constitue une infraction passible d'amende.`,
    },
    {
        id: 'cc-2',
        title: 'Code de commerce – SARL (Société à Responsabilité Limitée)',
        source: 'Code de commerce marocain (Loi n° 5-96)',
        article: 'Art. 44-111',
        keywords: ['SARL', 'société', 'responsabilité', 'limitée', 'capital', 'associés', 'gérant'],
        content: `La SARL est la forme juridique la plus répandue au Maroc. Capital minimum: 1 DH (abaissé depuis 2013). Nombre d'associés: 1 à 50. Responsabilité limitée aux apports. Le gérant est nommé dans les statuts ou par AGO. Les décisions ordinaires requièrent la majorité des parts; les décisions extraordinaires (modification des statuts) requièrent les 3/4 des parts. Les comptes doivent être approuvés dans les 6 mois suivant la clôture de l'exercice.`,
    },
    {
        id: 'cc-3',
        title: 'Code de commerce – Faillite et procédures collectives',
        source: 'Code de commerce marocain (Loi n° 15-95)',
        article: 'Art. 546-735',
        keywords: ['faillite', 'insolvabilité', 'liquidation', 'redressement judiciaire', 'cessation de paiement', 'dettes'],
        content: `Lorsqu'une entreprise est en état de cessation des paiements, le dirigeant doit déclarer cette situation au tribunal de commerce dans les 15 jours. Le tribunal peut prononcer soit: une procédure de sauvegarde (entreprise non encore en cessation), un redressement judiciaire (maintien de l'activité avec plan d'apurement), ou une liquidation judiciaire (vente des actifs). Le dirigeant fautif peut être condamné à l'interdiction de gérer ou à la banqueroute.`,
    },
    // ── Droit de la famille (Moudawwana) ─────────────────────────────────────
    {
        id: 'moud-1',
        title: 'Moudawwana – Mariage',
        source: 'Code de la famille (Moudawwana) – Dahir n° 1-04-22',
        article: 'Art. 4-12',
        keywords: ['mariage', 'nikah', 'union', 'époux', 'épouse', 'contrat mariage', 'dot', 'mahr', 'wali'],
        content: `L'âge légal du mariage est de 18 ans pour les deux époux. Le juge peut autoriser le mariage avant cet âge par décision motivée. Le mariage nécessite: le consentement des deux époux, le wali (tuteur matrimonial) pour la femme qui le souhaite, deux témoins musulmans, la dot (sadaq) dont le montant est librement fixé. Le mariage polygame requiert l'autorisation préalable du juge qui vérifie la capacité à l'équité entre épouses et informe la première épouse.`,
    },
    {
        id: 'moud-2',
        title: 'Moudawwana – Divorce',
        source: 'Code de la famille (Moudawwana) – Dahir n° 1-04-22',
        article: 'Art. 78-120',
        keywords: ['divorce', 'répudiation', 'khul\'a', 'séparation', 'talaq', 'pension', 'garde', 'enfants après divorce'],
        content: `Il existe plusieurs formes de divorce: divorce par consentement mutuel, divorce pour discorde (shiqaq), divorce pour préjudice, divorce judiciaire. La répudiation (talaq) est soumise à autorisation judiciaire. En cas de divorce, la mère a droit à la garde des enfants (hadana) jusqu'à 7 ans pour un garçon et jusqu'au mariage pour une fille, sauf si l'intérêt de l'enfant exige autre chose. La pension alimentaire incombe au père. L'épouse divorcée a droit à: pension provisoire (nafaqa), dot différée, don de consolation (mut'a).`,
    },
    {
        id: 'moud-3',
        title: 'Moudawwana – Héritage et succession',
        source: 'Code de la famille (Moudawwana) – Dahir n° 1-04-22 & Dahir des obligations',
        article: 'Art. 329-393',
        keywords: ['héritage', 'succession', 'patrimoine', 'héritiers', 'testament', 'wasiya', 'partage', 'legs'],
        content: `La succession au Maroc est régie par le droit islamique (fiqh malékite). Les héritiers asabat (agnats) et héritiers à parts fixes (ashabul-furud) se partagent la succession. Le conjoint survivant hérite: épouse 1/4 (sans enfants) ou 1/8 (avec enfants); époux 1/2 (sans enfants) ou 1/4 (avec enfants). Les fils héritent le double des filles. Les non-musulmans et meurtriers sont exclus de la succession. Le testament (wasiya) est limité au tiers de la succession et ne peut bénéficier à un héritier légal.`,
    },
    // ── Droit immobilier ─────────────────────────────────────────────────────
    {
        id: 'immo-1',
        title: 'Droit immobilier – Bail et location',
        source: 'Loi n° 67-12 relative aux baux d\'habitation',
        article: 'Art. 1-80',
        keywords: ['loyer', 'bail', 'location', 'locataire', 'propriétaire', 'expulsion', 'loyer impayé', 'caution', 'appartement'],
        content: `Le bail d'habitation est soumis à la loi 67-12. Le contrat de bail doit être établi par écrit et enregistré. La révision du loyer ne peut intervenir qu'après 3 ans et est limitée à 8% au maximum du loyer en cours. L'expulsion d'un locataire ne peut se faire que par voie judiciaire, même en cas de loyers impayés. Le bailleur doit donner un préavis de 3 mois avant de ne pas renouveler le bail. La caution locative ne peut excéder 2 mois de loyer.`,
    },
    {
        id: 'immo-2',
        title: 'Droit immobilier – Achat et vente immobilière',
        source: 'Dahir des obligations et contrats (DOC) & Loi sur la vente en l\'état futur d\'achèvement',
        article: 'Art. 618-692 DOC',
        keywords: ['achat', 'vente', 'immobilier', 'appartement', 'terrain', 'titre foncier', 'TF', 'notaire', 'promesse de vente', 'VEFA'],
        content: `La vente immobilière au Maroc doit être réalisée devant notaire pour les biens titrés (ayant un titre foncier). Le compromis de vente (avant-contrat) engage les deux parties. En cas de désistement de l'acheteur, il perd les arrhes; en cas de désistement du vendeur, il restitue le double des arrhes. Les droits d'enregistrement sont de 4% pour les habitations principales et 6% pour les autres. La VEFA (vente sur plan) est encadrée par la loi 44-00 qui protège l'acheteur (dépôt des fonds chez notaire).`,
    },
    // ── Droit pénal ──────────────────────────────────────────────────────────
    {
        id: 'pen-1',
        title: 'Code pénal – Infractions et peines',
        source: 'Code pénal marocain (Dahir n° 1-59-413)',
        article: 'Art. 1-140',
        keywords: ['infraction', 'peine', 'crime', 'délit', 'contravention', 'prison', 'amende', 'garde à vue'],
        content: `Le Code pénal marocain distingue trois catégories d'infractions: crimes (peine > 5 ans), délits (peine de 2 mois à 5 ans ou amende > 1 200 DH), contraventions (peine < 2 mois ou amende < 1 200 DH). La garde à vue ne peut excéder 48 heures, renouvelable une fois sur autorisation du parquet (96h maximum pour les infractions ordinaires, plus longue pour terrorisme). Tout gardé à vue a le droit d'informer sa famille et d'être examiné par un médecin.`,
    },
    {
        id: 'pen-2',
        title: 'Code pénal – Chèques sans provision',
        source: 'Code de commerce & Code pénal marocain',
        article: 'Art. 316-326 Code de commerce',
        keywords: ['chèque', 'sans provision', 'chèque impayé', 'chèque en bois', 'provision', 'banque'],
        content: `L'émission d'un chèque sans provision est une infraction pénale au Maroc. Le contrevenant risque: emprisonnement de 1 à 5 ans, amende de 2 000 à 10 000 DH, interdiction d'émettre des chèques pendant 10 ans. La victime peut poursuivre la régularisation amiable dans un délai de 30 jours. En cas de régularisation (paiement du montant du chèque + frais), le procureur peut classer l'affaire. La banque doit aviser le titulaire du compte du rejet avant le protêt.`,
    },
    // ── Droit administratif ──────────────────────────────────────────────────
    {
        id: 'adm-1',
        title: 'Droit administratif – Recours contre l\'administration',
        source: 'Loi n° 41-90 instituant les tribunaux administratifs',
        article: 'Art. 1-30',
        keywords: ['recours', 'administration', 'tribunal administratif', 'décision administrative', 'État', 'commune', 'refus', 'permis'],
        content: `Tout citoyen peut contester une décision administrative (refus de permis, licenciement d'un fonctionnaire, expropriation, etc.) devant le tribunal administratif. Le délai de recours est de 60 jours à compter de la notification de la décision. En cas de silence de l'administration pendant 60 jours, le silence vaut décision de refus implicite. Le recours doit être précédé d'un recours gracieux (lettre à l'autorité) ou hiérarchique. L'aide juridictionnelle est disponible pour les personnes à faibles revenus.`,
    },
    {
        id: 'adm-2',
        title: 'Droit administratif – Expropriation pour utilité publique',
        source: 'Loi n° 7-81 relative à l\'expropriation pour cause d\'utilité publique',
        article: 'Art. 1-50',
        keywords: ['expropriation', 'utilité publique', 'indemnisation', 'bien exproprié', 'terrain exproprié'],
        content: `L'expropriation pour utilité publique est possible au Maroc par voie de décret. La procédure comprend: déclaration d'utilité publique par décret, enquête publique (30 jours), déclaration d'expropriation, prise de possession amiable ou judiciaire. L'exproprié a droit à une indemnisation juste et préalable couvrant le préjudice direct, matériel et certain. S'il refuse l'offre d'indemnisation, le tribunal fixe la valeur vénale du bien. Le recours en indemnisation se prescrit par 2 ans.`,
    },
    // ── Droit de la consommation ─────────────────────────────────────────────
    {
        id: 'conso-1',
        title: 'Droit de la consommation – Protection du consommateur',
        source: 'Loi n° 31-08 édictant des mesures de protection du consommateur',
        article: 'Art. 1-206',
        keywords: ['consommateur', 'garantie', 'produit défectueux', 'remboursement', 'rétractation', 'arnaques', 'tromperie', 'publicité mensongère'],
        content: `La loi 31-08 protège les consommateurs contre les pratiques déloyales. Le consommateur a: droit à l'information précontractuelle, droit de rétractation de 7 jours pour les ventes à distance (e-commerce) et hors établissements, droit à la garantie légale (vices cachés: 1 an; conformité: 2 ans pour les meubles). Les clauses abusives dans les contrats d'adhésion sont réputées non-écrites. La publicité mensongère ou trompeuse est passible d'emprisonnement de 1 à 6 mois et d'amende de 10 000 à 500 000 DH.`,
    },
    // ── CNSS et sécurité sociale ─────────────────────────────────────────────
    {
        id: 'cnss-1',
        title: 'CNSS – Cotisations et droits des salariés',
        source: 'Dahir portant loi n° 1-72-184 relatif au régime de sécurité sociale (CNSS)',
        article: 'Circulaires CNSS 2024',
        keywords: ['CNSS', 'sécurité sociale', 'cotisation', 'AMO', 'retraite', 'maladie', 'maternité', 'accident travail', 'allocation familiale'],
        content: `Tout employeur privé est tenu d'affilier ses salariés à la CNSS. Le taux de cotisation global est d'environ 26,96% du salaire brut plafonné (part patronale ~21,09%, part salariale ~5,87%). Les prestations couvertes incluent: allocations familiales (300 DH/enfant/mois jusqu'à 6 enfants), indemnités journalières maladie (66,67% du salaire après 54 jours de carence), pension de retraite (après 3 240 jours cotisés, à 60 ans), AMO (assurance maladie obligatoire) couvrant 70-90% des soins.`,
    },
    // ── Droit numérique ──────────────────────────────────────────────────────
    {
        id: 'num-1',
        title: 'Droit numérique – Protection des données personnelles',
        source: 'Loi n° 09-08 relative à la protection des personnes physiques à l\'égard du traitement des données à caractère personnel',
        article: 'Art. 1-70',
        keywords: ['données personnelles', 'vie privée', 'CNDP', 'traitement données', 'consentement', 'RGPD', 'protection données'],
        content: `La loi 09-08 régit la protection des données personnelles au Maroc. Tout traitement de données à caractère personnel doit être déclaré à la CNDP (Commission Nationale de contrôle de la protection des Données à caractère Personnel). Les principes fondamentaux: consentement de la personne concernée, finalité déterminée et légitime, proportionnalité des données collectées, droit d'accès et de rectification. Les violations sont passibles d'amendes de 10 000 à 300 000 DH et d'emprisonnement de 6 mois à 2 ans.`,
    },
    // ── Accidents de la circulation ──────────────────────────────────────────
    {
        id: 'acc-1',
        title: 'Code de la route – Accidents et responsabilité',
        source: 'Loi n° 52-05 portant Code de la route',
        article: 'Art. 1-20 & Dahir 1-84-177',
        keywords: ['accident', 'voiture', 'circulation', 'assurance', 'indemnisation accident', 'responsabilité civile', 'blessé', 'dommages corporels'],
        content: `En cas d'accident de la circulation au Maroc, le conducteur responsable (ou son assurance RC) doit indemniser les victimes. L'assurance RC automobile est obligatoire. La victime doit déclarer le sinistre à l'assureur dans les 5 jours. Le Fonds de Garantie des Accidents de la Circulation (FGAC) intervient lorsque le responsable est non identifié ou non assuré. L'indemnisation couvre: dommages corporels (barème officiel), préjudice moral, incapacité temporaire/permanente, décès. Le délai de prescription est de 5 ans pour les dommages corporels.`,
    },
]

// ─── Retrieval Function ───────────────────────────────────────────────────────

/**
 * Retrieve the most relevant legal chunks for a given query using keyword matching.
 * Returns a formatted context string ready for injection into the LLM prompt.
 */
export function retrieveLegalContext(query: string, topK = 3): string {
    const normalised = query
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    
    const tokens = normalised.split(/\s+/).filter((t) => t.length > 2)

    const scored = KNOWLEDGE_BASE.map((chunk) => {
        const haystack = [
            chunk.title, chunk.content, chunk.keywords.join(' '),
        ]
            .join(' ')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')

        let score = 0
        for (const token of tokens) {
            // Exact keyword match gets higher score
            if (chunk.keywords.some((k) => k.toLowerCase().includes(token))) {
                score += 3
            }
            // Title match
            const titleNorm = chunk.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            if (titleNorm.includes(token)) score += 2
            // Content match
            const count = (haystack.match(new RegExp(token, 'g')) || []).length
            score += count * 0.5
        }
        return { chunk, score }
    })

    const top = scored
        .filter((s) => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, topK)

    if (top.length === 0) return ''

    return top
        .map(
            ({ chunk }) =>
                `## ${chunk.title}\n**Source:** ${chunk.source}${chunk.article ? ` | **${chunk.article}**` : ''}\n\n${chunk.content}`,
        )
        .join('\n\n---\n\n')
}

export const RAG_ENABLED = true
