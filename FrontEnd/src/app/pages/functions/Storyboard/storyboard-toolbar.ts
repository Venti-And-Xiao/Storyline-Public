import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { Toolbar } from 'primeng/toolbar';
import { Storyboard, StoryboardApi } from '../../service/storyboard.service';
import { LiveUpdates } from '../live-updates';

@Component({
    selector: 'app-storyboard-toolbar',
    standalone: true,
    imports: [FormsModule, RouterLink, Button, Dialog, IconField, InputIcon, InputText, Select, Textarea, Toolbar],
    templateUrl: './storyboard-toolbar.html'
})
export class StoryboardToolbar implements OnChanges, OnDestroy {
    @Input({ required: true }) board: StoryboardApi;
    @Input({ required: true }) reference: string;
    @Input() editing = false;
    @Input() canEdit = false;
    @Input() savingNode = false;
    @Input() live?: LiveUpdates;
    @Output() addShot = new EventEmitter<void>();
    @Output() search = new EventEmitter<string>();
    @Output() readOnly = new EventEmitter<void>();

    readonly choices = [{ label: '是', value: true }, { label: '否', value: false }];
    info: Storyboard = {};
    query = '';
    showInfo = false;
    confirmDelete = false;
    loading = false;
    writing = false;
    private session = new AbortController();
    private infoRequest?: AbortController;

    constructor(private title: Title, private messages: MessageService, private cdr: ChangeDetectorRef) {}

    ngOnChanges(changes: SimpleChanges) {
        if (!changes['board']) return;
        this.session.abort();
        this.session = new AbortController();
        this.info = {};
        this.query = '';
        this.showInfo = this.confirmDelete = this.writing = false;
        void this.loadInfo();
    }

    ngOnDestroy() {
        this.session.abort();
    }

    get editable() {
        return this.canEdit && !this.info.isInTrashBin;
    }

    async loadInfo(open = false) {
        this.infoRequest?.abort();
        this.infoRequest = new AbortController();
        const signal = AbortSignal.any([this.session.signal, this.infoRequest.signal]);
        this.loading = true;
        try {
            const result = await this.board.info(signal);
            if (signal.aborted) return;
            if (result.status !== 'success' || !result.data) {
                this.error(result.message || '无法读取分镜表信息');
                return;
            }
            this.info = result.data;
            this.updateTitle();
            if (open) this.showInfo = true;
        } catch {
            if (!signal.aborted) this.error('无法读取分镜表信息');
        } finally {
            if (!signal.aborted) {
                this.loading = false;
                this.cdr.markForCheck();
            }
        }
    }

    async write(action: 'save' | 'delete') {
        if (!this.editable || this.writing || (this.editing && !this.live?.checkLogin())) return;
        this.writing = true;
        const { signal } = this.session;
        try {
            const result = action === 'save' ? await this.board.saveInfo(this.info, signal) : await this.board.remove(signal);
            if (signal.aborted) return;
            if (result.status !== 'success') {
                if (result.code === 'forbidden') this.readOnly.emit();
                this.error(result.message || '请稍后再试');
                return;
            }
            if (action === 'delete') {
                this.confirmDelete = false;
                this.goBack();
            } else {
                this.showInfo = false;
                this.updateTitle();
                this.messages.add({ severity: 'success', summary: '保存成功', detail: '已成功保存分镜表信息' });
            }
        } catch {
            if (!signal.aborted) this.error('请稍后再试');
        } finally {
            if (!signal.aborted) {
                this.writing = false;
                this.cdr.markForCheck();
            }
        }
    }

    private updateTitle() {
        const mode = this.editing ? '编辑' : '预览';
        this.title.setTitle('正在' + mode + '分镜表：' + this.info.StoryboardName + ' - Storyline');
    }

    private error(detail: string) {
        this.messages.add({ severity: 'error', summary: '操作失败', detail });
    }

    explainSave() {
        this.messages.add({ severity: 'info', summary: '小提示', detail: '插入、修改或移动分镜后，系统会自动保存。' });
    }

    goBack() {
        window.location.href = this.reference;
    }

    switchMode() {
        if (!this.editing && !this.editable) return;
        const route = this.editing ? 'ViewStoryboard' : 'editStoryboard';
        const query = new URLSearchParams({ id: this.board.id, type: this.board.type, reference: this.reference });
        window.location.replace('/functions/' + route + '?' + query);
    }
}
