import { afterEach, describe, expect, it } from 'vitest'
import { aiAllowed, isUntouchedSample, setAiAllowed } from './consent'
import { sampleOrg } from './sample'

const sample = () => ({ org: sampleOrg(), usageSource: 'sample' as const })

describe('what may go to the AI model', () => {
  afterEach(() => setAiAllowed(false))
  it('allows the untouched sample company', () => {
    expect(isUntouchedSample(sample())).toBe(true)
    expect(aiAllowed(sample())).toBe(true)
  })
  it('needs an opt-in once the sample is edited', () => {
    const edited = sample()
    edited.org.people.push({ id: 'x', name: 'Real Person', teamId: null })
    expect(aiAllowed(edited)).toBe(false)
    setAiAllowed(true)
    expect(aiAllowed(edited)).toBe(true)
  })
  it('needs an opt-in for imported usage', () => {
    expect(aiAllowed({ ...sample(), usageSource: 'import' })).toBe(false)
  })
})
