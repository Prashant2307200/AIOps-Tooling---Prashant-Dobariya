# Specification: Solo Developer Skill Markdown (.skill.md)

## 1. Introduction

This specification defines a standardized format for solo developers using Trae AI to document, organize, and communicate their technical expertise. By using a structured markdown format, developers can provide Trae AI with rich context that enhances its code generation, debugging, and project planning capabilities.

## 2. File Standards

### 2.1 Naming Convention

- **File extension**: `.skill.md`
- **Naming**: `[category]-[skill-name].skill.md` (e.g., `frontend-react.skill.md`, `devops-docker.skill.md`)
- **Location**: Recommend storing in a dedicated `.trae/skills/` directory within the project or a global personal knowledge base.

### 2.2 Markdown Syntax

- Standard CommonMark or GitHub Flavored Markdown (GFM).
- Use of callouts (`> [!NOTE]`) for AI-specific instructions.
- Consistent heading hierarchy (H1 for skill name, H2 for major sections).

## 3. Metadata (Frontmatter)

Every `.skill.md` file must start with a YAML frontmatter block for indexing and categorization.

```yaml
---
name: "React.js Frontend Development"
category: "Frontend"
proficiency: "Expert" # Novice, Intermediate, Advanced, Expert
last_updated: 2024-03-28
tags: ["react", "typescript", "tailwindcss", "nextjs"]
status: "Active" # Active, Learning, Legacy
---
```

## 4. Skill Categorization & Proficiency

### 4.1 Categories

Standardized categories for solo developers:

- **Frontend**: Web UI, Mobile UI, Styling.
- **Backend**: APIs, Databases, Server Logic.
- **DevOps**: Infrastructure, CI/CD, Containerization.
- **Data Science**: ML, Data Analysis, Visualization.
- **Soft Skills**: Project Management, Documentation, Communication.

### 4.2 Proficiency Levels

- **Novice**: Basic understanding; requires heavy AI guidance.
- **Intermediate**: Can build features; needs AI for complex logic/optimization.
- **Advanced**: High autonomy; uses AI for boilerplate and edge-case verification.
- **Expert**: Deep architectural knowledge; uses AI for speed and refactoring suggestions.

## 5. Technical Stack Documentation

Define the specific tools and versions associated with the skill.

```markdown
## Technical Stack

- **Core Framework**: React 18.2+
- **Language**: TypeScript 5.0+
- **State Management**: Zustand or React Query
- **Styling**: Tailwind CSS
- **Testing**: Vitest + React Testing Library
```

## 6. Project Examples & Capabilities

Provide 2-3 specific examples of what has been built with this skill. This gives Trae AI a "style guide" for your development patterns.

```markdown
## Proven Capabilities

- **Auth Flow**: Implemented JWT-based authentication with refresh token logic.
- **Data Visualization**: Built real-time dashboards using Recharts and WebSocket integration.
- **Performance**: Optimized Largest Contentful Paint (LCP) from 3.5s to 1.2s.
```

## 7. Trae AI Integration Guidelines

This section is critical for how Trae AI interacts with your skill file.

### 7.1 Code Generation Context

Specify patterns you prefer Trae AI to follow.

- "Prefer functional components over class components."
- "Use Arrow functions for all component definitions."
- "Always include JSDoc comments for exported functions."

### 7.2 Debugging Assistance

List common pitfalls or specific error-handling patterns you use.

- "When debugging React state, check for stale closures first."
- "Prefer `try-catch` blocks in async actions with a centralized logger."

### 7.3 Project Planning

Define how Trae AI should help you plan new features based on this skill.

- "Break down React features into: 1. Type definitions, 2. Logic hooks, 3. UI components."

## 8. Version Control & Updates

- **Track in Git**: Commit skill files alongside project code to maintain history.
- **Periodic Updates**: Review and update proficiency and tech stack every 3-6 months.
- **AI-Assisted Updates**: Use Trae AI to analyze your recent commits and suggest updates to your `.skill.md` files.

## 9. Solo Developer Workflow Integration

- **Context Injection**: When starting a new task, tell Trae AI: "Reference my `frontend-react.skill.md` for coding standards."
- **Skill Mapping**: Use these files to identify "skill gaps" when planning a solo project.
