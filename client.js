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
    const WIDTH_KEY = 'dsh-session-files:width'
    const LEGACY_ZOOM_KEY = 'dsh-session-files:zoom'
    const DEFAULT_WIDTH = 360
    const MIN_WIDTH = 280
    const MAX_WIDTH = 1000
    const CSS = ".sfiles-entry{min-width:0}\n.sfiles-count{display:inline-flex;flex:none;align-items:center;justify-content:center;min-width:16px;color:var(--dsw-alias-label-tertiary);font-size:13px;font-variant-numeric:tabular-nums;line-height:20px}\n.sfiles-chevron{display:inline-flex;flex:none;align-items:center;justify-content:center;width:16px;height:16px;color:var(--dsw-alias-label-tertiary);opacity:.7;transition:transform .16s ease;transform:rotate(0deg)}\n.sfiles-chevron.open{transform:rotate(90deg)}\n.sfiles-window{position:fixed;z-index:60;display:flex;flex-direction:column;box-sizing:border-box;min-width:240px;max-width:calc(100vw - 24px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);box-shadow:var(--dsw-elevation-panel);overflow:hidden}\n.sfiles-winhead{display:flex;align-items:center;gap:8px;height:32px;flex:none;padding:0 4px 0 12px;border-bottom:0.5px solid var(--dsw-alias-border-l2);font-size:12px;line-height:32px}\n.sfiles-wintitle{flex:none;font-weight:600;color:var(--dsw-alias-label-primary);white-space:nowrap}\n.sfiles-winhint{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-tertiary);font-size:10.5px}\n.sfiles-winclose{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:var(--dsw-radius-xs);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}\n.sfiles-winclose:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}\n.sfiles-winclose:active{background:var(--dsw-alias-interactive-bg-active)}\n.sfiles-winclose:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}\n.sfiles-scroll{min-height:0;overflow:auto;padding:4px 0 2px;overscroll-behavior:contain;scrollbar-width:thin}\n.sfiles-scroll:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}\n.sfiles-scroll .sfiles-file{width:max-content;min-width:100%;box-sizing:border-box}\n.sfiles-scroll .sfiles-file [data-row-part='content'],.sfiles-scroll .sfiles-file [data-row-part='detail']{overflow:visible;text-overflow:clip;white-space:nowrap}\n.sfiles-file [data-row-part='lines']{text-align:start}\n.sfiles-filename{font-weight:500}\n.sfiles-ext{display:inline-flex;flex:none;align-items:center;height:17px;padding:0 4px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:4px;color:var(--dsw-alias-label-tertiary);font-size:10px;font-weight:500;letter-spacing:.02em;line-height:1}\n.sfiles-state{padding:6px 8px;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:17px;white-space:normal}\n.sfiles-error{color:var(--dsw-alias-label-secondary)}\n.sfiles-hint{display:block;margin-top:2px}\n.sfiles-retry{margin:0;padding:2px 4px;border:0;border-radius:var(--dsw-radius-xs);background:transparent;color:var(--dsw-alias-state-business-primary);font:inherit;text-decoration:underline;cursor:pointer}\n.sfiles-retry:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}\n.sfiles-action-error{padding:4px 8px 0}\n.sfiles-resize-handle{position:absolute;left:0;top:0;bottom:0;width:10px;cursor:col-resize;touch-action:none;z-index:2}\n.sfiles-resize-handle::after{content:'';position:absolute;left:2px;top:10px;bottom:10px;width:2px;border-radius:1px;background:var(--dsw-alias-border-l2);opacity:.65;transition:background .16s ease,opacity .16s ease}\n.sfiles-resize-handle:hover::after,.sfiles-resize-handle:focus-visible::after{background:var(--dsw-alias-state-business-primary);opacity:1}\n.sfiles-resize-handle:focus-visible{outline:none}\n"

    const ZH = {
  "row.label": "文件",
  "row.aria.loading": "文件，正在读取本会话的交付记录",
  "row.aria.collapsed": "文件 {n} 个，展开清单",
  "row.aria.expanded": "文件 {n} 个，收起清单",
  "row.title": "本会话通过 present 交付的文件，点击展开",
  "row.titleOpen": "本会话通过 present 交付的文件，点击收起",
  "row.aria.error": "文件，读取交付记录失败，展开查看详情并重试",
  "list.aria": "本会话交付文件，共 {n} 个",
  "list.ariaLoading": "正在读取本会话交付文件",
  "list.ariaError": "本会话交付文件读取失败",
  "list.loading": "正在读取本会话的交付文件…",
  "list.empty": "这个会话还没有通过 present 交付的文件。",
  "list.emptyHint": "只列出本会话明确交付、且仍存在于工作区的文件。",
  "list.error": "暂时读不到本会话的交付记录。",
  "list.retry": "重试",
  "list.openError": "打不开这个文件，请从官方文件树重试。",
  "list.workspaceRoot": "工作区根目录",
  "file.aria": "在右侧预览中打开 {name}",
  "window.title": "本会话文件 {n} 个",
  "window.titleLoading": "本会话文件",
  "window.aria": "本会话文件清单，共 {n} 个",
  "window.hint": "左右滑动 · 拖左边缘调宽",
  "window.hintTitle": "在清单中左右滑动查看完整文件名；拖动左边缘调整窗口宽度；双击边缘恢复默认宽度",
  "window.resize": "调整文件窗口宽度",
  "window.resizeTitle": "左右拖动调整文件窗口宽度（双击恢复默认）",
  "window.close": "关闭文件清单"
}
    const EN = {
  "row.label": "Files",
  "row.aria.loading": "Files, loading this session’s delivered documents",
  "row.aria.collapsed": "Files {n}, show list",
  "row.aria.expanded": "Files {n}, hide list",
  "row.title": "Files this session delivered with present. Click to expand.",
  "row.titleOpen": "Files this session delivered with present. Click to collapse.",
  "row.aria.error": "Files, could not read the delivered documents list. Expand for details and retry.",
  "list.aria": "{n} files delivered in this session",
  "list.ariaLoading": "Loading this session’s delivered files",
  "list.ariaError": "Could not read this session’s delivered files",
  "list.loading": "Loading this session’s delivered documents…",
  "list.empty": "No files have been delivered with present in this session yet.",
  "list.emptyHint": "Only files explicitly delivered by this session that still exist in the workspace are listed.",
  "list.error": "Could not read this session’s delivered documents.",
  "list.retry": "Retry",
  "list.openError": "Could not open that file. Try the official Files tree.",
  "list.workspaceRoot": "Workspace root",
  "file.aria": "Open {name} in the right sidebar preview",
  "window.title": "This session: {n} files",
  "window.titleLoading": "This session files",
  "window.aria": "Files delivered in this session: {n} total",
  "window.hint": "Swipe sideways · drag left edge to resize",
  "window.hintTitle": "Scroll sideways in the list to read full filenames. Drag the left edge to resize the window; double-click the edge to reset its width.",
  "window.resize": "Resize the Files window",
  "window.resizeTitle": "Drag horizontally to resize the Files window (double-click to reset the width)",
  "window.close": "Close Files list"
}

    function viewportMaxWidth() {
      const width = typeof window !== 'undefined' && Number.isFinite(window.innerWidth) ? window.innerWidth : 1200
      return Math.max(240, Math.min(MAX_WIDTH, Math.floor(width - 24)))
    }

    function clampWidth(value) {
      const max = viewportMaxWidth()
      const min = Math.min(MIN_WIDTH, max)
      const number = Number(value)
      const desired = Number.isFinite(number) && number > 0 ? number : DEFAULT_WIDTH
      return Math.max(min, Math.min(max, Math.round(desired)))
    }

    function readWidthPref() {
      try { return clampWidth(Number(window.localStorage.getItem(WIDTH_KEY))) } catch { return clampWidth(DEFAULT_WIDTH) }
    }

    function writeWidthPref(value) {
      try { window.localStorage.setItem(WIDTH_KEY, String(value)) } catch { /* private mode */ }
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

    function CloseGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': 'true', focusable: 'false',
      }, h('path', { d: 'M4 4l8 8M12 4l-8 8' }))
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
      const [width, setWidth] = React.useState(readWidthPref)
      const [windowPos, setWindowPos] = React.useState({ top: 120, right: 12, maxHeight: 480 })
      const [tick, setTick] = React.useState(0)
      const [state, setState] = React.useState({ status: 'loading', docs: [], total: 0, sig: '' })
      const [actionError, setActionError] = React.useState('')
      const triggerRef = React.useRef(null)
      const widthRef = React.useRef(width)
      const dragCleanupRef = React.useRef(null)
      const listId = 'dsh-session-files-list-' + String(sessionId).replace(/[^a-zA-Z0-9_-]/g, '-')

      React.useEffect(() => {
        setOpen(false)
        setActionError('')
        setState({ status: 'loading', docs: [], total: 0, sig: '' })
      }, [sessionId])

      React.useEffect(() => () => {
        if (dragCleanupRef.current) dragCleanupRef.current()
      }, [])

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

      React.useEffect(() => {
        if (!open || typeof window === 'undefined') return undefined
        const onWindowResize = () => {
          const vh = Number.isFinite(window.innerHeight) ? window.innerHeight : 800
          setWindowPos((prev) => {
            const top = Math.max(8, Math.min(prev.top, vh - 168))
            return { ...prev, top, maxHeight: Math.max(140, vh - top - 12) }
          })
          const next = clampWidth(widthRef.current)
          widthRef.current = next
          setWidth(next)
        }
        window.addEventListener('resize', onWindowResize)
        return () => window.removeEventListener('resize', onWindowResize)
      }, [open])

      const ready = state.status === 'ready'
      const countText = ready ? String(state.total) : (state.status === 'error' ? '!' : '…')
      const ariaLabel = ready
        ? t(open ? 'row.aria.expanded' : 'row.aria.collapsed', { n: state.total })
        : (state.status === 'error' ? t('row.aria.error') : t('row.aria.loading'))

      const commitWidth = (value) => {
        const next = clampWidth(value)
        widthRef.current = next
        setWidth(next)
        writeWidthPref(next)
      }

      const measureWindow = () => {
        const vw = typeof window !== 'undefined' && Number.isFinite(window.innerWidth) ? window.innerWidth : 1200
        const vh = typeof window !== 'undefined' && Number.isFinite(window.innerHeight) ? window.innerHeight : 800
        const node = triggerRef.current
        const rect = node && typeof node.getBoundingClientRect === 'function' ? node.getBoundingClientRect() : null
        if (!rect) {
          setWindowPos({ top: 120, right: 12, maxHeight: Math.max(140, vh - 140) })
          return
        }
        const top = Math.max(8, Math.min(Math.round(rect.bottom + 6), vh - 168))
        setWindowPos({
          top,
          right: Math.max(8, Math.round(vw - rect.right)),
          maxHeight: Math.max(140, vh - top - 12),
        })
        const next = clampWidth(widthRef.current)
        widthRef.current = next
        setWidth(next)
      }

      const closeWindow = (restoreFocus = true) => {
        setOpen(false)
        setActionError('')
        if (restoreFocus && triggerRef.current && typeof triggerRef.current.focus === 'function') triggerRef.current.focus()
      }

      const toggle = () => {
        if (!open) {
          measureWindow()
          setTick((value) => value + 1)
          setActionError('')
          setOpen(true)
        } else {
          closeWindow(false)
        }
      }

      const beginResize = (event) => {
        if (event.button !== undefined && event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        const handle = event.currentTarget
        const pointerId = event.pointerId
        const startX = event.clientX
        const startWidth = widthRef.current
        let latest = startWidth
        let stopped = false
        const onMove = (moveEvent) => {
          if (pointerId !== undefined && moveEvent.pointerId !== undefined && moveEvent.pointerId !== pointerId) return
          const next = clampWidth(startWidth + (startX - moveEvent.clientX))
          if (next === latest) return
          latest = next
          widthRef.current = next
          setWidth(next)
        }
        const stop = () => {
          if (stopped) return
          stopped = true
          if (typeof window !== 'undefined') {
            window.removeEventListener('pointermove', onMove)
            window.removeEventListener('pointerup', stop)
            window.removeEventListener('pointercancel', stop)
          }
          try { handle.releasePointerCapture(pointerId) } catch { /* optional */ }
          dragCleanupRef.current = null
          writeWidthPref(latest)
        }
        dragCleanupRef.current = stop
        if (typeof window !== 'undefined') {
          window.addEventListener('pointermove', onMove)
          window.addEventListener('pointerup', stop)
          window.addEventListener('pointercancel', stop)
        }
        try { handle.setPointerCapture(pointerId) } catch { /* window listeners still track */ }
      }

      const onResizeKey = (event) => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); commitWidth(widthRef.current + 24) }
        else if (event.key === 'ArrowRight') { event.preventDefault(); commitWidth(widthRef.current - 24) }
        else if (event.key === 'Home') { event.preventDefault(); commitWidth(DEFAULT_WIDTH) }
        else if (event.key === 'End') { event.preventDefault(); commitWidth(viewportMaxWidth()) }
      }

      const openDocument = (doc) => {
        if (!doc || typeof doc.path !== 'string' || !doc.path) return
        try {
          const address = fileAddressFor(sessionId, doc.path)
          // Same navigation face as conversation file links and the official
          // Files tree. The document preview owns renderer selection.
          openResource(address)
          setOpen(false)
          setActionError('')
          if (typeof dismissOverlay === 'function') dismissOverlay()
          // The native preview opens behind this window; return focus to the
          // still-mounted Environment row rather than dropping it with the list.
          if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(() => {
              if (triggerRef.current && typeof triggerRef.current.focus === 'function') triggerRef.current.focus()
            })
          }
        } catch (error) {
          console.error('[dsh-session-files] open failed', error)
          setActionError(t('list.openError'))
        }
      }

      const windowNode = open
        ? h('div', {
          className: 'sfiles-window',
          style: { top: windowPos.top, right: windowPos.right, width: width + 'px', maxHeight: windowPos.maxHeight + 'px' },
          role: 'dialog',
          'aria-modal': 'false',
          'aria-label': ready ? t('window.aria', { n: state.total }) : t('window.titleLoading'),
          onKeyDown: (event) => {
            if (event.key === 'Escape') { event.stopPropagation(); closeWindow(true) }
          },
        },
          h('div', { className: 'sfiles-winhead' },
            h('span', { className: 'sfiles-wintitle' }, ready ? t('window.title', { n: state.total }) : t('window.titleLoading')),
            h('span', { className: 'sfiles-winhint', title: t('window.hintTitle') }, t('window.hint')),
            h('button', {
              type: 'button', className: 'sfiles-winclose', 'aria-label': t('window.close'), title: t('window.close'),
              onClick: () => closeWindow(true),
            }, h(CloseGlyph))),
          h('div', {
            id: listId, className: 'sfiles-scroll', role: 'region', tabIndex: 0,
            'aria-label': state.status === 'ready'
              ? t('list.aria', { n: state.total })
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
                    }).concat(actionError ? h('div', { key: 'sfiles-action-error', className: 'sfiles-state sfiles-error sfiles-action-error', role: 'alert' }, actionError) : [])),
          h('div', {
            className: 'sfiles-resize-handle',
            role: 'separator',
            'aria-orientation': 'vertical',
            'aria-label': t('window.resize'),
            'aria-valuemin': Math.min(MIN_WIDTH, viewportMaxWidth()),
            'aria-valuemax': viewportMaxWidth(),
            'aria-valuenow': Math.round(width),
            tabIndex: 0,
            title: t('window.resizeTitle'),
            onPointerDown: beginResize,
            onDoubleClick: () => commitWidth(DEFAULT_WIDTH),
            onKeyDown: onResizeKey,
          }))
        : null

      return h('div', { className: 'sfiles-entry', 'data-session-files': 'environment' },
        h('div', { 'data-session-panel-row': '', className: 'sfiles-toggle' },
          h('button', {
            type: 'button',
            ref: triggerRef,
            'data-row-part': 'body',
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
        windowNode)
    }

    function apply(ctx) {
      try { window.localStorage.removeItem(LEGACY_ZOOM_KEY) } catch { /* optional old preference */ }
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
