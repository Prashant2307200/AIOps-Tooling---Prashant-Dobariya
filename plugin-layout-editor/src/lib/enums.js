export const AGGREGATORS = ['avg', 'min', 'max', 'sum', 'count', 'last']

export const ENTITY_TYPES = ['monitor', 'Monitor', 'Group', 'Tag', 'event.source', 'event.source.type']

export const SOURCE_TYPES = ['metric', 'availability', 'log', 'flow', 'policy', 'state.metric', 'trap']

export const TIMELINE_PRESETS = [
  '-3h', '-1d', '-7d', '-15d',
  'today', 'yesterday',
  'this.week', 'this.month',
  'last.week', 'last.month', 'last.quarter', 'last.year',
]

export const FONT_SIZES = ['small', 'medium', 'large']

export const YES_NO = ['yes', 'no']

export const SORT_ORDERS = ['asc', 'desc']

export const GRANULARITY_UNITS = ['s', 'm', 'h', 'd', 'M']

export const CATEGORIES = ['Chart', 'Grid', 'Gauge', 'TopN', 'Custom', 'Sankey', 'Map']

export const CHART_TYPES = ['Area', 'Line', 'HorizontalBar', 'VerticalBar', 'StackedArea', 'StackedLine', 'StackedHorizontalBar', 'StackedVerticalBar']

export const GAUGE_TYPES = ['MetroTile', 'SolidGauge', 'KPI Gauge']

export const TOPN_TYPES = ['Area', 'Line', 'HorizontalBar', 'VerticalBar', 'Pie', 'Grid', 'TopN Solid Gauge View']

export const GRID_TYPES = ['Grid', 'KPI Gauge', 'KPI Length', 'Availability Time Series', 'Application Availability Time Series', 'Monitor Availability', 'Interface', 'Interface Details', 'Node Details']

export const CUSTOM_TYPES = ['Monitor Availability', 'Application Availability', 'Pie']

export const TYPES_BY_CATEGORY = {
  Chart: CHART_TYPES,
  Grid: GRID_TYPES,
  Gauge: GAUGE_TYPES,
  TopN: TOPN_TYPES,
  Custom: CUSTOM_TYPES,
  Sankey: ['Grid'],
  Map: ['Map'],
}
