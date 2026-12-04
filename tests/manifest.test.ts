import { describe, expect, it } from 'vitest'
import manifest from '../manifest'

describe('chat manifest', () => {
    it('declares required identifiers', () => {
        expect(manifest.name).toBe('Chat')
        expect(manifest.slug).toBe('chat')
        expect(manifest.version).toMatch(/^\d+\.\d+\.\d+/)
    })

    it('has a description', () => {
        expect(manifest.description).toBe('Chat for mail.canarybox.xyz')
    })
})
