import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDragPreview, CdkDropList } from '@angular/cdk/drag-drop';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button, ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Menu } from 'primeng/menu';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Textarea } from 'primeng/textarea';
import { Toast } from 'primeng/toast';
import { Subscription } from 'rxjs';
import { returnUrl } from '../../auth/session';
import { Shot, ShotAction, ShotAnchor, ShotResponse, StoryboardApi } from '../../service/storyboard.service';
import { LiveUpdates } from '../live-updates';
import { anchorOptions, reconcileShot, shotText, visibleShots } from './shot-draft';
import { isImage, isVideo } from './shot-media';
import { moveAfter } from './shot-order';
import { ShotPreview } from './shot-preview';
import { StoryboardToolbar } from './storyboard-toolbar';

@Component({
    selector: 'app-edit-storyboard',
    standalone: true,
    imports: [
        CdkDropList, CdkDrag, CdkDragHandle, CdkDragPreview, TableModule, Button, InputText,
        Dialog, Textarea, FormsModule, Toast, Select, NgIf, ButtonDirective, Menu, ShotPreview, StoryboardToolbar
    ],
    templateUrl: './EditStoryboard.html',
    styleUrls: ['./EditStoryboard.css', './shot-media.css'],
    providers: [MessageService]
})
export class EditStoryboard implements OnInit, OnDestroy {
    board?: StoryboardApi;
    reference = '';
    private routeChanges?: Subscription;
    private session = new AbortController();
    private revision = '';
    live?: LiveUpdates;
    revoked = false;
    loadStatus = '正在加载分镜…';
    savingNode = false;

    shots: Shot[] = [];
    allShots: Shot[] = [];
    first = 0;
    pageSize = 10;
    search = '';
    dragging = false;
    movedId?: string;
    selectedId?: string;
    moving = false;
    moveChanged = false;
    moveAnchors: ShotAnchor[] = [];
    moveAnchor?: ShotAnchor;
    deleting = false;
    readonly isImage = isImage;
    readonly isVideo = isVideo;
    readonly trackShot = (_: number, shot: Shot) => shot.StoryboardNodeId;
    readonly overlayMenuItems = [
        { label: '移动', icon: 'pi pi-arrow-right', command: () => this.openMove() },
        { label: '在此之前插入', icon: 'pi pi-arrow-up-left', command: () => this.insertRelative(true) },
        { label: '在此之后插入', icon: 'pi pi-arrow-down-left', command: () => this.insertRelative(false) },
        { label: '删除', icon: 'pi pi-trash', command: () => { this.deleting = !!this.selectedShot(); } }
    ];

    draftMode?: 'add' | 'edit';
    draft: Shot = {};
    insertAnchor?: ShotAnchor;
    insertAnchors: ShotAnchor[] = [];
    private editBase?: Shot;
    private editRevision = '';
    private latestShot?: Shot;
    editMissing = false;
    editChanged = false;
    conflicts: { label: string; remote: string }[] = [];
    manualCopy = '';

    constructor(private cdr: ChangeDetectorRef, private route: ActivatedRoute, private messages: MessageService) {}

    ngOnInit() {
        this.routeChanges = this.route.queryParams.subscribe(params => {
            this.reference = returnUrl(params['reference'] || '/dashboard/StoryboardList');
            if (this.board && this.board.id === params['id'] && this.board.type === params['type']) return;
            this.endSession();
            this.session = new AbortController();
            this.search = this.revision = '';
            this.first = 0;
            this.setShots([]);
            this.revoked = this.dragging = this.savingNode = false;
            this.closeNodeDialogs();
            this.board = StoryboardApi.fromRoute(params);
            if (!this.board) {
                this.loadStatus = '分镜表参数无效';
                return;
            }
            this.loadStatus = '正在加载分镜…';
            void this.loadStoryboardNodes(this.board);
        });
    }

    private endSession() {
        this.session.abort();
        this.live?.dispose();
        this.live = undefined;
    }

    ngOnDestroy() {
        this.routeChanges?.unsubscribe();
        this.endSession();
    }

    private toast(severity: 'warn' | 'info' | 'success' | 'error', summary: string, detail: string) {
        this.messages.add({ severity, summary, detail });
    }

    private async loadStoryboardNodes(board: StoryboardApi) {
        const { signal } = this.session;
        let editorUser: string;
        const live = new LiveUpdates('board', board.id, {
            busy: () => this.dragging || this.savingNode,
            notify: () => this.cdr.markForCheck(),
            revoked: () => this.stopEditing(),
            refresh: async readSignal => {
                const revision = this.revision;
                const result = await board.shots(readSignal, revision);
                if (signal.aborted || readSignal.aborted || !live.checkLogin()) return result;
                if (result.status !== 'success' || !result.canEdit || result.editorUser !== editorUser) return result;
                if (this.dragging || this.savingNode || revision !== this.revision) {
                    live.refresh();
                } else if (!result.unchanged && result.revision !== revision) {
                    this.applySnapshot(result);
                }
                return result;
            }
        });
        try {
            const initial = await board.shots(signal);
            if (signal.aborted || !live.checkLogin()) return;
            if (initial.status !== 'success') {
                this.loadStatus = initial.message || '无法加载分镜';
                this.toast('error', '加载失败', this.loadStatus);
                return;
            }
            this.applySnapshot(initial);
            if (initial.canEdit === true) {
                editorUser = initial.editorUser;
                this.live = live;
                live.start(initial);
            } else {
                this.loadStatus = '只读模式';
            }
        } catch {
            if (!signal.aborted) {
                this.loadStatus = '加载失败，请重新打开分镜表';
                this.toast('error', '加载失败', '请稍后再试');
            }
        } finally {
            if (this.live !== live) live.dispose();
            if (!signal.aborted) this.cdr.markForCheck();
        }
    }

