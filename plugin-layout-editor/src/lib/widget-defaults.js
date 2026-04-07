function getCategory(w) {
  return (w['visualization.category'] || '').toLowerCase()
}

function getType(w) {
  return (w['visualization.type'] || '').trim().toLowerCase()
}

/** KPI Gauge and Grid Table (not TopN Grid). */
export function isLiveSnapshotWidget(w) {
  if (getType(w) === 'kpi gauge') return true
  if (getCategory(w) === 'grid' && getType(w) === 'grid') return true
  return false
}

export function defaultTimeline(w) {
  return isLiveSnapshotWidget(w) ? '-3h' : 'today'
}

export function defaultAggregatorForNewPoint(w) {
  return isLiveSnapshotWidget(w) ? 'last' : 'avg'
}

export function countMetricDataPoints(w) {
  const sources = w['visualization.data.sources']
  if (!Array.isArray(sources)) return 0
  let n = 0
  for (const src of sources) {
    const pts = src['data.points']
    if (Array.isArray(pts)) n += pts.length
  }
  return n
}

/** Chart widgets only (not MetroTile gauge.style legend). */
export function syncChartLegendFromDataPointCount(w) {
  const ch = w['visualization.properties']?.chart
  if (!ch) return
  ch['chart.legend'] = countMetricDataPoints(w) > 1 ? 'yes' : 'no'
}
