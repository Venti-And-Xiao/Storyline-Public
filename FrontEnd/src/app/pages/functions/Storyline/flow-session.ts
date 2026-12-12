import type { Cell, Graph } from '@antv/x6';
import { LiveUpdates } from '../live-updates';
import { SaveQueue } from '../save-queue';
import { DiagramHistory } from './diagram';
import { readCells } from './document';
import { Difference, equal, mergeCells, Resolution } from './merge-cells';

interface Snapshot {
    revision: string;
    cells: Cell.Properties[];
}

interface Options {
    busy: () => boolean;
    notify: () => void;
    replaced: () => void;
    revoked: () => void;
    rename: (name: string) => void;
}

export class FlowSession {
    readonly saves: SaveQueue;
    readonly live: LiveUpdates;
    private base: Snapshot;
    private readonly lifetime = new AbortController();
    applying = false;
    conflict?: Snapshot & { differences: Difference[] };

    constructor(
        private graph: Graph,
        private api: string,
        private key: { StorylineId: string; StorylineType: string },
        private options: Options
    ) {
        this.saves = new SaveQueue(() => this.persist(), () => !!this.conflict || this.busy(), options.notify, 350);
        this.live = new LiveUpdates('flow', key.StorylineId, {
            refresh: signal => this.refresh(signal),
            busy: () => this.busy() || this.saves.saving || this.saves.dirty,
            notify: options.notify, revoked: () => this.revoke()
        });
    }

    start(data: { status: string; revision: string; editorUser: string }) {
        this.base = { revision: data.revision, cells: this.snapshot() };
        this.live.start(data);
    }

    private snapshot() {
        return this.graph.toJSON().cells;
    }

    private busy() {
        return this.graph.model.hasActiveBatch() || this.options.busy();
    }

    private async refresh(signal: AbortSignal) {
        const revision = this.base.revision;
        const response = await fetch(this.api + 'load?' + new URLSearchParams({ ...this.key, revision }), {
            signal, headers: { Cookies: document.cookie }
        });
        const data = await response.json();
        if (signal.aborted || !this.live.checkLogin() || data.status !== 'success' || !data.canEdit) return data;
        if (this.busy() || this.saves.dirty || this.base.revision !== revision) {
            this.live.refresh();
            return data;
        }
        this.options.rename(data.StorylineName);
        if (!data.unchanged && data.revision !== revision) {
            this.replace(readCells(data.data));
            this.base = { revision: data.revision, cells: this.snapshot() };
        }
        return data;
    }

    // Keep pan, zoom and local selection. A parsed replacement never contributes
    // history commands or starts another autosave.
    private replace(cells: Cell.Properties[]) {
        const graph = this.graph;
        const previous = this.snapshot();
        if (equal(previous, cells)) return;
        const parsed = graph.model.parseJSON({ cells });
        const selected = graph.getSelectedCells().map(cell => cell.id);
        const firstPaint = !previous.length && cells.length > 0;
        this.applying = true;
        graph.disableHistory();
        try {
            graph.cleanSelection();
            graph.resetCells(parsed);
            graph.getPlugin<DiagramHistory>('history').reconcile(previous, cells);
            graph.resetSelection(selected.map(id => graph.getCellById(id)).filter(Boolean));
            if (firstPaint) graph.centerContent({ useCellGeometry: true });
        } finally {
            graph.enableHistory();
            this.applying = false;
        }
        this.options.replaced();
    }

    private async persist() {
        for (let attempt = 0; attempt < 4; attempt++) {
            if (!this.live.checkLogin()) throw new Error('登录状态已变更');
            const cells = this.snapshot();
            const response = await fetch(this.api + 'save', {
                method: 'POST', headers: { Cookies: document.cookie, 'Content-Type': 'application/json' },
                signal: AbortSignal.any([this.lifetime.signal, AbortSignal.timeout(30000)]),
                body: JSON.stringify({ ...this.key, revision: this.base.revision, data: JSON.stringify({ cells }) })
            });
            const data = await response.json();
            if (this.lifetime.signal.aborted || !this.live.checkLogin()) throw new Error('已停止编辑');
            if (data.status === 'success' && data.revision) {
                this.base = { cells, revision: data.revision };
                this.live.publish(data.revision);
                return;
            }
            if (data.code === 'forbidden') this.revoke();
            if (data.code !== 'conflict' || !data.revision) throw new Error(data.message || '保存失败');
            if (this.busy()) {
                this.saves.changed();
                throw new Error('完成当前操作后自动合并');
            }
            // Include edits made while the previous request was in flight.
            const remote = { revision: data.revision, cells: readCells(data.data) };
            const result = mergeCells(this.base.cells, this.snapshot(), remote.cells);
            if (result.conflicts.length) {
                this.conflict = { ...remote, differences: result.conflicts };
                throw new Error('请选择要保留的修改');
            }
            this.replace(result.cells);
            this.base = remote;
        }
        throw new Error('多人同时保存，请重试');
    }

    resolve(preference: Resolution) {
        if (!this.conflict) return;
        const { revision, cells } = this.conflict;
        this.replace(mergeCells(this.base.cells, this.snapshot(), cells, preference).cells);
        this.base = { revision, cells };
        this.conflict = undefined;
        void this.saves.flush();
    }

    private revoke() {
        this.dispose();
        this.options.revoked();
    }

    dispose() {
        this.lifetime.abort();
        this.live.dispose();
        this.saves.dispose();
        this.conflict = undefined;
    }
}