    stopEditing() {
        this.revoked = true;
        this.live?.dispose();
        this.live = undefined;
        this.deleting = this.moving = false;
        this.toast('warn', '协作已停止', '编辑权限或登录状态已变化，未提交的输入可复制保留。');
        this.cdr.markForCheck();
    }

    get canEdit() {
        return !!this.live && !this.revoked;
    }

    private async saveNode(action: ShotAction, fields: Shot & { base?: Shot }, message: string, movedId?: string) {
        const live = this.live;
        if (!this.canEdit || this.savingNode || !live?.checkLogin()) return;
        const { signal } = this.session;
        this.savingNode = true;
        this.movedId = undefined;
        const revision = action === 'updateStoryboardNodeContent' ? this.editRevision : this.revision;
        try {
            const result = await this.board.change(action, fields, revision, signal);
            if (signal.aborted || !live.checkLogin()) return;
            if (result.code === 'forbidden') {
                this.stopEditing();
                return;
            }
            if (result.code === 'conflict') {
                this.applySnapshot(result);
                this.toast('warn', '分镜已更新', result.message || '请核对最新内容后重试');
                return;
            }
            if (result.status !== 'success') {
                this.toast('error', '操作失败', result.message);
                return;
            }
            this.applySnapshot(result, true);
            live.publish(this.revision);
            this.movedId = movedId;
            if (!movedId) this.toast('success', '成功', message);
        } catch {
            if (!signal.aborted) this.toast('error', '未能确认保存结果', '请核对最新分镜后再重试');
        } finally {
            if (!signal.aborted) {
                this.savingNode = false;
                this.cdr.markForCheck();
                live.refresh();
            }
        }
    }

    private closeNodeDialogs() {
        this.deleting = this.moving = false;
        this.closeDraft();
    }

    private applySnapshot(result: ShotResponse, saved = false) {
        if (!Array.isArray(result.data) || !result.revision) throw new Error('分镜数据不完整');
        if (saved) this.closeNodeDialogs();
        this.revision = result.revision;
        this.movedId = undefined;
        this.setShots(result.data);
        // Forms hold detached drafts. Refresh references by stable ID, never by row index or shot number.
        if (this.draftMode === 'edit') this.checkEdit();
        if (this.draftMode === 'add') this.setAnchor(this.insertAnchor?.precursor);
        if (this.deleting) {
            this.deleting = false;
            this.toast('warn', '分镜已更新', '已取消删除，请重新核对镜头。');
        }
        if (this.moving) {
            this.moving = false;
            this.openMove();
            this.moveChanged = true;
        }
    }

    filter(query: string) {
        this.search = query.trim();
        this.first = 0;
        this.setShots(this.allShots);
    }

    private setShots(shots: Shot[]) {
        this.allShots = shots;
        const visible = visibleShots(shots, this.search, this.first, this.pageSize);
        this.shots = visible.rows;
        this.first = visible.first;
    }

    get canSort() {
        return this.canEdit && !this.search && !this.savingNode && this.allShots.length > 1;
    }

    endDrag() {
        this.dragging = false;
        this.live?.refresh();
    }

    dropShot(event: CdkDragDrop<unknown>) {
        if (event.isPointerOverContainer) this.moveShot(event.item.data, event.currentIndex - event.previousIndex);
    }

    moveShot(shot: Shot, offset: number) {
        if (!this.canSort) return;
        const precursor = moveAfter(this.allShots, shot, offset);
        if (!precursor) return;
        void this.saveNode('moveStoryboardNode', { StoryboardNodeId: shot.StoryboardNodeId, precursor }, '分镜顺序已保存', shot.StoryboardNodeId);
    }

    private selectedShot() {
        const shot = this.allShots.find(node => node.StoryboardNodeId === this.selectedId);
        if (!shot) this.toast('warn', '分镜已更新', '所选镜头已不存在，请重新选择。');
        return shot;
    }

    private openMove() {
        if (!this.canEdit || !this.selectedShot()) return;
        this.moveChanged = false;
        this.moveAnchors = anchorOptions(this.allShots, this.selectedId);
        this.moveAnchor = undefined;
        this.moving = true;
    }

