import { describe, expect, it } from 'vitest'
import { getCampaignStatus } from '../../src/services/campaignService'

describe('campaign time rules', () => {
  it('closes an open campaign when its deadline has passed', () => {
    expect(getCampaignStatus({ status: 'open', deadline: '2020-01-01T00:00:00.000Z' }, Date.parse('2021-01-01'))).toBe('closed')
  })

  it('keeps an open campaign before its deadline', () => {
    expect(getCampaignStatus({ status: 'open', deadline: '2099-01-01T00:00:00.000Z' }, Date.parse('2021-01-01'))).toBe('open')
  })

  it('preserves explicitly managed non-open states', () => {
    expect(getCampaignStatus({ status: 'awaiting_arrival', deadline: '2020-01-01T00:00:00.000Z' }, Date.parse('2021-01-01'))).toBe('awaiting_arrival')
  })
})
