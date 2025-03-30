import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Button } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { Inspiration } from '../service/inspiration.service';
import { Tag } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Dialog } from 'primeng/dialog';
import { MultiSelect } from 'primeng/multiselect';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-empty',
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
        TableModule,
        Tag,
        NgClass,
        ToastModule,
        Dialog,
        MultiSelect
    ],
    template: `
        <p-toast />

        <p-dialog header="确认" [(visible)]="displayRemoveInspirationConfirmationWindow" [style]="{ width: '350px' }"
                  [modal]="true">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除灵感？</span>
            </div>
            <ng-template #footer>
                <p-button label="No" icon="pi pi-times" (click)="displayRemoveInspirationConfirmationWindow = false"
                          text severity="secondary" />
                <p-button label="Yes" icon="pi pi-check" (click)="deleteTheInspiration()" severity="danger" outlined
                          autofocus />
            </ng-template>
        </p-dialog>

        <p-dialog header="修改灵感" [(visible)]="displayEditInspirationDialog"
                  [style]="{ width: '450px', height: '470px' }"
                  [modal]="true" [resizable]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardName" class="p-d-block text-lg">标题（必填）</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationTopic">
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardDescription" class="p-d-block text-lg">内容（必填）</label>
                    <textarea pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationContent"
                              [style]="{ height: '5vw' }"></textarea>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardTags" class="p-d-block text-lg">标签（必填）</label>
                    <p-multiselect class="multiselect-custom-virtual-scroll w-3/5" [options]="multiselectYourTags"
                                   scrollHeight="90px" optionLabel="tag"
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
                              severity="primary"
                              outlined (click)="submitEditInspiration()" />
                    <p-button label="取消" icon="pi pi-times" (click)="displayEditInspirationDialog = false" text
                              severity="secondary" />
                </div>
            </div>
        </p-dialog>

        <p-dialog header="浏览灵感" [(visible)]="displayViewInspirationDialog"
                  [style]="{ width: '450px', height: '470px' }"
                  [modal]="true" [resizable]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardName" class="p-d-block text-lg">标题</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationTopic" disabled>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardDescription" class="p-d-block text-lg">内容</label>
                    <textarea pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationContent" disabled
                              [style]="{ height: '6vw' }"></textarea>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardTags" class="p-d-block text-lg">标签</label>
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
            <p-dataview [value]="inspiration1"
                        [layout]="layout"
                        [rows]="9"
                        [paginator]="true">
                <ng-template #list let-items>
                    <div class="flex flex-col">
                        <div *ngFor="let item of items; let i = index; let inspiration of filteredInspirations">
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
                        <div class="text-lg">没有灵感被记录诶！</div>
                    </div>
                </ng-template>
            </p-dataview>
        </div>
    `,
    providers: [MessageService]
})
export class WatchInspiration implements OnInit {
    @ViewChild('filter') filter!: ElementRef;

    teamIntro: string = '';
    multiselectYourTags: { tagid: number, tag: string }[] = [];
    multiselectSelectedTags: { tagid: number, tag: string }[] = [];

    inspiration1: Inspiration[] = [];
    statuses: any[] = [];
    layout: 'list' | 'grid' = 'list';

    editInspirationId: number = 0;
    editInspirationTags: any[] = [];
    editInspirationTopic: string = '';
    editInspirationContent: string = '';

    removeInspirationId: number = 0;

    scripts = [];
    filteredInspirations: any[] = [];
    displayEditInspirationDialog: boolean = false;
    InspirationTopic: string = '';
    InspirationContent: string = '';
    displayRemoveInspirationConfirmationWindow: boolean = false;
    displayViewInspirationDialog: boolean = false;

    constructor(private service: MessageService) {
    }

    onFilterInputChange(filterValue: string) {
        this.filteredInspirations = this.inspiration1.filter(item => {
            return (item.topic?.toString().toLowerCase().includes(filterValue.toLowerCase()) ||
                item.tags?.toString().toLowerCase().includes(filterValue.toLowerCase()));
        });
    }

    showInfoViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'info', summary: summary, detail: detail });
    }

    showWarnViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'warn', summary: summary, detail: detail });
    }

    showErrorViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'error', summary: summary, detail: detail });
    }

    showSuccessViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'success', summary: summary, detail: detail });
    }

    listInspirationType() {
        fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/list', {
            method: 'GET',
            headers: {
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.multiselectYourTags = data.data;
            } else {
                this.showErrorViaToast('获取标签失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('获取标签失败', error);
        });
    }

    loadInspirations() {
        fetch(ApiService.getApiUrl() + '/api/user/inspiration', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.inspiration1 = data.data;
                console.log(this.inspiration1);
            }
        });
        this.filteredInspirations = [...this.inspiration1];
    }

    ngOnInit(): void {
        this.loadInspirations();
    }

    initEditInspirationWindow(item: any) {
        console.log(item);
        this.listInspirationType();
        this.displayEditInspirationDialog = true;
        this.editInspirationId = item.textid;
        this.editInspirationTags = item.tags;
        this.editInspirationTopic = item.topic;
        this.editInspirationContent = item.content;
    }

    submitEditInspiration() {
        fetch(ApiService.getApiUrl() + '/api/user/inspiration/update', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                id: this.editInspirationId,
                topic: this.editInspirationTopic,
                content: this.editInspirationContent,
                tags: this.editInspirationTags.map(tag => tag.tagid)
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('修改成功', '灵感修改成功');
                this.displayEditInspirationDialog = false;
            } else {
                this.showErrorViaToast('修改失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('修改失败', error);
        });
    }

    deleteTheInspiration() {
        fetch(ApiService.getApiUrl() + '/api/user/inspiration/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                id: this.removeInspirationId
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('删除成功', '灵感删除成功');
                this.displayRemoveInspirationConfirmationWindow = false;
                this.loadInspirations();
            } else {
                this.showErrorViaToast('删除失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('删除失败', error);
        });
    }

    initViewInspirationWindow(item: any) {
        this.listInspirationType();
        this.displayViewInspirationDialog = true;
        this.editInspirationId = item.textid;
        this.editInspirationTags = item.tags;
        this.editInspirationTopic = item.topic;
        this.editInspirationContent = item.content;
    }
}