    moveSelected() {
        const precursor = this.moveAnchor?.precursor;
        if (!precursor) {
            this.toast('warn', '警告', '请选择前一个镜头');
            return;
        }
        void this.saveNode('moveStoryboardNode', { StoryboardNodeId: this.selectedId, precursor }, '已成功移动镜头');
    }

    deleteSelected() {
        void this.saveNode('deleteStoryboardNode', { StoryboardNodeId: this.selectedId }, '已成功删除分镜结点');
    }

    private insertRelative(before: boolean) {
        const selected = this.selectedShot();
        if (selected) this.openAdd(before ? selected.precursor : selected.StoryboardNodeId);
    }

    get anchorMissing() {
        return !this.insertAnchor?.precursor;
    }

    get anchorDescription() {
        if (this.anchorMissing) return '';
        if (this.insertAnchor.precursor === '-1') return '前面没有镜头，目前添加的是第一个镜头';
        return this.insertAnchor.DescriptionOfTheShots || '这个镜头没有描述';
    }

    private setAnchor(precursor?: string) {
        this.insertAnchors = anchorOptions(this.allShots);
        this.insertAnchor = this.insertAnchors.find(node => node.precursor === precursor);
    }

    openAdd(precursor?: string) {
        if (!this.canEdit || this.savingNode) return;
        this.closeDraft();
        this.draft = {
            ShotNumber: '0', CameraMotion: '', Shots: '', LengthOfTime: '',
            Music: '', DescriptionOfTheShots: '', HumanAudio: '', VideoUrl: ''
        };
        this.setAnchor(precursor ?? this.allShots.at(-1)?.StoryboardNodeId ?? '-1');
        this.draftMode = 'add';
    }

    // PrimeNG's delayed default focus can redirect a rapid edit into ShotNumber.
    focusShot(input: HTMLInputElement) {
        const dialog = input.closest('.p-dialog');
        if (dialog && !dialog.contains(document.activeElement)) input.focus();
    }

    openEdit(shot: Shot) {
        if (!this.canEdit || this.savingNode) return;
        this.closeDraft();
        this.editBase = { ...shot };
        this.editRevision = this.revision;
        this.draft = { ...shot };
        this.draftMode = 'edit';
        this.live?.focus(shot.StoryboardNodeId);
    }

    closeDraft() {
        if (this.editBase) this.live?.focus();
        this.draftMode = undefined;
        this.editBase = this.latestShot = undefined;
        this.editMissing = this.editChanged = false;
        this.conflicts = [];
        this.manualCopy = '';
    }

    private checkEdit() {
        this.latestShot = this.allShots.find(node => node.StoryboardNodeId === this.editBase?.StoryboardNodeId);
        this.editMissing = !this.latestShot;
        if (this.editMissing) return;
        const { conflicts, changed } = reconcileShot(this.editBase, this.draft, this.latestShot);
        this.conflicts = conflicts;
        this.editChanged = changed;
    }

    resolveEdit(keepLocal: boolean) {
        if (!this.latestShot || !this.editBase) return;
        const latest = this.latestShot;
        this.draft = reconcileShot(this.editBase, this.draft, latest, keepLocal).merged;
        this.editBase = { ...latest };
        this.editRevision = this.revision;
        this.manualCopy = '';
        this.checkEdit();
        this.toast('info', '已更新草稿', '请核对内容，点击确定后保存。');
    }

    restoreAsNew() {
        if (!this.canEdit || this.savingNode || !this.editMissing) return;
        const { StoryboardNodeId, precursor, successor, ...draft } = this.draft;
        this.closeDraft();
        this.draft = draft;
        this.setAnchor(precursor);
        this.draftMode = 'add';
    }

    async copyDraft() {
        const text = shotText(this.draft);
        try {
            await navigator.clipboard.writeText(text);
            this.toast('success', '已复制', '分镜草稿已复制到剪贴板。');
        } catch {
            this.manualCopy = text;
            this.toast('info', '请手动复制', '选中文本框中的草稿即可复制。');
        }
    }

    get canSubmit() {
        if (!this.canEdit || this.savingNode) return false;
        if (this.draftMode === 'add') return !this.anchorMissing;
        return !!this.editBase && !this.editMissing && !this.conflicts.length;
    }

    saveDraft() {
        if (!this.canSubmit) return;
        if (this.draftMode === 'edit') {
            void this.saveNode('updateStoryboardNodeContent', { ...this.draft, base: this.editBase }, '已成功更新镜头信息');
            return;
        }
        const draft = this.draft;
        if (draft.ShotNumber === '-1' || draft.ShotNumber === '') return this.toast('warn', '警告', '请填写镜号');
        if (!draft.CameraMotion) return this.toast('warn', '警告', '请填写镜头运动');
        if (!draft.Shots) return this.toast('warn', '警告', '请填写镜头景别');
        if (!draft.LengthOfTime) return this.toast('warn', '警告', '请填写时长');
        void this.saveNode('insertStoryboardNode', { ...draft, precursor: this.insertAnchor.precursor }, '已成功添加分镜结点');
    }
}
