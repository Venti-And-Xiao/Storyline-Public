import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Button, ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Textarea } from 'primeng/textarea';
import { apiRequest } from '../service/api-request';
import { readRequirement, requirementBody, RequirementDraft, RequirementKind, requirementKinds, RequirementRow } from './requirements';

@Component({
    selector: 'app-team-requirements',
    imports: [FormsModule, Button, ButtonDirective, Dialog, IconField, InputIcon, InputText, Select, TableModule, Textarea],
    templateUrl: './team-requirements.html'
})
export class TeamRequirements implements OnInit, OnDestroy {
    @Input({ required: true }) kind: RequirementKind;
    @Input({ required: true }) teamId: string;
    @Input({ required: true }) editable: boolean;

    private readonly lifetime = new AbortController();
    readonly statuses = [{ label: '未开始', value: 1 }, { label: '进行中', value: 2 }, { label: '已结束', value: 3 }];
    payments: { label: string; value: number }[];
    rows: ReturnType<typeof readRequirement>[] = [];
    busy = false;
    loadFailed = false;
    editing = false;
    deleting = false;
    draft: RequirementDraft = {};

    constructor(private messages: MessageService) {}

    get config() { return requirementKinds[this.kind]; }

    ngOnInit() {
        this.payments = [{ label: '元/天', value: 1 }, { label: this.config.unit, value: 2 }];
        void this.load();
    }

    ngOnDestroy() {
        this.lifetime.abort();
    }

    private path(suffix: string, id?: number) {
        const query = new URLSearchParams({ teamId: this.teamId });
        if (id != null) query.set('id', String(id));
        return '/api/team/' + this.config.endpoint + suffix + '?' + query;
    }

    private async run(action: string, request: (signal: AbortSignal) => Promise<void>) {
        const { signal } = this.lifetime;
        if (this.busy || signal.aborted) return false;
        this.busy = true;
        try {
            await request(signal);
            return !signal.aborted;
        } catch (error) {
            if (!signal.aborted) this.messages.add({ severity: 'error', summary: action + '失败', detail: error.message });
            return false;
        } finally {
            this.busy = false;
        }
    }

    async load() {
        if (this.busy) return;
        this.loadFailed = !await this.run('加载' + this.config.title, async signal => {
            const result = await apiRequest<RequirementRow[]>(this.path(this.config.list), { signal });
            this.rows = result.data.map(readRequirement);
        });
    }

    add() {
        if (!this.editable || this.busy) return;
        this.draft = { payment: 1, status: 1 };
        this.editing = true;
    }

    async edit(id: number) {
        if (!this.editable) return;
        await this.run('获取详情', async signal => {
            const result = await apiRequest<RequirementRow>(this.path('/' + this.config.detail, id), { signal });
            if (signal.aborted) return;
            this.draft = readRequirement(result.data);
            this.editing = true;
        });
    }

    confirmDelete(row: RequirementDraft) {
        if (!this.editable || this.busy) return;
        this.draft = row;
        this.deleting = true;
    }

    async save() {
        if (!this.editable || this.busy || (!this.editing && !this.deleting)) return;
        const { id } = this.draft;
        const action = this.deleting ? 'delete' : id == null ? 'add' : 'update';
        const label = { delete: '删除', add: '添加', update: '修改' }[action];
        const body = this.deleting ? undefined : requirementBody(this.kind, this.draft, this.teamId);
        const saved = await this.run(label, async signal => {
            await apiRequest(this.path('/' + action, id), { method: 'POST', body, signal });
            if (signal.aborted) return;
            this.editing = this.deleting = false;
            this.messages.add({ severity: 'success', summary: label + '成功', detail: '您的需求已经' + label });
        });
        // A failed refresh must not suggest retrying a successful write.
        if (saved) await this.load();
    }
}
