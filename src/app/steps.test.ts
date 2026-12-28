import { describe, expect, it } from 'vitest'
import { routes } from '../routes'
import { matchRoute } from '../core/routing/registry'
import { stepsFor } from './Layout'

const at = (p: string) => stepsFor(matchRoute(routes, p)!)

describe('etenemispalkki (TP-30, OP-32)', () => {
  it('Okkuva ja Hades: Palvelu · Kokoa · Varaa – ei esittelyvaihetta', () => {
    expect(at('/digimarkkinointi')?.map((s) => [s.label, s.status, s.to])).toEqual([
      ['Palvelu', 'done', '/'],
      ['Kokoa', 'current', undefined],
      ['Varaa', 'upcoming', undefined],
    ])
    expect(at('/verkkosivut/yhteenveto')?.map((s) => [s.label, s.status, s.to])).toEqual([
      ['Palvelu', 'done', '/'],
      ['Kokoa', 'done', '/verkkosivut'],
      ['Varaa', 'current', undefined],
    ])
  })
  it('Kunnon boosti: neljä vaihetta esittelyineen', () => {
    expect(at('/kunnon-boosti/yhteenveto')?.map((s) => [s.label, s.to])).toEqual([
      ['Palvelu', '/'],
      ['Tutustu', '/kunnon-boosti'],
      ['Kokoa', '/kunnon-boosti/valitse'],
      ['Varaa', undefined],
    ])
  })
  it('etusivulla ei palkkia', () => {
    expect(at('/')).toBeNull()
  })
})
