import { deepClone, defaultStyle } from './util.js'
import { findFreeSlot, placementCollides, validatePlacement } from './validate.js'

export const STORAGE_KEY = 'plugin-layout-editor-v1'

export function createEmptyStore() {
  return {
    layouts: [],
    activeLayoutId: null,
    activeTemplateId: null,
    selectedPlacementKey: null,
  }
}

export function createLayout({
  name = 'New plugin',
  rootParentSentinel = 10000000000000,
  nextTemplateId = 10000000000001,
  nextWidgetId = 10000000000001,
} = {}) {
  const rootId = nextTemplateId
  return {
    id: crypto.randomUUID(),
    name,
    rootParentSentinel,
    nextTemplateId: rootId + 1,
    nextWidgetId,
    templates: [
      {
        id: rootId,
        'template.name': name,
        'template.parent.id': rootParentSentinel,
        style: defaultStyle(),
        'template.widgets': [],
      },
    ],
    widgets: [],
  }
}

export function getRootTemplate(layout) {
  return layout.templates.find((t) => t['template.parent.id'] === layout.rootParentSentinel)
}

export function getChildTemplates(layout) {
  const root = getRootTemplate(layout)
  if (!root) return []
  return layout.templates.filter((t) => t['template.parent.id'] === root.id)
}

export function allocateTemplateId(layout) {
  const id = layout.nextTemplateId
  layout.nextTemplateId += 1
  return id
}

export function allocateWidgetId(layout) {
  const id = layout.nextWidgetId
  layout.nextWidgetId += 1
  return id
}

export function addChildTemplate(layout, name, tabText) {
  const root = getRootTemplate(layout)
  if (!root) return null
  const id = allocateTemplateId(layout)
  layout.templates.push({
    id,
    'template.name': name,
    'template.parent.id': root.id,
    style: deepClone(root.style),
    'template.widgets': [],
    ...(tabText != null ? { text: tabText } : {}),
  })
  return id
}

export function deleteTemplate(layout, templateId) {
  const root = getRootTemplate(layout)
  if (!root || templateId === root.id) return false
  const t = layout.templates.find((x) => x.id === templateId)
  if (!t) return false
  for (const pl of t['template.widgets']) {
    removeWidgetIfOrphan(layout, pl.id)
  }
  layout.templates = layout.templates.filter((x) => x.id !== templateId)
  return true
}

export function removeWidgetIfOrphan(layout, widgetId) {
  const used = layout.templates.some((t) =>
    t['template.widgets'].some((p) => p.id === widgetId),
  )
  if (!used) {
    layout.widgets = layout.widgets.filter((w) => w.id !== widgetId)
  }
}

export function addWidgetToTemplate(layout, templateId, widgetDef, placement) {
  const t = layout.templates.find((x) => x.id === templateId)
  if (!t) return { ok: false, error: 'template not found' }
  const w = deepClone(widgetDef)
  const id = allocateWidgetId(layout)
  w.id = id
  if (w._type == null) w._type = '0'
  ensureWidgetShape(w)
  layout.widgets.push(w)
  const pl = {
    x: placement.x,
    y: placement.y,
    w: placement.w,
    h: placement.h,
    id,
    i: placement.i ?? crypto.randomUUID(),
    options: placement.options ?? {},
  }
  const errs = validatePlacement(pl)
  if (errs.length) {
    layout.widgets = layout.widgets.filter((x) => x.id !== id)
    return { ok: false, error: errs.join('; ') }
  }
  if (placementCollides(t['template.widgets'], pl)) {
    layout.widgets = layout.widgets.filter((x) => x.id !== id)
    return { ok: false, error: 'placement overlaps existing widget' }
  }
  t['template.widgets'].push(pl)
  return { ok: true, widgetId: id, placement: pl }
}

function ensureWidgetShape(w) {
  if (!w['visualization.timeline']) {
    w['visualization.timeline'] = { 'relative.timeline': '-3h' }
  }
  if (!w['visualization.data.sources']?.length) {
    w['visualization.data.sources'] = [
      {
        type: 'metric',
        filters: { 'data.filter': {}, 'result.filter': {} },
        'data.points': [],
      },
    ]
  }
  const src = w['visualization.data.sources'][0]
  if (!src.filters) src.filters = { 'data.filter': {}, 'result.filter': {} }
  if (!src['data.points']) src['data.points'] = []
  for (const dp of src['data.points']) {
    if (dp.entities == null) dp.entities = []
    if (dp['entity.type'] == null) dp['entity.type'] = 'monitor'
    if (dp.aggregator == null) dp.aggregator = 'last'
  }
}

export function updatePlacement(layout, templateId, placementIndex, patch) {
  const t = layout.templates.find((x) => x.id === templateId)
  if (!t) return { ok: false, error: 'template not found' }
  const pl = t['template.widgets'][placementIndex]
  if (!pl) return { ok: false, error: 'placement not found' }
  const next = { ...pl, ...patch }
  const errs = validatePlacement(next)
  if (errs.length) return { ok: false, error: errs.join('; ') }
  const others = t['template.widgets'].filter((_, i) => i !== placementIndex)
  if (placementCollides(others, next)) return { ok: false, error: 'overlap' }
  Object.assign(pl, next)
  return { ok: true }
}

export function removePlacement(layout, templateId, placementIndex) {
  const t = layout.templates.find((x) => x.id === templateId)
  if (!t) return false
  const pl = t['template.widgets'].splice(placementIndex, 1)[0]
  if (pl) removeWidgetIfOrphan(layout, pl.id)
  return true
}

export function getWidgetById(layout, id) {
  return layout.widgets.find((w) => w.id === id)
}

export function patchWidget(layout, widgetId, fn) {
  const w = getWidgetById(layout, widgetId)
  if (w) fn(w)
}

export function compressTemplateRows(layout, templateId) {
  const t = layout.templates.find((x) => x.id === templateId)
  if (!t || !t['template.widgets'].length) return
  const widgets = t['template.widgets']
  widgets.sort((a, b) => a.y - b.y || a.x - b.x)
  const placed = []
  for (const pl of widgets) {
    let y = 0
    while (placementCollides(placed, { x: pl.x, y, w: pl.w, h: pl.h })) y += 1
    pl.y = y
    placed.push({ x: pl.x, y: pl.y, w: pl.w, h: pl.h })
  }
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createEmptyStore()
    const data = JSON.parse(raw)
    if (!data.layouts) data.layouts = []
    return data
  } catch {
    return createEmptyStore()
  }
}

export function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}
