/** Back-office "Campagnes": notifications written by the team (holidays, concerts, offers). */
export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'sent' | 'cancelled'
export type CampaignApp = 'all' | 'video' | 'booking'
export type CampaignAudience = 'all' | 'customers' | 'guests'
export type CampaignChannel = 'push' | 'whatsapp'

export interface Campaign {
  id: number
  name: string
  title: string
  body: string
  link: string
  image_url: string | null
  app: CampaignApp
  audience: CampaignAudience
  channels: CampaignChannel[]
  status: CampaignStatus
  scheduled_at: string | null
  sent_at: string | null
  results: { sent: number; opened: number; rate: number | null }
  created_at: string | null
}

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: 'Brouillon',
  scheduled: 'Programmée',
  sending: 'En cours d’envoi',
  sent: 'Envoyée',
  cancelled: 'Annulée',
}

export const CAMPAIGN_APP_LABELS: Record<CampaignApp, string> = {
  all: 'Les deux apps',
  video: 'KiffUp Vidéo',
  booking: 'KiffUp Réservation',
}

export const CAMPAIGN_AUDIENCE_LABELS: Record<CampaignAudience, string> = {
  all: 'Tout le monde',
  customers: 'Clients avec un compte',
  guests: 'Visiteurs sans compte',
}

export const CAMPAIGN_CHANNEL_LABELS: Record<CampaignChannel, string> = {
  push: 'Notifications téléphone',
  whatsapp: 'WhatsApp',
}
