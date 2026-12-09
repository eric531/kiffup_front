/**
 * Pages légales de la plateforme KiffUp :
 * - Conditions générales d'utilisation et de vente (terms)
 * - Politique de confidentialité et de protection de la vie privée (privacy)
 * - Mentions légales (notice)
 *
 * KiffUp met en valeur des lieux (hôtels, résidences, spas, maquis, salles de jeux, plages…) et
 * leurs services. Ce n'est pas une plateforme de rencontres ni de services personnels : la
 * prostitution, le proxénétisme, l'escort, toute sollicitation sexuelle et les contenus sexuels sont
 * interdits (RG38). La société est établie en Roumanie : RGPD et loi roumaine n° 190/2018, plus la
 * loi ivoirienne n° 2013-450 pour les utilisateurs en Côte d'Ivoire.
 * Les clients sont tutoyés dans les conditions générales ; la politique de confidentialité, qui
 * s'adresse aussi aux partenaires, vouvoie.
 */

export const LEGAL_ENTITY = {
  /** Nom de la marque / plateforme. */
  brandName: 'KiffUp',
  /** Raison sociale officielle (laisser vide si en cours d'immatriculation). */
  companyName: '',
  /** Forme juridique et capital social (ex: "SARL au capital de 1 000 000 FCFA"). */
  legalForm: '',
  /** Numéro d'ordre au Registre du commerce roumain (ONRC), ex. "J40/1234/2026". */
  tradeRegister: '',
  /** Code d'identification fiscale (CUI / CIF), ex. "RO12345678". */
  taxId: '',
  /** Pays d'établissement. */
  country: 'Roumanie',
  /** Siège social / adresse administrative. */
  address: '',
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
          `${brand()} est une plateforme éditée par ${name()} (voir les mentions légales) qui met en valeur des lieux et les services qui s’y rattachent : hôtels, résidences, spas, maquis, restaurants, salles de jeux, plages, espaces d’événements.`,
          'Tu y découvres ces lieux en courtes vidéos, tu réserves chez les établissements réservables et tu peux écrire à un établissement pour te renseigner sur son lieu et ses services.',
          `${brand()} n’est pas une plateforme de rencontres ni de services personnels. Les prestations (hébergement, restauration, bien-être, loisirs) sont fournies sous la seule responsabilité des établissements partenaires. ${brand()} n’est pas partie au contrat de prestation : elle assure la mise en relation, le fonctionnement technique du service, ainsi que l’encaissement et le remboursement des réservations selon les présentes conditions.`,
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
              `L’utilisation de ${brand()} est réservée aux personnes majeures, âgées de 18 ans et plus.`,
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
        id: 'vitrine',
        title: 'Découvrir, Vitrine et Pass Vitrine',
        blocks: [
          'Le fil « Découvrir » est gratuit. L’espace « Vitrine » regroupe les courtes vidéos (environ 30 secondes) d’établissements « Vitrine », qui présentent leur lieu sans réservation en ligne. Seuls les établissements partenaires publient des vidéos.',
          'Connecté, tu regardes gratuitement quelques vidéos Vitrine chaque jour. Le « Pass Vitrine » (24 heures, 7 jours ou 30 jours) ouvre toutes les vidéos Vitrine et permet d’écrire à ces établissements pendant sa durée.',
          'Le Pass Vitrine est un service numérique à exécution instantanée ; activé immédiatement après paiement, il n’est pas remboursable et ne fait l’objet d’aucun renouvellement automatique masqué.',
        ],
      },
      {
        id: 'messagerie',
        title: 'Messagerie privée et échanges',
        blocks: [
          'La messagerie sert à te renseigner auprès d’un établissement sur son lieu et ses services (bien-être, gastronomie, loisirs, hébergement). Elle ne permet pas d’échanger entre clients.',
          'Ton numéro de téléphone n’est pas montré à l’établissement dans la messagerie. Les échanges restent courtois et en lien avec le lieu et ses services.',
          `Tout message abusif ou suspect peut être signalé en un clic par son destinataire. ${brand()} met en œuvre une modération active pour garantir la sécurité et la sérénité des utilisateurs.`,
        ],
      },
      {
        id: 'contenus',
        title: 'Contenus et comportements interdits',
        blocks: [
          'Sont strictement interdits sur la plateforme (vidéos, descriptions, photos, messages, noms) :',
          {
            list: [
              'tout contenu à caractère sexuel, pornographique ou suggestif, et toute sollicitation sexuelle ;',
              'toute offre ou demande liée à la prostitution, au proxénétisme, à l’escort ou à des services sexuels, rémunérés ou non, même présentés sous un autre nom (« massage », « compagnie », « service »…) ;',
              'tout contenu impliquant ou visant des mineurs ;',
              'le harcèlement, les menaces, les propos haineux ou discriminatoires, l’atteinte à la vie privée ou à l’image d’autrui ;',
              'l’escroquerie, le chantage, l’usurpation d’identité, et toute activité ou tout contenu illégal ou contraire aux droits des tiers.',
            ],
          },
          `${brand()} peut, sans préavis, retirer tout contenu, suspendre ou supprimer tout compte qui enfreint ces règles, conserver les éléments utiles et les transmettre aux autorités compétentes. Le partenaire suspendu voit ses vidéos et ses offres retirées ; les réservations déjà payées sont remboursées aux clients.`,
        ],
      },
      {
        id: 'responsabilite-utilisateur',
        title: 'Ta responsabilité',
        blocks: [
          'Chaque utilisateur est seul responsable des contenus qu’il publie ou envoie (vidéos, descriptions, messages) et de leur conformité aux lois de son pays et de celui de l’établissement concerné. En les publiant, il garantit en détenir les droits et l’autorisation des personnes qui y apparaissent.',
          `${brand()} n’est pas responsable des échanges entre utilisateurs ni de la qualité des prestations fournies par les établissements, dans les limites permises par la loi. ${brand()} reste responsable du bon fonctionnement de la plateforme et des paiements qu’elle encaisse.`,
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
          `Les présentes conditions sont régies par le droit roumain, ${brand()} étant exploitée par une société établie en Roumanie. Si tu es un consommateur, tu gardes la protection des règles impératives du pays où tu résides.`,
          `En cas de désaccord, écris d’abord à notre service d’assistance (${LEGAL_ENTITY.email} ou WhatsApp au ${LEGAL_ENTITY.whatsapp}) : nous cherchons une solution amiable. À défaut, le litige est porté devant les tribunaux compétents de Roumanie, sauf si la loi applicable te permet de saisir ceux de ton pays.`,
          'Les conditions applicables à une réservation sont celles en vigueur au moment précis de sa confirmation de paiement.',
        ],
      },
    ],
  }),

  privacy: () => ({
    title: 'Politique de confidentialité',
    intro: `Comment ${brand()} collecte, utilise et protège vos données personnelles, et quelles règles s’appliquent aux contenus publiés sur la plateforme. Cette politique s’applique à tous les utilisateurs : clients, visiteurs et établissements partenaires, où qu’ils se trouvent.`,
    sections: [
      {
        id: 'qui',
        title: '1. Qui nous sommes',
        blocks: [
          `${brand()} (kiffup.com) est une plateforme de mise en valeur et de promotion de lieux physiques et des services qui s’y rattachent : hôtels, résidences, spas, maquis, salles de jeux, espaces gastronomiques, plages, espaces d’événements.`,
          'Elle accueille deux types d’établissements partenaires : les partenaires « réservables », qui proposent des réservations (nuits, journées, séances), et les partenaires « Vitrine », qui présentent leur lieu en courtes vidéos. Les clients découvrent ces lieux, réservent et peuvent écrire aux établissements pour se renseigner.',
          `${brand()} n’est pas une plateforme de rencontres ni de services personnels.`,
          `Le responsable du traitement de vos données est ${name()}, société établie en ${LEGAL_ENTITY.country} (Union européenne)${LEGAL_ENTITY.address ? `, ${LEGAL_ENTITY.address}` : ''}, joignable à ${LEGAL_ENTITY.email} ou sur WhatsApp au ${LEGAL_ENTITY.whatsapp} (voir les mentions légales).`,
          'Nos traitements sont soumis au Règlement général sur la protection des données (RGPD, règlement UE 2016/679) et à la loi roumaine n° 190/2018. Pour les utilisateurs situés en Côte d’Ivoire, nous respectons également la loi ivoirienne n° 2013-450 relative à la protection des données à caractère personnel.',
        ],
      },
      {
        id: 'donnees',
        title: '2. Les données que nous collectons',
        blocks: [
          {
            list: [
              'Inscription et compte : numéro de téléphone (identifiant de connexion), nom, adresse email si vous la donnez. Pour les établissements : nom du lieu, activité, nom du gérant, coordonnées, adresse, numéro de retrait mobile money et pièces justificatives (RCCM ou pièce d’identité du gérant, photo de la devanture).',
              'Réservations : offre, dates ou heure, quantité, montants, code et QR code de réservation, enregistrement de l’arrivée.',
              'Paiements : montant, référence, statut, moyen et numéro de paiement, remboursements et retraits. Nous ne recevons jamais votre code secret mobile money ni vos identifiants bancaires.',
              'Contenus publiés : vidéos, descriptions et photos des établissements.',
              'Messages : messages et fichiers échangés entre un client et un établissement, signalements.',
              'Utilisation de la plateforme : vidéos regardées, mentions « j’aime », favoris, partages, Pass Vitrine.',
              'Navigation et sécurité : adresse IP, type d’appareil et de navigateur, journaux techniques et de sécurité.',
            ],
          },
        ],
      },
      {
        id: 'finalites',
        title: '3. Pourquoi nous les utilisons',
        blocks: [
          {
            list: [
              'Créer et sécuriser votre compte, vous connecter par code à usage unique.',
              'Gérer les réservations : paiement, confirmation, accueil sur place, annulation et remboursement.',
              'Gérer le Pass Vitrine et l’accès aux vidéos.',
              'Permettre aux clients d’écrire aux établissements et aux établissements de répondre.',
              'Vérifier l’identité des établissements et leur verser leurs gains.',
              'Vous envoyer les messages de service (codes, confirmations, rappels) par WhatsApp et email.',
              'Avec votre accord seulement : vous envoyer des notifications sur votre téléphone (nouvelles vidéos, vidéo Vitrine du jour, soirées et offres, une par jour au plus) et nos bons plans sur WhatsApp (deux messages par semaine au plus). Vous les coupez à tout moment depuis votre compte, par le lien présent dans chaque message WhatsApp ou dans les réglages de votre téléphone.',
              'Modérer les contenus, traiter les signalements, prévenir la fraude et les abus.',
              'Fournir aux établissements des statistiques sur leurs vidéos, sans l’identité des spectateurs.',
              'Respecter nos obligations légales, comptables et fiscales, et répondre aux autorités.',
            ],
          },
          'Nous ne vendons pas vos données et ne faisons pas de publicité ciblée.',
        ],
      },
      {
        id: 'bases',
        title: '4. Sur quelle base légale',
        blocks: [
          {
            list: [
              'L’exécution du contrat : votre compte, vos réservations, le Pass Vitrine, la messagerie, les versements aux établissements.',
              'Nos obligations légales : conservation des pièces comptables, réponses aux réquisitions des autorités.',
              'Notre intérêt légitime : sécurité de la plateforme, prévention de la fraude, modération des contenus, statistiques agrégées.',
              'Votre consentement, lorsque la loi l’exige ; vous pouvez le retirer à tout moment.',
            ],
          },
        ],
      },
      {
        id: 'destinataires',
        title: '5. Qui reçoit vos données',
        blocks: [
          {
            list: [
              'L’établissement chez qui vous réservez : votre nom, votre numéro et votre réservation, pour vous accueillir. Dans la messagerie, votre numéro ne lui est pas montré.',
              'Nos prestataires, chacun pour sa mission et sous obligation de confidentialité : paiement mobile money, envoi des messages WhatsApp et des emails, hébergement du site et des données.',
              'Les autorités administratives ou judiciaires, sur demande légale.',
            ],
          },
          'Seule l’équipe habilitée de la plateforme accède aux données, dans la limite de ses fonctions.',
        ],
      },
      {
        id: 'transferts',
        title: '6. Transferts hors de votre pays',
        blocks: [
          'Notre société est établie dans l’Union européenne, alors que la plupart des établissements partenaires et le prestataire de paiement mobile money se trouvent en Côte d’Ivoire. Certaines données sont donc transmises hors de l’Union européenne : à l’établissement chez qui vous réservez ou à qui vous écrivez, au prestataire de paiement, ainsi qu’à certains prestataires techniques (messagerie WhatsApp notamment).',
          'Ces transferts sont limités à ce qui est nécessaire à l’exécution de votre réservation ou de votre demande (article 49 du RGPD) ou encadrés par des garanties appropriées, telles que les clauses contractuelles types de la Commission européenne (article 46 du RGPD). Vous pouvez nous demander des informations sur ces garanties.',
        ],
      },
      {
        id: 'conservation',
        title: '7. Combien de temps',
        blocks: [
          {
            list: [
              'Compte : tant qu’il est actif ; supprimé sur demande, sous réserve des durées légales ci-dessous.',
              'Réservations, paiements, remboursements et retraits : 10 ans, durée de conservation des pièces comptables.',
              'Codes de connexion : 10 minutes.',
              'Abonnement aux notifications du téléphone : tant qu’elles restent activées ; supprimé dès que vous les coupez ou que votre téléphone ne les accepte plus.',
              'Vidéos et descriptions : tant que l’établissement les publie ; retirées à la fin du partenariat.',
              'Messages et données de navigation : pendant la durée nécessaire au service et à la sécurité, puis supprimés ou rendus anonymes.',
              'Éléments liés à un signalement ou à une infraction : le temps nécessaire à son traitement et aux suites légales.',
            ],
          },
        ],
      },
      {
        id: 'securite',
        title: '8. Sécurité',
        blocks: [
          'Connexion chiffrée (HTTPS), codes de connexion à usage unique, double authentification pour l’équipe, accès limités aux personnes habilitées, pièces justificatives et fichiers de messagerie sur un espace privé, sauvegardes régulières. Aucun système n’étant infaillible, nous vous informerons, ainsi que les autorités compétentes, en cas de violation de données présentant un risque pour vous.',
        ],
      },
      {
        id: 'droits',
        title: '9. Vos droits',
        blocks: [
          'Vous pouvez à tout moment demander l’accès à vos données, leur rectification, leur suppression, leur portabilité, la limitation de leur utilisation, ou vous opposer à certains usages.',
          `Écrivez à ${LEGAL_ENTITY.email} ou sur WhatsApp au ${LEGAL_ENTITY.whatsapp}, depuis le numéro ou l’email de votre compte. Nous répondons dans un délai d’un mois. Les données que la loi nous oblige à garder sont conservées jusqu’au terme de leur durée légale.`,
          'Vous pouvez aussi introduire une réclamation auprès de l’autorité roumaine de protection des données (ANSPDCP, www.dataprotection.ro), de l’autorité du pays de l’Union européenne où vous résidez (la CNIL en France), ou, si vous êtes en Côte d’Ivoire, de l’ARTCI (Autorité de régulation des télécommunications/TIC de Côte d’Ivoire).',
        ],
      },
      {
        id: 'cookies',
        title: '10. Cookies et technologies similaires',
        blocks: [
          'La plateforme utilise uniquement des cookies nécessaires à son fonctionnement : session de connexion et protection des formulaires. Votre appareil garde aussi quelques préférences locales (par exemple, l’invitation à installer l’application déjà fermée) et un identifiant aléatoire qui sert uniquement à notre mesure d’audience interne : compter les visites, les pages vues et les personnes en ligne. Cette mesure est anonyme : l’identifiant est enregistré sous forme chiffrée, sans adresse IP, il n’est partagé avec personne, ne sert pas à la publicité et ses données sont supprimées après 13 mois. Aucun cookie publicitaire n’est utilisé ; ces cookies et cette mesure ne demandent donc pas votre accord. Si vous activez les notifications du téléphone (votre téléphone vous demande alors votre accord), cet identifiant sert aussi à ne pas vous envoyer de rappel les jours où vous êtes déjà venu.',
        ],
      },
      {
        id: 'contenus',
        title: '11. Contenus publiés et responsabilité',
        blocks: [
          'Chaque utilisateur est seul responsable des contenus qu’il publie ou envoie sur la plateforme (vidéos, descriptions, photos, messages) et de leur conformité aux lois applicables. Il garantit en détenir les droits et l’autorisation des personnes qui y apparaissent.',
          'Sont strictement interdits :',
          {
            list: [
              'les contenus à caractère sexuel, pornographique ou suggestif ;',
              'toute sollicitation sexuelle ;',
              'toute offre ou demande liée à la prostitution, au proxénétisme, à l’escort ou à des services sexuels, rémunérés ou non, quelle que soit la façon dont ils sont présentés ;',
              'tout contenu impliquant ou visant des mineurs ;',
              'tout contenu haineux, violent, diffamatoire, frauduleux, contraire à la vie privée ou à l’image d’autrui, ou illégal.',
            ],
          },
          `Les vidéos des établissements sont vérifiées avant publication. ${brand()} se réserve le droit de supprimer tout contenu et de suspendre ou bannir tout compte, sans préavis, en cas de manquement à ces règles, de conserver les éléments nécessaires et de les transmettre aux autorités compétentes.`,
          `${brand()} n’intervient pas dans la relation entre le client et l’établissement, en dehors de l’encaissement et du remboursement des réservations prévus par les conditions générales. Dans les limites permises par la loi, ${brand()} n’est pas responsable des échanges entre utilisateurs ni des services réellement fournis par les établissements.`,
        ],
      },
      {
        id: 'signalement',
        title: '12. Signaler un contenu illicite',
        blocks: [
          `Chaque vidéo et chaque message peut être signalé directement depuis la plateforme. Vous pouvez aussi écrire à ${LEGAL_ENTITY.email} en précisant le contenu concerné (lien ou capture) et le motif.`,
          'Un contenu signalé plusieurs fois est masqué en attendant l’examen par l’équipe. Un contenu manifestement illicite, notamment impliquant des mineurs ou relevant de la prostitution ou du proxénétisme, est retiré sans délai et peut être signalé aux autorités. Un signalement abusif ou de mauvaise foi peut lui-même entraîner une suspension.',
        ],
      },
      {
        id: 'modifications',
        title: '13. Modifications',
        blocks: [
          'Nous pouvons modifier cette politique pour suivre l’évolution de la plateforme ou de la loi. La date de mise à jour figure en haut de la page ; en cas de changement important, nous vous en informons par la plateforme ou par message.',
        ],
      },
      {
        id: 'contact',
        title: '14. Contact',
        blocks: [
          {
            list: [
              `Email : ${LEGAL_ENTITY.email}`,
              `WhatsApp : ${LEGAL_ENTITY.whatsapp}`,
              `Pays d’établissement : ${LEGAL_ENTITY.country}${LEGAL_ENTITY.address ? ` (${LEGAL_ENTITY.address})` : ''}`,
            ],
          },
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
          `${brand()} est une plateforme de mise en valeur de lieux (hébergements, spas, restauration, loisirs, plages, événements) et de mise en relation entre ces établissements et leurs clients, exploitée par une société établie en ${LEGAL_ENTITY.country} (Union européenne).`,
          ...(() => {
            const lines = filled([
              ['Dénomination sociale', LEGAL_ENTITY.companyName],
              ['Forme juridique et capital', LEGAL_ENTITY.legalForm],
              ['Registre du commerce (ONRC)', LEGAL_ENTITY.tradeRegister],
              ['Code d’identification fiscale (CUI)', LEGAL_ENTITY.taxId],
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
