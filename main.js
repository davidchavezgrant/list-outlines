var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => ListOutlinesPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var VIEW_TYPE = "list-outlines";
var HEADING_RE = /^[\s\-]*#+\s*(\d+(?:\.\d+)*)\.\s+(.+?)(?:\s*\(.*\))?\s*$/;
function parseOutline(text) {
  const entries = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(HEADING_RE);
    if (m) {
      entries.push({
        number: m[1],
        title: m[2].trim(),
        depth: m[1].split(".").filter(Boolean).length - 1,
        line: i
      });
    }
  }
  return entries;
}
var ListOutlinesView = class extends import_obsidian.ItemView {
  plugin;
  lastMarkdownLeaf = null;
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE;
  }
  getDisplayText() {
    return "List Outlines";
  }
  getIcon() {
    return "list-ordered";
  }
  async onOpen() {
    this.render();
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf?.view?.getViewType() === VIEW_TYPE)
        return;
      if (leaf?.view instanceof import_obsidian.MarkdownView) {
        this.lastMarkdownLeaf = leaf;
      }
      this.render();
    }));
    this.registerEvent(this.app.workspace.on("editor-change", () => this.render()));
  }
  getMarkdownView() {
    const active = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    if (active) {
      this.lastMarkdownLeaf = active.leaf;
      return active;
    }
    if (this.lastMarkdownLeaf?.view instanceof import_obsidian.MarkdownView) {
      return this.lastMarkdownLeaf.view;
    }
    return null;
  }
  render() {
    const container = this.containerEl.children[1];
    container.empty();
    const view = this.getMarkdownView();
    if (!view) {
      container.createEl("div", { text: "No active document", cls: "list-outlines-empty" });
      return;
    }
    const entries = parseOutline(view.editor.getValue());
    if (entries.length === 0) {
      container.createEl("div", { text: "No numbered headings found", cls: "list-outlines-empty" });
      return;
    }
    const list = container.createEl("div", { cls: "list-outlines-list" });
    for (const entry of entries) {
      const item = list.createEl("div", { cls: `list-outlines-item depth-${entry.depth}` });
      item.createEl("span", { text: `${entry.number}.`, cls: "list-outlines-number" });
      item.createEl("span", { text: entry.title, cls: "list-outlines-title" });
      item.addEventListener("click", () => {
        const mdView = this.getMarkdownView();
        if (mdView) {
          this.app.workspace.setActiveLeaf(mdView.leaf, { focus: true });
          mdView.editor.setCursor({ line: entry.line, ch: 0 });
          mdView.editor.scrollIntoView(
            { from: { line: entry.line, ch: 0 }, to: { line: entry.line, ch: 0 } },
            true
          );
        }
      });
    }
  }
};
var ListOutlinesPlugin = class extends import_obsidian.Plugin {
  async onload() {
    this.registerView(VIEW_TYPE, (leaf) => new ListOutlinesView(leaf, this));
    this.addCommand({
      id: "show-list-outlines",
      name: "Show List Outlines",
      callback: () => this.activateView()
    });
    this.app.workspace.onLayoutReady(() => this.activateView());
  }
  async activateView() {
    if (this.app.workspace.getLeavesOfType(VIEW_TYPE).length)
      return;
    const leaf = this.app.workspace.getRightLeaf(false);
    if (leaf)
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
  }
  onunload() {
  }
};
