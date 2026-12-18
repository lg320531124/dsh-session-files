/**
 * dsh-session-files — Host half.
 *
 * A small, read-only companion for the Session panel: list the files this
 * Session explicitly delivered with the built-in present tool. The source of
 * truth is the Session's own deliverables/presented events. No directory is
 * scanned, no file content is read, and no files are written.
 */
import { realpath, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'

export const NAME = 'dsh-session-files'
export const ROUTE_PREFIX = '/session-files'
export const MAX_SESSIONS = 24
export const MAX_FILES_PER_SESSION = 200
export const MAX_DESCRIPTION_CHARS = 500

function descriptionOf(file) {
  const raw = file.description != null ? file.description : file.desc
  return typeof raw === 'string' ? raw.trim().slice(0, MAX_DESCRIPTION_CHARS) : ''
}

/**
 * Read files declared by one deliverables/presented event.
 * Present does not touch the filesystem, so existence and containment are
 * checked only when the list is read. The event supplies metadata, not trust.
 */
export function deliverablesFromEvent(event, root) {
  if (!event || event.type !== 'deliverables/presented') return []
  if (typeof root !== 'string' || !root) return []
  const data = event.data && typeof event.data === 'object' ? event.data : {}
  const files = Array.isArray(data.files) ? data.files : []
  if (files.length === 0) return []
  const time = Number.isFinite(event.time) ? event.time : 0
  const seq = Number.isInteger(event.seq) ? event.seq : -1
  const turn = Number.isInteger(data.turn) ? data.turn : null
  const callId = typeof data.callId === 'string' ? data.callId : ''
  const out = []
  for (const file of files) {
    if (!file || typeof file !== 'object' || typeof file.path !== 'string') continue
    const raw = file.path
    if (!raw || raw.length > 4096 || raw.includes('\0')) continue
    out.push({
      abs: resolve(root, raw),
      description: descriptionOf(file),
      turn,
      callId,
      time,
      seq,
    })
  }
  return out
}

function newer(candidate, current) {
  if (Number.isInteger(candidate.seq) && Number.isInteger(current.seq) && candidate.seq !== current.seq) {
    return candidate.seq > current.seq
  }
  return candidate.time >= current.time
}

/** Bounded derived cache. Session events stay the source of truth. */
export function createDeliverableStore(options = {}) {
  const maxSessions = Number.isFinite(options.maxSessions) ? options.maxSessions : MAX_SESSIONS
  const maxPerSession = Number.isFinite(options.maxPerSession) ? options.maxPerSession : MAX_FILES_PER_SESSION
  const bySession = new Map()

  const touch = (sessionId) => {
    let bag = bySession.get(sessionId)
    if (!bag) bag = new Map()
    else bySession.delete(sessionId)
    bySession.set(sessionId, bag)
    return bag
  }

  return {
    note(sessionId, event, root) {
      if (typeof sessionId !== 'string' || !sessionId) return 0
      const items = deliverablesFromEvent(event, root)
      if (items.length === 0) return 0
      const bag = touch(sessionId)
      for (const item of items) {
        const prev = bag.get(item.abs)
        if (prev && !newer(item, prev)) continue
        if (!prev && bag.size >= maxPerSession) bag.delete(bag.keys().next().value)
        else if (prev) bag.delete(item.abs)
        bag.set(item.abs, {
          ...item,
          firstPresentedAt: prev && Number.isFinite(prev.firstPresentedAt) ? prev.firstPresentedAt : item.time,
        })
      }
      while (bySession.size > maxSessions) bySession.delete(bySession.keys().next().value)
      return items.length
    },
    list(sessionId) {
      const bag = bySession.get(sessionId)
      return bag ? [...bag.values()] : []
    },
    reset() { bySession.clear() },
    get size() { return bySession.size },
  }
}

/** The Session's workspace root. Deliverables outside it are never exposed. */
export function sessionRoot(session) {
  let root = ''
  try {
    if (session && session.header && typeof session.header.cwd === 'string') root = session.header.cwd
  } catch { /* fall back to the launch directory */ }
  if (!root) root = process.cwd()
  if (root.startsWith('~')) root = join(homedir(), root.slice(1))
  return resolve(root)
}

/**
 * Current stat facts for existing delivered files. A canonical path is the
 * identity, so symlinked roots and duplicate offers collapse to one newest
 * row. Files explicitly delivered by present may live outside the Session
 * workspace (for example an Obsidian vault); those are included too. Missing
 * or unreadable files and directories are omitted.
 */
export async function existingDeliverables(records, root) {
  let canonicalRoot = root
  try { canonicalRoot = await realpath(root) } catch { /* compare with the recorded root */ }
  const byPath = new Map()
  for (const record of records) {
    try {
      const st = await stat(record.abs)
      if (!st.isFile()) continue
      const canonical = await realpath(record.abs)
      const diff = relative(canonicalRoot, canonical)
      const inside = diff !== '' && diff !== '..' && !diff.startsWith('..' + sep) && !isAbsolute(diff)
      const rel = inside ? diff : canonical
      const current = byPath.get(canonical)
      if (current && !newer(record, current.record)) continue
      byPath.set(canonical, { record, rel, st })
    } catch { /* vanished or unreadable: omit */ }
  }
  const docs = [...byPath.entries()].map(([path, { record, rel, st }]) => ({
    path,
    rel: rel.split(sep).join('/'),
    name: basename(path),
    title: basename(path),
    ext: extname(path).slice(1).toLowerCase(),
    description: record.description,
    size: st.size,
    mtimeMs: Number.isFinite(st.mtimeMs) ? st.mtimeMs : record.time,
    presentedAt: record.time,
    turn: record.turn,
  })).sort((a, b) => (b.presentedAt - a.presentedAt) || a.rel.localeCompare(b.rel))
  return { docs: docs.slice(0, MAX_FILES_PER_SESSION), total: docs.length }
}

function isLoopback(address) {
  if (!address) return false
  return address === '::1' || address === '127.0.0.1' || address.startsWith('::ffff:127.')
}

function sendJson(res, status, body) {
  const text = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(text),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'none'; sandbox",
  })
  res.end(text)
}

