import './style.css'
import {
  STORAGE_KEY,
  createLayout,
  createEmptyStore,
  loadStore,
  saveStore,
  getRootTemplate,
  getChildTemplates,
  addChildTemplate,
  deleteTemplate,
  addWidgetToTemplate,
  updatePlacement,
  removePlacement,
  getWidgetById,
  compressTemplateRows,
} from './lib/state.js'
import { DEFAULT_NEW_WIDGET_WIDTH, findFreeSlot, validateLayoutDoc } from './lib/validate.js'
import {
  exportTemplatesArray,
  exportWidgetsArray,
  applyTemplatesAndWidgets,
} from './lib/json-io.js'
import { WIDGET_CATALOG } from './lib/widget-templates.js'
import { loadManifest, loadPaletteExample } from './lib/palette.js'
import { renderInspector } from './lib/inspector.js'

const app = document.querySelector('#app')

let store = loadStore()
if (!store.layouts.length) {
  const L = createLayout({ name: 'Demo plugin' })
  store.layouts.push(L)
  store.activeLayoutId = L.id
  store.activeTemplateId = getRootTemplate(L).id
  saveStore(store)
}
if (!store.activeLayoutId && store.layouts[0]) store.activeLayoutId = store.layouts[0].id

function activeLayout() { return store.layouts.find((l) => l.id === store.activeLayoutId) }
function activeTemplate() {
  const L = activeLayout()
  if (!L) return null
  return L.templates.find((t) => t.id === store.activeTemplateId) ?? getRootTemplate(L)
}

function persist() { saveStore(store); render() }

let selectedIndex = -1
let jsonTab = 'templates'
let jsonPanelOpen = true

function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;') }

function render() {
  const L = activeLayout()
  const T = activeTemplate()
  const root = L ? getRootTemplate(L) : null
  const children = L ? getChildTemplates(L) : []

  app.innerHTML = `
    <div class="editor-shell">
      <header class="editor-header">
        <div class="editor-header__brand">Plugin Layout Editor</div>
        ${L ? `<div class="editor-header__crumb">${esc(L.name)}</div>` : ''}
      </header>
      <div class="editor-body">
        <aside class="editor-sidebar" id="sidebar"></aside>
        <main class="editor-main">
          <div class="editor-toolbar" id="main-toolbar"></div>
          <div class="editor-tabbar" id="template-tabs"></div>
          <div class="editor-content">
            <div class="editor-grid-wrap">
              <div class="editor-grid-toolbar" id="grid-toolbar"></div>
              <div class="editor-grid-scroll" id="grid-scroll">
                <div class="editor-grid-canvas" id="grid-canvas"></div>
              </div>
            </div>
            <aside class="editor-inspector" id="inspector-wrap">
              <div class="editor-inspector__title">Widget Inspector</div>
              <div id="inspector"></div>
            </aside>
          </div>
        </main>
      </div>
      <section class="editor-json ${jsonPanelOpen ? '' : 'editor-json--collapsed'}" id="json-panel">
        <div class="editor-json__header">
          <button type="button" id="json-toggle" class="editor-json__toggle">${jsonPanelOpen ? 'Collapse' : 'Expand'} JSON Panel</button>
          <div class="editor-json__tabs">
            <button type="button" data-json-tab="templates" class="json-tab ${jsonTab === 'templates' ? 'json-tab--active' : ''}">Templates</button>
            <button type="button" data-json-tab="widgets" class="json-tab ${jsonTab === 'widgets' ? 'json-tab--active' : ''}">Widgets</button>
          </div>
          <div class="editor-json__actions">
            <label class="editor-json__remap"><input type="checkbox" id="json-remap" /> Remap IDs</label>
            <button type="button" id="json-apply" class="btn btn--dark">Apply</button>
            <button type="button" id="json-copy" class="btn btn--outline">Copy</button>
          </div>
          <span id="json-err" class="editor-json__err"></span>
        </div>
        <textarea id="json-ta" class="editor-json__ta"></textarea>
      </section>
    </div>
    <div class="modal-overlay" id="modal-overlay" style="display:none">
      <div class="modal" id="widget-modal">
        <div class="modal__header">Add Widget<button type="button" id="modal-close" class="modal__close">&times;</button></div>
        <div class="modal__body">
          <div class="modal__section">
            <div class="modal__label">Preset templates</div>
            <div class="modal__catalog" id="catalog-grid"></div>
          </div>
          <div class="modal__divider">or load from JSON file</div>
          <div class="modal__section">
            <select id="palette-select" class="modal__select"></select>
            <button type="button" id="btn-add-json" class="btn btn--teal">Add from file</button>
          </div>
        </div>
      </div>
    </div>
  `

  wireHandlers()
  renderSidebar(L)
  renderToolbar(L)
  renderTabs(L, T, root, children)
  renderGridToolbar(L, T)
  renderGrid(L, T)
  renderJsonPanel(L, jsonTab)
  renderInspectorPanel(L, T)
  loadPaletteOptions()
}

