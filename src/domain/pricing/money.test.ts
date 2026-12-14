import { describe, expect, it } from 'vitest'
import { formatEuros, formatMonthly, formatOneTime, roundHalfUp, spokenEuros } from './money'
import { maxPerformanceFee, performanceFee, tierRanges } from './performanceFee'

const N = ' '

describe('11.9 raha, pyöristys ja muotoilu', () => {
  it('P-F01–P-F04 formatEuros', () => {
    expect(formatEuros(164000)).toBe(`1${N}640${N}€`)
    expect(formatEuros(18333)).toBe(`183,33${N}€`)
    expect(formatEuros(0)).toBe(`0${N}€`)
    expect(formatEuros(100000000)).toBe(`1${N}000${N}000${N}€`)
    expect(formatEuros(-41000)).toBe(`−410${N}€`)
    expect(formatEuros(5)).toBe(`0,05${N}€`)
  })
  it('P-F05–P-F07 roundHalfUp', () => {
    expect(roundHalfUp(12347, 2000)).toBe(2469)
    expect(roundHalfUp(12348, 2000)).toBe(2470)
    expect(roundHalfUp(1, 5000)).toBe(1)
    expect(roundHalfUp(205000, 2000)).toBe(41000)
  })
  it('esitysmuodot', () => {
    expect(formatOneTime(164000)).toBe(`1${N}640${N}€ + alv`)
    expect(formatMonthly(9500)).toBe(`95${N}€/kk + alv`)
    expect(spokenEuros(164000)).toBe('1640 euroa')
    expect(spokenEuros(18333)).toBe('183,33 euroa')
    expect(spokenEuros(-500)).toBe('5 euroa')
  })
})

describe('11.10 ehdollinen lisälaskutus', () => {
  const fee = (v: unknown) => {
    const r = performanceFee(v)
    return r.ok ? r.feeCents : r.code
  }
  it('P-T01–P-T04 tasorajat', () => {
    expect([fee(0), fee(19_999)]).toEqual([0, 0])
    expect([fee(20_000), fee(49_999)]).toEqual([10_000, 10_000])
    expect([fee(50_000), fee(69_999)]).toEqual([20_000, 20_000])
    expect([fee(70_000), fee(1_000_000)]).toEqual([30_000, 30_000])
  })
  it('P-T05 virheellinen syöte', () => {
    for (const v of [-1, 1.5, '', Number.NaN, undefined, '20000']) expect(fee(v)).toBe('INVALID_VIEWS')
  })
  it('tasojen rajat ja maksimi', () => {
    expect(tierRanges().map((t) => [t.minViews, t.maxViews])).toEqual([
      [0, 19_999],
      [20_000, 49_999],
      [50_000, 69_999],
      [70_000, null],
    ])
    expect(maxPerformanceFee()).toBe(30_000)
    const r = performanceFee(25_000)
    expect(r.ok && r.tier.index).toBe(1)
  })
})
