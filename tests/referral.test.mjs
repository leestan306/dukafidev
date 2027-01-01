import assert from 'node:assert/strict'
import { test } from 'node:test'
import { REFERRAL_KEY, REFERRAL_TTL_MS, captureReferral, referralFrom, withReferral } from '../src/lib/referral.ts'

function memoryStore() {
  const items = new Map()
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  }
}

const BADGE = '?ref=mama-mboga&utm_source=storefront&utm_medium=badge&utm_campaign=made_with'
const DASHBOARD = 'https://dashboard.dukafi.app'

test('a badge visit is read from the address', () => {
  assert.deepEqual(referralFrom(BADGE, 5), {
    ref: 'mama-mboga', at: 5,
    utm: { utm_source: 'storefront', utm_medium: 'badge', utm_campaign: 'made_with' },
  })
  assert.equal(referralFrom('?ref=Mama-Mboga', 5)?.ref, 'mama-mboga')
  assert.equal(referralFrom('?ref=%3Cscript%3E', 5), null)
  assert.equal(referralFrom('?utm_source=x', 5), null)
})

test('it is kept for 60 days, and a later badge replaces it', () => {
  const store = memoryStore()
  captureReferral(BADGE, store, 1000)
  assert.equal(captureReferral('', store, 1000 + REFERRAL_TTL_MS - 1)?.ref, 'mama-mboga')
  captureReferral('?ref=kadogo', store, 2000)
  assert.equal(captureReferral('', store, 3000)?.ref, 'kadogo')
  assert.equal(captureReferral('', store, 2000 + REFERRAL_TTL_MS + 1), null)
  assert.equal(store.items.has(REFERRAL_KEY), false, 'an expired one is forgotten')
})

test('without storage, the page it landed on still passes it on', () => {
  const broken = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') }, removeItem: () => {} }
  assert.equal(captureReferral(BADGE, broken, 1)?.ref, 'mama-mboga')
  assert.equal(captureReferral('', broken, 1), null)
})

test('sign-up links on the dashboard carry ref and the utm tags', () => {
  const referral = referralFrom(BADGE, 1)
  assert.equal(withReferral(`${DASHBOARD}/signup`, referral, DASHBOARD),
    `${DASHBOARD}/signup?ref=mama-mboga&utm_source=storefront&utm_medium=badge&utm_campaign=made_with`)
  assert.equal(withReferral(`${DASHBOARD}/start/template?template=4`, referral, DASHBOARD),
    `${DASHBOARD}/start/template?template=4&ref=mama-mboga&utm_source=storefront&utm_medium=badge&utm_campaign=made_with`)
  assert.equal(withReferral(`${DASHBOARD}/create-shop?template=4`, referral, DASHBOARD),
    `${DASHBOARD}/create-shop?template=4&ref=mama-mboga&utm_source=storefront&utm_medium=badge&utm_campaign=made_with`)
  assert.equal(withReferral(`${DASHBOARD}/login`, referral, DASHBOARD), `${DASHBOARD}/login`, 'not sign-in')
  assert.equal(withReferral('https://elsewhere.example/signup', referral, DASHBOARD), 'https://elsewhere.example/signup')
  assert.equal(withReferral('/pricing', referral, DASHBOARD), '/pricing')
  assert.equal(withReferral(`${DASHBOARD}/signup?ref=other`, referral, DASHBOARD), `${DASHBOARD}/signup?ref=other`)
  assert.equal(withReferral(`${DASHBOARD}/signup`, null, DASHBOARD), `${DASHBOARD}/signup`)
})