function wireHandlers() {
  app.querySelector('#json-toggle')?.addEventListener('click', () => {
    jsonPanelOpen = !jsonPanelOpen
    render()
  })

  app.querySelectorAll('.json-tab').forEach((btn) =>
    btn.addEventListener('click', () => {
      jsonTab = btn.dataset.jsonTab
      app.querySelectorAll('.json-tab').forEach((b) => b.classList.toggle('json-tab--active', b.dataset.jsonTab === jsonTab))
      renderJsonPanel(activeLayout(), jsonTab)
    }),
  )

  app.querySelector('#json-apply')?.addEventListener('click', () => {
    const L = activeLayout()
    if (!L) return
    const ta = app.querySelector('#json-ta')
    const errEl = app.querySelector('#json-err')
    errEl.textContent = ''
    try {
      const parsed = JSON.parse(ta.value)
      const remap = app.querySelector('#json-remap')?.checked
      if (jsonTab === 'templates') {
        if (!Array.isArray(parsed)) throw new Error('Templates JSON must be an array')
        applyTemplatesAndWidgets(L, parsed, exportWidgetsArray(L), { remap })
      } else {
        if (!Array.isArray(parsed)) throw new Error('Widgets JSON must be an array')
        applyTemplatesAndWidgets(L, exportTemplatesArray(L), parsed, { remap })
      }
      const v = validateLayoutDoc(L)
      if (v.length) throw new Error(v.join('; '))
      persist()
    } catch (e) {
      errEl.textContent = e.message || String(e)
    }
  })

  app.querySelector('#json-copy')?.addEventListener('click', async () => {
    const ta = app.querySelector('#json-ta')
    await navigator.clipboard.writeText(ta.value)
  })

  app.querySelector('#modal-close')?.addEventListener('click', closeModal)
  app.querySelector('#modal-overlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal()
  })

  const catGrid = app.querySelector('#catalog-grid')
  if (catGrid) {
    WIDGET_CATALOG.forEach((item) => {
      const card = document.createElement('button')
      card.type = 'button'
      card.className = 'catalog-card'
      card.innerHTML = `<span class="catalog-card__icon">${iconForType(item.category, item.type)}</span><span class="catalog-card__label">${esc(item.label)}</span><span class="catalog-card__sub">${esc(item.category)} / ${esc(item.type)}</span>`
      card.addEventListener('click', () => addFromCatalog(item))
      catGrid.appendChild(card)
    })
  }

  app.querySelector('#btn-add-json')?.addEventListener('click', async () => {
    const L = activeLayout()
    const T = activeTemplate()
    if (!L || !T) return
    const sel = app.querySelector('#palette-select')
    const file = sel?.value
    if (!file) return
    try {
      const { example } = await loadPaletteExample(file)
      const slot = findFreeSlot(T['template.widgets'], DEFAULT_NEW_WIDGET_WIDTH, 3)
      const r = addWidgetToTemplate(L, T.id, example, slot)
      if (!r.ok) { alert(r.error); return }
      selectedIndex = T['template.widgets'].length - 1
      closeModal()
      persist()
    } catch (e) { alert(e.message) }
  })
}

function openModal() { app.querySelector('#modal-overlay').style.display = 'flex' }
function closeModal() { app.querySelector('#modal-overlay').style.display = 'none' }

function addFromCatalog(item) {
  const L = activeLayout()
  const T = activeTemplate()
  if (!L || !T) return
  const wDef = item.factory(item.label)
  const slot = findFreeSlot(T['template.widgets'], DEFAULT_NEW_WIDGET_WIDTH, item.hint.h)
  const r = addWidgetToTemplate(L, T.id, wDef, slot)
  if (!r.ok) { alert(r.error); return }
  selectedIndex = T['template.widgets'].length - 1
  closeModal()
  persist()
}

