import { describe, expect, it } from 'vitest'
import { LEGAL_DOCUMENTS, LEGAL_ENTITY, LEGAL_UPDATED_ON } from '../legal'

describe('legal documents', () => {
  it('exposes updated on date', () => {
    expect(LEGAL_UPDATED_ON).toBeTruthy()
    expect(LEGAL_ENTITY.brandName).toBe('KiffUp')
  })

  it('generates privacy policy correctly', () => {
    const privacy = LEGAL_DOCUMENTS.privacy()
    expect(privacy.title).toBe('Politique de confidentialité')
    expect(privacy.sections.length).toBeGreaterThan(5)

    const text = JSON.stringify(privacy)
    // Server providers and dev stack should NOT be leaked
    expect(text).not.toContain('Contabo')
    expect(text).not.toContain('PoolChat')
    expect(text).not.toContain('Brevo')

    // Vitrine and Rencontres should be properly covered
    expect(text).toContain('Vitrine')
    expect(text).toContain('rencontres')
    expect(text).toContain('18 ans')
    expect(text).toContain('anonymat')
  })

  it('generates terms correctly with authorized and regulated encounters', () => {
    const terms = LEGAL_DOCUMENTS.terms()
    expect(terms.title).toBe('Conditions générales')
    const text = JSON.stringify(terms)

    // Should NOT forbid encounters globally
    expect(text).not.toContain('Toute rencontre, tout service ou contenu à caractère sexuel')
    // Encounters should be framed
    expect(text).toContain('rencontres')
    expect(text).toContain('Vitrine')
  })

  it('generates mentions légales cleanly', () => {
    const notice = LEGAL_DOCUMENTS.notice()
    expect(notice.title).toBe('Mentions légales')
    const text = JSON.stringify(notice)
    expect(text).not.toContain('Contabo GmbH')
    expect(text).toContain('infrastructures cloud sécurisées')
  })
})
