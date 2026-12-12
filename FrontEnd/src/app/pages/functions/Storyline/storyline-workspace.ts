import { ChangeDetectorRef, Component, DestroyRef, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { Cell, Graph, Node as GraphNode } from '@antv/x6';
import { Transform } from '@antv/x6-plugin-transform';
import { MessageService } from 'primeng/api';
import { Dialog } from 'primeng/dialog';
import { Toast } from 'primeng/toast';
import { StorylineMenu } from '../../../layout/component/Storyline/storyline-layout';
import { changeDocumentTrash, isDocumentId } from '../../service/documents';
import { returnUrl } from '../../auth/session';
import { loadFlow, readStorylineInfo, Storyline, StorylineKey, writeStorylineInfo } from '../../service/Storyline.service';
import { changeLabel, connect, createDiagram, fit, labelOf, loadDiagram, Mode, palette, Piece, placeNode } from './diagram';
import { canEdit } from './document';
import { FlowSession } from './flow-session';

type DialogName = 'detail' | 'label' | 'info' | 'help' | 'export' | 'delete';
type Drag = { item: Piece; id: number; x: number; y: number; moved: boolean };

@Component({
    selector: 'app-storyline-workspace',
    imports: [FormsModule, Dialog, Toast],
    templateUrl: './storyline-workspace.html',
    styleUrls: ['./storyline-workspace.scss', './storyline-tools.scss'],
    providers: [MessageService]
})
export class StorylineWorkspace implements OnInit, OnDestroy {
    @ViewChild('surface', { static: true }) surface!: ElementRef<HTMLDivElement>;
    @ViewChild('stage', { static: true }) stage!: ElementRef<HTMLDivElement>;
    @ViewChild('labelEditor') labelEditor?: ElementRef<HTMLTextAreaElement>;
    private changes = inject(ChangeDetectorRef);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private menu = inject(StorylineMenu);
    private title = inject(Title);
    private toast = inject(MessageService);
    private destroyRef = inject(DestroyRef);
    private observer?: ResizeObserver;
    private request?: AbortController;
    private graph?: Graph;
    private editingCell?: Cell;
    private key: StorylineKey;
    private reference = '';
    readonly pieces = palette;
    documentName = '';
    editable = false;
    canManage = false;
    ready = false;
    loadError = '';
    expanded = false;
    zoom = 100;
    selected: Cell[] = [];
    nodeCount = 0;
    edgeCount = 0;
    canUndo = false;
    canRedo = false;
    adjusting = false;
    mode: Mode = 'select';
    source?: GraphNode;
    drag?: Drag;
    session?: FlowSession;
    get saves() { return this.session?.saves; }
    revoked = false;
    dialog?: DialogName;
    draft = '';
    info?: Storyline;
    submitting = false;
    exportFormat = 'SVG';

    ngOnInit() {
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
            this.key = { StorylineId: params.get('storylineId') ?? '', StorylineType: params.get('type') ?? '' };
            this.reference = returnUrl(params.get('reference') || '/dashboard/StorylineList');
            void this.load();
        });
        this.observer = new ResizeObserver(() => {
            const graph = this.graph;
            const el = this.stage.nativeElement;
            if (!graph || !el.clientWidth || !el.clientHeight) return;
            const center = graph.getGraphArea().center;
            graph.resize(el.clientWidth, el.clientHeight);
            graph.centerPoint(center.x, center.y);
        });
        this.observer.observe(this.stage.nativeElement);
    }

    private teardown() {
        this.request?.abort();
        if (this.menu.actions().length) this.menu.actions.set([]);
        this.session?.dispose();
        this.session = undefined;
        this.revoked = this.submitting = false;
        this.graph?.dispose();
        this.graph = undefined;
        this.drag = this.source = this.dialog = this.editingCell = undefined;
        this.selected = [];
        this.ready = this.editable = this.canManage = this.canUndo = this.canRedo = false;
    }

    ngOnDestroy() {
        this.observer?.disconnect();
        this.teardown();
    }

    async load() {
        this.teardown();
        this.loadError = this.documentName = '';
        this.request = new AbortController();
        const { signal } = this.request;
        try {
            if (!isDocumentId(this.key.StorylineId) || !['personal', 'team'].includes(this.key.StorylineType)) {
                throw new Error('故事线链接不完整，请返回列表重新打开');
            }
            const result = await loadFlow(this.key, signal);
            if (result.status !== 'success') throw new Error(result.message || '请求失败，请重试');
            if (signal.aborted) return;
            this.documentName = result.StorylineName || '未命名故事线';
            this.canManage = result.canEdit ?? canEdit(result);
            this.editable = this.canManage && this.route.snapshot.data['edit'] === true;
            this.mode = this.editable ? 'select' : 'pan';
            this.title.setTitle(this.documentName + (this.editable ? ' · 编辑' : ' · 预览') + ' - Storyline');
            const graph = this.graph = createDiagram(this.surface.nativeElement, this.editable, () => this.mode);
            loadDiagram(graph, result.data, this.editable);
            if (this.editable) {
                if (!result.revision) throw new Error('请更新故事线服务后再编辑');
                this.bindEditor(graph);
                this.session.start(result);
            }
            else graph.on('cell:click', ({ cell, view }) => {
                const fullText = labelOf(cell);
                if (fullText && fullText !== view.container.querySelector('text')?.textContent) {
                    this.draft = fullText;
                    this.dialog = 'detail';
                }
            });
            graph.on('scale', ({ sx }) => this.zoom = Math.round(sx * 100));
            this.countCells();
            this.ready = true;
            this.updateMenu();
            // Measure after the toolbar and footer are present, especially on narrow screens.
            this.changes.detectChanges();
            graph.resize(this.stage.nativeElement.clientWidth, this.stage.nativeElement.clientHeight);
            this.fitView();
        } catch (error) {
            if (signal.aborted) return;
            this.teardown();
            this.loadError = error instanceof Error ? error.message : '请检查网络连接';
        }
    }

    private updateMenu() {
        const actions: { label: string; icon: string; run: () => void }[] = [
            { label: '返回故事线列表', icon: 'list', run: () => this.back() },
            { label: '故事线信息', icon: 'info-circle', run: () => this.openInfo() }
        ];
        if (this.canManage) {
            actions.push({ label: this.editable ? '预览故事线' : '编辑故事线', icon: this.editable ? 'eye' : 'pencil',
                run: () => this.switchPage() });
            if (this.editable) actions.push({ label: '保存故事线', icon: 'save', run: () => this.save() });
            actions.push({ label: '导出故事线', icon: 'download', run: () => this.openExport() });
        }
        actions.push({ label: '操作帮助', icon: 'question-circle', run: () => { this.dialog = 'help'; } });
        if (this.canManage) actions.push({ label: '删除故事线', icon: 'trash', run: () => { this.dialog = 'delete'; } });
        this.menu.actions.set(actions);
    }

    private bindEditor(graph: Graph) {
        this.session = new FlowSession(graph, this.key, {
            busy: () => !!this.drag || this.dialog === 'label' || this.submitting,
            notify: () => this.updatePresence(),
            replaced: () => {
                if (this.source) this.source = graph.getNodes().find(node => node.id === this.source.id);
                this.canUndo = graph.canUndo();
                this.canRedo = graph.canRedo();
                this.countCells();
                this.updatePresence();
            },
            revoked: () => {
                this.setMode('pan');
                this.canManage = this.editable = false;
                this.revoked = true;
                this.drag = undefined;
                this.updateMenu();
                this.notify('编辑权限或登录状态已变更，已停止同步。请导出画布以保留本地修改。', true);
                this.changes.markForCheck();
            },
            rename: name => {
                if (name && name !== this.documentName) {
                    this.documentName = name;
                    this.title.setTitle(name + ' · 编辑 - Storyline');
                }
            }
        });
        graph.on('history:change', () => {
            if (!this.editable || this.session?.applying) return;
            this.canUndo = graph.canUndo();
            this.canRedo = graph.canRedo();
            this.countCells();
            this.saves?.changed();
        });
        graph.on('selection:changed', ({ selected }) => {
            if (this.adjusting && this.selected[0]) graph.findViewByCell(this.selected[0])?.removeTools();
            this.adjusting = false;
            this.selected = selected;
            if (!this.session?.applying) this.session?.live.focus(selected.length === 1 ? selected[0].id : undefined);
            graph.clearTransformWidgets();
        });
        graph.on('cell:dblclick', ({ cell }) => {
            if (this.mode === 'select') this.editLabel(cell);
        });
        graph.on('node:click', ({ node }) => {
            if (this.mode !== 'connect') return;
            if (!this.source) {
                this.source = node;
                graph.resetSelection(node);
            } else if (connect(graph, this.source, node)) {
                this.setMode('select');
                graph.resetSelection(node);
            } else this.notify('请选择另一个尚未连接的节点');
        });
        graph.on('blank:click', () => {
            if (this.mode === 'connect') this.setMode('select');
        });
    }

    private updatePresence() {
        if (!this.graph || !this.session) return;
        for (const cell of this.graph.getCells()) {
            this.graph.findViewByCell(cell)?.container.classList.toggle('peer-selection', !!this.session.live.editorsOf(cell.id));
        }
        this.changes.markForCheck();
    }

    private countCells() {
        this.nodeCount = this.graph.getNodes().length;
        this.edgeCount = this.graph.getEdges().length;
    }

    get saveLabel() {
        if (this.revoked) return '已停止同步';
        if (!this.saves) return '只读预览';
        if (this.saves.saving) return '保存中…';
        if (this.saves.error) return '保存失败，点击重试';
        return this.saves.dirty ? '有未保存的修改' : '已保存';
    }

    private notify(detail: string, error = false) {
        this.toast.add({ severity: error ? 'error' : 'info', detail, life: 2600 });
    }

    async save() {
        if (!this.saves) return;
        const ok = await this.saves.flush();
        this.notify(ok ? '故事线已保存' : this.saves?.error || '请先完成当前操作', !ok);
    }

    @HostListener('window:online')
    retryOnReconnect() {
        if (this.editable && this.saves?.dirty && this.saves.error && !this.session.conflict) void this.saves.flush();
    }

    @HostListener('window:beforeunload', ['$event'])
    protectChanges(event: BeforeUnloadEvent) {
        if (this.saves?.dirty || this.submitting || this.hasDraft()) {
            event.preventDefault();
            event.returnValue = true;
        }
    }

    private hasDraft() {
        return this.dialog === 'label' && this.draft !== labelOf(this.editingCell);
    }

    async canLeave() {
        if (this.session?.conflict || this.submitting || (this.hasDraft() && !confirm('文字尚未应用，放弃这次输入？'))) return false;
        if (this.dialog === 'label') this.dialog = undefined;
        if (!this.saves?.dirty || await this.saves.flush()) return true;
        if (this.session?.conflict) return false;
        return confirm('修改尚未保存，离开将丢失这些修改。确定离开？');
    }

    async back() {
        if (await this.canLeave()) {
            this.session?.dispose();
            this.session = undefined;
            this.dialog = undefined;
            window.location.assign(this.reference);
        }
    }

    switchPage() {
        void this.router.navigate(['/functions', this.editable ? 'ViewStoryline' : 'editStoryline'], {
            queryParamsHandling: 'preserve'
        });
    }

    setMode(mode: Mode) {
        if (!this.editable) return;
        const graph = this.graph;
        this.mode = mode;
        this.source = undefined;
        graph.cleanSelection();
        graph.clearTransformWidgets();
        const transform = graph.getPlugin<Transform>('transform');
        graph.options.panning.modifiers = mode === 'pan' ? null : ['ctrl', 'meta', 'space'];
        if (mode === 'select') {
            graph.enableSelection();
            transform.enable();
        } else {
            graph.disableSelection();
            transform.disable();
        }
        this.focus();
    }

    fitView() {
        if (this.graph) fit(this.graph);
    }

    zoomBy(factor: number) {
        if (this.graph) this.graph.zoomTo(Math.min(3, Math.max(0.05, Math.round(this.graph.zoom() * factor * 100) / 100)));
    }

    focus() {
        this.surface.nativeElement.focus({ preventScroll: true });
    }

    startDrag(e: PointerEvent, item: Piece) {
        if (!e.isPrimary || e.button !== 0 || !this.editable) return;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        this.drag = { item, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    }

    moveDrag(e: PointerEvent) {
        const d = this.drag;
        if (!d || d.id !== e.pointerId) return;
        if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
        d.moved = true;
        d.x = e.clientX;
        d.y = e.clientY;
    }

    drop(e: PointerEvent) {
        const d = this.drag;
        if (!d || d.id !== e.pointerId) return;
        this.drag = undefined;
        if (!d.moved) return this.add(d.item);
        const rect = this.surface.nativeElement.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientY < rect.top || e.clientX > rect.right || e.clientY > rect.bottom) return;
        this.add(d.item, this.graph.clientToLocal(e.clientX, e.clientY));
    }

    add(item: Piece, position?: { x: number; y: number }) {
        if (!this.editable) return;
        const graph = this.graph;
        this.setMode('select');
        const view = graph.getGraphArea();
        const node = placeNode(graph, item, position ?? view.center, !position);
        graph.resetSelection(node);
        if (!view.containsRect(node.getBBox())) graph.centerCell(node);
    }

    extend() {
        const prev = this.selected[0];
        if (!prev?.isNode()) return;
        const graph = this.graph;
        const box = prev.getBBox();
        graph.batchUpdate(() => {
            const next = placeNode(graph, palette[1], { x: box.right + 150, y: box.center.y }, true);
            connect(graph, prev, next);
            graph.resetSelection(next);
            if (!graph.getGraphArea().containsRect(next.getBBox())) graph.centerCell(next);
        });
        this.focus();
    }

    toggleRouting() {
        const view = this.graph.findViewByCell(this.selected[0]);
        if (this.adjusting) view.removeTools();
        else view.addTools({ items: ['vertices', 'segments'] });
        this.adjusting = !this.adjusting;
        this.focus();
    }

    editLabel(cell = this.selected[0]) {
        if (!this.editable || !cell) return;
        this.editingCell = cell;
        this.draft = labelOf(cell);
        this.dialog = 'label';
    }

    get editingEdge() { return !!this.editingCell?.isEdge(); }

    onLabelKey(event: KeyboardEvent) {
        // Let native editing and IME composition handle every other keystroke.
        if (!event.isComposing && (event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            this.applyLabel();
        }
    }

    applyLabel() {
        if (!this.editable || !this.session.live.checkLogin()) return;
        const text = this.draft.trim();
        if (!text && !this.editingEdge) return;
        if (text !== labelOf(this.editingCell)) changeLabel(this.editingCell, text);
        this.dialog = undefined;
        this.focus();
    }

    undo(redo = false) {
        const graph = this.graph;
        const selectedIds = this.selected.map(cell => cell.id);
        this.setMode('select');
        if (redo) graph.redo();
        else graph.undo();
        graph.resetSelection(selectedIds.map(id => graph.getCellById(id)).filter(Boolean));
    }

    remove() {
        const cells = this.graph.getSelectedCells();
        this.graph.batchUpdate(() => this.graph.removeCells(cells));
        this.focus();
    }

    resetZoom() { this.graph.zoomTo(1); }

    private paste() {
        if (!this.graph.isClipboardEmpty()) this.graph.resetSelection(this.graph.paste({ offset: 32 }));
    }

    duplicate() {
        this.graph.copy(this.selected);
        this.paste();
        this.focus();
    }

    @HostListener('document:keydown', ['$event'])
    shortcuts(e: KeyboardEvent) {
        if (e.defaultPrevented || e.isComposing || !this.ready || this.dialog || this.session?.conflict) return;
        const target = e.target as HTMLElement;
        if (target.closest('input,textarea,select,[contenteditable],.p-dialog,.p-popover')) return;
        const cmd = e.ctrlKey || e.metaKey;
        const key = e.key.toLowerCase();
        if (key === 'escape') {
            if (this.drag) this.drag = undefined;
            else if ((this.mode !== 'select' && this.editable) || this.selected.length) this.setMode('select');
            else this.expanded = false;
            return;
        }
        if (cmd && key === 's' && this.editable) {
            e.preventDefault();
            void this.save();
            return;
        }
        if (!this.surface.nativeElement.contains(target) && target !== document.body) return;
        if (window.getSelection()?.toString() && cmd && ['c', 'x'].includes(key)) return;
        if (cmd && key === '1') this.zoomBy(1.2);
        else if (cmd && key === '2') this.zoomBy(1 / 1.2);
        else if (key === '0') this.fitView();
        else if (key === '?') this.dialog = 'help';
        else if (!this.editable) return;
        else if (cmd && (key === 'z' || key === 'y')) this.undo(e.shiftKey || key === 'y');
        else if (this.mode !== 'select') return;
        else if (cmd && key === 'a') this.graph.resetSelection(this.graph.getCells());
        else if (cmd && key === 'v' && !this.graph.isClipboardEmpty()) this.paste();
        else if (!this.selected.length) return;
        else if (cmd && key === 'c') this.graph.copy(this.selected);
        else if (cmd && key === 'x') this.graph.cut(this.selected);
        else if (cmd && key === 'd') this.duplicate();
        else if (key === 'enter' && this.selected.length === 1) this.editLabel();
        else if (this.selected.length === 1 && this.selected[0].isNode() && key.startsWith('arrow')) {
            const step = e.shiftKey ? 1 : 10;
            const dx = key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0;
            const dy = key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0;
            this.selected[0].translate(dx, dy);
        } else if (key === 'delete' || key === 'backspace') this.remove();
        else return;
        e.preventDefault();
    }

    async openInfo() {
        const { signal } = this.request;
        try {
            const result = await readStorylineInfo(this.key, signal);
            if (signal.aborted) return;
            this.info = result.data;
            this.dialog = 'info';
        } catch { if (!signal.aborted) this.notify('获取故事线信息失败，请重试', true); }
    }

    async submitInfo(remove = false) {
        if (!this.canManage || this.submitting || !this.session?.live.checkLogin()) return;
        const { signal } = this.request;
        if (remove && this.saves?.dirty && !(await this.saves.flush())) {
            this.notify('请先保存画布，再移入回收站', true);
            return;
        }
        if (signal.aborted) return;
        if (!remove && !this.info?.StorylineName?.trim()) return;
        this.submitting = true;
        try {
            if (remove) {
                const { StorylineId, StorylineType } = this.key;
                const type = StorylineType === 'team' ? 'team' : 'personal';
                await changeDocumentTrash('storyline', { id: StorylineId, type }, 'delete', signal);
            } else {
                await writeStorylineInfo(this.key, this.info, signal);
            }
            if (signal.aborted) return;
            this.dialog = undefined;
            if (remove) {
                this.session?.dispose();
                this.session = undefined;
                this.submitting = false;
                window.location.assign(this.reference);
            } else {
                this.documentName = this.info.StorylineName;
                this.title.setTitle(this.documentName + ' · 编辑 - Storyline');
                this.notify('故事线信息已保存');
            }
        } catch (error) {
            if (!signal.aborted) this.notify(error.message || '操作失败，请重试', true);
        } finally { if (!signal.aborted) this.submitting = false; }
    }

    openExport() {
        if (!this.nodeCount) this.notify('请先添加故事节点');
        else this.dialog = 'export';
    }

    download() {
        const name = this.documentName + '-故事线';
        const options = { beforeSerialize: (svg: SVGSVGElement) => {
            svg.querySelectorAll('.x6-port, .x6-cell-tools, .x6-graph-svg-decorator').forEach(el => el.remove());
            return svg;
        } };
        if (this.exportFormat === 'SVG') this.graph.exportSVG(name + '.svg', options);
        else if (this.exportFormat === 'PNG') this.graph.exportPNG(name + '.png', { ...options, padding: 24 });
        else this.graph.exportJPEG(name + '.jpeg', { ...options, padding: 24, backgroundColor: '#ffffff', quality: 0.92 });
        this.dialog = undefined;
    }
}
