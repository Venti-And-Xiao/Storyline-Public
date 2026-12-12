import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { Toolbar } from 'primeng/toolbar';
import { changeDocumentTrash } from '../../service/documents';
import { readScriptInfo, ScriptInfo, ScriptKey, writeScriptInfo } from '../../service/script.service';
import type { ScriptSession } from './script-session';

@Component({
    selector: 'app-script-toolbar',
    imports: [FormsModule, RouterLink, Button, Dialog, InputText, Select, Textarea, Toolbar],
    templateUrl: './script-toolbar.html'
})
export class ScriptToolbar implements OnChanges, OnDestroy {
    @Input() session?: ScriptSession;
    @Input() preview?: ScriptKey;
    @Input() previewEditable = false;
    @Input({ required: true }) reference: string;
    @Output() leave = new EventEmitter<string>();
    @Output() save = new EventEmitter<void>();
    @Output() view = new EventEmitter<void>();

    readonly choices = [{ label: '否', value: 0 }, { label: '是', value: 1 }];
    info?: ScriptInfo;
    draft?: ScriptInfo;
    showInfo = false;
    confirmDelete = false;
    writing = false;
    loading = false;
    private lifetime = new AbortController();
    private read?: AbortController;

    constructor(private messages: MessageService) {}

    get key() { return this.session ?? this.preview; }

    get editable() {
        return !!this.info && !this.info.isInTrashBin && (this.session?.editable ?? this.previewEditable);
    }

    get canDelete() {
        return this.editable && !!(this.session || this.info.isOwner || this.info.isAdminInTeam || this.info.PermissionName === '编剧');
    }

    ngOnChanges(changes: SimpleChanges) {
        if (!changes['session'] && !changes['preview']) return;
        this.lifetime.abort();
        this.lifetime = new AbortController();
        this.info = this.draft = undefined;
        this.showInfo = this.confirmDelete = this.writing = this.loading = false;
        if (this.key) void this.load();
    }

    ngOnDestroy() { this.lifetime.abort(); }

    async load(open = false) {
        if (!this.key) return;
        this.read?.abort();
        this.read = new AbortController();
        const signal = AbortSignal.any([this.read.signal, this.lifetime.signal]);
        this.loading = true;
        try {
            const info = await readScriptInfo(this.key, signal);
            if (signal.aborted) return;
            this.info = info;
            if (open) {
                this.draft = { ...info, isFinished: Number(info.isFinished), isPublic: Number(info.isPublic) };
                this.showInfo = true;
            }
        } catch (error) {
            if (!signal.aborted) this.fail(error);
        } finally {
            if (!signal.aborted) this.loading = false;
        }
    }

    async write(action: 'delete' | 'save') {
        const key = this.key;
        if (!key || this.writing || !this.editable || (this.session && !this.session.checkLogin())) return;
        const { signal } = this.lifetime;
        this.writing = true;
        try {
            if (action === 'delete') {
                if (!this.canDelete) return;
                if (this.session && !await this.session.save(false)) throw new Error('请先保存剧本内容再删除');
                if (signal.aborted || (this.session && !this.session.checkLogin())) return;
                await changeDocumentTrash('script', { id: key.id, type: key.scope }, 'delete', signal);
                if (!signal.aborted) window.location.href = this.session ? '/dashboard/ScriptList' : this.reference;
            } else {
                if (!this.draft) return;
                await writeScriptInfo(key, this.draft, signal);
                if (signal.aborted) return;
                this.info = { ...this.draft, ScriptName: this.draft.ScriptName.trim() };
                this.showInfo = false;
                this.messages.add({ severity: 'success', summary: '剧本信息已保存' });
            }
        } catch (error) {
            if (!signal.aborted) this.fail(error);
        } finally {
            if (!signal.aborted) this.writing = false;
        }
    }

    private fail(error: unknown) {
        this.messages.add({ severity: 'error', summary: '操作失败', detail: error instanceof Error ? error.message : '请稍后重试' });
    }
}
