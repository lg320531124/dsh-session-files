import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, symlink, writeFile, rm, realpath } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  apply, deliverablesFromEvent, createDeliverableStore, existingDeliverables,
  globalDeliverablesPayload,
} from '../index.js'

function presented(files, { time = 1000, seq = 1, turn = 1, callId = 'c1' } = {}) {
  return { type: 'deliverables/presented', time, seq, data: { turn, callId, files } }
}
function titled(title, { time = 10, seq = 0 } = {}) {
  return { type: 'session/title', time, seq, data: { title, messageSeqs: [], source: { kind: 'fallback' } } }
}

test('deliverablesFromEvent only reads explicit present records and both description spellings', () => {
  const root = '/workspace'
  const e = presented([
    { path: '/workspace/a.html', desc: 'A' },
    { path: '/workspace/b.md', description: 'B' },
    { path: 'docs/c.png', desc: 'C' },
    { path: '' }, null, { description: 'no path' },
  ], { turn: 3, callId: 'call3' })
  const got = deliverablesFromEvent(e, root)
  assert.deepEqual(got.map((x) => x.abs), ['/workspace/a.html', '/workspace/b.md', '/workspace/docs/c.png'])
  assert.deepEqual(got.map((x) => x.description), ['A', 'B', 'C'])
  assert.equal(got[0].turn, 3)
  assert.equal(got[0].callId, 'call3')
  for (const type of ['tool/call', 'tool/result', 'assistant/message', 'deliverables/other']) {
    assert.deepEqual(deliverablesFromEvent({ ...e, type }, root), [])
  }
  assert.deepEqual(deliverablesFromEvent(e, ''), [])
})

test('deliverable store dedupes by path, keeps the newest description, and bounds state', () => {
  const store = createDeliverableStore({ maxSessions: 1, maxPerSession: 2 })
  store.note('s1', presented([{ path: '/w/a.html', desc: 'old' }], { seq: 10, time: 10 }), '/w')
  store.note('s1', presented([{ path: '/w/b.md' }], { seq: 11, time: 11 }), '/w')
  assert.deepEqual(store.list('s1').map((x) => x.abs), ['/w/a.html', '/w/b.md'])
  assert.equal(store.list('s1')[0].sessionId, 's1')
  assert.equal(store.list('s1')[0].root, '/w')
  store.note('s1', presented([{ path: '/w/a.html', desc: 'new' }], { seq: 12, time: 12 }), '/w')
  assert.equal(store.list('s1').find((x) => x.abs === '/w/a.html').description, 'new')
  store.note('s1', presented([{ path: '/w/a.html', desc: 'stale' }], { seq: 9, time: 9 }), '/w')
  assert.equal(store.list('s1').find((x) => x.abs === '/w/a.html').description, 'new')
  store.note('s1', presented([{ path: '/w/c.txt' }], { seq: 13, time: 13 }), '/w')
  assert.equal(store.list('s1').length, 2)
  assert.deepEqual(store.list('s1').map((x) => x.abs).sort(), ['/w/a.html', '/w/c.txt'])
  assert.equal(store.all().length, 2)
  store.note('s2', presented([{ path: '/w/x.md' }], { seq: 1, time: 1 }), '/w')
  assert.deepEqual(store.list('s1'), [])
  assert.equal(store.all().length, 1)
})

test('existingDeliverables includes explicitly presented outside files, filters missing ones, and follows symlinked roots', async () => {
  const real = await mkdtemp(join(tmpdir(), 'session-files-real-'))
  const linkParent = await mkdtemp(join(tmpdir(), 'session-files-link-'))
  const linked = join(linkParent, 'workspace')
  const outside = await mkdtemp(join(tmpdir(), 'session-files-outside-'))
  try {
    await mkdir(join(real, 'docs'), { recursive: true })
    await writeFile(join(real, 'report.html'), '<h1>report</h1>')
    await writeFile(join(real, 'docs', 'note.md'), '# note')
    await symlink(real, linked, 'dir')
    await writeFile(join(outside, 'secret.txt'), 'explicitly presented outside file')
    const store = createDeliverableStore()
    store.note('s1', presented([{ path: join(real, 'report.html'), desc: 'Report v1' }, { path: join(real, 'gone.md') }, { path: join(outside, 'secret.txt'), desc: 'Outside' }], { time: 100, seq: 1 }), linked)
    store.note('s1', presented([{ path: join(linked, 'report.html'), desc: 'Report v2' }, { path: join(linked, 'docs', 'note.md') }], { time: 200, seq: 2 }), linked)
    const { docs, total } = await existingDeliverables(store.list('s1'), linked)
    const canonical = await realpath(real)
    const canonicalOutside = await realpath(outside)
    assert.equal(total, 3, 'missing removed; explicit present outside workspace retained')
    const outsideDoc = docs.find((x) => x.path === join(canonicalOutside, 'secret.txt'))
    assert.ok(outsideDoc)
    assert.equal(outsideDoc.description, 'Outside')
    assert.equal(outsideDoc.rel, join(canonicalOutside, 'secret.txt'))
    assert.ok(docs.some((x) => x.rel === 'docs/note.md'))
    assert.equal(docs.find((x) => x.rel === 'report.html').description, 'Report v2')
    assert.equal(docs.find((x) => x.rel === 'report.html').path, join(canonical, 'report.html'))
  } finally {
    await rm(real, { recursive: true, force: true })
    await rm(linkParent, { recursive: true, force: true })
    await rm(outside, { recursive: true, force: true })
  }
})

