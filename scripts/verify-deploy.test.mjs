import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { site } from '../site.config.ts'
import { checkChecklist, coreHashOf, verifyDeploy } from './verify-deploy.mjs'

function dist({ robots = 'index, follow', privacy = '<h1>Tietosuojaseloste</h1>', cname = 'okkuva.fi' } = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'okh-verify-'))
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, 'index.html'), `<html><head><meta name="robots" content="${robots}" /></head></html>`)
  if (privacy !== null) writeFileSync(path.join(dir, 'tietosuojaseloste.html'), privacy)
  if (cname) writeFileSync(path.join(dir, 'CNAME'), `${cname}\n`)
  return dir
}

const signed = (c) => ({ ...c, status: 'ok', by: 'Daniel', date: '2027-01-10' })
const checklistAll = (fn = signed) => ({ criteria: [{ id: 'J1', type: 'kova', title: 'x', status: 'open' }, { id: 'J13', type: 'materiaalikohtainen', title: 'y', status: 'open' }].map(fn) })
const readySite = { ...site, privacy: { ...site.privacy, controller: { name: 'Okkuva', businessId: '3457728-9', email: 'okkuvalle@gmail.com' }, retention: '12 kuukautta' } }
const prodBuild = { mode: 'production', siteUrl: 'https://okkuva.fi/', basePath: '/', cname: 'okkuva.fi', formEndpoint: 'https://script.google.com/macros/s/x/exec', turnstileSiteKey: '0x4AAAAAAAabcdefghijkl' }
const health = { ok: true, mode: 'production', catalogVersions: ['2026-12-v1'], coreHash: 'h' }

describe('verify-deploy', () => {
  it('valmis tuotantojulkaisu läpäisee', () => {
    const r = verifyDeploy({ site: readySite, build: prodBuild, dir: dist(), env: { GITHUB_REPOSITORY: 'samijturunen01/okkuva-fi', GITHUB_REF: 'refs/heads/main' }, checklist: checklistAll(), health, coreHash: 'h' })
    expect(r.errors).toEqual([])
  })

  it('väärä repo ja haara', () => {
    const r = verifyDeploy({ site: readySite, build: prodBuild, dir: dist(), env: { GITHUB_REPOSITORY: 'samijturunen01/okkuva', GITHUB_REF: 'refs/heads/kehitys' }, checklist: checklistAll(), health, coreHash: 'h' })
    expect(r.errors.join('\n')).toMatch(/väärä repositorio[\s\S]*main-haarasta/)
  })

  it('preview ↔ tuotanto -sekaannukset', () => {
    expect(verifyDeploy({ site: readySite, build: prodBuild, dir: dist({ robots: 'noindex, nofollow' }), checklist: checklistAll(), health, coreHash: 'h' }).errors.join()).toMatch(/väärä tila/)
    expect(verifyDeploy({ site: readySite, build: { ...prodBuild, mode: 'preview' }, dir: dist({ robots: 'noindex, nofollow' }) }).errors.join()).toMatch(/esikatselubuildia ei julkaista tuotanto-osoitteeseen/)
    expect(verifyDeploy({ site: readySite, build: { ...prodBuild, siteUrl: 'https://samijturunen01.github.io/okkuva-fi/' }, dir: dist(), checklist: checklistAll(), health, coreHash: 'h' }).errors.join()).toMatch(/SITE_URL/)
    const preview = verifyDeploy({ site, build: { mode: 'preview', siteUrl: 'https://samijturunen01.github.io/okkuva-fi/', cname: null, formEndpoint: '', turnstileSiteKey: '' }, dir: dist({ robots: 'noindex, nofollow', cname: null }) })
    expect(preview.errors).toEqual([])
  })

  it('luonnostilainen seloste, puuttuva rekisterinpitäjä ja säilytysaika estävät tuotannon', () => {
    const draftSite = { ...site, privacy: { ...site.privacy, controller: null, legalBasis: null, retention: null } }
    const r = verifyDeploy({ site: draftSite, build: prodBuild, dir: dist({ privacy: '[Avoin ennen julkaisua] Rekisterinpitäjä' }), checklist: checklistAll(), health, coreHash: 'h' })
    expect(r.errors.join('\n')).toMatch(/avoimia kohtia[\s\S]*controller[\s\S]*retention/)
    expect(verifyDeploy({ site: readySite, build: prodBuild, dir: dist({ privacy: null }), checklist: checklistAll(), health, coreHash: 'h' }).errors.join()).toMatch(/tietosuojaseloste\.html puuttuu/)
  })

  it('lomake: endpoint, Turnstile-avain (ei testiavainta) ja terveystarkistus', () => {
    const errs = (build, h = health, hash = 'h') => verifyDeploy({ site: readySite, build, dir: dist(), checklist: checklistAll(), health: h, coreHash: hash }).errors.join('\n')
    expect(errs({ ...prodBuild, formEndpoint: '' })).toMatch(/FORM_ENDPOINT puuttuu/)
    expect(errs({ ...prodBuild, turnstileSiteKey: '1x00000000000000000000AA' })).toMatch(/testiavain/)
    expect(errs(prodBuild, null)).toMatch(/ei vastannut/)
    expect(errs(prodBuild, { ...health, mode: 'test' })).toMatch(/tilassa "test"/)
    expect(errs(prodBuild, { ...health, catalogVersions: ['2025-01-v0'] })).toMatch(/ei tue hinnastoa/)
    expect(errs(prodBuild, health, 'toinen')).toMatch(/Core\.js/)
  })

  it('julkaisukriteerit: kova avoin estää, materiaalikohtainen varoittaa, poikkeus vaatii perustelun', () => {
    expect(checkChecklist(checklistAll((c) => (c.id === 'J13' ? c : signed(c))))).toEqual({ errors: [], warnings: [expect.stringMatching(/J13/)] })
    expect(checkChecklist(checklistAll((c) => c)).errors).toHaveLength(1)
    expect(checkChecklist({ criteria: [{ id: 'J4', type: 'kova', title: 'x', status: 'waived', by: 'Sami', date: '2027-01-10', note: '' }] }).errors).toHaveLength(1)
    expect(checkChecklist({ criteria: [{ id: 'J4', type: 'kova', title: 'x', status: 'waived', by: 'Sami', date: '2027-01-10', note: 'Hyväksytty jäännösriski' }] }).errors).toHaveLength(0)
    expect(checkChecklist({ criteria: [{ id: 'J1', type: 'kova', title: 'x', status: 'ok', by: '', date: '' }] }).errors[0]).toMatch(/kuittaus puuttuu/)
    expect(checkChecklist(null).errors).toHaveLength(1)
  })

  it('repositorion release-checklist.json: kaikki J1–J15 kuitattu (omistajan julkaisulupa 29.12.2026)', async () => {
    const { readFileSync } = await import('node:fs')
    const list = JSON.parse(readFileSync('release-checklist.json', 'utf8'))
    expect(list.criteria.map((c) => c.id)).toEqual(Array.from({ length: 15 }, (_, i) => `J${i + 1}`))
    expect(list.criteria.every((c) => c.status !== 'open' && c.by && c.date)).toBe(true)
    expect(checkChecklist(list).errors).toEqual([])
    expect(coreHashOf()).toMatch(/^[0-9a-f]{64}$/)
  })
})
