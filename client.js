window.__ModuleLoader__.load({
  id: 'dsh-session-files',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'sessionFiles'
    const STYLE_ID = 'dsh-session-files-style'
    const LIST_API = '/session-files/api/list'
    const POLL_MS = 5000
    const MAX_EXT_LABEL = 5
    const CSS = "\n.sfiles-entry{min-width:0}\n.sfiles-count{display:inline-flex;flex:none;align-items:center;justify-content:center;min-width:16px;color:var(--dsw-alias-label-tertiary);font-size:13px;font-variant-numeric:tabular-nums;line-height:20px}\n.sfiles-chevron{display:inline-flex;flex:none;align-items:center;justify-content:center;width:16px;height:16px;color:var(--dsw-alias-label-tertiary);opacity:.7;transition:transform .16s ease;transform:rotate(0deg)}\n.sfiles-chevron.open{transform:rotate(90deg)}\n.sfiles-list{margin:3px 0 2px;padding:4px 0 0;border-top:0.5px solid var(--dsw-alias-border-l2);display:flex;flex-direction:column;gap:1px}\n.sfiles-file{min-width:0}\n.sfiles-file [data-row-part='lines']{text-align:start}\n.sfiles-filename{font-weight:500}\n.sfiles-ext{display:inline-flex;flex:none;align-items:center;height:17px;padding:0 4px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:4px;color:var(--dsw-alias-label-tertiary);font-size:10px;font-weight:500;letter-spacing:.02em;line-height:1}\n.sfiles-state{padding:6px 8px;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:17px;white-space:normal}\n.sfiles-error{color:var(--dsw-alias-label-secondary)}\n.sfiles-hint{display:block;margin-top:2px}\n.sfiles-retry{margin:0;padding:2px 4px;border:0;border-radius:var(--dsw-radius-xs);background:transparent;color:var(--dsw-alias-state-business-primary);font:inherit;text-decoration:underline;cursor:pointer}\n.sfiles-retry:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}\n.sfiles-action-error{padding:4px 8px 0}\n\n.sfiles-group{display:flex;flex-direction:column;gap:1px;min-width:0}\n.sfiles-group + .sfiles-group{margin-top:3px;padding-top:3px;border-top:0.5px solid var(--dsw-alias-border-l2)}\n.sfiles-grouphead{display:flex;align-items:center;gap:6px;min-width:0;padding:3px 8px 2px 30px;color:var(--dsw-alias-label-tertiary);font-size:11px;font-weight:500;line-height:17px}\n.sfiles-grouptitle{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sfiles-groupcount{flex:none;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}\n"

    const ZH = {
  "row.label": "文件",
  "row.aria.loading": "全局文件，正在读取所有会话的交付记录",
  "row.aria.collapsed": "全局文件共 {n} 个，来自 {s} 个会话，展开清单",
  "row.aria.expanded": "全局文件共 {n} 个，来自 {s} 个会话，收起清单",
  "row.title": "全局：所有会话通过 present 交付的文件，点击展开",
  "row.titleOpen": "全局：所有会话通过 present 交付的文件，点击收起",
  "row.aria.error": "文件，读取所有会话的交付记录失败，展开查看详情并重试",
  "list.aria": "所有会话交付的文件：共 {n} 个，来自 {s} 个会话",
  "list.ariaLoading": "正在读取所有会话的交付文件",
  "list.ariaError": "所有会话的交付文件读取失败",
  "list.loading": "正在读取所有会话的交付文件…",
  "list.empty": "所有会话还没有通过 present 交付的文件。",
  "list.emptyHint": "只列出所有会话明确交付、且仍存在的文件；同一文件只计一次，归在最近交付它的会话下。",
  "list.truncated": "只显示最新的 {shown} 个，共 {total} 个。",
  "list.error": "暂时读不到所有会话的交付记录。",
  "list.retry": "重试",
  "list.openError": "打不开这个文件，请从官方文件树重试。",
  "list.workspaceRoot": "工作区根目录",
  "file.aria": "在右侧预览中打开 {name}",
  "group.aria": "{title}，{n} 个文件",
  "group.untitled": "未命名会话"
}
    const EN = {
  "row.label": "Files",
  "row.aria.loading": "Global files, loading delivered documents from all sessions",
  "row.aria.collapsed": "Global files: total {n} across {s} sessions, show list",
  "row.aria.expanded": "Global files: total {n} across {s} sessions, hide list",
  "row.title": "Global: files delivered with present across all sessions. Click to expand.",
  "row.titleOpen": "Global: files delivered with present across all sessions. Click to collapse.",
  "row.aria.error": "Files, could not read delivered documents from all sessions. Expand for details and retry.",
  "list.aria": "Delivered files across all sessions: total {n} from {s} sessions",
  "list.ariaLoading": "Loading delivered files from all sessions",
  "list.ariaError": "Could not read delivered files from all sessions",
  "list.loading": "Loading delivered files from all sessions…",
  "list.empty": "No files have been delivered with present in any session yet.",
  "list.emptyHint": "Lists existing files explicitly delivered by any session. Each file is counted once under its latest delivering session.",
  "list.truncated": "Showing the newest {shown} of {total} files.",
  "list.error": "Could not read delivered documents from all sessions right now.",
  "list.retry": "Retry",
  "list.openError": "Could not open that file. Try the official Files tree.",
  "list.workspaceRoot": "Workspace root",
  "file.aria": "Open {name} in the right sidebar preview",
  "group.aria": "{title}, {n} files",
  "group.untitled": "Untitled session"
}

    function FileGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false',
      },
        h('path', { d: 'M3.5 1.75h5.25l3.75 3.75v8.75h-9z' }),
        h('path', { d: 'M8.75 1.75v3.75h3.75' }),
        h('path', { d: 'M5.5 8.25h4.5M5.5 11h4.5' }))
    }

    function ChevronGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false',
      }, h('path', { d: 'M6 3.5 10.5 8 6 12.5' }))
    }

    function encodeSegment(segment) {
      return encodeURIComponent(segment).replace(/%3A/gi, ':')
    }

    function fileAddressFor(sessionId, filePath) {
      const normalized = String(filePath || '').replace(/\\/g, '/').replace(/^(?:\.\/)+/, '')
      const tail = normalized.split('/').map(encodeSegment).join('/')
      return 'dsh-resource://file/session/' + encodeSegment(sessionId) + '/' + tail
    }

    function detailOf(doc, t) {
      if (doc && typeof doc.description === 'string' && doc.description) return doc.description
      const rel = String((doc && doc.rel) || '')
      const at = rel.lastIndexOf('/')
      return at > 0 ? rel.slice(0, at) + '/' : t('list.workspaceRoot')
    }

    function installStyle() {
      if (typeof document === 'undefined') return () => {}
      const previous = document.getElementById(STYLE_ID)
      if (previous) previous.remove()
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = CSS
      document.head.appendChild(style)
      return () => style.remove()
    }

    function SessionFilesRow({ sessionId, t, presentation, dismissOverlay, openResource }) {
      const [open, setOpen] = React.useState(false)
      const [tick, setTick] = React.useState(0)
      const [state, setState] = React.useState({ status: 'loading', docs: [], total: 0, sessionCount: 0, sessions: [], truncated: false, sig: '' })
      const [actionError, setActionError] = React.useState('')
      const listId = 'dsh-session-files-list-' + String(sessionId).replace(/[^a-zA-Z0-9_-]/g, '-')

      React.useEffect(() => {
        let alive = true
        const load = async () => {
          if (typeof document !== 'undefined' && document.hidden) return
          try {
            const res = await fetch(LIST_API, { headers: { accept: 'application/json' }, cache: 'no-store' })
            let data
            try { data = await res.json() } catch { data = null }
            if (!alive) return
            if (!res.ok || !data || !data.ok) {
              setState((prev) => (prev.status === 'error' ? prev : { ...prev, status: 'error' }))
              return
            }
            const docs = Array.isArray(data.docs) ? data.docs : []
            const sessions = Array.isArray(data.sessions) ? data.sessions : []
            const total = Number.isFinite(data.total) ? data.total : docs.length
            const sessionCount = Number.isFinite(data.sessionCount) ? data.sessionCount : sessions.length
            const truncated = Boolean(data.truncated)
            const sig = JSON.stringify([total, sessionCount, truncated, docs])
            setState((prev) => (prev.status === 'ready' && prev.sig === sig ? prev : {
              status: 'ready', docs, total, sessionCount, sessions, truncated, sig,
            }))
          } catch {
            if (alive) setState((prev) => (prev.status === 'error' ? prev : { ...prev, status: 'error' }))
          }
        }
        load()
        const timer = setInterval(load, POLL_MS)
        return () => {
          alive = false
          clearInterval(timer)
        }
      }, [tick])

      const ready = state.status === 'ready'
      const countText = ready ? String(state.total) : (state.status === 'error' ? '!' : '…')
      const ariaLabel = ready
        ? t(open ? 'row.aria.expanded' : 'row.aria.collapsed', { n: state.total, s: state.sessionCount })
        : (state.status === 'error' ? t('row.aria.error') : t('row.aria.loading'))

      const groups = []
      if (ready) {
        const metaById = new Map(state.sessions.map((meta) => [meta.sessionId, meta]))
        const groupBySession = new Map()
        for (const doc of state.docs) {
          const key = doc.sessionId || '__unknown__'
          let group = groupBySession.get(key)
          if (!group) {
            const meta = doc.sessionId ? metaById.get(doc.sessionId) : null
            group = {
              key,
              sessionId: doc.sessionId || null,
              title: (meta && meta.title) || doc.sessionTitle || doc.sessionId || t('group.untitled'),
              count: meta && Number.isFinite(meta.count) ? meta.count : -1,
              files: [],
            }
            groupBySession.set(key, group)
            groups.push(group)
          }
          group.files.push(doc)
        }
        for (const group of groups) if (group.count < 0) group.count = group.files.length
      }

      const toggle = () => {
        if (!open) setTick((value) => value + 1)
        setActionError('')
        setOpen((value) => !value)
      }

      const openDocument = (doc) => {
        if (!doc || typeof doc.path !== 'string' || !doc.path) return
        try {
          const address = fileAddressFor(sessionId, doc.path)
          // Same navigation face as conversation file links and the official Files
          // tree. The document preview tab owns renderer selection for each file.
          openResource(address)
          setActionError('')
          // Leave the list and clicked row mounted for keyboard focus retention.
          if (typeof dismissOverlay === 'function') dismissOverlay()
        } catch (error) {
          console.error('[dsh-session-files] open failed', error)
          setActionError(t('list.openError'))
        }
      }

      const list = open
        ? h('div', {
          id: listId,
          className: 'sfiles-list',
          role: 'region',
          'aria-label': state.status === 'ready'
            ? t('list.aria', { n: state.total, s: state.sessionCount })
            : (state.status === 'error' ? t('list.ariaError') : t('list.ariaLoading')),
        },
        state.status === 'loading'
          ? h('div', { className: 'sfiles-state', role: 'status' }, t('list.loading'))
          : state.status === 'error'
            ? h('div', { className: 'sfiles-state sfiles-error', role: 'alert' },
              t('list.error'), ' ',
              h('button', {
                type: 'button', className: 'sfiles-retry',
                onClick: () => { setTick((value) => value + 1) },
              }, t('list.retry')))
            : state.docs.length === 0
              ? h('div', { className: 'sfiles-state' },
                t('list.empty'),
                h('span', { className: 'sfiles-hint' }, t('list.emptyHint')))
              : groups.map((group, groupIndex) => h('div', {
                key: 'group:' + group.key,
                className: 'sfiles-group',
                role: 'group',
                'aria-label': t('group.aria', { title: group.title, n: group.count }),
              },
                h('div', { className: 'sfiles-grouphead' },
                  h('span', { className: 'sfiles-grouptitle', title: group.title }, group.title),
                  h('span', { className: 'sfiles-groupcount', 'aria-hidden': 'true' }, String(group.count))),
                group.files.map((doc, index) => {
                  const detailId = listId + '-detail-' + groupIndex + '-' + index
                  return h('div', {
                    key: doc.path || doc.rel || doc.name,
                    className: 'sfiles-file',
                    'data-session-panel-row': '',
                    'data-session-file': doc.rel || doc.name || '',
                    'data-session-id': doc.sessionId || '',
                  },
                    h('button', {
                      type: 'button',
                      'data-row-part': 'body',
                      title: doc.path || doc.name,
                      'aria-label': t('file.aria', { name: doc.name || doc.rel || '' }),
                      'aria-describedby': detailId,
                      onClick: () => openDocument(doc),
                    },
                      h('span', { 'data-row-part': 'icon', 'aria-hidden': 'true' }, h(FileGlyph)),
                      h('span', { 'data-row-part': 'lines' },
                        h('span', { 'data-row-part': 'content', className: 'sfiles-filename' }, doc.name || doc.rel || ''),
                        h('span', { id: detailId, 'data-row-part': 'detail' }, detailOf(doc, t))),
                      doc.ext
                        ? h('span', { className: 'sfiles-ext', 'aria-hidden': 'true' }, String(doc.ext).toUpperCase().slice(0, MAX_EXT_LABEL))
                        : null))
                })),
              state.truncated
                ? h('div', { className: 'sfiles-state' }, t('list.truncated', { shown: state.docs.length, total: state.total }))
                : null))
        : null

      return h('div', { className: 'sfiles-entry', 'data-session-files': 'environment' },
        h('div', { 'data-session-panel-row': '', className: 'sfiles-toggle' },
          h('button', {
            type: 'button',
            'data-row-part': 'body',
            className: 'sfiles-toggle-body',
            'aria-expanded': open,
            'aria-controls': listId,
            'aria-label': ariaLabel,
            title: t(open ? 'row.titleOpen' : 'row.title'),
            onClick: toggle,
          },
            h('span', { 'data-row-part': 'icon', 'aria-hidden': 'true' }, h(FileGlyph)),
            h('span', { 'data-row-part': 'content' }, t('row.label')),
            h('span', { className: 'sfiles-count' }, countText),
            h('span', { className: 'sfiles-chevron' + (open ? ' open' : ''), 'aria-hidden': 'true' }, h(ChevronGlyph)))),
        list,
        actionError ? h('div', { className: 'sfiles-state sfiles-error sfiles-action-error', role: 'alert' }, actionError) : null)
    }

    function apply(ctx) {
      ctx.effect(installStyle, 'dsh-session-files: styles')
      ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'dsh-session-files: dictionaries')

      ctx.slots.inject('conversation.session.panel.environment.row', () => ctx.slots.register({
        name: 'conversation.session.panel.environment.row',
        id: 'session-files',
        order: 10,
        locale: NS,
        inject: () => ({ openResource: (address) => ctx.sidebarRight.openResource(address) }),
      }, SessionFilesRow))
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight'],
      apply,
    }
  },
})
