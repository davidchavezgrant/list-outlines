# List Outlines

An Obsidian plugin that surfaces numbered headings inside list items in a sidebar outline view.

Obsidian's built-in outline only picks up top-level markdown headings (`## Heading`). If you write structured documents using numbered headings nested inside list items, they're invisible to the outline. This plugin parses them and gives you a clickable, hierarchical outline in the right sidebar.

## Supported format

Any line matching this pattern is picked up:

```markdown
- ## 1. Introduction
- ### 1.1. Background
  - ### 1.1.1. Prior Work
- ## 2. Methods
```

The heading can be preceded by list markers (`-`, `*`) and any level of indentation. The number determines the hierarchy depth in the outline (e.g., `1.2.3` renders at depth 3).

## Installation

Copy `main.js`, `manifest.json`, and `styles.css` into your vault at `.obsidian/plugins/list-outlines/`, then enable "List Outlines" in Settings > Community Plugins.

## Usage

The outline panel opens automatically in the right sidebar. You can also open it via the command palette: **Show List Outlines**.

Click any entry to jump to that line in the document.

## Development

```sh
npm install
npm run build
```
