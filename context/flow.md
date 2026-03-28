# Software Engineer @Motadata

- Worked in go based plugin engine with 10+ yrs of experience in observability industry.

## Project Overview

- Plugins discover objects, collect metrics of discovered object, run compliance checks, execute runbooks, discover topology, and manage configurations across cloud providers, databases, network devices, virtualization platforms, and more.
- It's a short-lived process spawned by a java backend by batching context.
- The binary expects a base64-encoded JSON context file as its first argument, read from `plugin-contexts/`.

## Architecture

### Module Structure

- `**src/pluginengine/**` — Main Go module (`module pluginengine`, Go 1.24)
- `**/home/prashant-dobariya/gpc_motadata_sdk/src/motadatasdk**` — Internal SDK, referenced via `replace` directive in go.mod (local path dependency)

### Core Files

- `**bootstrap.go**` (~3500 lines) — Entry point (`main`). Reads a base64-encoded JSON context from `plugin-contexts/`, decodes it, dispatches to the correct plugin based on `event.type` (discovery/poll/rediscovery) and `metric.plugin` type. Each plugin call runs in a goroutine. Results are collected via a channel and printed as base64-encoded JSON separated by `MotadataSeparator`.
- `**bootstrap_test.go**` — Integration tests that write context files, invoke `main()` by capturing stdout, and decode results. Tests use `testify/assert`.
- `**consts/pluginconst.go**` — Plugin type constants and metric name constants used throughout dispatching.
- `**utils/pluginutil.go**` — Shared utility functions for plugins.

### Plugin Interface

All metric plugins implement:

```go
type MetricPlugin interface {
    Discover(context MotadataMap, responses chan<- MotadataMap) MotadataMap
    Collect(context MotadataMap, responses chan<- MotadataMap) MotadataMap
}
```

Plugin struct naming convention: `MetricPlugin<Name>` (e.g., `MetricPluginActiveDirectory`).

### Plugin Categories


| Category   | Path                                                                               | Purpose                                     |
| ---------- | ---------------------------------------------------------------------------------- | ------------------------------------------- |
| metric     | `plugins/metric/<name>/`                                                           | Performance metric collection (413 plugins) |
| compliance | `plugins/compliance/ssh/`                                                          | Compliance checks via SSH                   |
| config     | `plugins/config/{http,ssh,telnet}/`                                                | Configuration management                    |
| runbook    | `plugins/runbook/{ansible,http,macscanner,powershell,snmp,ssh,telnet,traceroute}/` | Automation/runbook execution                |
| topology   | `plugins/topology/snmp/`                                                           | Network topology discovery                  |
| netroute   | `plugins/netroute/udp/`                                                            | Network route discovery                     |


### SDK (`motadatasdk`)

Provides core types and clients:

- `**globals/**` — Core types: `MotadataMap`, `MotadataString`, `MotadataStringMap`, `MotadataStringList`
- `**clients/**` — Protocol clients: SSH, SNMP, WinRM, HTTP, Telnet, Database, Redis, MongoDB, VMware, Citrix XenServer
- `**consts/**` — SDK-level constants (error codes, path separators, event types)
- `**sdncdb/**` — SDN CDB integration (caching data broker with circuit breaker, token management)

### Supporting Files

- `**config/context.json**` — Sample/development context configuration
- `**plugin-metrics/**` — JSON metric definition files (one per plugin, ~386 files)

### Quick Steps (all types)

0. Necessary info like plugin, template widget images and creds are given by user
1. Add creds used by a plugin in `config/context.json`
2. Create package under `plugins/metric/<name>/plugin.go`
3. Define const that is come via api, client or provider to build template widget excluding ui transformed data like Top N, over Time etc
4. Implement `MetricPlugin<Name>` struct with `Discover` and `Collect` methods can vary with normal and parent / child relation plugin (happen when multiple instance metrics data or service plugins like aws in cloud or vmanage in sdn )
5. Do necessary conversion of metrics like bytes -> percent, s -> ms etc
6. Add a constant in `consts/pluginconst.go`
7. Add import and dispatch branch (if/else) in `bootstrap.go`
8. Add metric definition JSON in `plugin-metrics/`
9. Add test for a plugin under `plugins/metric/<name>/plugin_test.go` for scaler, instance metrics using method `GetMetricNames`
10. Add a changelog entry at the top of `bootstrap.go` and `consts/pluginconst.go`
11. Create widget definitions JSON in `db-files/template-widgets/{monitor-type}.json` — map plugin constants to visualizations (KPI Gauge, Line Chart, Grid, TopN) using template widget image as single source of truth *(use skill: `plugin-template-widget`)*
12. Create template layout JSON — arrange widgets in 12-column grid with parent/child tabs matching the template widget image *(use skill: `plugin-template-widget`)*

## Code Conventions

- All source files start with Motadata copyright header
- Changelog entries at top of major files with date, author, and JIRA ticket (e.g., `MOTADATA-8050`)
- SDK types (`MotadataMap`, `MotadataString`, etc.) are used everywhere via dot-import of `motadatasdk/globals`
- Plugin dispatch in `bootstrap.go` uses a long if/else chain — new plugins follow the same pattern
- Tests create base64-encoded context files, invoke `main()` via stdout capture, and assert on decoded results
- Prefer current codebase nearest example that match with coding task for code style & conventions to make it highly consistant codebase with best practices

## Do Not

- Run `root` test (run `package` test)
- Use enter for new line in code (use double enter to match codebase format)
- Use comments (rarely use comments to match codebase practices)