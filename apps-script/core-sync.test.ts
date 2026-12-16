/**
 * Frontendin ja backendin synkronointi (PRICING_ENGINE.md §9, TESTING.md §4.1, P-X01, P-X05):
 *  - apps-script/generated/Core.js on ajan tasalla src/domain/-lähteen kanssa (hash otsakkeessa)
 *  - generoitu Core.js ajetaan node:vm-hiekkalaatikossa ILMAN window-, document-, process-, URL-
 *    ja Intl-globaaleja (Apps Script -yhteensopivuus)
 *  - kaikki testivektorit + 5 000 arvottua valintaa antavat syvästi samat tulokset
 */
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { describe, expect, it } from 'vitest'
import { sourceHash } from '../scripts/build-core.mjs'
import * as Core from '../src/domain'
import { randomSelection, rng } from '../src/domain/test-helpers'

const source = readFileSync('apps-script/generated/Core.js', 'utf8')

function loadCore(): typeof Core {
  const context: Record<string, unknown> = {
    window: undefined,
    document: undefined,
    process: undefined,
    URL: undefined,
    URLSearchParams: undefined,
    Intl: undefined,
  }
  vm.createContext(context)
  vm.runInContext(`${source}\nthis.OkkuvaCore = OkkuvaCore`, context)
  return context.OkkuvaCore as typeof Core
}

const gas = loadCore()
// Vertailu JSON-muodossa: vm-kontekstin oliot ovat eri realmissa (eri prototyypit).
const same = (a: unknown, b: unknown) => expect(JSON.parse(JSON.stringify(a))).toEqual(JSON.parse(JSON.stringify(b)))

describe('Core.js', () => {
  it('P-X05 on ajan tasalla lähteen kanssa (muuten: npm run build:core)', async () => {
    const hash = /Lähteiden SHA-256: ([0-9a-f]{64})/.exec(source)?.[1]
    expect(hash).toBe(await sourceHash())
    expect(source).toContain(`Hinnasto: ${Core.CATALOG_VERSION}`)
  })

  it('vie julkisen API:n', () => {
    for (const name of ['CATALOG', 'CATALOGS', 'project', 'normalize', 'validate', 'checkShape', 'price', 'performanceFee', 'formatEuros', 'validateSlot', 'bookingWindow', 'validateContact', 'validateContactMessage', 'parseEnvelope', 'formatRequestId', 'formatSlotLong']) {
      expect(typeof (gas as unknown as Record<string, unknown>)[name], name).not.toBe('undefined')
    }
    same(gas.CATALOG, Core.CATALOG)
  })

  it('P-X01 hinnat, validointi ja muotoilu identtisiä 5 000 arvotulla valinnalla', () => {
    const next = rng(4242)
    for (let i = 0; i < 5000; i++) {
      const raw = randomSelection(next)
      for (const path of Core.PATH_IDS) {
        const p = Core.project(raw, path)
        same(gas.price(p, path), Core.price(p, path))
        same(gas.validate(p, path), Core.validate(p, path))
        same(gas.checkShape(p), Core.checkShape(p))
      }
      same(gas.normalize(raw), Core.normalize(raw))
    }
    for (const cents of [0, 5, 18333, 164000, 100000000, -41000]) expect(gas.formatEuros(cents)).toBe(Core.formatEuros(cents))
  }, 60_000)

  it('palaveriaika ja lomakekentät identtisiä', () => {
    for (let today = '2026-12-01'; today <= '2027-12-31'; today = Core.addDays(today, 7)) {
      same(gas.bookingWindow(today), Core.bookingWindow(today))
      for (const d of Core.bookingWindow(today).dates) {
        same(gas.validateSlot({ date: d.date, time: '18:00' }, today, 'boost'), Core.validateSlot({ date: d.date, time: '18:00' }, today, 'boost'))
        expect(gas.formatSlotLong({ date: d.date, time: '18:00' }, 90)).toBe(Core.formatSlotLong({ date: d.date, time: '18:00' }, 90))
      }
    }
    const contacts = [
      { company: 'Esimerkki Oy', name: 'Maija', email: 'maija@example.fi', phone: '040 123 4567', website: 'example.fi/x', message: 'Hei' },
      { company: 'A', name: '', email: 'x@', phone: 'abc', website: 'javascript:alert(1)', message: '' },
    ]
    for (const c of contacts) same(gas.validateContact(c), Core.validateContact(c))
    same(gas.validateContactMessage({ topic: 'other', name: 'Matti', email: 'm@example.fi', message: 'Hei hei hei hei' }), Core.validateContactMessage({ topic: 'other', name: 'Matti', email: 'm@example.fi', message: 'Hei hei hei hei' }))
  })
})
