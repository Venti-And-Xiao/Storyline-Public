import { Component, OnInit } from '@angular/core';
import { Button } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Inspiration } from '../service/inspiration.service';
import { Tag } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Dialog } from 'primeng/dialog';
import { MultiSelect } from 'primeng/multiselect';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-watch-inspiration',
    standalone: true,
    imports: [
        Button,
        FormsModule,
        NgForOf,
        DataView,
        NgClass,
        IconField,
        InputIcon,
        InputText,
        Tag,
        ToastModule,
        Dialog,
        MultiSelect
    ],
    template: `
        <p-toast />

        <p-dialog header="确认" [(visible)]="displayRemoveInspirationConfirmationWindow" [style]="{ width: '350px' }"
                  [modal]="true" [closable]="!saving" [closeOnEscape]="!saving">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除灵感？</span>
            </div>
            <ng-template #footer>
                <p-button label="取消" [disabled]="saving" icon="pi pi-times" (click)="displayRemoveInspirationConfirmationWindow = false"
                          text severity="secondary" />
                <p-button label="删除" [loading]="saving" icon="pi pi-check" (click)="deleteTheInspiration()" severity="danger" outlined
                          autofocus />
            </ng-template>
        </p-dialog>

        <p-dialog header="修改灵感" [(visible)]="displayEditInspirationDialog"
                  [style]="{ width: '450px', height: '470px' }"
                  [modal]="true" [resizable]="true" [closable]="!saving" [closeOnEscape]="!saving">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="inspirationTopic" class="p-d-block text-lg">标题（必填）</label>
                    <input pInputText type="text" class="w-3/5" id="inspirationTopic" [disabled]="saving" [(ngModel)]="editInspirationTopic">
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="inspirationContent" class="p-d-block text-lg">内容（必填）</label>
                    <textarea pInputText type="text" class="w-3/5" id="inspirationContent" [disabled]="saving" [(ngModel)]="editInspirationContent"
                              [style]="{ height: '5vw' }"></textarea>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="inspirationTags" class="p-d-block text-lg">标签</label>
                    <p-multiselect class="multiselect-custom-virtual-scroll w-3/5" [options]="multiselectYourTags"
                                   scrollHeight="90px" optionLabel="tag" dataKey="tagid" inputId="inspirationTags" [disabled]="saving"
                                   [(ngModel)]="editInspirationTags" [virtualScroll]="true" [virtualScrollItemSize]="43"
                                   [maxSelectedLabels]="2"
                                   placeholder="选择标签" display="comma" [filter]="true">
                        <ng-template #selecteditems let-Tags>
                            @for (tag of Tags; track tag.tagid) {
                                <div
                                    class="inline-flex items-center py-1 px-2 bg-primary text-primary-contrast rounded-border mr-2">
                                    <div>{{ tag.tag }}</div>
                                </div>
                            }
                        </ng-template>
                        <ng-template #item let-tag>
                            <div class="flex items-center">
                                <div>{{ tag.tag }}</div>
                            </div>
                        </ng-template>
                    </p-multiselect>
                </div>
                <div class="flex gap-3">
                    <p-button label="确定" icon="pi pi-check" text
                              severity="primary" [loading]="saving" [disabled]="!editInspirationTopic.trim() || !editInspirationContent.trim()"
                              outlined (click)="submitEditInspiration()" />
                    <p-button label="取消" [disabled]="saving" icon="pi pi-times" (click)="displayEditInspirationDialog = false" text
                              severity="secondary" />
                </div>
            </div>
        </p-dialog>

        <p-dialog header="浏览灵感" [(visible)]="displayViewInspirationDialog"
                  [style]="{ width: '450px', height: '470px' }"
                  [modal]="true" [resizable]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label class="p-d-block text-lg">标题</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationTopic" disabled>
                </div>
                <div class="flex gap-2 flex-col">
                    <label class="p-d-block text-lg">内容</label>
                    <textarea pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationContent" disabled
                              [style]="{ height: '6vw' }"></textarea>
                </div>
                <div class="flex gap-2 flex-col">
                    <label class="p-d-block text-lg">标签</label>
                    <div class="flex gap-2">
                        <p-tag value="{{ tag.tag }}" class="cursor-pointer"
                               *ngFor="let tag of editInspirationTags"></p-tag>
                    </div>
                </div>
            </div>
        </p-dialog>

        <div class="card">
            <div class="font-semibold text-xl mb-4">所有灵感</div>
            <div class="flex w-full gap-4 items-center">
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" #filterInput (input)="onFilterInputChange(filterInput.value)"
                           placeholder="请输入标题或标签" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="filteredInspirations"
                        [first]="first" (onPage)="first = $event.first"
                        [rows]="pageSize"
                        [paginator]="true">
                <ng-template #list let-items>
                    <div class="flex flex-col">
                        <div *ngFor="let item of items; let i = index">
                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                <div class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                    <div class="flex flex-row md:flex-col justify-between items-start gap-2">
                                        <div>
                                            <span
                                                class="font-medium  dark:text-surface-400 text-lg">{{ item.topic }}</span>
                                            <div class="flex gap-2">
                                                <p-tag [value]="tag.tag"
                                                       *ngFor="let tag of item.tags"></p-tag>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="flex flex-col gap-8">
                                        <span class="font-medium text-surface-500 dark:text-surface-400 text-medium"
                                              style="width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">
                                            {{ item.content }}</span>
                                    </div>
                                    <div class="flex flex-col md:items-end gap-8">
                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                            <p-button icon="pi pi-eye" styleClass="h-full"
                                                      severity="info" text outlined
                                                      (click)="initViewInspirationWindow(item)"></p-button>
                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                      severity="primary" text outlined
                                                      (click)="initEditInspirationWindow(item)"></p-button>
                                            <p-button icon="pi pi-trash" styleClass="h-full"
                                                      severity="warn" text outlined
                                                      (click)="removeInspirationId = item.textid; displayRemoveInspirationConfirmationWindow = true"></p-button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>

                <ng-template #emptymessage>
                    <div class="flex flex-col items-center justify-center gap-4">
                        <div class="text-lg">{{ keyword ? '未找到匹配的灵感' : '还没有记录灵感' }}</div>
                    </div>
                </ng-template>
            </p-dataview>
        </div>
    `,
    providers: [MessageService]
})
export class WatchInspiration implements OnInit {
    multiselectYourTags: { tagid: number; tag: string }[] = [];
    private inspirations: Inspiration[] = [];
    filteredInspirations: Inspiration[] = [];
    readonly pageSize = 9;
    first = 0;
    keyword = '';
    saving = false;
    editInspirationId = 0;
    editInspirationTags: { tagid: number; tag: string }[] = [];
    editInspirationTopic = '';
    editInspirationContent = '';
    removeInspirationId = 0;
    displayEditInspirationDialog = false;
    displayRemoveInspirationConfirmationWindow = false;
    displayViewInspirationDialog = false;

