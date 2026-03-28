---
name: plugin-template-widget
description: "Create template widgets and template layouts for Motadata monitoring plugins. Use when creating widget JSON files, template JSON files, or mapping plugin metrics to UI visualizations. Triggers on: creating widgets, building templates, mapping metrics to dashboards, template layout, widget grid, visualization setup, or any step 11-12 of plugin development workflow."
---

# Plugin Template & Widget Creation

Converts template widget images (the single source of truth) into widget definition JSON and template layout JSON for Motadata monitoring dashboards.

## Flow

```
Template Widget Image (single source of truth)
    |
    v
Extract: tabs, boxes per row, visualization types, metric names
    |
    v
Map metrics to plugin constants (from plugin.go)
    |
    v
Create Widget JSON (db-files/template-widgets/{name}.json)
    |
    v
Create Template JSON (layout with x, y, w, h grid positions)
```

## Step 11: Create Widget Definitions

**File**: `db-files/template-widgets/{monitor-type}.json`

### 11.1 Read the Template Widget Image

The image shows the dashboard layout. Extract:
- **Tabs**: Each tab = a separate template entry (parent + children)
- **Boxes per row**: Count widgets in each row
- **Visualization type** per box: KPI Gauge, Line Chart, Bar Chart, Grid, TopN
- **Metric names** shown in each box (map to plugin constants)

### 11.2 Widget ID Assignment

Start from a unique base ID. IDs are 14-digit numbers starting with `1000000000`.

### 11.3 Widget Structure by Type

#### KPI Gauge (single value)

```json
{
  "_type": "0",
  "id": 10000000004931,
  "visualization.name": "Status",
  "visualization.description": "EKS Cluster Status",
  "visualization.timeline": { "relative.timeline": "-3h" },
  "visualization.category": "Grid",
  "visualization.type": "KPI Gauge",
  "visualization.data.sources": [
    {
      "type": "metric",
      "filters": { "data.filter": {}, "result.filter": {} },
      "data.points": [
        {
          "data.point": "aws.eks.cluster.state",
          "aggregator": "last",
          "entity.type": "monitor",
          "entities": []
        }
      ]
    }
  ],
  "visualization.properties": {
    "gauge": {
      "header": {
        "title": "Status",
        "style": { "font.size": "medium" }
      },
      "footer": {
        "style": { "font.size": "large" },
        "data.points": [
          { "label": "", "value": "aws.eks.cluster.state.last" }
        ]
      },
      "style": {
        "icon": { "name": "cluster" },
        "color.data.point": "aws.eks.cluster.state.last"
      }
    }
  }
}
```

#### KPI Gauge (multi-value footer)

When a gauge shows multiple values (e.g., Pods: Total / Running / Pending):

```json
"visualization.data.sources": [
  {
    "type": "metric",
    "filters": { "data.filter": {}, "result.filter": {} },
    "data.points": [
      { "data.point": "aws.eks.kubernetes.pods", "aggregator": "last", "entity.type": "monitor", "entities": [] },
      { "data.point": "aws.eks.kubernetes.running.pods", "aggregator": "last", "entity.type": "monitor", "entities": [] },
      { "data.point": "aws.eks.kubernetes.pending.pods", "aggregator": "last", "entity.type": "monitor", "entities": [] }
    ],
    "correlated.data.points": [
      { "type": "metric", "data.point": "aws.eks.kubernetes.pods" },
      { "type": "metric", "data.point": "aws.eks.kubernetes.running.pods" },
      { "type": "metric", "data.point": "aws.eks.kubernetes.pending.pods" }
    ]
  }
],
"visualization.properties": {
  "gauge": {
    "style": {
      "icon": { "name": "vm" },
      "color.data.point": "aws.eks.kubernetes.pods.last"
    },
    "header": {
      "title": "Pods",
      "style": { "font.size": "medium" },
      "data.points": [
        { "label": "Total", "value": "aws.eks.kubernetes.pods.last" }
      ]
    },
    "footer": {
      "style": { "font.size": "large" },
      "data.points": [
        { "label": "Running", "value": "aws.eks.kubernetes.running.pods.last" },
        { "label": "Pending", "value": "aws.eks.kubernetes.pending.pods.last" }
      ]
    }
  }
}
```

#### Line Chart

```json
{
  "_type": "0",
  "id": 10000000004937,
  "visualization.name": "Cluster CPU Utilization",
  "visualization.description": "EKS Cluster CPU Utilization",
  "visualization.timeline": { "relative.timeline": "today" },
  "visualization.category": "Chart",
  "visualization.type": "Line",
  "visualization.data.sources": [
    {
      "type": "metric",
      "filters": { "data.filter": {}, "result.filter": {} },
      "data.points": [
        { "data.point": "aws.eks.cluster.cpu.percent", "aggregator": "avg", "entity.type": "monitor", "entities": [] }
      ]
    }
  ],
  "visualization.properties": {
    "chart": {
      "chart.legend": "no",
      "chart.label": "no",
      "highchart.settings": {}
    }
  }
}
```