/**
 * Host plugin entry. Registers one metadata-only GET endpoint and keeps a
 * bounded per-session cache fed by live deliverables/presented events.
 */
export function apply(ctx) {
  const store = createDeliverableStore()
  const backfilled = new Set()

  ctx.on('session/event', (session, event) => {
    if (!event || event.type !== 'deliverables/presented') return
    const sessionId = session && typeof session.id === 'string' ? session.id : ''
    if (!sessionId) return
    store.note(sessionId, event, sessionRoot(session))
  }, { global: true })

  ctx.inject(['webServer', 'sessions'], (webCtx) => {
    const ensureBackfill = (session, sessionId) => {
      if (backfilled.has(sessionId)) return
      if (!session || typeof session.snapshotEvents !== 'function') return
      backfilled.add(sessionId)
      while (backfilled.size > MAX_SESSIONS) backfilled.delete(backfilled.values().next().value)
      try {
        const root = sessionRoot(session)
        for (const event of (session.snapshotEvents() || [])) store.note(sessionId, event, root)
      } catch { /* an unreadable historical log just yields no backfilled rows */ }
    }

    const handler = async (req, res) => {
      if (!isLoopback(req.socket && req.socket.remoteAddress)) {
        sendJson(res, 403, { ok: false, code: 'loopback-only' })
        return
      }
      if (req.method !== 'GET') {
        sendJson(res, 405, { ok: false, code: 'method-not-allowed' })
        return
      }
      try {
        const url = new URL(req.url || '/', 'http://localhost')
        if (url.pathname !== `${ROUTE_PREFIX}/api/list`) {
          sendJson(res, 404, { ok: false, code: 'not-found' })
          return
        }
        const sessionId = url.searchParams.get('sessionId') || ''
        if (!sessionId || sessionId.length > 512) {
          sendJson(res, 400, { ok: false, code: 'missing-session-id', docs: [] })
          return
        }
        let session
        try { session = webCtx.sessions.get(sessionId) } catch { session = undefined }
        if (!session) {
          sendJson(res, 404, { ok: false, code: 'session-not-found', docs: [] })
          return
        }
        ensureBackfill(session, sessionId)
        const { docs, total } = await existingDeliverables(store.list(sessionId), sessionRoot(session))
        sendJson(res, 200, { ok: true, scope: 'session', sessionId, docs, total })
      } catch {
        sendJson(res, 500, { ok: false, code: 'internal-error', docs: [] })
      }
    }

    webCtx.effect(() => {
      const unregister = webCtx.webServer.register({ kind: 'prefix', path: ROUTE_PREFIX, handler })
      console.log('[dsh-session-files] ready: GET /session-files/api/list')
      return () => unregister()
    }, 'dsh-session-files: host route')
  })
}
