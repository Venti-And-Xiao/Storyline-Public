import { Component, computed, inject, Input, OnChanges, OnDestroy, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { DataView } from 'primeng/dataview';
import { Dialog } from 'primeng/dialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { SelectButton } from 'primeng/selectbutton';
import { Toast } from 'primeng/toast';
import {
    canEditDocument, canManageDocument, changeDocumentTrash, createDocument, documentKinds, listDocuments,
    type DocumentDraft, type DocumentItem, type DocumentKind, type DocumentScope
} from '../service/documents';

interface DocumentTeam {
    teamId: string;
    isInTeam: boolean;
    isAdminInTeam?: boolean;
    permission?: string;
}

type Status = 'all' | 'doing' | 'done' | 'trash';

@Component({
    selector: 'app-document-list',
    imports: [FormsModule, Button, DataView, Dialog, IconField, InputIcon, InputText, SelectButton, Toast],
    templateUrl: './document-list.html',
    providers: [MessageService]
})
export class DocumentList implements OnChanges, OnDestroy {
    @Input({ required: true }) kind!: DocumentKind;
    @Input() inTrash = false;
    @Input() team?: DocumentTeam;

    private readonly router = inject(Router);
    private readonly messages = inject(MessageService);
    readonly canEdit = canEditDocument;
    readonly statuses = [
        { label: '所有', value: 'all' }, { label: '正在做的', value: 'doing' },
        { label: '已完成的', value: 'done' }, { label: '废弃的', value: 'trash' }
    ];
    status: Status = 'all';
    readonly scopes = [
        { label: '所有', value: 'all' },
        { label: '个人', value: 'personal' },
        { label: '团队', value: 'team' }
    ];
    scope: DocumentScope = 'all';
    first = 0;
    dialogOpen = false;
    draft: DocumentDraft = { name: '' };
    readonly saving = signal(false);
    readonly loading = signal(false);
    readonly loadError = signal('');
    readonly search = signal('');
    private readonly items = signal<DocumentItem[]>([]);
    readonly matches = computed(() => {
        const term = this.search().trim().toLocaleLowerCase();
        if (!term) return this.items();
        return this.items().filter(item => [item.name, this.team ? item.description : item.owner]
            .some(value => value?.toLocaleLowerCase().includes(term)));
    });

    private request?: AbortController;
    private session = new AbortController();

    get config() { return documentKinds[this.kind]; }
    get trash() { return this.team ? this.status === 'trash' : this.inTrash; }

    canManage(item?: DocumentItem) {
        // Legacy team script trash rows do not include role fields.
        if (!this.team) return !!item && canManageDocument(item);
        return this.team.isInTeam && (this.team.isAdminInTeam || this.team.permission === '编剧');
    }

    get canCreate() {
        if (!this.team) return !this.trash;
        return this.canManage() || (this.team.isInTeam && this.team.permission === '剧务');
    }

    ngOnChanges() {
        this.session.abort();
        this.session = new AbortController();
        this.saving.set(false);
        this.dialogOpen = false;
        this.draft = { name: '' };
        this.search.set('');
        this.scope = this.team ? 'team' : 'all';
        this.status = 'all';
        void this.reload();
    }

    ngOnDestroy() {
        this.session.abort();
        this.request?.abort();
    }

    async reload() {
        this.first = 0;
        this.request?.abort();
        const request = this.request = new AbortController();
        this.loading.set(true);
        this.loadError.set('');
        this.items.set([]);
        try {
            if (this.team && !this.team.isInTeam) throw new Error('仅团队成员可以查看团队文档');
            const items = await listDocuments(this.kind, {
                type: this.scope, teamId: this.team?.teamId, trash: this.trash,
                status: this.status === 'doing' || this.status === 'done' ? this.status : undefined
            }, request.signal);
            if (!request.signal.aborted) this.items.set(items);
        } catch (error) {
            if (!request.signal.aborted) this.loadError.set(error instanceof Error ? error.message : '加载失败');
        } finally {
            if (!request.signal.aborted) this.loading.set(false);
        }
    }

    filter(term: string) {
        this.first = 0;
        this.search.set(term);
    }

    open(item: DocumentItem, edit = false) {
        const { editPath, viewPath, queryId, listPath } = this.config;
        const reference = this.team ? '/details/teamDetails?teamid=' + this.team.teamId : listPath + (this.trash ? 'Trash' : '');
        void this.router.navigate([edit ? editPath : viewPath], {
            queryParams: { [queryId]: item.id, type: item.type, reference }
        });
    }

    async save(item?: DocumentItem) {
        if (this.saving() || !(item ? this.canManage(item) : this.canCreate)) return;
        const { signal } = this.session;
        const action = !item ? '创建' : this.trash ? '恢复' : '删除';
        this.saving.set(true);
        try {
            if (item) await changeDocumentTrash(this.kind, item, this.trash ? 'restore' : 'delete');
            else await createDocument(this.kind, this.draft, this.team?.teamId);
            if (signal.aborted) return;
            if (!item) {
                this.dialogOpen = false;
                this.draft = { name: '' };
                this.filter('');
                if (this.team) this.status = 'all';
                else if (this.scope === 'team') this.scope = 'all';
            }
            this.messages.add({ severity: 'success', summary: this.config.label + action + '成功' });
            await this.reload();
        } catch (error) {
            if (!signal.aborted) this.messages.add({
                severity: 'error', summary: action + '失败', detail: error instanceof Error ? error.message : '请稍后重试'
            });
        } finally {
            if (!signal.aborted) this.saving.set(false);
        }
    }
}
