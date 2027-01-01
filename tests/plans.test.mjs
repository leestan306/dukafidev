import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FALLBACK, money, planFeatures, yearlyLine, yearlySaving } from '../src/lib/plans.ts'

const plan = (id) => FALLBACK.plans.find((p) => p.id === id)

test('the fallback has the four plans and no free plan', () => {
  assert.deepEqual(FALLBACK.plans.map((p) => p.id), ['agency_starter', 'agency_growth', 'store_starter', 'store_growth'])
  assert.ok(FALLBACK.plans.every((p) => p.priceCents > 0))
  assert.equal(FALLBACK.trialDays, 7)
})

test('Option B prices: $3.99 / $12.99 a month, or $2.99 / $9.99 a month billed yearly', () => {
  assert.deepEqual(FALLBACK.plans.map((p) => [p.priceCents, p.yearlyPriceCents]), [[399, 3588], [1299, 11988], [399, 3588], [1299, 11988]])
  assert.equal(yearlyLine(plan('store_starter')), '$2.99/mo billed yearly ($35.88)')
  assert.equal(yearlyLine(plan('agency_growth')), '$9.99/mo billed yearly ($119.88)')
  assert.deepEqual([yearlySaving(plan('store_starter')), yearlySaving(plan('store_growth'))], [25, 23])
})

test('money', () => {
  assert.equal(money(299), '$2.99')
  assert.equal(money(8991), '$89.91')
  assert.equal(money(900), '$9')
})

test('Best for comes first, from the plan', () => {
  const features = planFeatures({ ...plan('agency_starter'), bestFor: ['Weddings', 'Tours'] })
  assert.deepEqual(features[0], { strong: 'Best for:', text: 'Weddings, Tours' })
  assert.equal(planFeatures({ ...plan('agency_starter'), bestFor: [] })[0].strong, '100')
})

test('agency plans count services and say what integrations they have', () => {
  const texts = planFeatures(plan('agency_starter')).map((f) => `${f.strong ?? ''} ${f.text}`.trim())
  assert.ok(texts.includes('100 services'))
  assert.ok(texts.includes('5 GB storage'))
  assert.ok(texts.some((t) => t.includes('no email or SMS integrations')))
  assert.ok(!texts.some((t) => t.includes('order emails')))
  assert.ok(planFeatures(plan('agency_growth')).some((f) => f.text === 'email and SMS provider'))
})

test('store plans count products and order emails, Growth drops the badge', () => {
  const starter = planFeatures(plan('store_starter')).map((f) => `${f.strong ?? ''} ${f.text}`.trim())
  assert.ok(starter.includes('100 products'))
  assert.ok(starter.includes('300 order emails a month'))
  assert.ok(starter.includes('Small "dukafi" badge on your site'))
  const growth = planFeatures(plan('store_growth')).map((f) => `${f.strong ?? ''} ${f.text}`.trim())
  assert.ok(growth.includes('2,000 order emails a month'))
  assert.ok(growth.includes('250 GB bandwidth a month (fair use)'))
  assert.ok(growth.includes('No "dukafi" badge on your site'))
  assert.ok(planFeatures(plan('store_growth'), 'items').some((f) => f.text === 'items'))
})
