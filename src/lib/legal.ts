/**
 * Pages légales de la plateforme KiffUp :
 * - Conditions générales d'utilisation et de vente (terms)
 * - Politique de confidentialité et de protection de la vie privée (privacy)
 * - Mentions légales (notice)
 *
 * Rédigées selon les standards juridiques et de conformité (Loi ivoirienne n° 2013-450,
 * RGPD pour les utilisateurs internationaux, protection des données personnelles,
 * encadrement sécurisé des rencontres et de l'espace Vitrine).
 */

export const LEGAL_ENTITY = {
  /** Nom de la marque / plateforme. */
  brandName: 'KiffUp',
  /** Raison sociale officielle (laisser vide si en cours d'immatriculation). */
  companyName: '',
  /** Forme juridique et capital social (ex: "SARL au capital de 1 000 000 FCFA"). */
  legalForm: '',
  /** Numéro RCCM. */
  rccm: '',
  /** Numéro de compte contribuable (NCC). */
  ncc: '',
  /** Siège social / adresse administrative. */
  address: 'Abidjan, Côte d’Ivoire',
  /** Directeur de la publication (nom et fonction). */
  publicationDirector: '',
  /** Canaux officiels de contact public et support. */
  email: 'contact@kiffup.com',
  whatsapp: '+225 05 03 75 86 56',
}

export const LEGAL_UPDATED_ON = '29 novembre 2026'

export type LegalBlock = string | { list: string[] }
export interface LegalSection {
  id: string
  title: string
  blocks: LegalBlock[]
}
export interface LegalDocument {
  title: string
  intro: string
  sections: LegalSection[]
}

const brand = () => LEGAL_ENTITY.brandName || 'KiffUp'
const name = () => LEGAL_ENTITY.companyName || `l’équipe ${brand()}`

/** Lignes "Libellé : Valeur" pour l'identité légale (les champs vides sont omis). */
const filled = (lines: [string, string][]) =>
  lines.filter(([, value]) => value !== '').map(([label, value]) => `${label} : ${value}`)

