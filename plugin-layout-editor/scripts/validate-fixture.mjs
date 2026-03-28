import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { validateLayoutDoc, ALLOWED_WIDTHS } from '../src/lib/validate.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const gaugeFile = path.join(
  __dirname,
  '../public/widget_definitions/gauge_kpi_gauge.json',
)
const chartFile = path.join(
  __dirname,
  '../public/widget_definitions/chart_line.json',
)

function loadExample(file) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'))
  return structuredClone(j.examples[0])
}

const layout = {
  id: 'test',
  name: 'Amazon EKS',
  rootParentSentinel: 10000000000000,
  nextTemplateId: 10000000000610,
  nextWidgetId: 10000000004951,
  templates: [
    {
      id: 10000000000606,
      'template.name': 'Amazon EKS',
      'template.parent.id': 10000000000000,
      style: {
        'font.size': 'medium',
        'h.gap': 8,
        'v.gap': 8,
        'row.height': 85,
      },
      'template.widgets': [
        {
          x: 0,
          y: 0,
          h: 2,
          w: 2,
          id: 10000000004931,
          i: '00000000-0000-4000-8000-000000000001',
          options: {},
        },
        {
          x: 2,
          y: 0,
          h: 2,
          w: 2,
          id: 10000000004932,
          i: '00000000-0000-4000-8000-000000000002',
          options: {},
        },
        {
          x: 0,
          y: 2,
          h: 3,
          w: 6,
          id: 10000000004937,
          i: '00000000-0000-4000-8000-000000000003',
          options: {},
        },
      ],
    },
    {
      id: 10000000000607,
      'template.name': 'Node',
      'template.parent.id': 10000000000606,
      style: {
        'font.size': 'medium',
        'h.gap': 8,
        'v.gap': 8,
        'row.height': 85,
      },
      text: 'Node',
      'template.widgets': [
        {
          x: 0,
          y: 0,
          h: 4,
          w: 6,
          id: 10000000004944,
          i: '00000000-0000-4000-8000-000000000004',
          options: {},
        },
      ],
    },
  ],
  widgets: [],
}

const g1 = loadExample(gaugeFile)
g1.id = 10000000004931
const g2 = loadExample(gaugeFile)
g2.id = 10000000004932
const c1 = loadExample(chartFile)
c1.id = 10000000004937
const g3 = loadExample(gaugeFile)
g3.id = 10000000004944
layout.widgets = [g1, g2, c1, g3]

const errs = validateLayoutDoc(layout)
if (errs.length) {
  console.error('Validation failed:', errs)
  process.exit(1)
}
console.log('EKS-like fixture: OK')
console.log('Allowed widths:', ALLOWED_WIDTHS.join(', '))
