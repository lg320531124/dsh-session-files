/**
 * dsh-session-files — Host half.
 *
 * A small, read-only companion for the Session panel: list files explicitly
 * delivered with the built-in present tool across ALL sessions, grouped by
 * their source Session. Session events stay the source of truth. No directory
 * is scanned, no file content is read, and no files are written.
 */
import { realpath, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'

export const NAME = 'dsh-session-files'
export const ROUTE_PREFIX = '/session-files'
export const MAX_SESSIONS = 256
export const MAX_FILES_PER_SESSION = 200
export const MAX_GLOBAL_FILES = 500
export const MAX_DESCRIPTION_CHARS = 500

function descriptionOf(file) {
  const raw = file.description != null ? file.description : file.desc
  return typeof raw === 'string' ? raw.trim().slice(0, MAX_DESCRIPTION_CHARS) : ''
}

/**
 * Read files declared by one deliverables/presented event.
 * Present does not touch the filesystem, so existence is checked only when the
 * list is read. The event supplies metadata, not trust.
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
  // seq is only comparable within one Session. Across Sessions the event time
  // decides which delivery is newer; using raw seq would let a long old session
  // beat a newer delivery in a short session.
  if (candidate.sessionId && current.sessionId && candidate.sessionId === current.sessionId
    && Number.isInteger(candidate.seq) && Number.isInteger(current.seq) && candidate.seq !== current.seq) {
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
        const candidate = { ...item, sessionId }
        const prev = bag.get(item.abs)
        if (prev && !newer(candidate, prev)) continue
        if (!prev && bag.size >= maxPerSession) bag.delete(bag.keys().next().value)
        else if (prev) bag.delete(item.abs)
        bag.set(item.abs, {
          ...candidate,
          root: resolve(root),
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
    /** Every cached delivery across sessions; each record carries sessionId and root. */
    all() {
      const out = []
      for (const bag of bySession.values()) out.push(...bag.values())
      return out
    },
    reset() { bySession.clear() },
    get size() { return bySession.size },
  }
}

/** The Session's workspace root, used only to resolve relative present paths and display paths. */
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
 * identity, so symlinks and duplicate offers collapse to one newest row.
 * Files explicitly delivered by present may live outside their Session
 * workspace (for example an Obsidian vault); those are included too. Missing
 * or unreadable files and directories are omitted.
 *
 * @param records cached deliveries, optionally carrying sessionId/root
 * @param root fallback workspace root for records without their own root
 * @param sessionTitles optional Map<sessionId, string | { title: string }>
 * @param limit maximum returned rows; total always counts all matches
 */
export async function existingDeliverables(records, root, sessionTitles = null, limit = MAX_FILES_PER_SESSION) {
  const rootCache = new Map()
  const canonicalRootOf = async (rawRoot) => {
    const key = resolve(rawRoot || process.cwd())
    if (!rootCache.has(key)) rootCache.set(key, realpath(key).catch(() => key))
    return rootCache.get(key)
  }
  const byPath = new Map()
  for (const record of records) {
    try {
      const st = await stat(record.abs)
      if (!st.isFile()) continue
      const canonical = await realpath(record.abs)
      const rawRoot = typeof record.root === 'string' && record.root ? record.root : root
      if (typeof rawRoot !== 'string' || !rawRoot) continue
      const canonicalRoot = await canonicalRootOf(rawRoot)
      const diff = relative(canonicalRoot, canonical)
      const inside = diff !== '' && diff !== '..' && !diff.startsWith('..' + sep) && !isAbsolute(diff)
      const rel = inside ? diff : canonical
      const current = byPath.get(canonical)
      if (current && !newer(record, current.record)) continue
      byPath.set(canonical, { record, rel, st })
    } catch { /* vanished or unreadable: omit */ }
  }
  const docs = [...byPath.entries()].map(([path, { record, rel, st }]) => {
    const sid = typeof record.sessionId === 'string' && record.sessionId ? record.sessionId : null
    let sessionTitle = ''
    if (sid && sessionTitles instanceof Map) {
      const value = sessionTitles.get(sid)
      if (typeof value === 'string') sessionTitle = value
      else if (value && typeof value.title === 'string') sessionTitle = value.title
    }
    return {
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
      sessionId: sid,
      sessionTitle,
    }
  }).sort((a, b) => (b.presentedAt - a.presentedAt) || a.rel.localeCompare(b.rel) || String(a.sessionId || '').localeCompare(String(b.sessionId || '')))
  const max = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : docs.length
  return { docs: docs.slice(0, max), total: docs.length }
}