Multi-series line chart uses `"chart.legend": "yes"` and multiple data.points.

#### TopN (Horizontal Bar)

```json
{
  "_type": "0",
  "id": 10000000004944,
  "visualization.name": "Top Nodes by CPU Utilization",
  "visualization.description": "EKS Top Nodes by CPU Utilization",
  "visualization.timeline": { "relative.timeline": "today" },
  "visualization.category": "TopN",
  "visualization.type": "HorizontalBar",
  "visualization.data.sources": [
    {
      "type": "metric",
      "filters": { "data.filter": {}, "result.filter": {} },
      "visualization.result.by": ["aws.eks.kubernetes.node"],
      "data.points": [
        { "data.point": "aws.eks.kubernetes.node~cpu.percent", "aggregator": "avg" }
      ]
    }
  ],
  "visualization.properties": {
    "chart": {
      "chart.legend": "no",
      "vertical.legend": "no",
      "chart.label": "no",
      "highchart.settings": {},
      "sorting": {
        "limit": 5,
        "order": "desc",
        "column": "aws.eks.kubernetes.node~cpu.percent.avg"
      }
    }
  },
  "visualization.result.by": ["aws.eks.kubernetes.node"]
}
```

**TopN data point naming**: Uses `~` separator: `{instance.key}~{metric.suffix}`.
- Instance key = the instance identifier metric (e.g., `aws.eks.kubernetes.node`)
- Metric suffix = the part after the instance prefix in the metric name (e.g., `cpu.percent` from `aws.eks.kubernetes.node.cpu.percent`)

#### Grid (Table)

```json
{
  "_type": "0",
  "id": 10000000004946,
  "visualization.name": "Node Details",
  "visualization.description": "EKS Node Details",
  "visualization.timeline": { "relative.timeline": "-3h" },
  "visualization.category": "Grid",
  "visualization.type": "Grid",
  "visualization.data.sources": [
    {
      "type": "metric",
      "filters": { "data.filter": {}, "result.filter": {} },
      "data.points": [
        { "data.point": "aws.eks.kubernetes.node~state", "aggregator": "last", "entity.type": "monitor", "entities": [] },
        { "data.point": "aws.eks.kubernetes.node~role", "aggregator": "last", "entity.type": "monitor", "entities": [] }
      ]
    }
  ],
  "visualization.properties": {
    "grid": {
      "searchable": "yes",
      "column.selection": "no",
      "header": "yes",
      "style": { "header.font.size": "medium" },
      "columns": [
        { "name": "monitor", "show": "no", "sortable": "yes", "disable": "no", "resizable": "yes", "selectable": "yes", "orderable": "yes", "position": 1, "style": {} },
        { "name": "aws.eks.kubernetes.node", "title": "Node", "show": "yes", "sortable": "yes", "disable": "no", "resizable": "yes", "selectable": "yes", "orderable": "yes", "style": {} },
        { "name": "aws.eks.kubernetes.node~state.last", "title": "Status", "show": "yes", "sortable": "yes", "disable": "no", "resizable": "yes", "selectable": "yes", "orderable": "yes", "position": 2, "style": {} }
      ]
    }
  },
  "visualization.result.by": ["aws.eks.kubernetes.node"],
  "visualization.empty.view": "no"
}
```

**Grid column naming**: `{instance.key}~{metric.suffix}.{aggregator}` (e.g., `aws.eks.kubernetes.node~state.last`)

**Grid first column** is always the hidden `monitor` column, followed by the instance identifier column (without `~` suffix), then data columns.

### 11.4 Data Point Naming Rules

| Context | Pattern | Example |
|---------|---------|---------|
| Scalar KPI Gauge | `metric.name` directly | `aws.eks.cluster.state` |
| Scalar KPI value ref | `metric.name.{aggregator}` | `aws.eks.cluster.state.last` |
| Instance Grid/TopN data.point | `{instance.key}~{suffix}` | `aws.eks.kubernetes.node~cpu.percent` |
| Instance Grid column name | `{instance.key}~{suffix}.{aggregator}` | `aws.eks.kubernetes.node~cpu.percent.last` |
| Instance Grid identity column | `{instance.key}` (no tilde) | `aws.eks.kubernetes.node` |
| correlated.data.points | Same as scalar `metric.name` | `aws.eks.kubernetes.nodes` |

### 11.5 Aggregator Selection

| Widget Type | Aggregator |
|------------|-----------|
| KPI Gauge | `last` |
| Line Chart | `avg` |
| TopN Bar | `avg` |
| Grid Table | `last` |

### 11.6 Timeline Selection

| Widget Type | Timeline |
|------------|---------|
| KPI Gauge | `"-3h"` |
| Line Chart | `"today"` |
| TopN | `"today"` |
| Grid Table | `"-3h"` |

### 11.7 Metric Alignment Validation