    constructor(private service: MessageService) {}

    ngOnInit(): void {
        this.loadInspirations();
    }

    onFilterInputChange(filterValue: string) {
        this.keyword = filterValue.trim().toLowerCase();
        this.first = 0;
        this.refreshFilter();
    }

    private refreshFilter() {
        this.filteredInspirations = this.inspirations.filter(item =>
            !this.keyword || item.topic?.toLowerCase().includes(this.keyword) ||
            item.tags?.some(tag => tag.tag?.toLowerCase().includes(this.keyword))
        );
        const lastPage = Math.max(0, Math.ceil(this.filteredInspirations.length / this.pageSize) - 1);
        this.first = Math.min(this.first, lastPage * this.pageSize);
    }

    private async loadInspirations() {
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/user/inspiration', {
                headers: { 'Cookies': document.cookie }
            });
            const data = await response.json();
            if (data.status === 'success') {
                this.inspirations = data.data;
                this.refreshFilter();
            } else {
                this.service.add({ severity: 'error', summary: '获取灵感失败', detail: data.message });
            }
        } catch (error) {
            this.service.add({ severity: 'error', summary: '获取灵感失败', detail: String(error) });
        }
    }

    private async listInspirationType() {
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/list', {
                headers: { 'Cookies': document.cookie }
            });
            const data = await response.json();
            if (data.status === 'success') {
                this.multiselectYourTags = data.data;
            } else {
                this.service.add({ severity: 'error', summary: '获取标签失败', detail: data.message });
            }
        } catch (error) {
            this.service.add({ severity: 'error', summary: '获取标签失败', detail: String(error) });
        }
    }

    private selectInspiration(item: Inspiration) {
        this.editInspirationId = item.textid;
        this.editInspirationTags = [...(item.tags ?? [])];
        this.editInspirationTopic = item.topic ?? '';
        this.editInspirationContent = item.content ?? '';
    }

    initEditInspirationWindow(item: Inspiration) {
        this.selectInspiration(item);
        this.listInspirationType();
        this.displayEditInspirationDialog = true;
    }

    initViewInspirationWindow(item: Inspiration) {
        this.selectInspiration(item);
        this.displayViewInspirationDialog = true;
    }

    async submitEditInspiration() {
        if (this.saving || !this.editInspirationTopic.trim() || !this.editInspirationContent.trim()) return;
        const id = this.editInspirationId;
        const topic = this.editInspirationTopic.trim();
        const content = this.editInspirationContent;
        const tags = this.editInspirationTags ?? [];
        const saved = await this.save('update', '修改灵感', { id, topic, content, tags: tags.map(tag => tag.tagid) });
        if (saved) {
            this.inspirations = this.inspirations.map(item => item.textid === id ? { ...item, topic, content, tags } : item);
            this.refreshFilter();
            this.displayEditInspirationDialog = false;
        }
    }

    async deleteTheInspiration() {
        if (this.saving) return;
        const id = this.removeInspirationId;
        if (await this.save('delete', '删除灵感', { id })) {
            this.inspirations = this.inspirations.filter(item => item.textid !== id);
            this.refreshFilter();
            this.displayRemoveInspirationConfirmationWindow = false;
        }
    }

    private async save(action: 'update' | 'delete', title: string, body: { id: number; topic?: string; content?: string; tags?: number[] }) {
        this.saving = true;
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/user/inspiration/' + action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Cookies': document.cookie },
                body: JSON.stringify(body)
            });
            const data = await response.json();
            if (data.status !== 'success') {
                this.service.add({ severity: 'error', summary: title + '失败', detail: data.message });
                return false;
            }
            this.service.add({ severity: 'success', summary: title + '成功' });
            return true;
        } catch (error) {
            this.service.add({ severity: 'error', summary: title + '失败', detail: String(error) });
            return false;
        } finally {
            this.saving = false;
        }
    }
}
