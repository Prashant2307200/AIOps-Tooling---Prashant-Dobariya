import { deepClone } from './util.js'
import { normalizeAllTemplateRows } from './state.js'

export function exportTemplatesArray(layout) {
  return deepClone(layout.templates)
}

export function exportWidgetsArray(layout) {
  return deepClone(layout.widgets)
}

export function syncCountersFromContent(layout) {
  let maxT = 0
  let maxW = 0
  for (const t of layout.templates) maxT = Math.max(maxT, t.id)
  for (const w of layout.widgets) maxW = Math.max(maxW, w.id)
  layout.nextTemplateId = maxT + 1
  layout.nextWidgetId = maxW + 1
}

export function remapLayoutIds(layout, templateStart, widgetStart) {
  const tOldToNew = new Map()
  for (const t of layout.templates) tOldToNew.set(t.id, 0)
  let tNext = templateStart
  for (const id of tOldToNew.keys()) tOldToNew.set(id, tNext++)

  const wOldToNew = new Map()
  for (const w of layout.widgets) wOldToNew.set(w.id, 0)
  let wNext = widgetStart
  for (const id of wOldToNew.keys()) wOldToNew.set(id, wNext++)

  for (const t of layout.templates) {
    t.id = tOldToNew.get(t.id)
    const pid = t['template.parent.id']
    t['template.parent.id'] =
      pid === layout.rootParentSentinel ? pid : tOldToNew.get(pid) ?? pid
  }
  for (const t of layout.templates) {
    for (const pl of t['template.widgets']) {
      pl.id = wOldToNew.get(pl.id)
    }
  }
  for (const w of layout.widgets) {
    w.id = wOldToNew.get(w.id)
  }
  layout.nextTemplateId = tNext
  layout.nextWidgetId = wNext
}

export function applyTemplatesAndWidgets(layout, templates, widgets, options = {}) {
  const { remap = false, templateStart, widgetStart } = options
  if (!Array.isArray(templates) || !Array.isArray(widgets)) {
    throw new Error('templates and widgets must be JSON arrays')
  }
  layout.templates = deepClone(templates)
  layout.widgets = deepClone(widgets)
  if (remap) {
    remapLayoutIds(
      layout,
      templateStart ?? layout.nextTemplateId,
      widgetStart ?? layout.nextWidgetId,
    )
  } else {
    syncCountersFromContent(layout)
  }
  normalizeAllTemplateRows(layout)
}
