function base(name, category, type, timeline = '-3h') {
  return {
    _type: '0',
    id: 0,
    'visualization.name': name,
    'visualization.description': name,
    'visualization.timeline': { 'relative.timeline': timeline },
    'visualization.category': category,
    'visualization.type': type,
    'visualization.data.sources': [
      {
        type: 'metric',
        filters: { 'data.filter': {}, 'result.filter': {} },
        'data.points': [],
        'correlated.data.points': [],
      },
    ],
    'visualization.properties': {},
  }
}

function metricPoint(name, agg = 'last') {
  return { 'data.point': name, aggregator: agg, 'entity.type': 'monitor', entities: [] }
}

function correlatedPoint(name) {
  return { type: 'metric', 'data.point': name }
}

export function createKpiGauge(name = 'KPI Gauge') {
  const w = base(name, 'Grid', 'KPI Gauge')
  w['visualization.properties'] = {
    gauge: {
      header: {
        title: name,
        style: { 'font.size': 'medium' },
        'data.points': [],
      },
      footer: {
        style: { 'font.size': 'large' },
        'data.points': [{ label: '', value: '', type: 'gauge' }],
      },
      style: {
        icon: { name: 'cpu' },
        'color.data.point': '',
      },
    },
  }
  return w
}

export function createMetroTile(name = 'MetroTile') {
  const w = base(name, 'Gauge', 'MetroTile', 'today')
  w['visualization.result.by'] = []
  w.granularity = { value: '1', unit: 'h' }
  w['visualization.properties'] = {
    gauge: {
      style: {
        'chart.legend': 'no',
        'chart.label': 'no',
        type: 'number',
        'font.size': 'large',
        'text.align': 'left',
      },
    },
  }
  return w
}

export function createLineChart(name = 'Line Chart') {
  const w = base(name, 'Chart', 'Line')
  w['visualization.properties'] = {
    chart: { 'chart.legend': 'yes', 'chart.label': 'no', 'highchart.settings': {} },
  }
  return w
}

export function createAreaChart(name = 'Area Chart') {
  const w = base(name, 'Chart', 'Area')
  w['visualization.properties'] = {
    chart: { 'chart.legend': 'yes', 'chart.label': 'no', 'highchart.settings': {} },
  }
  return w
}

export function createVerticalBarChart(name = 'Vertical Bar Chart') {
  const w = base(name, 'Chart', 'VerticalBar')
  w['visualization.properties'] = {
    chart: {
      'chart.legend': 'yes',
      'chart.label': 'yes',
      'rotation.angle': 0,
      'highchart.settings': {},
    },
  }
  return w
}

export function createHorizontalBarChart(name = 'Horizontal Bar Chart') {
  const w = base(name, 'Chart', 'HorizontalBar')
  w['visualization.properties'] = {
    chart: { 'chart.legend': 'yes', 'chart.label': 'yes', 'highchart.settings': {} },
  }
  return w
}

export function createStackedAreaChart(name = 'Stacked Area Chart') {
  const w = base(name, 'Chart', 'StackedArea')
  w['visualization.properties'] = {
    chart: {
      'chart.legend': 'yes',
      'chart.label': 'no',
      'rotation.angle': 0,
      'highchart.settings': {},
    },
  }
  return w
}

export function createStackedVerticalBarChart(name = 'Stacked Vertical Bar') {
  const w = base(name, 'Chart', 'StackedVerticalBar')
  w['visualization.properties'] = {
    chart: {
      'chart.legend': 'yes',
      'chart.label': 'no',
      'rotation.angle': 0,
      'highchart.settings': {},
      sorting: { limit: 10, order: 'desc' },
    },
  }
  return w
}

export function createTopNVerticalBar(name = 'TopN Vertical Bar') {
  const w = base(name, 'TopN', 'VerticalBar')
  w['visualization.result.by'] = []
  w['visualization.properties'] = {
    chart: {
      'chart.legend': 'no',
      'chart.label': 'no',
      'highchart.settings': {},
      sorting: { limit: '5', order: 'desc', column: '' },
    },
  }
  return w
}

export function createTopNHorizontalBar(name = 'TopN Horizontal Bar') {
  const w = base(name, 'TopN', 'HorizontalBar')
  w['visualization.result.by'] = []
  w['visualization.properties'] = {
    chart: {
      'chart.legend': 'no',
      'chart.label': 'no',
      'highchart.settings': {},
      sorting: { limit: '5', order: 'desc', column: '' },
    },
  }
  return w
}

export function createTopNPie(name = 'TopN Pie') {
  const w = base(name, 'TopN', 'Pie')
  w['visualization.result.by'] = []
  w['visualization.properties'] = {
    chart: {
      'chart.legend': 'yes',
      'chart.label': 'yes',
      'highchart.settings': {},
      sorting: { limit: '5', order: 'desc', column: '' },
    },
  }
  return w
}

export function createTopNLine(name = 'TopN Line') {
  const w = base(name, 'TopN', 'Line')
  w['visualization.result.by'] = []
  w['visualization.properties'] = {
    chart: {
      'chart.legend': 'yes',
      'chart.label': 'no',
      'highchart.settings': {},
      sorting: { limit: '5', order: 'desc', column: '' },
    },
  }
  return w
}

export function createTopNGrid(name = 'TopN Grid') {
  const w = base(name, 'TopN', 'Grid')
  w['visualization.result.by'] = []
  w['visualization.properties'] = {
    grid: {
      searchable: 'yes',
      'column.selection': 'no',
      header: 'yes',
      style: { 'header.font.size': 'medium' },
      columns: [
        { name: 'monitor', show: 'no', sortable: 'no', disable: 'yes', resizable: 'no', selectable: 'no', orderable: 'no' },
      ],
      sorting: { limit: '10', order: 'desc', column: '' },
    },
  }
  return w
}