Every `data.point` in widget JSON MUST exactly match a constant value from `plugin.go`. Cross-reference:

```
Plugin const:  ClusterState = "aws.eks.cluster.state"
Widget ref:    "data.point": "aws.eks.cluster.state"     <- MUST match exactly
```

Metrics that appear only in the plugin-metrics JSON but NOT in widget data.points are fine (they are collected but not visualized in this template).

Metrics in widgets that don't exist in plugin constants will cause "No Data" in the UI.

## Step 12: Create Template Layout

### 12.1 Template Structure

Each tab in the template widget image becomes a template entry. The first tab is the parent; subsequent tabs are children.

**Parent template** (main/overview tab):

```json
{
  "id": 10000000000606,
  "template.name": "Amazon EKS",
  "template.parent.id": 10000000000000,
  "style": {
    "font.size": "medium",
    "h.gap": 8,
    "v.gap": 8,
    "row.height": 85
  },
  "template.widgets": [
    { "x": 0, "y": 0, "h": 2, "w": 2, "id": 10000000004931, "options": {} }
  ]
}
```

**Child template** (sub-tab):

```json
{
  "id": 10000000000607,
  "template.name": "Node",
  "template.parent.id": 10000000000606,
  "style": {
    "font.size": "medium",
    "h.gap": 8,
    "v.gap": 8,
    "row.height": 85
  },
  "template.widgets": [
    { "x": 0, "y": 0, "h": 4, "w": 6, "id": 10000000004944, "options": {} }
  ]
}
```

Key difference: child's `template.parent.id` = parent's `id`.

### 12.2 Grid Layout (12-column system)

**Width calculation**: `w = 12 / boxes_per_row`

| Boxes/Row | Width (w) |
|-----------|-----------|
| 6 | 2 |
| 4 | 3 |
| 3 | 4 |
| 2 | 6 |
| 1 | 12 |

**Y calculation**: `next_row_y = current_y + current_h`

**Height guidelines**:

| Widget Type | Height (h) |
|------------|-----------|
| KPI Gauge | 2 |
| Line Chart | 3 |
| TopN Bar | 4 |
| Grid Table | 4-8 |

### 12.3 Layout from Image

Read the template widget image row by row:

**Row 1**: 6 KPI gauges
```json
{ "x": 0,  "y": 0, "h": 2, "w": 2, "id": ... },
{ "x": 2,  "y": 0, "h": 2, "w": 2, "id": ... },
{ "x": 4,  "y": 0, "h": 2, "w": 2, "id": ... },
{ "x": 6,  "y": 0, "h": 2, "w": 2, "id": ... },
{ "x": 8,  "y": 0, "h": 2, "w": 2, "id": ... },
{ "x": 10, "y": 0, "h": 2, "w": 2, "id": ... }
```

**Row 2** (y=2): 2 charts half-width
```json
{ "x": 0, "y": 2, "h": 3, "w": 6, "id": ... },
{ "x": 6, "y": 2, "h": 3, "w": 6, "id": ... }
```

**Row 3** (y=5): 3 charts
```json
{ "x": 0, "y": 5, "h": 3, "w": 4, "id": ... },
{ "x": 4, "y": 5, "h": 3, "w": 4, "id": ... },
{ "x": 8, "y": 5, "h": 3, "w": 4, "id": ... }
```

### 12.4 Template-Widget ID Linking

Every `id` in `template.widgets` array MUST match an `id` in the widget definitions file. Mismatched IDs = missing widgets in UI.

## Reference: Amazon EKS Example

Complete reference files:
- **Widget definitions**: See the EKS widget JSON provided by user (20 widgets across 4 tabs)
- **Plugin constants**: `plugins/metric/amazoneks/plugin.go` and `plugins/metric/amazonekskubernetes/plugin.go`
- **Template layout**: Parent `Amazon EKS` (id: 606) + children `Node` (607), `Pod` (608), `Container` (609)

### Tab-to-Template Mapping (EKS)

| Tab Name | Template ID | Parent ID | Widgets |
|----------|------------|-----------|---------|
| Amazon EKS (Overview) | 10000000000606 | 10000000000000 | 4931-4943 (13 widgets) |
| Node | 10000000000607 | 10000000000606 | 4944-4947 (4 widgets) |
| Pod | 10000000000608 | 10000000000606 | 4948-4949 (2 widgets) |
| Container | 10000000000609 | 10000000000606 | 4950 (1 widget) |

## Validation Checklist

Before finalizing:

- [ ] Every widget `data.point` matches a plugin constant value exactly
- [ ] Every widget `id` in template matches a widget definition `id`
- [ ] Grid rows don't exceed 12 columns total width
- [ ] Y coordinates follow `next_y = prev_y + prev_h`
- [ ] Child templates reference correct `template.parent.id`
- [ ] Instance grids/TopN use `~` separator in data.point names
- [ ] Grid columns include hidden `monitor` column first
- [ ] JSON is valid (no trailing commas, proper quoting)