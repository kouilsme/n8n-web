import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const paths = new Set()
for (const file of ['douyin.json', 'n8nweb.json', 'n8nwebtests.json']) {
  test(`${file} is a portable inactive template without execution or account data`, () => {
    const flow = JSON.parse(read(file))
    assert.ok(flow.active === false)
    assert.ok(!flow.id && !flow.meta && !flow.versionId && !flow.staticData)
    assert.ok(Object.keys(flow.pinData ?? {}).length === 0)
    const names = new Set(flow.nodes.map(n => n.name))
    for (const [name, ports] of Object.entries(flow.connections)) {
      assert.ok(names.has(name))
      for (const edge of Object.values(ports).flat(2)) if (edge) assert.ok(names.has(edge.node))
    }
    const hooks = flow.nodes.filter(n => n.type === 'n8n-nodes-base.webhook')
    assert.ok(hooks.length > 0)
    for (const node of flow.nodes) {
      assert.ok(!node.credentials && !node.webhookId)
      if (node.parameters.workflowId) assert.ok(!node.parameters.workflowId.value && !node.parameters.workflowId.cachedResultUrl)
    }
    for (const { parameters } of hooks) {
      assert.equal(parameters.authentication, 'headerAuth')
      assert.ok(parameters.path.startsWith('example-') && !paths.has(parameters.path))
      paths.add(parameters.path)
    }
  })
}

test('only server templates reference example webhook hosts; frontend has no webhook configuration', () => {
  for (const file of ['production.env.example', 'backend/.env.example']) {
    const env = read(file)
    const hooks = env.split('\n').filter(line => /^(XHS|DOUYIN)_/.test(line))
    assert.equal(hooks.length, 11)
    for (const line of hooks) assert.ok(line.includes('=https://n8n.example.com/webhook/example-'))
    assert.ok(/^N8N_WEBHOOK_SECRET=$/m.test(env))
  }
  assert.ok(!/webhook\/|N8N_WEBHOOK_SECRET|START_WORKFLOW_URL/i.test(read('src/config.js')))
})