/**
 * Global view across every session. One canonical file is counted once, under
 * the session that delivered it most recently; groups are ordered by each
 * session's newest delivered file. This makes sum(group.count) === total for
 * the non-truncated result.
 */
export async function globalDeliverablesPayload(records, sessionTitles = null) {
  const { docs, total } = await existingDeliverables(records, undefined, sessionTitles, Infinity)
  const bySession = new Map()
  for (const doc of docs) {
    const key = doc.sessionId || '__unknown__'
    let group = bySession.get(key)
    if (!group) {
      group = {
        sessionId: doc.sessionId,
        title: doc.sessionTitle || doc.sessionId || '',
        count: 0,
        lastPresentedAt: doc.presentedAt,
        files: [],
      }
      bySession.set(key, group)
    }
    group.count += 1
    group.files.push({ ...doc, sessionTitle: doc.sessionTitle || group.title })
  }
  const groups = [...bySession.values()].sort((a, b) => (b.lastPresentedAt - a.lastPresentedAt) || a.title.localeCompare(b.title))
  const sessions = groups.map(({ sessionId, title, count, lastPresentedAt }) => ({ sessionId, title, count, lastPresentedAt }))
  const ordered = []
  for (const group of groups) for (const doc of group.files) ordered.push(doc)
  const visible = ordered.slice(0, MAX_GLOBAL_FILES)
  return { docs: visible, total, sessionCount: sessions.length, sessions, truncated: visible.length < total }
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
 * Host plugin entry. Registers one metadata-only GET endpoint. Historical
 * sessions are scanned once through ctx.sessionQuery; live deliveries and
 * titles update the in-memory cache after that.
 */
export function apply(ctx) {
  const store = createDeliverableStore()
  const sessionTitles = new Map()

  const noteTitle = (sessionId, event) => {
    if (!sessionId || !event || event.type !== 'session/title') return
    const title = event.data && typeof event.data.title === 'string' ? event.data.title.trim() : ''
    if (!title) return
    const prev = sessionTitles.get(sessionId)
    const seq = Number.isInteger(event.seq) ? event.seq : -1
    const time = Number.isFinite(event.time) ? event.time : 0
    if (prev && (seq < prev.seq || (seq === prev.seq && time < prev.time))) return
    sessionTitles.set(sessionId, { title, seq, time })
  }

  ctx.on('session/event', (session, event) => {
    if (!event) return
    const sessionId = session && typeof session.id === 'string' ? session.id : ''
    if (!sessionId) return
    if (event.type === 'session/title') noteTitle(sessionId, event)
    else if (event.type === 'deliverables/presented') store.note(sessionId, event, sessionRoot(session))
  }, { global: true })

  ctx.inject(['webServer', 'sessionQuery'], (webCtx) => {
    const query = webCtx.sessionQuery
    const seen = new Set()
    let refreshPromise = null

    const scanOne = async (record) => {
      const header = record && record.header ? record.header : {}
      const sessionId = typeof header.id === 'string' ? header.id : ''
      if (!sessionId || seen.has(sessionId)) return
      seen.add(sessionId)
      try {
        const snapshot = await query.readSession(sessionId)
        const events = snapshot && Array.isArray(snapshot.events) ? snapshot.events : []
        const root = sessionRoot({ header: snapshot && snapshot.session ? snapshot.session : header })
        const inherited = snapshot && Number.isInteger(snapshot.inheritedEventCount) ? snapshot.inheritedEventCount : 0
        for (let index = 0; index < events.length; index += 1) {
          const event = events[index]
          if (!event) continue
          if (event.type === 'session/title') noteTitle(sessionId, event)
          if (index >= inherited && event.type === 'deliverables/presented') store.note(sessionId, event, root)
        }
      } catch { /* an unreadable historical session is skipped; other sessions still count */ }
    }

    const refresh = async () => {
      if (refreshPromise) return refreshPromise
      refreshPromise = (async () => {
        const records = await query.listSessions()
        if (!Array.isArray(records)) return
        for (const record of records) await scanOne(record)
      })()
      try {
        await refreshPromise
      } finally {
        refreshPromise = null
      }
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
        await refresh()
        const payload = await globalDeliverablesPayload(store.all(), sessionTitles)
        sendJson(res, 200, { ok: true, scope: 'global', mode: 'deliverables', ...payload })
      } catch {
        sendJson(res, 500, { ok: false, code: 'internal-error', docs: [] })
      }
    }

    webCtx.effect(() => {
      const unregister = webCtx.webServer.register({ kind: 'prefix', path: ROUTE_PREFIX, handler })
      console.log('[dsh-session-files] ready: GET /session-files/api/list (global across sessions)')
      return () => unregister()
    }, 'dsh-session-files: host route')
  })
}
