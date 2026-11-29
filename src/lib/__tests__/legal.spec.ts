import { describe, expect, it } from 'vitest'
import { LEGAL_DOCUMENTS, LEGAL_ENTITY, LEGAL_UPDATED_ON } from '../legal'

/**
 * KiffUp promotes places and their services; it is not a dating or personal-services platform.
 * These tests keep the legal pages saying so (RG38).
 */
const PROHIBITIONS = ['prostitution', 'proxénétisme', 'escort', 'sollicitation sexuelle', 'mineurs']

describe('legal documents', () => {
  it('exposes the update date and the brand', () => {
    expect(LEGAL_UPDATED_ON).toBeTruthy()
    expect(LEGAL_ENTITY.brandName).toBe('KiffUp')
  })

  it('covers the 14 parts of the privacy policy, without naming technical providers', () => {
    const privacy = LEGAL_DOCUMENTS.privacy()
    expect(privacy.title).toBe('Politique de confidentialité')
    expect(privacy.sections).toHaveLength(14)

    const text = JSON.stringify(privacy)
    for (const provider of ['Contabo', 'PoolChat', 'Brevo']) expect(text).not.toContain(provider)
    // Company established in Romania: GDPR and the Romanian authority first, ARTCI for Ivorian users.
    expect(text).toContain('RGPD')
    expect(text).toContain('ANSPDCP')
    expect(text).toContain('ARTCI')
    expect(text).toContain('article 46 du RGPD')
    expect(text).toContain('Vitrine')
  })

  it.each(['terms', 'privacy'] as const)(
    '%s: forbids sexual content, prostitution and escort',
    (doc) => {
      const text = JSON.stringify(LEGAL_DOCUMENTS[doc]())
      for (const word of PROHIBITIONS) expect(text).toContain(word)
      expect(text).toContain('n’est pas une plateforme de rencontres')
    },
  )

  it.each(['terms', 'privacy', 'notice'] as const)(
    '%s: never presents KiffUp as a dating service',
    (doc) => {
      const text = JSON.stringify(LEGAL_DOCUMENTS[doc]()).toLowerCase()
      for (const phrase of [
        'module de rencontre',
        'rencontres amicales',
        'rencontres conviviales',
        'rencontres autorisées',
        'profils compatibles',
        'entre utilisateurs dans le cadre',
      ])
        expect(text).not.toContain(phrase)
    },
  )

  it('keeps the legal notice free of the hosting provider name', () => {
    const notice = LEGAL_DOCUMENTS.notice()
    expect(notice.title).toBe('Mentions légales')
    expect(JSON.stringify(notice)).not.toContain('Contabo GmbH')
  })
})