test('globalDeliverablesPayload merges all sessions, assigns a repeated file to its latest session, and groups counts', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'session-files-group-'))
  try {
    const a = join(dir, 'a.txt')
    const b = join(dir, 'b.txt')
    await writeFile(a, 'a')
    await writeFile(b, 'b')
    const records = [
      { sessionId: 's1', root: dir, abs: a, description: 'old', time: 100, seq: 1 },
      { sessionId: 's1', root: dir, abs: join(dir, 'missing.txt'), description: 'gone', time: 200, seq: 2 },
      { sessionId: 's2', root: dir, abs: b, description: 'bee', time: 300, seq: 1 },
      // Deliberately lower seq than s1: seq is per-session, time must decide across sessions.
      { sessionId: 's2', root: dir, abs: a, description: 'new', time: 400, seq: 0 },
    ]
    const titles = new Map([['s1', { title: 'First' }], ['s2', { title: 'Second' }]])
    const data = await globalDeliverablesPayload(records, titles)
    assert.equal(data.total, 2)
    assert.equal(data.sessionCount, 1, 'both existing unique files were delivered most recently by s2')
    assert.deepEqual(data.sessions, [{ sessionId: 's2', title: 'Second', count: 2, lastPresentedAt: 400 }])
    assert.deepEqual(data.docs.map((x) => [x.name, x.description, x.sessionId, x.sessionTitle]), [
      ['a.txt', 'new', 's2', 'Second'],
      ['b.txt', 'bee', 's2', 'Second'],
    ])
    assert.equal(data.docs.reduce((n, x) => n + 1, 0), data.total)
  } finally { await rm(dir, { recursive: true, force: true }) }
})

function fakeResponse() {
  const out = { status: 0, headers: null, body: '' }
  return { out, res: { writeHead(status, headers) { out.status = status; out.headers = headers }, end(text) { out.body = text } } }
}

