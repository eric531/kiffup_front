export interface EventReport {
  event: {
    id: number
    name: string
    slug: string | null
    status: string | null
    starts_at: string | null
  }
  orders: number
  units: number
  revenue: number
  partner_amount: number
  commission: number
  cancelled: number
  units_checked_in: number
  stock_total: number
  stock_available: number
  fill_rate_permille: number | null
  check_in_rate_permille: number | null
}

export interface ReportOverview {
  events: EventReport[]
  daily: { date: string; orders: number; revenue: number }[]
  totals: { orders: number; units: number; revenue: number; commission: number; cancelled: number }
  /** What "Découvrir" brings (V3, lot F3). */
  discovery: {
    bookings: { orders: number; revenue: number; commission: number }
    boosts: { count: number; amount: number }
    subscriptions: { count: number; amount: number }
    spotlights: { count: number; amount: number }
    active_boosts: number
  }
}

export interface AuditLog {
  id: number
  actor: { id: number | null; name: string | null; role: string | null }
  action: string
  method: string
  path: string
  subject: Record<string, unknown> | null
  payload: Record<string, unknown> | null
  status: number
  ip: string | null
  created_at: string
}

/** Human labels of audited actions (route names). Unknown ones fall back to the raw name. */
export const AUDIT_ACTION_LABELS: Record<string, string> = {
  'admin.staff-users.store': 'Création d’un compte administrateur',
  'admin.staff-users.update': 'Modification d’un compte administrateur',
  'admin.events.store': 'Création d’un événement',
  'admin.events.update': 'Modification d’un événement',
  'admin.events.destroy': 'Suppression d’un événement',
  'admin.events.cover.store': 'Visuel d’événement ajouté',
  'admin.events.cover.destroy': 'Visuel d’événement retiré',
  'admin.partners.store': 'Création d’un partenaire',
  'admin.partners.update': 'Modification d’un partenaire',
  'admin.partners.account.store': 'Compte de connexion partenaire créé',
  'admin.listings.store': 'Création d’une offre',
  'admin.listings.update': 'Modification d’une offre',
  'admin.listings.destroy': 'Suppression d’une offre',
  'admin.listings.photos.store': 'Photo d’offre ajoutée',
  'admin.listings.photos.destroy': 'Photo d’offre supprimée',
  'admin.event-listings.store': 'Offre proposée à un événement',
  'admin.event-listings.update': 'Proposition d’offre modifiée',
  'admin.event-listings.destroy': 'Offre retirée d’un événement',
  'admin.settings.update': 'Modification des paramètres',
  'admin.bookings.cancel': 'Annulation d’une réservation (admin)',
  'admin.withdrawals.pay': 'Retrait marqué versé (ancien circuit)',
  'admin.withdrawals.reject': 'Retrait refusé (ancien circuit)',
  'partner.check-in.store': 'Arrivée d’un client enregistrée',
  'partner.withdrawals.code': 'Code de retrait demandé',
  'partner.withdrawals.store': 'Retrait (virement immédiat)',
}

/** Back-office statistics (GET /admin/reports/statistics): audience, accounts, videos… over a period. */
export interface StatisticsDay {
  date: string
  visitors: number
  visitors_video: number
  visitors_booking: number
  page_views: number
  signups: number
  video_views: number
  orders: number
}

export interface StatisticsOverview {
  period: { from: string; to: string; days: number }
  now: {
    online: number
    logged_in: number
    kinds: { customers: number; partners: number; staff: number }
    by_app: Record<string, number>
  }
  audience: {
    visitors: number
    visits: number
    page_views: number
    logged_in: number
    installed: number
    today: number
    by_app: Record<string, { visitors: number; visits: number; page_views: number }>
    platforms: Record<string, number>
  }
  accounts: {
    customers: number
    customers_new: number
    customers_inactive: number
    partners: number
    staff: number
    logged_in: number
  }
  partners: {
    total: number
    active: number
    inactive: number
    video_only: number
    booking_only: number
    both: number
    new: number
    requests_pending: number
    requests_new: number
  }
  videos: {
    videos: {
      published: number
      pending_review: number
      published_new: number
      partners_with_videos: number
    }
    totals: Record<
      'views' | 'complete_views' | 'likes' | 'shares' | 'contacts' | 'offer_clicks' | 'comments',
      number
    >
    period: Record<
      | 'views'
      | 'complete_views'
      | 'likes'
      | 'favorites'
      | 'shares'
      | 'contacts'
      | 'offer_clicks'
      | 'comments',
      number
    >
    vitrine: { active_passes: number; passes_sold: number; passes_amount: number; opened: number }
    top: {
      id: number
      partner_id: number
      partner: string | null
      caption: string | null
      views: number
      complete_views: number
      likes: number
      comments: number
    }[]
  }
  bookings: { orders: number; revenue: number }
  messaging: {
    conversations_new: number
    messages: number
    from_customers: number
    from_partners: number
  }
  /** Notifications that bring people back: who can be reached, what was sent, what was opened. */
  notifications?: {
    subscribers: {
      total: number
      new: number
      with_account: number
      android: number
      ios: number
      desktop: number
      other: number
    }
    whatsapp_opted_in: number
    sent: number
    opened: number
    scenarios: { scenario: string; sent: number; opened: number }[]
    campaigns_sent: number
  }
  daily: StatisticsDay[]
}
