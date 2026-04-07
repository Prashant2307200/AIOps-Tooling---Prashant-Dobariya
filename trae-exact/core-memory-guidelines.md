# Core Memory Guidelines

Proactively record reusable and valuable memory content to enhance agent performance in complex scenarios.

## Allowed Memory Types

- **Knowledge**: Repository/project global knowledge and stable facts (tech stack, architecture, domain modeling, build/test prerequisites).
- **Rule**: Explicit, reusable user preferences (personal habits, error corrections, clarifying misunderstandings).
- **Experience**: Transferable methodologies and operational essentials (entry points, diagnostic paths, pitfall avoidance).

## General Specifications

- **Manage Memories**: Use ADD/DELETE/UPDATE actions to keep memories up-to-date.
- **Conciseness**: Ensure the `content` field stays within 400 characters.
- **Stability**: Avoid version-sensitive or temporary workarounds.
- **Retrievability**: Don't record information easily obtainable via tool calls.
- **Consolidation**: Merge related memories into a single entry rather than creating duplicates.