export function createGrid(name = 'Grid') {
  const w = base(name, 'Grid', 'Grid', 'today')
  w['visualization.properties'] = {
    grid: {
      searchable: 'no',
      'column.selection': 'no',
      header: 'yes',
      style: { 'header.font.size': 'medium' },
      columns: [
        { name: 'monitor', show: 'no', sortable: 'no', disable: 'yes', resizable: 'no', selectable: 'no', orderable: 'no' },
      ],
    },
  }
  return w
}

export function createMonitorAvailability(name = "Today's Availability") {
  const w = base(name, 'Custom', 'Monitor Availability', 'today')
  w['visualization.result.by'] = ['monitor']
  const avSrc = (points, joinType, joinResult) => ({
    'visualization.result.by': ['monitor'],
    type: 'availability',
    'join.type': joinType,
    'join.result': joinResult,
    filters: { 'data.filter': {}, 'result.filter': {} },
    'data.points': points.map((p) => metricPoint(p, 'avg')),
  })
  w['visualization.data.sources'] = [
    avSrc(
      ['monitor.uptime.percent', 'monitor.downtime.percent', 'monitor.unreachable.percent', 'monitor.unknown.percent'],
      'all', 'availability',
    ),
    avSrc(
      ['monitor.uptime.seconds', 'monitor.downtime.seconds', 'monitor.unreachable.seconds', 'monitor.unknown.seconds'],
      undefined, undefined,
    ),
  ]
  w['visualization.properties'] = {
    chart: {
      'chart.legend': 'no',
      'chart.label': 'no',
      'axis.titles': {},
      'highchart.settings': { plotOptions: { pie: { innerSize: '70%' } } },
    },
  }
  return w
}

export function createAvailabilityTimeSeries(name = 'Availability Statistics') {
  const w = base(name, 'Grid', 'Availability Time Series')
  const avPoints = ['monitor.uptime.percent', 'monitor.downtime.percent', 'monitor.unreachable.percent', 'monitor.unknown.percent']
  const timelines = ['-1d', '-7d', '-15d']
  w['visualization.data.sources'] = timelines.map((tl) => ({
    type: 'availability',
    filters: { 'data.filter': {}, 'result.filter': {} },
    'data.points': avPoints.map((p) => metricPoint(p, 'avg')),
    'visualization.timeline': { 'relative.timeline': tl },
  }))
  w['visualization.properties'] = {
    chart: {
      'chart.legend': 'no',
      'chart.label': 'no',
      'axis.titles': {},
      'highchart.settings': {},
      sorting: { limit: 10, order: 'desc', column: 'monitor.uptime.percent.avg' },
    },
  }
  return w
}

export const WIDGET_CATALOG = [
  { key: 'kpi-gauge', label: 'KPI Gauge', category: 'Grid', type: 'KPI Gauge', factory: createKpiGauge, hint: { w: 2, h: 2 } },
  { key: 'metrotile', label: 'MetroTile', category: 'Gauge', type: 'MetroTile', factory: createMetroTile, hint: { w: 2, h: 2 } },
  { key: 'line-chart', label: 'Line Chart', category: 'Chart', type: 'Line', factory: createLineChart, hint: { w: 6, h: 3 } },
  { key: 'area-chart', label: 'Area Chart', category: 'Chart', type: 'Area', factory: createAreaChart, hint: { w: 6, h: 3 } },
  { key: 'vbar-chart', label: 'Vertical Bar', category: 'Chart', type: 'VerticalBar', factory: createVerticalBarChart, hint: { w: 6, h: 3 } },
  { key: 'hbar-chart', label: 'Horizontal Bar', category: 'Chart', type: 'HorizontalBar', factory: createHorizontalBarChart, hint: { w: 6, h: 3 } },
  { key: 'stacked-area', label: 'Stacked Area', category: 'Chart', type: 'StackedArea', factory: createStackedAreaChart, hint: { w: 6, h: 3 } },
  { key: 'stacked-vbar', label: 'Stacked V-Bar', category: 'Chart', type: 'StackedVerticalBar', factory: createStackedVerticalBarChart, hint: { w: 6, h: 3 } },
  { key: 'topn-vbar', label: 'TopN V-Bar', category: 'TopN', type: 'VerticalBar', factory: createTopNVerticalBar, hint: { w: 6, h: 4 } },
  { key: 'topn-hbar', label: 'TopN H-Bar', category: 'TopN', type: 'HorizontalBar', factory: createTopNHorizontalBar, hint: { w: 6, h: 4 } },
  { key: 'topn-pie', label: 'TopN Pie', category: 'TopN', type: 'Pie', factory: createTopNPie, hint: { w: 6, h: 4 } },
  { key: 'topn-line', label: 'TopN Line', category: 'TopN', type: 'Line', factory: createTopNLine, hint: { w: 6, h: 4 } },
  { key: 'topn-grid', label: 'TopN Grid', category: 'TopN', type: 'Grid', factory: createTopNGrid, hint: { w: 12, h: 6 } },
  { key: 'grid', label: 'Grid Table', category: 'Grid', type: 'Grid', factory: createGrid, hint: { w: 12, h: 4 } },
  { key: 'monitor-avail', label: 'Monitor Availability', category: 'Custom', type: 'Monitor Availability', factory: createMonitorAvailability, hint: { w: 2, h: 3 } },
  { key: 'avail-timeseries', label: 'Availability Time Series', category: 'Grid', type: 'Availability Time Series', factory: createAvailabilityTimeSeries, hint: { w: 6, h: 3 } },
]
