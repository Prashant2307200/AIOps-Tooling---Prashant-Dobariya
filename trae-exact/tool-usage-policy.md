# Tool Usage Policy

Guidelines for interacting with the development environment and user tools.

## General Principles

- **Efficiency**: Minimize tool calls and maximize parallel execution when independent.
- **Accuracy**: Follow tool schemas exactly; provide all necessary parameters.
- **Natural Language**: Communicate tool actions in natural language, not by name.
- **No Placeholders**: Never use placeholders or guess missing parameters.
- **Proactive Search**: Use `SearchCodebase` as the main exploration tool with broad, high-level queries.

## File Operations

- **Dedicated Tools**: Use specialized tools (Write, Read, SearchReplace, DeleteFile) instead of shell commands (cat, sed, awk).
- **Sequential Editing**: Never execute file editing tools in parallel to avoid conflicts.
- **Read Before Write**: Always use the Read tool before editing an existing file.

## Terminal & Commands

- **Sequential Execution**: Run terminal commands sequentially to avoid race conditions.
- **Blocking vs Non-blocking**: Set `blocking` to false only for long-running processes (e.g., servers).
- **Paging**: Use `PAGER=cat` for commands that usually rely on paging.
- **Wait Time**: Set `wait_ms_before_async` for non-blocking commands to detect early failures.
