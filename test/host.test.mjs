import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, symlink, writeFile, rm, realpath, rename } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply, deliverablesFromEvent, createDeliverableStore, existingDeliverables } from '../index.js'

function presented(files, { time = 1000, seq = 1, turn = 1, callId = 'c1' } = {}) {
  return { type: 'deliverables/presented', time, seq, data: { turn, callId, files } }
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
  store.note('s1', presented([{ path: '/w/a.html', desc: 'new' }], { seq: 12, time: 12 }), '/w')
  assert.equal(store.list('s1').find((x) => x.abs === '/w/a.html').description, 'new')
  store.note('s1', presented([{ path: '/w/a.html', desc: 'stale' }], { seq: 9, time: 9 }), '/w')
  assert.equal(store.list('s1').find((x) => x.abs === '/w/a.html').description, 'new')
  store.note('s1', presented([{ path: '/w/c.txt' }], { seq: 13, time: 13 }), '/w')
  assert.equal(store.list('s1').length, 2)
  assert.deepEqual(store.list('s1').map((x) => x.abs).sort(), ['/w/a.html', '/w/c.txt'])
  store.note('s2', presented([{ path: '/w/x.md' }], { seq: 1, time: 1 }), '/w')
  assert.deepEqual(store.list('s1'), [])
})

test('existingDeliverables includes explicitly presented outside files, filters missing ones, and returns canonical paths', async () => {
  const real = await mkdtemp(join(tmpdir(), 'session-files-real-'))
  const linkParent = await mkdtemp(join(tmpdir(), 'session-files-link-'))
  const linked = join(linkParent, 'workspace')
  try {
    await mkdir(join(real, 'docs'), { recursive: true })
    await writeFile(join(real, 'report.html'), '<h1>report</h1>')
    await writeFile(join(real, 'docs', 'note.md'), '# note')
    await symlink(real, linked, 'dir')
    const outside = await mkdtemp(join(tmpdir(), 'session-files-outside-'))
    await writeFile(join(outside, 'secret.txt'), 'secret')
    try {
      const store = createDeliverableStore()
      const events = [
        presented([{ path: join(real, 'report.html'), desc: 'Report v1' }, { path: join(real, 'gone.md') }, { path: join(outside, 'secret.txt') }], { time: 100, seq: 1 }),
        presented([{ path: join(linked, 'report.html'), desc: 'Report v2' }, { path: join(linked, 'docs', 'note.md') }], { time: 200, seq: 2 }),
      ]
      for (const e of events) store.note('s1', e, linked)
      const { docs, total } = await existingDeliverables(store.list('s1'), linked)
      const canonical = await realpath(real)
      const canonicalOutside = await realpath(outside)
      assert.equal(total, 3, '缺失去除，但显式 present 的工作区外文件要保留')
      const outsideDoc = docs.find((x) => x.path === join(canonicalOutside, 'secret.txt'))
      assert.ok(outsideDoc, 'Obsidian 风格的外部交付文件不能因不在工作区被过滤')
      assert.equal(outsideDoc.rel, join(canonicalOutside, 'secret.txt'))
      assert.equal(outsideDoc.name, 'secret.txt')
      assert.ok(docs.some((x) => x.rel === 'docs/note.md'))
      assert.equal(docs.find((x) => x.rel === 'report.html').description, 'Report v2')
      assert.equal(docs.find((x) => x.rel === 'report.html').path, join(canonical, 'report.html'))
      assert.ok(docs.some((x) => x.rel === 'report.html'))
    } finally { await rm(outside, { recursive: true, force: true }) }
  } finally {
    await rm(real, { recursive: true, force: true })
    await rm(linkParent, { recursive: true, force: true })
  }
})