test('apply aggregates every persisted session, updates live, never rescans unchanged sessions, and keeps GET/loopback guards', async () => {
  const wsA = await mkdtemp(join(tmpdir(), 'session-files-wsA-'))
  const wsB = await mkdtemp(join(tmpdir(), 'session-files-wsB-'))
  const vault = await mkdtemp(join(tmpdir(), 'session-files-vault-'))
  try {
    const a = join(wsA, 'a.md')
    const live = join(wsA, 'live.md')
    const b = join(wsB, 'b.html')
    const extra = join(wsB, 'extra.md')
    const shared = join(vault, 'shared.md')
    await writeFile(a, '# A')
    await writeFile(live, '# live')
    await writeFile(b, '<h1>B</h1>')
    await writeFile(extra, '# extra')
    await writeFile(shared, '# shared')
    const sharedOld = presented([{ path: shared, desc: 'Shared old' }], { time: 100, seq: 1 })
    const s1events = [titled('Alpha', { time: 10, seq: 0 }), sharedOld, presented([{ path: a, desc: 'A doc' }], { time: 110, seq: 2 })]
    const s2events = [
      s1events[0], // inherited title prefix
      s1events[1], // inherited deliver: must not be counted twice under the child
      titled('Beta', { time: 200, seq: 2 }),
      presented([{ path: b, desc: 'B doc' }], { time: 250, seq: 3 }),
      presented([{ path: extra, desc: 'Extra doc' }], { time: 300, seq: 4 }),
      presented([{ path: shared, desc: 'Shared new' }], { time: 400, seq: 5 }),
    ]
    const sessions = {
      s1: { session: { id: 's1', cwd: wsA }, inheritedEventCount: 0, events: s1events },
      s2: { session: { id: 's2', cwd: wsB }, inheritedEventCount: 2, events: s2events },
    }
    const reads = []
    let handler
    let registered
    let eventListener
    const fake = {
      on(name, fn) { if (name === 'session/event') eventListener = fn },
      inject(deps, cb) {
        cb({
          webServer: { register(opt) { registered = opt; handler = opt.handler; return () => {} } },
          sessionQuery: {
            async listSessions() { return [{ header: { id: 's1', cwd: wsA } }, { header: { id: 's2', cwd: wsB } }] },
            async readSession(id) { reads.push(id); return sessions[id] },
          },
          effect(fn) { fn() },
        })
      },
    }
    apply(fake)
    assert.equal(registered.path, '/session-files')
    let { out, res } = fakeResponse()
    await handler({ method: 'GET', url: '/session-files/api/list', socket: { remoteAddress: '127.0.0.1' } }, res)
    assert.equal(out.status, 200)
    assert.equal(out.headers['content-type'], 'application/json; charset=utf-8')
    assert.equal(out.headers['x-content-type-options'], 'nosniff')
    let data = JSON.parse(out.body)
    assert.equal(data.ok, true)
    assert.equal(data.scope, 'global')
    assert.equal(data.total, 4)
    assert.equal(data.sessionCount, 2)
    assert.deepEqual(reads, ['s1', 's2'])
    assert.deepEqual(data.sessions, [
      { sessionId: 's2', title: 'Beta', count: 3, lastPresentedAt: 400 },
      { sessionId: 's1', title: 'Alpha', count: 1, lastPresentedAt: 110 },
    ])
    assert.deepEqual(data.docs.map((x) => [x.sessionId, x.name, x.description]), [
      ['s2', 'shared.md', 'Shared new'],
      ['s2', 'extra.md', 'Extra doc'],
      ['s2', 'b.html', 'B doc'],
      ['s1', 'a.md', 'A doc'],
    ])
    assert.equal(data.docs.find((x) => x.name === 'extra.md').rel, 'extra.md')
    assert.equal(data.docs.find((x) => x.name === 'shared.md').rel, join(await realpath(vault), 'shared.md'))
    assert.ok(!('text' in data.docs[0]))

    // A second poll reuses headers/store; unchanged sessions are not re-read.
    ;({ out, res } = fakeResponse())
    await handler({ method: 'GET', url: '/session-files/api/list', socket: { remoteAddress: '127.0.0.1' } }, res)
    assert.equal(out.status, 200)
    assert.deepEqual(reads, ['s1', 's2'])

    // Live delivery + rename from another session are reflected immediately.
    eventListener({ id: 's1', header: { cwd: wsA } }, presented([{ path: live, desc: 'Live doc' }], { time: 500, seq: 3 }))
    eventListener({ id: 's1', header: { cwd: wsA } }, titled('Alpha live', { time: 510, seq: 4 }))
    ;({ out, res } = fakeResponse())
    await handler({ method: 'GET', url: '/session-files/api/list', socket: { remoteAddress: '127.0.0.1' } }, res)
    data = JSON.parse(out.body)
    assert.equal(data.total, 5)
    assert.equal(data.sessions[0].sessionId, 's1')
    assert.equal(data.sessions[0].title, 'Alpha live')
    assert.equal(data.sessions[0].count, 2)
    assert.equal(data.sessions[0].lastPresentedAt, 500)
    assert.equal(data.docs[0].name, 'live.md')
    assert.equal(reads.length, 2, 'live events do not trigger historical re-reads')

    ;({ out, res } = fakeResponse())
    await handler({ method: 'GET', url: '/session-files/api/list', socket: { remoteAddress: '10.0.0.2' } }, res)
    assert.equal(out.status, 403)
    ;({ out, res } = fakeResponse())
    await handler({ method: 'POST', url: '/session-files/api/list', socket: { remoteAddress: '127.0.0.1' } }, res)
    assert.equal(out.status, 405)
    ;({ out, res } = fakeResponse())
    await handler({ method: 'GET', url: '/session-files/other', socket: { remoteAddress: '127.0.0.1' } }, res)
    assert.equal(out.status, 404)
  } finally {
    await rm(wsA, { recursive: true, force: true })
    await rm(wsB, { recursive: true, force: true })
    await rm(vault, { recursive: true, force: true })
  }
})
