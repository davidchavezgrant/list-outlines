import { Plugin, ItemView, WorkspaceLeaf, MarkdownView } from "obsidian";

const VIEW_TYPE = "list-outlines";
const HEADING_RE = /^[\s\-]*#+\s*(\d+(?:\.\d+)*)\.\s+(.+?)(?:\s*\(.*\))?\s*$/;

interface OutlineEntry {
    number: string;
    title: string;
    depth: number;
    line: number;
}

function parseOutline(text: string): OutlineEntry[] {
    const entries: OutlineEntry[] = [];
    const lines = text.split("\n");
    for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(HEADING_RE);
        if (m) {
            entries.push({
                number: m[1],
                title: m[2].trim(),
                depth: m[1].split(".").filter(Boolean).length - 1,
                line: i,
            });
        }
    }
    return entries;
}

class ListOutlinesView extends ItemView {
    plugin: ListOutlinesPlugin;
    private lastMarkdownLeaf: WorkspaceLeaf | null = null;

    constructor(leaf: WorkspaceLeaf, plugin: ListOutlinesPlugin) {
        super(leaf);
        this.plugin = plugin;
    }

    getViewType() { return VIEW_TYPE; }
    getDisplayText() { return "List Outlines"; }
    getIcon() { return "list-ordered"; }

    async onOpen() {
        this.render();
        this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
            if (leaf?.view?.getViewType() === VIEW_TYPE) return;
            if (leaf?.view instanceof MarkdownView) {
                this.lastMarkdownLeaf = leaf;
            }
            this.render();
        }));
        this.registerEvent(this.app.workspace.on("editor-change", () => this.render()));
    }

    private getMarkdownView(): MarkdownView | null {
        const active = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (active) {
            this.lastMarkdownLeaf = active.leaf;
            return active;
        }
        if (this.lastMarkdownLeaf?.view instanceof MarkdownView) {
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
}

export default class ListOutlinesPlugin extends Plugin {
    async onload() {
        this.registerView(VIEW_TYPE, (leaf) => new ListOutlinesView(leaf, this));
        this.addCommand({
            id: "show-list-outlines",
            name: "Show List Outlines",
            callback: () => this.activateView(),
        });
        this.app.workspace.onLayoutReady(() => this.activateView());
    }

    async activateView() {
        if (this.app.workspace.getLeavesOfType(VIEW_TYPE).length) return;
        const leaf = this.app.workspace.getRightLeaf(false);
        if (leaf) await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }

    onunload() { }
}