function iconForType(cat, type) {
  const c = (cat || '').toLowerCase()
  const t = (type || '').toLowerCase()
  if (t.includes('gauge') || t.includes('kpi')) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="14" r="8"/><path d="M12 14V8"/><path d="M8 14h8"/></svg>'
  if (c === 'chart' || c === 'topn') {
    if (t.includes('bar') || t.includes('vertical')) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="10" width="4" height="10" rx="1"/><rect x="10" y="4" width="4" height="16" rx="1"/><rect x="16" y="8" width="4" height="12" rx="1"/></svg>'
    if (t.includes('pie')) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M12 3v9l7 4"/></svg>'
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="4 18 9 12 13 15 20 6"/></svg>'
  }
  if (c === 'grid' || t.includes('grid')) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>'
  if (c === 'custom') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M4.22 4.22l2.83 2.83m9.9 9.9l2.83 2.83M1 12h4m14 0h4M4.22 19.78l2.83-2.83m9.9-9.9l2.83-2.83"/></svg>'
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>'
}

function renderSidebar(L) {
  const sb = app.querySelector('#sidebar')
  if (!sb) return
  sb.innerHTML = `
    <div class="sidebar-title">Layouts</div>
    <ul class="sidebar-list" id="layout-list"></ul>
    <div class="sidebar-divider"></div>
    <div class="sidebar-form">
      <input id="new-layout-name" type="text" placeholder="Plugin name" class="sidebar-input" />
      <div class="sidebar-row">
        <input id="new-sentinel" type="text" value="10000000000000" title="rootParentSentinel" class="sidebar-input sidebar-input--half" />
        <input id="new-tid" type="number" placeholder="tmpl id" class="sidebar-input sidebar-input--half" />
      </div>
      <input id="new-wid" type="number" placeholder="Start widget id" class="sidebar-input" />
      <button type="button" id="btn-new-layout" class="btn btn--teal btn--block">+ New Layout</button>
    </div>
  `
  const ul = sb.querySelector('#layout-list')
  for (const l of store.layouts) {
    const li = document.createElement('li')
    const wCount = l.widgets.length
    li.innerHTML = `<button type="button" class="sidebar-item ${l.id === store.activeLayoutId ? 'sidebar-item--active' : ''}">
      <span class="sidebar-item__name">${esc(l.name)}</span>
      <span class="sidebar-item__badge">${wCount}</span>
    </button>`
    li.querySelector('button').addEventListener('click', () => {
      store.activeLayoutId = l.id
      store.activeTemplateId = getRootTemplate(l)?.id ?? null
      selectedIndex = -1
      persist()
    })
    ul.appendChild(li)
  }
  if (L) {
    const del = document.createElement('button')
    del.type = 'button'
    del.className = 'btn btn--danger btn--block sidebar-del'
    del.textContent = 'Delete layout'
    del.addEventListener('click', () => {
      if (!confirm('Delete this layout?')) return
      store.layouts = store.layouts.filter((x) => x.id !== L.id)
      store.activeLayoutId = store.layouts[0]?.id ?? null
      const nl = activeLayout()
      store.activeTemplateId = nl ? getRootTemplate(nl)?.id : null
      selectedIndex = -1
      persist()
    })
    ul.parentElement.appendChild(del)
  }

  sb.querySelector('#btn-new-layout').addEventListener('click', () => {
    const name = sb.querySelector('#new-layout-name').value.trim() || 'New plugin'
    const sentinel = Number(sb.querySelector('#new-sentinel').value) || 10000000000000
    const tid = sb.querySelector('#new-tid').value
    const wid = sb.querySelector('#new-wid').value
    const NL = createLayout({
      name,
      rootParentSentinel: sentinel,
      nextTemplateId: tid ? Number(tid) : 10000000000001,
      nextWidgetId: wid ? Number(wid) : 10000000000001,
    })
    store.layouts.push(NL)
    store.activeLayoutId = NL.id
    store.activeTemplateId = getRootTemplate(NL).id
    persist()
  })
}