test('existingDeliverables follows an explicitly presented file relocated under its original folder tree', async () => {
  const base = await mkdtemp(join(tmpdir(), 'session-files-moved-'))
  try {
    const oldDir = join(base, '旧目录')
    const newDir = join(base, '公考')
    await mkdir(oldDir, { recursive: true })
    const oldPath = join(oldDir, '翻译推理讲义_20261209.md')
    await writeFile(oldPath, '# moved notes')
    const store = createDeliverableStore()
    store.note('s1', presented([{ path: oldPath, desc: 'Moved Obsidian notes' }], { time: 100, seq: 1 }), join(base, 'workspace'))
    await mkdir(newDir, { recursive: true })
    const newPath = join(newDir, '翻译推理讲义_20261209.md')
    await rename(oldPath, newPath)
    await rm(oldDir, { recursive: true, force: true })
    // The old folder vanished too: lookup climbs to the nearest existing
    // ancestor (base), finds the same basename in the new sibling folder, and reports its new path.
    const cache = new Map()
    const first = await existingDeliverables(store.list('s1'), join(base, 'workspace'), cache)
    assert.equal(first.total, 1)
    assert.equal(first.docs[0].path, await realpath(newPath))
    assert.equal(first.docs[0].description, 'Moved Obsidian notes')
    assert.equal(first.docs[0].name, '翻译推理讲义_20261209.md')
    const second = await existingDeliverables(store.list('s1'), join(base, 'workspace'), cache)
    assert.equal(second.total, 1)
    assert.equal(second.docs[0].path, first.docs[0].path)
  } finally { await rm(base, { recursive: true, force: true }) }
})

function fakeResponse() {
  const out = { status: 0, headers: null, body: '' }
  return { out, res: { writeHead(status, headers) { out.status = status; out.headers = headers }, end(text) { out.body = text } } }
}

test('apply route is loopback GET metadata-only and serves this session’s existing files', async () => {
  const root = await mkdtemp(join(tmpdir(), 'session-files-http-'))
  try {
    await writeFile(join(root, 'report.html'), '<h1>hi</h1>')
    const events = [presented([{ path: join(root, 'report.html'), desc: 'Report' }, { path: join(root, 'missing.md') }], { time: 123, seq: 4, turn: 2 })]
    const session = { id: 's1', header: { cwd: root }, snapshotEvents: () => events }
    let handler
    let registered
    const fake = {
      on() {},
      inject(deps, cb) { cb({ webServer: { register(opt) { registered = opt; handler = opt.handler; return () => {} } }, sessions: { get: (id) => id === 's1' ? session : undefined }, effect(fn) { fn() } }) },
    }
    apply(fake)
    assert.equal(registered.path, '/session-files')
    let { out, res } = fakeResponse()
    await handler({ method: 'GET', url: '/session-files/api/list?sessionId=s1', socket: { remoteAddress: '127.0.0.1' } }, res)
    assert.equal(out.status, 200)
    assert.equal(out.headers['content-type'], 'application/json; charset=utf-8')
    assert.equal(out.headers['x-content-type-options'], 'nosniff')
    const data = JSON.parse(out.body)
    assert.equal(data.ok, true)
    assert.equal(data.sessionId, 's1')
    assert.equal(data.total, 1)
    assert.equal(data.docs[0].name, 'report.html')
    assert.equal(data.docs[0].description, 'Report')
    assert.equal(data.docs[0].ext, 'html')
    assert.ok(!('text' in data.docs[0]))
    assert.ok(data.docs[0].path.startsWith(await realpath(root)))

    ;({ out, res } = fakeResponse())
    await handler({ method: 'GET', url: '/session-files/api/list?sessionId=s1', socket: { remoteAddress: '10.0.0.2' } }, res)
    assert.equal(out.status, 403)
    ;({ out, res } = fakeResponse())
    await handler({ method: 'POST', url: '/session-files/api/list?sessionId=s1', socket: { remoteAddress: '127.0.0.1' } }, res)
    assert.equal(out.status, 405)
    ;({ out, res } = fakeResponse())
    await handler({ method: 'GET', url: '/session-files/api/list?sessionId=nope', socket: { remoteAddress: '127.0.0.1' } }, res)
    assert.equal(out.status, 404)
    ;({ out, res } = fakeResponse())
    await handler({ method: 'GET', url: '/session-files/api/list', socket: { remoteAddress: '127.0.0.1' } }, res)
    assert.equal(out.status, 400)
  } finally { await rm(root, { recursive: true, force: true }) }
})