export const LEGAL_DOCUMENTS: Record<'terms' | 'privacy' | 'notice', () => LegalDocument> = {
  terms: () => ({
    title: 'Conditions générales',
    intro: `Règles d’utilisation de ${brand()} et de réservation des prestations. En accédant à la plateforme, en créant un compte ou en réservant, tu acceptes l’ensemble de ces conditions.`,
    sections: [
      {
        id: 'presentation',
        title: `${brand()}, c’est quoi ?`,
        blocks: [
          `${brand()} est une plateforme numérique innovante éditée par ${name()} (voir les mentions légales). Elle a pour vocation de valoriser et faire découvrir les lieux de détente, spas, restaurants, hébergements, activités de loisirs et événements, tout en facilitant la mise en relation et les rencontres conviviales à travers son espace interactif « Vitrine ».`,
          'La plateforme permet de visionner des présentations immersives en vidéo, d’effectuer des réservations directes sécurisées par mobile money, et d’entrer en contact avec des partenaires ou des membres dans un environnement respectueux et encadré.',
          `Les prestations physiques (hébergement, restauration, soins bien-être, détente, activités) sont délivrées sous la responsabilité exclusive des établissements partenaires. ${brand()} assure la mise en relation, la gestion technique du service et l’encaissement sécurisé des réservations.`,
        ],
      },
      {
        id: 'compte',
        title: 'Ton compte et accès aux services',
        blocks: [
          {
            list: [
              'L’accès à la consultation de certaines offres et vidéos est ouvert librement. La réservation, l’accès aux vidéos exclusives et l’usage de la messagerie nécessitent un compte utilisateur.',
              'La connexion s’effectue de manière sécurisée via ton numéro de téléphone et un code d’authentification à usage unique reçu par WhatsApp, sans mot de passe à retenir. Ne communique jamais ce code de sécurité à des tiers.',
              `L’utilisation de ${brand()}, de ses services de réservation et de son module de rencontre est strictement réservée aux personnes majeures âgées de 18 ans et plus.`,
              'Tu es personnellement responsable des activités et transactions effectuées depuis ton compte. En cas de perte ou d’usage non autorisé de ton numéro, préviens immédiatement notre support.',
            ],
          },
        ],
      },
      {
        id: 'reserver',
        title: 'Réservations et tarifs',
        blocks: [
          'Lorsque tu sélectionnes une offre (séjour, journée détente, séance de spa ou forfait événement), le détail tarifaire clair et transparent t’est présenté avant toute validation de paiement :',
          {
            list: [
              `Le montant total à régler en ligne, comprenant la réservation de la prestation et les frais de service ${brand()} ;`,
              'Pour les offres avec acompte ou déductibles, le montant déduit du prix final et le solde éventuel restant à régler directement sur place auprès de l’établissement ;',
              'Les conditions applicables, la date limite d’annulation et les modalités de remboursement.',
            ],
          },
          `Les prix sont exprimés en Francs CFA (FCFA). Les frais de service rémunèrent la mise à disposition, la sécurisation et la maintenance de la plateforme ${brand()}.`,
        ],
      },
      {
        id: 'payer',
        title: 'Paiement sécurisé',
        blocks: [
          'Les règlements s’effectuent en ligne via des solutions de paiement électronique et mobile money sécurisées et certifiées (Wave, Orange Money, MTN MoMo, Moov Money, Djamo).',
          `${brand()} ne stocke ni n’a jamais accès à ton code PIN secret ou à tes identifiants bancaires confidentiels.`,
          'Dès confirmation du paiement par l’opérateur, ta réservation est validée en temps réel. Tu reçois instantanément ton reçu, ton code de réservation unique et ton QR code sécurisé par WhatsApp et par email.',
        ],
      },
      {
        id: 'sur-place',
        title: 'Accueil et validation sur place',
        blocks: [
          'À ton arrivée chez l’établissement partenaire, présente simplement ton QR code ou ton code de réservation. L’établissement valide ta venue de manière électronique. Le solde restant éventuel est réglé sur place conformément au récapitulatif de ta réservation.',
        ],
      },
      {
        id: 'seances',
        title: 'Séances sur rendez-vous (spa, massage, bien-être)',
        blocks: [
          {
            list: [
              'Pour les séances nécessitant un créneau horaire précis, tu sélectionnes ton créneau souhaité lors de la réservation. L’établissement confirme le créneau, propose un horaire alternatif ou décline la demande.',
              'En cas d’impossibilité de convenir d’un créneau d’un commun accord dans le délai imparti, la réservation est immédiatement annulée et tu es remboursé intégralement, frais de service inclus.',
              'Tant que le créneau n’est pas confirmé par l’établissement, tu conserves la possibilité d’annuler sans frais.',
              'Une fois le créneau définitivement validé, l’acompte versé est déduit du prix de la séance.',
            ],
          },
        ],
      },
      {
        id: 'annulation',
        title: 'Annulations et remboursements',
        blocks: [
          {
            list: [
              'Séjours, journées ou forfaits événement : annulation possible dans les 48 heures suivant le paiement, sous réserve de ne pas être dans les 48 heures précédant la date ou l’heure prévue de la prestation.',
              'Séances de bien-être ou soins confirmés : annulation possible jusqu’à 24 heures avant l’heure du rendez-vous.',
              'En cas d’annulation dans les délais autorisés, le remboursement est opéré déduction faite de la pénalité contractuelle expressément affichée lors de ta commande.',
              'Au-delà des délais limites indiqués ou en cas de non-présentation sur les lieux (« no-show »), aucun remboursement ne peut être exigé.',
              `Si l’annulation est initiée par l’établissement partenaire ou par ${brand()} en cas de force majeure, le remboursement est intégral et sans retenue.`,
            ],
          },
          'Les remboursements sont crédités directement sur le compte mobile money ayant servi au paiement initial.',
        ],
      },
      {
        id: 'vitrine-rencontres',
        title: 'Espace Vitrine, Découvrir et Rencontres',
        blocks: [
          `Le fil « Découvrir » offre un accès gratuit à une sélection de contenus immersifs mettant en valeur les lieux d’exception. L’espace « Vitrine » permet aux partenaires et membres autorisés de publier de courtes vidéos et contenus thématiques (détente, ambiances, sorties, passions) pour susciter des échanges et des rencontres conviviales.`,
          'Quelques vidéos sont accessibles gratuitement chaque jour aux utilisateurs connectés. Le « Pass Vitrine » (disponible sous forme de pass journalier, hebdomadaire ou mensuel) débloque un accès complet et illimité aux contenus vidéo de la Vitrine et permet d’initier des échanges privés via la messagerie interne.',
          'Le Pass Vitrine est un service numérique à exécution instantanée ; activé immédiatement après paiement, il n’est pas remboursable et ne fait l’objet d’aucun renouvellement automatique masqué.',
        ],
      },
      {
        id: 'messagerie',
        title: 'Messagerie privée et échanges',
        blocks: [
          `La messagerie interne permet de contacter les établissements partenaires pour organiser une visite ou un séjour, ainsi que d’échanger avec d’autres membres dans le cadre de l’espace Vitrine.`,
          'Afin de préserver ta vie privée, ton numéro de téléphone personnel et tes coordonnées directes ne sont pas divulgués dans la messagerie. Les échanges doivent demeurer bienveillants, polis et respectueux.',
          `Tout message abusif ou suspect peut être signalé en un clic par son destinataire. ${brand()} met en œuvre une modération active pour garantir la sécurité et la sérénité des utilisateurs.`,
        ],
      },
      {
        id: 'regles-rencontres',
        title: 'Règles de la communauté : rencontres autorisées et cadre de sécurité',
        blocks: [
          `${brand()} encourage les rencontres saines, authentiques et enrichissantes autour des loisirs, de la gastronomie et de la détente entre adultes consentants. Cependant, pour préserver la réputation de la plateforme et la sécurité de ses membres, des règles strictes s’appliquent sans exception :`,
          {
            list: [
              'Sont strictement prohibés tout acte, toute offre ou sollicitation à caractère de prostitution, d’escorte ou de proxénétisme, ainsi que toute proposition de services sexuels rémunérés ou vénaux.',
              'Sont formellement interdits les contenus pornographiques, explicites, vulgaires, dégradants, violents ou illicites.',
              'Tolérance zéro pour le harcèlement, les menaces, l’intimidation, les propos haineux ou discriminatoires, et l’atteinte à la vie privée.',
              'Interdiction absolue de toute tentative d’escroquerie financière, de chantage, d’extorsion ou d’usurpation d’identité.',
              'Interdiction d’accès stricte à tout mineur de moins de 18 ans.',
            ],
          },
          `Tout manquement à ces règles entraîne la suppression immédiate des contenus incriminés, la suspension ou le bannissement définitif du compte sans préavis ni indemnité, et, le cas échéant, le signalement aux autorités judiciaires compétentes.`,
        ],
      },
      {
        id: 'partenaires',
        title: 'Établissements et partenaires',
        blocks: [
          {
            list: [
              `Les partenaires proposant des offres et des lieux sur ${brand()} sont des établissements réels et vérifiés (contrôle des pièces justificatives et autorisations nécessaires).`,
              'Les partenaires sont pleinement garants de la qualité, de la conformité, de la légalité et de la sécurité des prestations fournies sur place.',
              'La commission de service de la plateforme est clairement définie et intégrée lors de la publication des offres, sans ponction imprévue sur la part due au partenaire.',
              'Les fonds collectés sont sécurisés durant la période légale d’annulation, puis transférés au partenaire par virement électronique sécurisé après vérification de conformité.',
              `Les vidéos diffusées par les partenaires doivent respecter scrupuleusement la charte d’éthique et de sécurité de ${brand()}.`,
            ],
          },
        ],
      },
      {
        id: 'responsabilite',
        title: 'Disponibilité du service et responsabilités',
        blocks: [
          `${brand()} s’engage à déployer les meilleurs moyens techniques pour assurer la disponibilité continue de sa plateforme et la fiabilité des transactions. En cas d’incident sur place avec un établissement partenaire, notre service client intervient en médiateur pour trouver une solution amiable et rapide.`,
          'Des interruptions temporaires programmées peuvent intervenir pour maintenance ou mise à niveau technique afin d’optimiser la qualité et la sécurité du service.',
        ],
      },
      {
        id: 'droit',
        title: 'Droit applicable et règlement des litiges',
        blocks: [
          `Les présentes conditions sont régies par le droit en vigueur en République de Côte d’Ivoire.`,
          `En cas de contestation ou de différend, l’utilisateur est invité à contacter en priorité notre service d’assistance (${LEGAL_ENTITY.email} ou WhatsApp au ${LEGAL_ENTITY.whatsapp}) afin de privilégier une résolution amiable. À défaut d’accord amiable, les tribunaux compétents d’Abidjan seront seuls habilités à trancher le litige.`,
          'Les conditions applicables à une réservation sont celles en vigueur au moment précis de sa confirmation de paiement.',
        ],
      },
    ],
  }),

  privacy: () => ({
    title: 'Politique de confidentialité',
    intro: `Chez ${brand()}, la protection de votre vie privée et la sécurité de vos données personnelles constituent des engagements absolus. Nous appliquons une transparence totale : aucune revente de vos données, aucune publicité intrusive et un contrôle total sur vos informations personnelles.`,
    sections: [
      {
        id: 'responsable',
        title: '1. Responsable du traitement de vos données',
        blocks: [
          `Le traitement de vos données à caractère personnel est opéré sous la responsabilité de ${name()} (voir nos mentions légales).`,
          `Nous nous conformons rigoureusement aux dispositions de la loi ivoirienne n° 2013-450 du 19 juin 2013 relative à la protection des données à caractère personnel, ainsi qu’aux normes internationales de référence (notamment les principes généraux du RGPD pour les utilisateurs et résidents internationaux).`,
        ],
      },
      {
        id: 'mission-vitrine',
        title: '2. Notre plateforme et le module Vitrine & Rencontres',
        blocks: [
          `${brand()} est une plateforme dédiée à la mise en valeur des lieux de détente, spas, restaurants, loisirs et hébergements d’exception. Afin de créer du lien et de favoriser des moments de partage, la plateforme intègre également une fonctionnalité interactive intitulée « Vitrine ».`,
          'L’espace Vitrine permet à des partenaires et à des membres de partager de courtes vidéos et de faire connaissance dans le cadre de rencontres amicales, conviviales ou amoureuses. Nous avons conçu cette expérience en plaçant la discrétion, le consentement et la sécurité de chaque utilisateur au cœur de nos protocoles techniques.',
        ],
      },
      {
        id: 'collecte',
        title: '3. Les données personnelles collectées',
        blocks: [
          'Nous collectons uniquement les données strictement nécessaires au bon fonctionnement de nos services :',
          {
            list: [
              'Données d’identification et de compte : numéro de téléphone (utilisé pour l’authentification sécurisée sans mot de passe), nom ou pseudonyme choisi, adresse email (facultative ou renseignée pour la réception des confirmations).',
              'Données relatives aux réservations : prestations sélectionnées, dates, créneaux horaires, historique des réservations, statuts de validation et QR codes d’accès.',
              'Données financières de transaction : montants réglés, date, statut et référence de paiement. À aucun moment votre code secret mobile money, votre code confidentiel ou vos identifiants bancaires ne transitent ni ne sont conservés sur nos systèmes.',
              'Données de profil et de l’espace Vitrine : pseudonyme public, photo ou miniature de profil, vidéos publiées de plein gré, centres d’intérêt ou brève description, interactions publiques ou privées (vues, mentions j’aime, favoris).',
              'Données de messagerie privée : messages textuels et pièces jointes échangés avec les établissements ou entre utilisateurs. Votre numéro de téléphone personnel et vos coordonnées de contact direct restent toujours masqués et ne sont jamais communiqués aux tiers dans la messagerie.',
              'Données techniques de sécurité : adresse IP abrégée, type de navigateur/appareil et journaux techniques d’accès indispensables pour garantir la sécurité du service et prévenir les fraudes.',
              'Données partenaires : pour les professionnels proposant des prestations, documents légaux d’immatriculation, pièce d’identité du représentant légal et coordonnées professionnelles nécessaires à la validation administrative et aux versements.',
            ],
          },
        ],
      },
      {
        id: 'usages',
        title: '4. Pourquoi nous traitons vos données (Finalités)',
        blocks: [
          'Le traitement de vos données répond à des finalités légitimes, explicites et déterminées :',
          {
            list: [
              'Gestion des réservations : enregistrement des commandes, émission des QR codes d’accueil, confirmations instantanées et gestion des éventuelles annulations ou remboursements.',
              'Authentification et communications de service : transmission des codes de connexion à usage unique et notifications essentielles de réservation via messagerie sécurisée (WhatsApp/email).',
              'Fonctionnement de l’espace Vitrine et des rencontres : mise en avant des contenus vidéo, découverte de profils compatibles et mise en relation directe dans le respect de vos préférences de confidentialité.',
              'Sécurité, modération et protection de la communauté : prévention de la fraude, détection des comportements malveillants, traitement des signalements d’abus et respect de la charte de bienséance.',
              'Statistiques agrégées d’audience : fourniture aux partenaires d’indicateurs anonymisés sur la popularité de leurs vidéos (nombre de vues, interactions), sans jamais divulguer l’identité nominative des membres.',
              'Respect des obligations légales et comptables : archivage des justificatifs de transaction conformément à la législation financière en vigueur.',
            ],
          },
        ],
      },
      {
        id: 'rencontres-regles',
        title: '5. Encadrement des rencontres, discrétion et sécurité',
        blocks: [
          `Sur ${brand()}, les rencontres entre adultes consentants (18 ans et plus) sont pleinement autorisées et valorisées, dès lors qu’elles s’inscrivent dans un cadre respectueux, bienveillant et sécurisé.`,
          'Pour protéger votre vie privée et vous offrir une expérience sereine, nous appliquons les règles fondamentales suivantes :',
          {
            list: [
              'Préservation de l’anonymat : votre numéro de téléphone personnel, votre adresse et vos coordonnées privées ne sont jamais affichés publiquement ni partagés dans l’espace Vitrine ou le chat.',
              'Maîtrise de vos échanges : vous décidez librement avec qui engager la conversation et ce que vous souhaitez dévoiler de votre personne.',
              'Tolérance zéro pour les dérives : sont strictement interdits et sanctionnés tout contenu ou échange lié à la prostitution, au proxénétisme, aux services sexuels rémunérés, à la pédopornographie, au harcèlement, au chantage, aux escroqueries financières ou aux discours de haine.',
              'Outils d’autodéfense et de signalement : chaque utilisateur dispose d’un bouton de signalement accessible sur chaque vidéo, profil ou message, ainsi que d’une option de blocage immédiat des correspondants indésirables.',
              'Modération réactive : les équipes de modération examinent avec diligence tout signalement afin de neutraliser rapidement les profils suspects et préserver un climat de confiance.',
            ],
          },
        ],
      },
      {
        id: 'partage',
        title: '6. Partage et destinataires de vos données',
        blocks: [
          `Vos données personnelles sont strictement confidentielles. ${brand()} ne vend, ne loue et ne commercialise aucune de vos informations personnelles.`,
          'Vos données ne sont transmises qu’aux tiers de confiance strictement indispensables à l’exécution du service :',
          {
            list: [
              'Les établissements partenaires auprès desquels vous réservez : uniquement les informations nécessaires à votre prise en charge sur place (nom/pseudo, code de réservation et détails de la prestation réservée).',
              'Nos prestataires de services de paiement agréés : organismes financiers certifiés garantissant l’exécution chiffrée et sécurisée des règlements en ligne et des remboursements par mobile money.',
              'Nos prestataires d’infrastructures numériques sécurisées : partenaires d’hébergement cloud sécurisé et fournisseurs de passerelles de télécommunication pour l’envoi de vos codes de connexion OTP et notifications.',
              'Les autorités administratives ou judiciaires compétentes : exclusivement sur réquisition légale formelle ou obligation réglementaire impérative.',
            ],
          },
          'Tous nos sous-traitants techniques sont tenus par des accords de confidentialité rigoureux et appliquent des normes de sécurité élevées pour préserver l’intégrité de vos données.',
        ],
      },
      {
        id: 'conservation',
        title: '7. Durée de conservation des données',
        blocks: [
          'Nous ne conservons vos données que pour la durée strictement nécessaire aux finalités pour lesquelles elles ont été collectées :',
          {
            list: [
              'Données de votre compte utilisateur : conservées pendant toute la durée d’activité de votre compte. Vous pouvez en demander la clôture et la suppression à tout moment.',
              'Données relatives aux réservations et transactions financières : archivées pendant 10 ans afin de respecter les obligations légales et comptables en vigueur.',
              'Codes temporaires de connexion : détruits automatiquement après un délai de 10 minutes suivant leur émission.',
              'Messages privés et vidéos publiées sur la Vitrine : conservés durant l’utilisation active du service, avec faculté pour l’utilisateur de supprimer ses contenus à son gré.',
              'Journaux de sécurité et d’accès technique : conservés pour une durée n’excédant pas 12 mois, puis effacés ou anonymisés de façon irréversible.',
            ],
          },
        ],
      },
      {
        id: 'droits',
        title: '8. Vos droits et leur exercice',
        blocks: [
          'Conformément aux lois applicables sur la protection des données personnelles, vous disposez des droits suivants concernant vos données :',
          {
            list: [
              'Droit d’accès et de consultation : obtenir la confirmation que des données vous concernant sont traitées et en recevoir une copie claire.',
              'Droit de rectification : faire corriger ou mettre à jour des données inexactes ou incomplètes.',
              'Droit à l’effacement (« droit à l’oubli ») : solliciter la suppression intégrale de votre compte et de vos données personnelles, sous réserve des délais légaux de conservation comptable imposés par la loi.',
              'Droit à la limitation et d’opposition : vous opposer à certains traitements ou demander la limitation temporaire de leur utilisation.',
              'Droit à la portabilité : recevoir les données fournies dans un format numérique standard et structuré.',
            ],
          },
          `Pour exercer l’un de ces droits, contactez simplement notre délégué à la protection des données par email à ${LEGAL_ENTITY.email} ou via WhatsApp au ${LEGAL_ENTITY.whatsapp}. Une réponse vous sera apportée dans un délai maximum de 30 jours ouvrés.`,
          'En cas de contestation non résolue, vous disposez également du droit de saisir l’ARTCI (Autorité de Régulation des Télécommunications/TIC de Côte d’Ivoire) ou l’autorité de protection des données compétente dans votre pays de résidence (telle que la CNIL pour la France).',
        ],
      },
      {
        id: 'securite',
        title: '9. Sécurité et intégrité de vos données',
        blocks: [
          'Nous appliquons des mesures de sécurité techniques et organisationnelles de premier ordre afin de prémunir vos données contre tout accès non autorisé, altération, divulgation ou destruction :',
          {
            list: [
              'Chiffrement de bout en bout de toutes les communications web via le protocole HTTPS / TLS de dernière génération ;',
              'Authentification sans mot de passe via jetons OTP temporaires, réduisant à néant les risques de vol de mot de passe ;',
              'Cloisonnement strict des environnements de données, avec politique d’accès restreint réservée aux seuls personnels autorisés sous engagement de confidentialité ;',
              'Surveillance continue et audits réguliers pour parer aux vulnérabilités et prévenir les cybermenaces.',
            ],
          },
        ],
      },
      {
        id: 'mineurs',
        title: '10. Protection des mineurs',
        blocks: [
          `${brand()} est un service strictement réservé aux personnes majeures (18 ans révolus). Nous ne collectons sciemment aucune donnée relative à des personnes mineures. Tout compte identifié comme appartenant à un mineur fait l’objet d’une suppression immédiate et définitive.`,
        ],
      },
      {
        id: 'cookies',
        title: '11. Cookies et technologies de navigation',
        blocks: [
          `${brand()} applique une politique respectueuse et épurée concernant les traceurs. Nous utilisons exclusivement des cookies et identifiants techniques indispensables au fonctionnement du service (maintien de votre session connectée et sécurité des requêtes).`,
          'Nous n’utilisons aucun cookie de ciblage publicitaire ni aucun traceur intrusif de revente d’audience.',
        ],
      },
      {
        id: 'modifications',
        title: '12. Évolution de la politique de confidentialité',
        blocks: [
          `Nous pouvons adapter la présente politique de confidentialité afin de refléter les évolutions légales ou techniques de nos services. La date de dernière mise à jour est mentionnée en en-tête de ce document. En continuant à utiliser ${brand()} après toute modification, vous acceptez les termes révisés.`,
        ],
      },
    ],
  }),

  notice: () => ({
    title: 'Mentions légales',
    intro: `Informations légales relatives à l’édition et à l’exploitation de la plateforme ${brand()}.`,
    sections: [
      {
        id: 'editeur',
        title: 'Éditeur de la plateforme',
        blocks: [
          `${brand()} est une plateforme numérique de valorisation touristique, de détente (hébergements, spas, restauration, loisirs) et de mise en relation interactive basée à Abidjan, Côte d’Ivoire.`,
          ...(() => {
            const lines = filled([
              ['Dénomination sociale', LEGAL_ENTITY.companyName],
              ['Forme juridique et capital', LEGAL_ENTITY.legalForm],
              ['Immatriculation RCCM', LEGAL_ENTITY.rccm],
              ['Compte Contribuable (NCC)', LEGAL_ENTITY.ncc],
              ['Adresse du siège', LEGAL_ENTITY.address],
              ['Direction de la publication', LEGAL_ENTITY.publicationDirector],
            ])
            return lines.length ? [{ list: lines }] : []
          })(),
        ],
      },
      {
        id: 'contact',
        title: 'Contact officiel',
        blocks: [
          {
            list: filled([
              ['Courrier électronique', LEGAL_ENTITY.email],
              ['Assistance officielle WhatsApp', LEGAL_ENTITY.whatsapp],
            ]),
          },
        ],
      },
      {
        id: 'hebergeur',
        title: 'Hébergement et infrastructure technique',
        blocks: [
          'La plateforme, ses bases de données et ses composants applicatifs sont hébergés sur des infrastructures cloud sécurisées de haute disponibilité, administrées selon les standards internationaux de sécurité et de continuité de service.',
        ],
      },
      {
        id: 'propriete',
        title: 'Propriété intellectuelle et licence d’utilisation',
        blocks: [
          `L’ensemble des éléments composant ${brand()} (architecture logicielle, charte graphique, logos, marques, textes et interfaces) est protégé par les lois relatives à la propriété intellectuelle. Toute reproduction ou exploitation non autorisée est strictement interdite.`,
          'Les vidéos, photographies et descriptifs diffusés par les établissements partenaires et créateurs demeurent leur propriété respective, ceux-ci concédant à la plateforme une licence d’affichage et de diffusion pour l’exploitation normale du service.',
        ],
      },
    ],
  }),
}
