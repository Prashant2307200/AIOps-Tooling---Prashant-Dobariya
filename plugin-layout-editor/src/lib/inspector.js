import { AGGREGATORS, ENTITY_TYPES, SOURCE_TYPES, TIMELINE_PRESETS, FONT_SIZES, YES_NO, SORT_ORDERS, GRANULARITY_UNITS } from './enums.js'
import { ICON_NAMES } from './icons.js'
import { defaultAggregatorForNewPoint, syncChartLegendFromDataPointCount } from './widget-defaults.js'

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function sel(opts, cur) {
  return opts.map((v) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${v}</option>`).join('')
}

function ensureSources(w) {
  if (!w['visualization.data.sources']?.length) {
    w['visualization.data.sources'] = [{
      type: 'metric',
      filters: { 'data.filter': {}, 'result.filter': {} },
      'data.points': [],
      'correlated.data.points': [],
    }]
  }
  return w['visualization.data.sources']
}

function getCategory(w) {
  return (w['visualization.category'] || '').toLowerCase()
}

function getType(w) {
  return (w['visualization.type'] || '').trim().toLowerCase()
}

function isKpiGauge(w) {
  return getType(w) === 'kpi gauge'
}

function isChart(w) {
  return !!w['visualization.properties']?.chart && !w['visualization.properties']?.grid
}

function isGrid(w) {
  return !!w['visualization.properties']?.grid
}

function isTopN(w) {
  return getCategory(w) === 'topn'
}

export function renderInspector(container, ctx) {
  const { widget, layout, template, placementIndex, onChange, onPlacementPatch } = ctx
  container.innerHTML = ''
  if (!widget || placementIndex < 0) {
    container.innerHTML = '<p class="insp-empty">Select a widget on the grid to edit its properties.</p>'
    return
  }

  const pl = template['template.widgets'][placementIndex]

  const tabs = ['Placement', 'Properties', 'Data', 'Raw JSON']
  let activeTab = container._activeTab || 'Placement'
  if (!tabs.includes(activeTab)) activeTab = 'Placement'

  const wrap = document.createElement('div')
  wrap.className = 'insp-root'

  const tabBar = document.createElement('div')
  tabBar.className = 'insp-tabs'
  tabs.forEach((t) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'insp-tab' + (t === activeTab ? ' insp-tab--active' : '')
    btn.textContent = t
    btn.addEventListener('click', () => {
      container._activeTab = t
      renderInspector(container, ctx)
    })
    tabBar.appendChild(btn)
  })
  wrap.appendChild(tabBar)

  const body = document.createElement('div')
  body.className = 'insp-body'
  wrap.appendChild(body)

  if (activeTab === 'Placement') renderPlacement(body, pl, widget, ctx)
  else if (activeTab === 'Properties') renderProperties(body, widget, ctx)
  else if (activeTab === 'Data') renderData(body, widget, ctx)
  else renderRawJson(body, widget, ctx)

  container.appendChild(wrap)
}

function emit(ctx) {
  ctx.onChange?.()
}

function rerender(container, ctx) {
  renderInspector(container, ctx)
}

function renderPlacement(body, pl, widget, ctx) {
  body.innerHTML = `
    <div class="insp-section">
      <div class="insp-label">Position & Size</div>
      <div class="insp-grid4">
        <label class="insp-field"><span>x</span><input type="number" data-pl="x" min="0" max="11" value="${pl.x}" /></label>
        <label class="insp-field"><span>y</span><input type="number" data-pl="y" min="0" value="${pl.y}" /></label>
        <label class="insp-field"><span>w</span><select data-pl="w">${[2, 3, 4, 6, 8, 10, 12].map((v) => `<option value="${v}" ${pl.w === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label class="insp-field"><span>h (row)</span><input type="number" data-pl="h" min="1" value="${pl.h}" title="Height for this grid row; all widgets in the same row stay aligned" /></label>
      </div>
    </div>
    <div class="insp-section">
      <div class="insp-label">Widget identity</div>
      <label class="insp-field"><span>Name</span><input type="text" data-w="name" value="${esc(widget['visualization.name'])}" /></label>
      <label class="insp-field"><span>Description</span><input type="text" data-w="desc" value="${esc(widget['visualization.description'] || '')}" /></label>
      <div class="insp-grid2">
        <label class="insp-field"><span>Category</span><input type="text" data-w="cat" value="${esc(widget['visualization.category'])}" /></label>
        <label class="insp-field"><span>Type</span><input type="text" data-w="type" value="${esc(widget['visualization.type'])}" /></label>
      </div>
      <label class="insp-field"><span>Timeline</span><select data-w="timeline"><option value="">—</option>${TIMELINE_PRESETS.map((v) => `<option value="${v}" ${v === widget['visualization.timeline']?.['relative.timeline'] ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    </div>
  `
  body.addEventListener('change', (e) => {
    const t = e.target
    if (t.dataset.pl) {
      const v = Number(t.value)
      const patch = { ...pl, [t.dataset.pl]: v }
      if (ctx.onPlacementPatch) {
        const r = ctx.onPlacementPatch(patch)
        if (!r.ok) { alert(r.error); rerender(body.closest('.insp-root')?.parentElement, ctx); return }
      } else { pl[t.dataset.pl] = v }
      emit(ctx)
      return
    }
    if (t.dataset.w === 'name') widget['visualization.name'] = t.value
    if (t.dataset.w === 'desc') widget['visualization.description'] = t.value
    if (t.dataset.w === 'cat') widget['visualization.category'] = t.value
    if (t.dataset.w === 'type') widget['visualization.type'] = t.value
    if (t.dataset.w === 'timeline') {
      if (!widget['visualization.timeline']) widget['visualization.timeline'] = {}
      widget['visualization.timeline']['relative.timeline'] = t.value
    }
    emit(ctx)
  })
}

function renderProperties(body, widget, ctx) {
  const props = widget['visualization.properties'] || {}

  if (props.gauge && isKpiGauge(widget)) {
    renderGaugeProps(body, props.gauge, widget, ctx)
  } else if (props.chart) {
    renderChartProps(body, props.chart, widget, ctx)
  } else if (props.grid) {
    renderGridProps(body, props.grid, widget, ctx)
  } else {
    body.innerHTML = '<p class="insp-empty">No type-specific properties detected. Use Raw JSON tab.</p>'
  }
}

function renderGaugeProps(body, g, widget, ctx) {
  if (!g.header) g.header = { title: '', style: { 'font.size': 'medium' }, 'data.points': [] }
  if (!g.footer) g.footer = { style: { 'font.size': 'large' }, 'data.points': [] }
  if (!g.style) g.style = { icon: { name: 'cpu' }, 'color.data.point': '' }
  if (!g.style.icon) g.style.icon = { name: 'cpu' }

  body.innerHTML = `
    <div class="insp-section">
      <div class="insp-label">Gauge Header</div>
      <label class="insp-field"><span>Title</span><input type="text" data-gh="title" value="${esc(g.header.title)}" /></label>
      <label class="insp-field"><span>Font size</span><select data-gh="fs">${sel(FONT_SIZES, g.header.style?.['font.size'])}</select></label>
      <div class="insp-label" style="margin-top:8px">Header data points</div>
      <div id="gh-dp"></div>
      <button type="button" class="insp-add" data-add="ghdp">+ Header data point</button>
    </div>
    <div class="insp-section">
      <div class="insp-label">Gauge Footer</div>
      <label class="insp-field"><span>Font size</span><select data-gf="fs">${sel(FONT_SIZES, g.footer.style?.['font.size'])}</select></label>
      <div id="gf-dp"></div>
      <button type="button" class="insp-add" data-add="gfdp">+ Footer data point</button>
    </div>
    <div class="insp-section">
      <div class="insp-label">Gauge Style</div>
      <label class="insp-field"><span>Icon</span><input type="text" list="icon-list" data-gs="icon" value="${esc(g.style.icon?.name)}" /></label>
      <datalist id="icon-list">${ICON_NAMES.map((n) => `<option value="${n}">`).join('')}</datalist>
      <label class="insp-field"><span>color.data.point</span><input type="text" data-gs="cdp" value="${esc(g.style['color.data.point'])}" /></label>
    </div>
  `
  const ghDp = body.querySelector('#gh-dp')
  const gfDp = body.querySelector('#gf-dp')
  const hPts = g.header['data.points'] || (g.header['data.points'] = [])
  const fPts = g.footer['data.points'] || (g.footer['data.points'] = [])

  hPts.forEach((dp, i) => {
    ghDp.insertAdjacentHTML('beforeend', `
      <div class="insp-row"><input type="text" data-ghdp="${i}" data-gf2="label" value="${esc(dp.label)}" placeholder="label" />
      <input type="text" data-ghdp="${i}" data-gf2="value" value="${esc(dp.value)}" placeholder="value" />
      <button type="button" data-rm="ghdp-${i}" class="insp-rm">×</button></div>`)
  })
  fPts.forEach((dp, i) => {
    gfDp.insertAdjacentHTML('beforeend', `
      <div class="insp-row"><input type="text" data-gfdp="${i}" data-gf2="label" value="${esc(dp.label)}" placeholder="label" />
      <input type="text" data-gfdp="${i}" data-gf2="value" value="${esc(dp.value)}" placeholder="value" />
      <label class="insp-check"><input type="checkbox" data-gfdp="${i}" data-gf2="type" ${dp.type === 'gauge' ? 'checked' : ''} /> gauge</label>
      <button type="button" data-rm="gfdp-${i}" class="insp-rm">×</button></div>`)
  })

  body.addEventListener('change', (e) => {
    const t = e.target
    if (t.dataset.gh === 'title') g.header.title = t.value
    if (t.dataset.gh === 'fs') { if (!g.header.style) g.header.style = {}; g.header.style['font.size'] = t.value }
    if (t.dataset.gf === 'fs') { if (!g.footer.style) g.footer.style = {}; g.footer.style['font.size'] = t.value }
    if (t.dataset.gs === 'icon') g.style.icon.name = t.value
    if (t.dataset.gs === 'cdp') g.style['color.data.point'] = t.value
    if (t.dataset.ghdp != null) {
      const i = Number(t.dataset.ghdp)
      if (t.dataset.gf2 === 'label') hPts[i].label = t.value
      if (t.dataset.gf2 === 'value') hPts[i].value = t.value
    }
    if (t.dataset.gfdp != null) {
      const i = Number(t.dataset.gfdp)
      if (t.dataset.gf2 === 'label') fPts[i].label = t.value
      if (t.dataset.gf2 === 'value') fPts[i].value = t.value
      if (t.dataset.gf2 === 'type') { if (t.checked) fPts[i].type = 'gauge'; else delete fPts[i].type }
    }
    emit(ctx)
  })
  body.addEventListener('click', (e) => {
    const t = e.target
    if (t.dataset.add === 'ghdp') { hPts.push({ label: '', value: '' }); rerender(body.closest('.insp-root')?.parentElement, ctx); emit(ctx) }
    if (t.dataset.add === 'gfdp') { fPts.push({ label: '', value: '', type: 'gauge' }); rerender(body.closest('.insp-root')?.parentElement, ctx); emit(ctx) }
    if (t.dataset.rm?.startsWith('ghdp-')) { hPts.splice(Number(t.dataset.rm.split('-')[1]), 1); rerender(body.closest('.insp-root')?.parentElement, ctx); emit(ctx) }
    if (t.dataset.rm?.startsWith('gfdp-')) { fPts.splice(Number(t.dataset.rm.split('-')[1]), 1); rerender(body.closest('.insp-root')?.parentElement, ctx); emit(ctx) }
  })
}

function renderChartProps(body, ch, widget, ctx) {
  const hasSort = isTopN(widget) || ch.sorting
  body.innerHTML = `
    <div class="insp-section">
      <div class="insp-label">Chart properties</div>
      <div class="insp-grid2">
        <label class="insp-field"><span>Legend</span><select data-ch="legend">${sel(YES_NO, ch['chart.legend'])}</select></label>
        <label class="insp-field"><span>Label</span><select data-ch="label">${sel(YES_NO, ch['chart.label'])}</select></label>
      </div>
    </div>
    ${hasSort ? `<div class="insp-section">
      <div class="insp-label">Sorting (TopN)</div>
      <div class="insp-grid3">
        <label class="insp-field"><span>Limit</span><input type="text" data-ch="sort-limit" value="${esc(ch.sorting?.limit ?? '')}" /></label>
        <label class="insp-field"><span>Order</span><select data-ch="sort-order">${sel(SORT_ORDERS, ch.sorting?.order)}</select></label>
        <label class="insp-field"><span>Column</span><input type="text" data-ch="sort-col" value="${esc(ch.sorting?.column ?? '')}" /></label>
      </div>
    </div>` : ''}
    ${widget['visualization.result.by'] ? `<div class="insp-section">
      <div class="insp-label">result.by</div>
      <input type="text" data-ch="resultby" value="${esc((widget['visualization.result.by'] || []).join(', '))}" class="insp-input-full" placeholder="comma separated" />
    </div>` : ''}
  `
  body.addEventListener('change', (e) => {
    const t = e.target
    if (t.dataset.ch === 'legend') ch['chart.legend'] = t.value
    if (t.dataset.ch === 'label') ch['chart.label'] = t.value
    if (t.dataset.ch === 'sort-limit') { if (!ch.sorting) ch.sorting = {}; ch.sorting.limit = t.value }
    if (t.dataset.ch === 'sort-order') { if (!ch.sorting) ch.sorting = {}; ch.sorting.order = t.value }
    if (t.dataset.ch === 'sort-col') { if (!ch.sorting) ch.sorting = {}; ch.sorting.column = t.value }
    if (t.dataset.ch === 'resultby') { widget['visualization.result.by'] = t.value.split(',').map((s) => s.trim()).filter(Boolean) }
    emit(ctx)
  })
}

function renderGridProps(body, grid, widget, ctx) {
  const cols = grid.columns || (grid.columns = [])
  const hasSort = grid.sorting || isTopN(widget)

  body.innerHTML = `
    <div class="insp-section">
      <div class="insp-label">Grid settings</div>
      <div class="insp-grid3">
        <label class="insp-field"><span>Searchable</span><select data-gr="searchable">${sel(YES_NO, grid.searchable)}</select></label>
        <label class="insp-field"><span>Col select</span><select data-gr="colsel">${sel(YES_NO, grid['column.selection'])}</select></label>
        <label class="insp-field"><span>Header</span><select data-gr="header">${sel(YES_NO, grid.header)}</select></label>
      </div>
      <label class="insp-field"><span>Header font</span><select data-gr="hfs">${sel(FONT_SIZES, grid.style?.['header.font.size'])}</select></label>
    </div>
    ${hasSort ? `<div class="insp-section">
      <div class="insp-label">Sorting</div>
      <div class="insp-grid3">
        <label class="insp-field"><span>Limit</span><input type="text" data-gr="sort-limit" value="${esc(grid.sorting?.limit ?? '')}" /></label>
        <label class="insp-field"><span>Order</span><select data-gr="sort-order">${sel(SORT_ORDERS, grid.sorting?.order)}</select></label>
        <label class="insp-field"><span>Column</span><input type="text" data-gr="sort-col" value="${esc(grid.sorting?.column ?? '')}" /></label>
      </div>
    </div>` : ''}
    <div class="insp-section">
      <div class="insp-label">Columns (${cols.length})</div>
      <div id="grid-cols"></div>
      <button type="button" class="insp-add" data-add="col">+ Column</button>
    </div>
  `
  const colsEl = body.querySelector('#grid-cols')
  cols.forEach((col, i) => {
    colsEl.insertAdjacentHTML('beforeend', `
      <div class="insp-col-row">
        <input type="text" data-col="${i}" data-cf="name" value="${esc(col.name)}" placeholder="name" />
        <input type="text" data-col="${i}" data-cf="title" value="${esc(col.title || '')}" placeholder="title" />
        <select data-col="${i}" data-cf="show">${sel(YES_NO, col.show)}</select>
        <select data-col="${i}" data-cf="sortable">${sel(YES_NO, col.sortable)}</select>
        <button type="button" data-rm="col-${i}" class="insp-rm">×</button>
      </div>`)
  })

  body.addEventListener('change', (e) => {
    const t = e.target
    if (t.dataset.gr === 'searchable') grid.searchable = t.value
    if (t.dataset.gr === 'colsel') grid['column.selection'] = t.value
    if (t.dataset.gr === 'header') grid.header = t.value
    if (t.dataset.gr === 'hfs') { if (!grid.style) grid.style = {}; grid.style['header.font.size'] = t.value }
    if (t.dataset.gr === 'sort-limit') { if (!grid.sorting) grid.sorting = {}; grid.sorting.limit = t.value }
    if (t.dataset.gr === 'sort-order') { if (!grid.sorting) grid.sorting = {}; grid.sorting.order = t.value }
    if (t.dataset.gr === 'sort-col') { if (!grid.sorting) grid.sorting = {}; grid.sorting.column = t.value }
    if (t.dataset.col != null) {
      const c = cols[Number(t.dataset.col)]
      if (c) c[t.dataset.cf] = t.value
    }
    emit(ctx)
  })
  body.addEventListener('click', (e) => {
    const t = e.target
    if (t.dataset.add === 'col') {
      cols.push({ name: '', title: '', show: 'yes', sortable: 'yes', disable: 'no', resizable: 'yes', selectable: 'yes', orderable: 'yes' })
      rerender(body.closest('.insp-root')?.parentElement, ctx); emit(ctx)
    }
    if (t.dataset.rm?.startsWith('col-')) {
      cols.splice(Number(t.dataset.rm.split('-')[1]), 1)
      rerender(body.closest('.insp-root')?.parentElement, ctx); emit(ctx)
    }
  })
}

function renderData(body, widget, ctx) {
  const sources = ensureSources(widget)

  body.innerHTML = '<div class="insp-section"><div class="insp-label">Data sources</div><div id="ds-list"></div><button type="button" class="insp-add" data-add="src">+ Source</button></div>'

  const list = body.querySelector('#ds-list')
  sources.forEach((src, si) => {
    const pts = src['data.points'] || (src['data.points'] = [])
    const corr = src['correlated.data.points'] || (src['correlated.data.points'] = [])

    const sec = document.createElement('div')
    sec.className = 'insp-source'
    sec.innerHTML = `
      <div class="insp-source-hdr">
        <span>Source ${si + 1}</span>
        <select data-src="${si}" data-sf="type">${sel(SOURCE_TYPES, src.type)}</select>
        ${sources.length > 1 ? `<button type="button" data-rm="src-${si}" class="insp-rm">×</button>` : ''}
      </div>
      <div class="insp-label">data.points</div>
      <div data-dp-list="${si}"></div>
      <button type="button" class="insp-add" data-add="dp-${si}">+ data point</button>
      <div class="insp-label" style="margin-top:8px">correlated.data.points</div>
      <div data-cdp-list="${si}"></div>
      <button type="button" class="insp-add" data-add="cdp-${si}">+ correlated</button>
    `
    list.appendChild(sec)

    const dpList = sec.querySelector(`[data-dp-list="${si}"]`)
    pts.forEach((dp, di) => {
      dpList.insertAdjacentHTML('beforeend', `
        <div class="insp-row">
          <input type="text" data-dp="${si}-${di}" data-df="data.point" value="${esc(dp['data.point'])}" placeholder="data.point" />
          <select data-dp="${si}-${di}" data-df="aggregator">${sel(AGGREGATORS, dp.aggregator)}</select>
          <select data-dp="${si}-${di}" data-df="entity.type">${sel(ENTITY_TYPES, dp['entity.type'])}</select>
          <button type="button" data-rm="dp-${si}-${di}" class="insp-rm">×</button>
        </div>`)
    })

    const cdpList = sec.querySelector(`[data-cdp-list="${si}"]`)
    corr.forEach((cp, ci) => {
      cdpList.insertAdjacentHTML('beforeend', `
        <div class="insp-row">
          <span class="insp-tag">metric</span>
          <input type="text" data-cdp="${si}-${ci}" value="${esc(cp['data.point'])}" placeholder="data.point" />
          <button type="button" data-rm="cdp-${si}-${ci}" class="insp-rm">×</button>
        </div>`)
    })
  })

  body.addEventListener('change', (e) => {
    const t = e.target
    if (t.dataset.src != null) {
      sources[Number(t.dataset.src)][t.dataset.sf] = t.value
    }
    if (t.dataset.dp) {
      const [si, di] = t.dataset.dp.split('-').map(Number)
      const dp = sources[si]?.['data.points']?.[di]
      if (dp) dp[t.dataset.df] = t.value
    }
    if (t.dataset.cdp) {
      const [si, ci] = t.dataset.cdp.split('-').map(Number)
      const cp = sources[si]?.['correlated.data.points']?.[ci]
      if (cp) cp['data.point'] = t.value
    }
    syncChartLegendFromDataPointCount(widget)
    emit(ctx)
  })
  body.addEventListener('click', (e) => {
    const t = e.target
    const par = body.closest('.insp-root')?.parentElement
    if (t.dataset.add === 'src') {
      sources.push({ type: 'metric', filters: { 'data.filter': {}, 'result.filter': {} }, 'data.points': [], 'correlated.data.points': [] })
      syncChartLegendFromDataPointCount(widget)
      rerender(par, ctx); emit(ctx)
    }
    if (t.dataset.add?.startsWith('dp-')) {
      const si = Number(t.dataset.add.split('-')[1])
      sources[si]['data.points'].push({
        'data.point': '',
        aggregator: defaultAggregatorForNewPoint(widget),
        'entity.type': 'monitor',
        entities: [],
      })
      syncChartLegendFromDataPointCount(widget)
      rerender(par, ctx); emit(ctx)
    }
    if (t.dataset.add?.startsWith('cdp-')) {
      const si = Number(t.dataset.add.split('-')[1])
      if (!sources[si]['correlated.data.points']) sources[si]['correlated.data.points'] = []
      sources[si]['correlated.data.points'].push({ type: 'metric', 'data.point': '' })
      syncChartLegendFromDataPointCount(widget)
      rerender(par, ctx); emit(ctx)
    }
    if (t.dataset.rm?.startsWith('src-')) {
      sources.splice(Number(t.dataset.rm.split('-')[1]), 1)
      syncChartLegendFromDataPointCount(widget)
      rerender(par, ctx); emit(ctx)
    }
    if (t.dataset.rm?.startsWith('dp-')) {
      const parts = t.dataset.rm.split('-')
      sources[Number(parts[1])]['data.points'].splice(Number(parts[2]), 1)
      syncChartLegendFromDataPointCount(widget)
      rerender(par, ctx); emit(ctx)
    }
    if (t.dataset.rm?.startsWith('cdp-')) {
      const parts = t.dataset.rm.split('-')
      sources[Number(parts[1])]['correlated.data.points'].splice(Number(parts[2]), 1)
      syncChartLegendFromDataPointCount(widget)
      rerender(par, ctx); emit(ctx)
    }
  })
}

function renderRawJson(body, widget, ctx) {
  body.innerHTML = `
    <div class="insp-section">
      <div class="insp-label">Raw widget JSON</div>
      <textarea class="insp-raw">${esc(JSON.stringify(widget, null, 2))}</textarea>
      <button type="button" class="insp-btn" data-action="apply-raw">Apply</button>
    </div>
  `
  body.querySelector('[data-action="apply-raw"]').addEventListener('click', () => {
    const ta = body.querySelector('.insp-raw')
    try {
      const parsed = JSON.parse(ta.value)
      const id = widget.id
      Object.keys(widget).forEach((k) => delete widget[k])
      Object.assign(widget, parsed)
      widget.id = id
      rerender(body.closest('.insp-root')?.parentElement, ctx)
      emit(ctx)
    } catch (err) {
      alert('Invalid JSON: ' + err.message)
    }
  })
}