function renderToolbar(L) {
  const el = app.querySelector('#main-toolbar')
  if (!el || !L) { if (el) el.innerHTML = ''; return }
  el.innerHTML = `
    <label class="toolbar-field"><span>Name</span><input type="text" id="layout-name" value="${esc(L.name)}" /></label>
    <label class="toolbar-field"><span>Template ID</span><input type="number" id="next-tid" value="${L.nextTemplateId}" /></label>
    <label class="toolbar-field"><span>Widget ID</span><input type="number" id="next-wid" value="${L.nextWidgetId}" /></label>
    <label class="toolbar-field"><span>Sentinel</span><input type="number" id="layout-sentinel" value="${L.rootParentSentinel}" /></label>
  `
  el.querySelector('#layout-name').addEventListener('change', (e) => {
    L.name = e.target.value
    const root = getRootTemplate(L)
    if (root) root['template.name'] = L.name
    persist()
  })
  el.querySelector('#next-tid').addEventListener('change', (e) => { L.nextTemplateId = Number(e.target.value); persist() })
  el.querySelector('#next-wid').addEventListener('change', (e) => { L.nextWidgetId = Number(e.target.value); persist() })
  el.querySelector('#layout-sentinel').addEventListener('change', (e) => { L.rootParentSentinel = Number(e.target.value); persist() })
}

function renderTabs(L, T, root, children) {
  const el = app.querySelector('#template-tabs')
  if (!el || !L || !root) { if (el) el.innerHTML = ''; return }
  el.innerHTML = ''
  const tabs = [root, ...children]
  for (const t of tabs) {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'tab' + (T && t.id === T.id ? ' tab--active' : '')
    const label = t.text || t['template.name']
    const isChild = t.id !== root.id
    b.innerHTML = `<span>${esc(label)}</span>${isChild && T?.id === t.id ? '<span class="tab__close" data-close-tab="1">&times;</span>' : ''}`
    b.addEventListener('click', (e) => {
      if (e.target.dataset.closeTab) {
        if (!confirm(`Delete tab "${label}"?`)) return
        deleteTemplate(L, t.id)
        store.activeTemplateId = root.id
        selectedIndex = -1
        persist()
        return
      }
      store.activeTemplateId = t.id
      selectedIndex = -1
      persist()
    })
    el.appendChild(b)
  }
  const addBtn = document.createElement('button')
  addBtn.type = 'button'
  addBtn.className = 'tab tab--add'
  addBtn.textContent = '+'
  addBtn.addEventListener('click', () => {
    const name = prompt('Template name', 'New tab')
    if (name == null) return
    const text = prompt('Tab label (optional)', name) ?? name
    const id = addChildTemplate(L, name, text)
    if (id) { store.activeTemplateId = id; selectedIndex = -1; persist() }
  })
  el.appendChild(addBtn)
}

function renderGridToolbar(L, T) {
  const el = app.querySelector('#grid-toolbar')
  if (!el || !L || !T) return
  el.innerHTML = `
    <button type="button" id="btn-add-widget" class="btn btn--teal"><svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M8 2a1 1 0 011 1v4h4a1 1 0 010 2H9v4a1 1 0 01-2 0V9H3a1 1 0 010-2h4V3a1 1 0 011-1z"/></svg> Add Widget</button>
    <button type="button" id="btn-compress" class="btn btn--outline">Compress Rows</button>
    <button type="button" id="btn-del-widget" class="btn btn--danger" ${selectedIndex < 0 ? 'disabled' : ''}>Remove Selected</button>
    <span class="grid-info">${T['template.widgets'].length} widget${T['template.widgets'].length !== 1 ? 's' : ''} &middot; 12-col grid</span>
  `
  el.querySelector('#btn-add-widget').addEventListener('click', openModal)
  el.querySelector('#btn-compress').addEventListener('click', () => { compressTemplateRows(L, T.id); persist() })
  el.querySelector('#btn-del-widget').addEventListener('click', () => {
    if (selectedIndex < 0) return
    removePlacement(L, T.id, selectedIndex)
    selectedIndex = -1
    persist()
  })
}

