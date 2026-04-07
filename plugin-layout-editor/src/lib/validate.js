export const ALLOWED_WIDTHS = [2, 3, 4, 6, 8, 10, 12]
export const DEFAULT_NEW_WIDGET_WIDTH = 2
export const MIN_HEIGHT = 1

export function rectsOverlap(a, b) {
  const ax2 = a.x + a.w
  const ay2 = a.y + a.h
  const bx2 = b.x + b.w
  const by2 = b.y + b.h
  return a.x < bx2 && ax2 > b.x && a.y < by2 && ay2 > b.y
}

export function placementCollides(placements, candidate, excludeIndex = -1) {
  for (let i = 0; i < placements.length; i++) {
    if (i === excludeIndex) continue
    const p = placements[i]
    if (rectsOverlap(candidate, p)) return true
  }
  return false
}

export function validatePlacement(p) {
  const errs = []
  if (!ALLOWED_WIDTHS.includes(p.w)) errs.push(`w must be one of ${ALLOWED_WIDTHS.join(', ')}`)
  if (p.h < MIN_HEIGHT) errs.push(`h must be >= ${MIN_HEIGHT}`)
  if (p.x < 0 || p.x > 11) errs.push('x must be 0–11')
  if (p.x + p.w > 12) errs.push('x + w must not exceed 12')
  if (p.y < 0) errs.push('y must be >= 0')
  return errs
}

export function validateTemplateRecord(t) {
  const errs = []
  if (t.id == null) errs.push('template missing id')
  if (!t['template.name']) errs.push('template missing template.name')
  if (t['template.parent.id'] == null) errs.push('template missing template.parent.id')
  if (!Array.isArray(t['template.widgets'])) errs.push('template.widgets must be array')
  else {
    t['template.widgets'].forEach((w, i) => {
      if (w.id == null) errs.push(`template.widgets[${i}] missing id`)
      validatePlacement(w).forEach((e) => errs.push(`template.widgets[${i}]: ${e}`))
    })
    for (let i = 0; i < t['template.widgets'].length; i++) {
      for (let j = i + 1; j < t['template.widgets'].length; j++) {
        if (rectsOverlap(t['template.widgets'][i], t['template.widgets'][j])) {
          errs.push(`template.widgets overlap: ${i} vs ${j}`)
        }
      }
    }
  }
  return errs
}

export function validateLayoutDoc(layout) {
  const errs = []
  if (!layout.templates?.length) errs.push('no templates')
  const root = layout.templates.filter((t) => t['template.parent.id'] === layout.rootParentSentinel)
  if (root.length !== 1) errs.push('expected exactly one root template (parent = sentinel)')
  const ids = new Set()
  for (const t of layout.templates) {
    if (ids.has(t.id)) errs.push(`duplicate template id ${t.id}`)
    ids.add(t.id)
    validateTemplateRecord(t).forEach((e) => errs.push(`template "${t['template.name']}": ${e}`))
  }
  const widgetIds = new Set(layout.widgets.map((w) => w.id))
  for (const t of layout.templates) {
    for (const pl of t['template.widgets']) {
      if (!widgetIds.has(pl.id)) errs.push(`placement id ${pl.id} has no widget definition`)
    }
  }
  for (const w of layout.widgets) {
    if (w.id == null) errs.push('widget missing id')
    if (!w['visualization.name']) errs.push(`widget ${w.id} missing visualization.name`)
  }
  return errs
}

export function findFreeSlot(placements, w, h) {
  const maxY = placements.reduce((m, p) => Math.max(m, p.y + p.h), 0)
  const limitY = Math.max(maxY + h + 24, 48)
  for (let y = 0; y < limitY; y++) {
    for (let x = 0; x <= 12 - w; x++) {
      const c = { x, y, w, h }
      if (!placementCollides(placements, c)) return c
    }
  }
  return { x: 0, y: maxY, w, h }
}
