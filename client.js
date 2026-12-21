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
    const ZOOM_KEY = 'dsh-session-files:zoom'
    const ZOOM_STEPS = [85, 100, 115, 130]

    function readZoomPref() {
      try {
        const value = Number(window.localStorage.getItem(ZOOM_KEY))
        return ZOOM_STEPS.includes(value) ? value : 100
      } catch {
        return 100
      }
    }

    function writeZoomPref(value) {
      try { window.localStorage.setItem(ZOOM_KEY, String(value)) } catch { /* private mode */ }
    }
    const CSS = "\n.sfiles-entry{min-width:0}\n.sfiles-count{display:inline-flex;flex:none;align-items:center;justify-content:center;min-width:16px;color:var(--dsw-alias-label-tertiary);font-size:13px;font-variant-numeric:tabular-nums;line-height:20px}\n.sfiles-chevron{display:inline-flex;flex:none;align-items:center;justify-content:center;width:16px;height:16px;color:var(--dsw-alias-label-tertiary);opacity:.7;transition:transform .16s ease;transform:rotate(0deg)}\n.sfiles-chevron.open{transform:rotate(90deg)}\n.sfiles-list{margin:3px 0 2px;padding:4px 0 0;border-top:0.5px solid var(--dsw-alias-border-l2);display:flex;flex-direction:column;gap:1px}\n.sfiles-file{min-width:0}\n.sfiles-file [data-row-part='lines']{text-align:start}\n.sfiles-filename{font-weight:500}\n.sfiles-ext{display:inline-flex;flex:none;align-items:center;height:17px;padding:0 4px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:4px;color:var(--dsw-alias-label-tertiary);font-size:10px;font-weight:500;letter-spacing:.02em;line-height:1}\n.sfiles-state{padding:6px 8px;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:17px;white-space:normal}\n.sfiles-error{color:var(--dsw-alias-label-secondary)}\n.sfiles-hint{display:block;margin-top:2px}\n.sfiles-retry{margin:0;padding:2px 4px;border:0;border-radius:var(--dsw-radius-xs);background:transparent;color:var(--dsw-alias-state-business-primary);font:inherit;text-decoration:underline;cursor:pointer}\n.sfiles-retry:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}\n.sfiles-action-error{padding:4px 8px 0}\n\n.sfiles-list .sfiles-file{font-size:var(--sfiles-font,13px)}\n.sfiles-list .sfiles-file [data-row-part='content']{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere;word-break:break-word;line-height:1.4}\n.sfiles-list .sfiles-file [data-row-part='detail']{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;white-space:normal;overflow:hidden;text-overflow:clip;overflow-wrap:anywhere;word-break:break-word;font-size:var(--sfiles-detail-font,12px);line-height:1.4}\n.sfiles-toolbar{display:flex;align-items:center;gap:2px;padding:1px 6px 4px 8px;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:24px}\n.sfiles-zoomlabel{margin-right:auto;white-space:nowrap}\n.sfiles-zoomvalue{min-width:38px;text-align:center;font-variant-numeric:tabular-nums}\n.sfiles-zoombtn{display:inline-flex;flex:none;align-items:center;justify-content:center;min-width:26px;height:24px;padding:0 5px;border:0;border-radius:var(--dsw-radius-xs);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:600;cursor:pointer}\n.sfiles-zoombtn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}\n.sfiles-zoombtn:active:not(:disabled){background:var(--dsw-alias-interactive-bg-active)}\n.sfiles-zoombtn:disabled{opacity:.35;cursor:default}\n.sfiles-zoombtn:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}\n"

    const ZH = {
      'row.label': '文件',
      'row.aria.loading': '文件，正在读取本会话的交付记录',
      'row.aria.collapsed': '文件 {n} 个，展开清单',
      'row.aria.expanded': '文件 {n} 个，收起清单',
      'row.title': '本会话通过 present 交付的文件，点击展开',
      'row.titleOpen': '本会话通过 present 交付的文件，点击收起',
      'row.aria.error': '文件，读取交付记录失败，展开查看详情并重试',
      'list.aria': '本会话交付文件，共 {n} 个',
      'list.ariaLoading': '正在读取本会话交付文件',
      'list.ariaError': '本会话交付文件读取失败',
      'list.loading': '正在读取本会话的交付文件…',
      'list.empty': '这个会话还没有通过 present 交付的文件。',
      'list.emptyHint': '只列出本会话明确交付、且仍存在于工作区的文件。',
      'list.error': '暂时读不到本会话的交付记录。',
      'list.retry': '重试',
      'list.openError': '打不开这个文件，请从官方文件树重试。',
      'list.workspaceRoot': '工作区根目录',
      'file.aria': '在右侧预览中打开 {name}',
      'zoom.group': '文件清单字号',
      'zoom.label': '字号',
      'zoom.out': '缩小文件清单字号',
      'zoom.outTitle': '缩小清单中的文件名与说明',
      'zoom.in': '放大文件清单字号',
      'zoom.inTitle': '放大清单中的文件名与说明',
      'zoom.value': '清单字号 {n}%',
    }
    const EN = {
      'row.label': 'Files',
      'row.aria.loading': 'Files, loading this session’s delivered documents',
      'row.aria.collapsed': 'Files {n}, show list',
      'row.aria.expanded': 'Files {n}, hide list',
      'row.title': 'Files this session delivered with present. Click to expand.',
      'row.titleOpen': 'Files this session delivered with present. Click to collapse.',
      'row.aria.error': 'Files, could not read the delivered documents list. Expand for details and retry.',
      'list.aria': '{n} files delivered in this session',
      'list.ariaLoading': 'Loading this session’s delivered files',
      'list.ariaError': 'Could not read this session’s delivered files',
      'list.loading': 'Loading this session’s delivered documents…',
      'list.empty': 'No files have been delivered with present in this session yet.',
      'list.emptyHint': 'Only files explicitly delivered by this session that still exist in the workspace are listed.',
      'list.error': 'Could not read this session’s delivered documents.',
      'list.retry': 'Retry',
      'list.openError': 'Could not open that file. Try the official Files tree.',
      'list.workspaceRoot': 'Workspace root',
      'file.aria': 'Open {name} in the right sidebar preview',
      'zoom.group': 'File list text size',
      'zoom.label': 'Text',
      'zoom.out': 'Decrease file list text size',
      'zoom.outTitle': 'Make filenames and notes in the list smaller',
      'zoom.in': 'Increase file list text size',
      'zoom.inTitle': 'Make filenames and notes in the list larger',
      'zoom.value': 'List text size {n}%',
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
      const [zoom, setZoom] = React.useState(readZoomPref)
      const [tick, setTick] = React.useState(0)
      const [state, setState] = React.useState({ status: 'loading', docs: [], total: 0, sig: '' })
      const [actionError, setActionError] = React.useState('')
      const listId = 'dsh-session-files-list-' + String(sessionId).replace(/[^a-zA-Z0-9_-]/g, '-')

      React.useEffect(() => {
        setOpen(false)
        setActionError('')
        setState({ status: 'loading', docs: [], total: 0, sig: '' })
      }, [sessionId])

      React.useEffect(() => {
        let alive = true
        const load = async () => {
          if (typeof document !== 'undefined' && document.hidden) return
          try {
            const url = LIST_API + '?sessionId=' + encodeURIComponent(sessionId)
            const res = await fetch(url, { headers: { accept: 'application/json' }, cache: 'no-store' })
            let data
            try { data = await res.json() } catch { data = null }
            if (!alive) return
            if (!res.ok || !data || !data.ok) {
              setState((prev) => (prev.status === 'error' ? prev : { ...prev, status: 'error' }))
              return
            }
            const docs = Array.isArray(data.docs) ? data.docs : []
            const total = Number.isFinite(data.total) ? data.total : docs.length
            const sig = JSON.stringify([total, docs])
            setState((prev) => (prev.status === 'ready' && prev.sig === sig ? prev : { status: 'ready', docs, total, sig }))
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
      }, [sessionId, tick])

      const ready = state.status === 'ready'
      const countText = ready ? String(state.total) : (state.status === 'error' ? '!' : '…')
      const ariaLabel = ready
        ? t(open ? 'row.aria.expanded' : 'row.aria.collapsed', { n: state.total })
        : (state.status === 'error' ? t('row.aria.error') : t('row.aria.loading'))

      const toggle = () => {
        if (!open) setTick((value) => value + 1)
        setActionError('')
        setOpen((value) => !value)
      }

      const zoomIndex = Math.max(0, ZOOM_STEPS.indexOf(zoom))
      const stepZoom = (delta) => {
        const next = ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, Math.max(0, zoomIndex + delta))]
        if (next === zoom) return
        writeZoomPref(next)
        setZoom(next)
      }

      const openDocument = (doc) => {
        if (!doc || typeof doc.path !== 'string' || !doc.path) return
        try {
          const address = fileAddressFor(sessionId, doc.path)
          // This is the same navigation face used by conversation file links and
          // the official Files tree. The document preview tab owns which renderer
          // claims HTML, Markdown, Word, PDF, images, etc.
          openResource(address)
          setActionError('')
          // Leave the list and the clicked row mounted so keyboard focus is not
          // destroyed by our own state change. The Sidebar owns any focus move.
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
          style: {
            '--sfiles-font': (13 * zoom / 100).toFixed(2) + 'px',
            '--sfiles-detail-font': (12 * zoom / 100).toFixed(2) + 'px',
          },
          role: 'region',
          'aria-label': state.status === 'ready'
            ? t('list.aria', { n: state.total })
            : (state.status === 'error' ? t('list.ariaError') : t('list.ariaLoading')),
        },
        state.status === 'ready' && state.docs.length > 0
          ? h('div', { className: 'sfiles-toolbar', role: 'group', 'aria-label': t('zoom.group') },
            h('span', { className: 'sfiles-zoomlabel' }, t('zoom.label')),
            h('button', {
              type: 'button', className: 'sfiles-zoombtn', disabled: zoomIndex <= 0,
              'aria-label': t('zoom.out'), title: t('zoom.outTitle'), onClick: () => stepZoom(-1),
            }, 'A−'),
            h('span', { className: 'sfiles-zoomvalue', 'aria-live': 'polite', 'aria-label': t('zoom.value', { n: zoom }) }, zoom + '%'),
            h('button', {
              type: 'button', className: 'sfiles-zoombtn', disabled: zoomIndex >= ZOOM_STEPS.length - 1,
              'aria-label': t('zoom.in'), title: t('zoom.inTitle'), onClick: () => stepZoom(1),
            }, 'A+'))
          : null,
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
              : state.docs.map((doc, index) => {
                const detailId = listId + '-detail-' + index
                return h('div', {
                  key: doc.path || doc.rel || doc.name,
                  className: 'sfiles-file',
                  'data-session-panel-row': '',
                  'data-session-file': doc.rel || doc.name || '',
                },
                  h('button', {
                    type: 'button',
                    'data-row-part': 'body',
                    title: (doc.description ? doc.description + ' · ' : '') + (doc.path || doc.name || ''),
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
              }))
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