function renderGrid(L, T) {
  const canvas = app.querySelector('#grid-canvas')
  if (!canvas || !L || !T) return
  if (selectedIndex >= T['template.widgets'].length) selectedIndex = -1

  const rowH = T.style?.['row.height'] ?? 85
  const gap = T.style?.['v.gap'] ?? 8
  const placements = T['template.widgets']
  const maxRow = placements.reduce((m, p) => Math.max(m, p.y + p.h), 0) || 4

  canvas.style.gridAutoRows = `${rowH}px`
  canvas.style.gap = `${gap}px`
  canvas.style.minHeight = `${maxRow * rowH + Math.max(0, maxRow - 1) * gap}px`
  canvas.innerHTML = ''

  for (let i = 0; i < placements.length; i++) {
    const pl = placements[i]
    const w = getWidgetById(L, pl.id)
    const cat = (w?.['visualization.category'] || '').toLowerCase()
    const typ = (w?.['visualization.type'] || '').toLowerCase()
    const tile = document.createElement('button')
    tile.type = 'button'
    tile.className = `grid-tile grid-tile--${tileVariant(cat, typ)}${selectedIndex === i ? ' grid-tile--selected' : ''}`
    tile.style.gridColumn = `${pl.x + 1} / span ${pl.w}`
    tile.style.gridRow = `${pl.y + 1} / span ${pl.h}`

    const title = w?.['visualization.name'] ?? `Widget ${pl.id}`
    const typeLabel = w ? `${w['visualization.category'] || ''} / ${w['visualization.type'] || ''}` : ''
    let extra = ''
    if (typ.includes('gauge') || typ.includes('kpi')) {
      const icon = w?.['visualization.properties']?.gauge?.style?.icon?.name
      extra = `<span class="grid-tile__icon">${icon || 'gauge'}</span>`
    }
    if (cat === 'topn') {
      const lim = w?.['visualization.properties']?.chart?.sorting?.limit ?? ''
      extra = `<span class="grid-tile__badge">Top ${lim || 'N'}</span>`
    }
    if (cat === 'grid' && typ === 'grid') {
      const cols = w?.['visualization.properties']?.grid?.columns?.length || 0
      extra = `<span class="grid-tile__badge">${cols} cols</span>`
    }

    tile.innerHTML = `
      <div class="grid-tile__header">${extra}<span class="grid-tile__title">${esc(title)}</span></div>
      <div class="grid-tile__type">${esc(typeLabel)}</div>
      <div class="grid-tile__pos">x${pl.x} y${pl.y} ${pl.w}&times;${pl.h}</div>
    `
    tile.addEventListener('click', () => {
      selectedIndex = i
      renderGrid(L, T)
      renderGridToolbar(L, T)
      renderInspectorPanel(L, T)
    })
    tile.addEventListener('dblclick', (ev) => {
      ev.preventDefault()
      const nw = prompt('visualization.name', w?.['visualization.name'] ?? '')
      if (nw != null && w) { w['visualization.name'] = nw; persist() }
    })
    canvas.appendChild(tile)
  }

  if (!placements.length) {
    canvas.innerHTML = '<div class="grid-empty">No widgets yet. Click "Add Widget" to get started.</div>'
  }
}

function tileVariant(cat, type) {
  if (type.includes('gauge') || type.includes('kpi')) return 'gauge'
  if (cat === 'chart' || cat === 'topn') return 'chart'
  if (cat === 'grid' || type.includes('grid')) return 'grid'
  if (cat === 'custom') return 'custom'
  return 'default'
}

function renderJsonPanel(L, tab) {
  const ta = app.querySelector('#json-ta')
  if (!ta || !L) return
  ta.value = tab === 'widgets'
    ? JSON.stringify(exportWidgetsArray(L), null, 2)
    : JSON.stringify(exportTemplatesArray(L), null, 2)
}

function renderInspectorPanel(L, T) {
  const container = app.querySelector('#inspector')
  if (!container || !L || !T) return
  if (selectedIndex < 0 || !T['template.widgets'][selectedIndex]) {
    renderInspector(container, { widget: null, layout: L, template: T, placementIndex: -1, onChange: persist })
    return
  }
  const pl = T['template.widgets'][selectedIndex]
  const widget = getWidgetById(L, pl.id)
  renderInspector(container, {
    widget,
    layout: L,
    template: T,
    placementIndex: selectedIndex,
    onChange: persist,
    onPlacementPatch: (patch) => updatePlacement(L, T.id, selectedIndex, { x: patch.x, y: patch.y, w: patch.w, h: patch.h }),
  })
}

async function loadPaletteOptions() {
  const sel = app.querySelector('#palette-select')
  if (!sel) return
  sel.innerHTML = '<option value="">— select JSON file —</option>'
  try {
    const { files } = await loadManifest()
    for (const f of files) {
      const o = document.createElement('option')
      o.value = f
      o.textContent = f.replace(/\.json$/, '')
      sel.appendChild(o)
    }
  } catch {
    sel.innerHTML = '<option value="">No manifest found</option>'
  }
}

render()
