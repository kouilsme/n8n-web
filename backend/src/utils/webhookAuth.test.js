import test from 'node:test'
import assert from 'node:assert/strict'
import { webhookOptions, webhookUrl } from './webhookAuth.js'

test('example destinations are never contacted and authenticated production requests require HTTPS', () => {
  assert.equal(webhookUrl('https://n8n.example.com/webhook/example-xhs-start', true), undefined)
  assert.equal(webhookUrl('', false), undefined)
  assert.equal(webhookUrl('http://localhost:5678/test', false), 'http://localhost:5678/test')
  assert.throws(() => webhookUrl('http://localhost:5678/test', true))
  assert.equal(webhookUrl('https://n8n.test/start', true), 'https://n8n.test/start')
})

test('existing deployments without a webhook secret keep their request options', () => {
  const options = { method: 'GET', signal: AbortSignal.timeout(1000) }
  assert.deepEqual(webhookOptions('', options), options)
  assert.deepEqual(webhookOptions(undefined, options), options)
})

test('signed GET and POST preserve signals and JSON headers but never follow redirects', () => {
  for (const method of ['GET', 'POST']) {
    const options = { method, signal: AbortSignal.timeout(1000), redirect: 'follow' }
    if (method === 'POST') Object.assign(options, { headers: { 'Content-Type': 'application/json' }, body: '{}' })
    const result = webhookOptions('x'.repeat(48), options)
    assert.equal(result.headers['X-Webhook-Secret'], 'x'.repeat(48))
    assert.equal(result.redirect, 'error')
    assert.equal(result.signal, options.signal)
    assert.equal(result.method, method)
    assert.equal(result.body, options.body)
    assert.equal(result.headers['Content-Type'], options.headers?.['Content-Type'])
    assert.equal(options.headers?.['X-Webhook-Secret'], undefined)
  }
})
