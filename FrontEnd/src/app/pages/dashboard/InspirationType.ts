import { Component, OnInit } from '@angular/core';
import { Tag } from 'primeng/tag';
import { NgForOf } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { InputText } from 'primeng/inputtext';
import { Button } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-inspiration-type',
    standalone: true,
    imports: [
        Tag,
        NgForOf,
        ToastModule,
        InputText,
        Button,
        FormsModule,
        Dialog
    ],
    template: `
        <p-toast />

        <p-dialog header="编辑标签" [(visible)]="displayEditInspirationTypeWindow" [modal]="true" [closable]="!saving" [closeOnEscape]="!saving"
                  [style]="{width: '25vw'}">
            <div class="flex flex-col gap-4 w-full">
                <input pInputText type="text" placeholder="标签名称" class="w-11/12" [disabled]="saving" [(ngModel)]="editTag" />
            </div>
            <div style="height: 10px"></div>
            <div class="flex gap-4 w-full">
                <p-button type="button" label="保存" [disabled]="saving || !editTag.trim()"
                          (click)="editInspirationType()"></p-button>
                <p-button type="button" label="删除" [disabled]="saving"
                          (click)="deleteInspirationType()"></p-button>
            </div>
        </p-dialog>

        <div class="card">
            <div class="font-semibold text-xl mb-4">标签</div>
            <div class="flex gap-2">
                <p-tag value="{{ tag.tag }}" class="cursor-pointer"
                       *ngFor="let tag of tags" (click)="initEditInspirationTypeWindow(tag)"></p-tag>
            </div>
        </div>
        <div class="card">
            <div class="font-semibold text-xl mb-4">添加标签</div>
            <div class="flex gap-2 flex-col">
                <input pInputText type="text" placeholder="标签名称" class="w-2/5" [disabled]="saving" [(ngModel)]="newTag" />
                <p-button type="button" label="添加" [disabled]="saving || !newTag.trim()" class="w-1/5"
                          (click)="addInspirationType()"></p-button>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class InspirationType implements OnInit {

    tags: { tagid: number, tag: string }[] = [];
    saving = false;
    newTag: string = '';
    editTag: string = '';
    editTagId: number = 0;
    displayEditInspirationTypeWindow: boolean = false;

    constructor(private service: MessageService) {
    }

    ngOnInit() {
        this.listInspirationType();
    }

    listInspirationType() {
        return fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/list', {
            method: 'GET',
            headers: {
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.tags = data.data;
            } else {
                this.service.add({ severity: 'error', summary: '获取标签失败', detail: data.message });
            }
        }).catch((error) => {
            this.service.add({ severity: 'error', summary: '获取标签失败', detail: String(error) });
        });
    }

    addInspirationType() {
        return this.saveTag('add', '添加标签', { tag: this.newTag.trim() });
    }

    editInspirationType() {
        return this.saveTag('update', '编辑标签', { tagid: this.editTagId, tag: this.editTag.trim() });
    }

    deleteInspirationType() {
        return this.saveTag('delete', '删除标签', { tagid: this.editTagId });
    }

    private async saveTag(action: 'add' | 'update' | 'delete', title: string, body: { tagid?: number; tag?: string }) {
        if (this.saving || (action !== 'delete' && !body.tag)) return;
        this.saving = true;
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/' + action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Cookies': document.cookie },
                body: JSON.stringify(body)
            });
            const data = await response.json();
            if (data.status !== 'success') {
                this.service.add({ severity: 'error', summary: title + '失败', detail: data.message });
                return;
            }
            this.service.add({ severity: 'success', summary: title + '成功', detail: body.tag ?? this.editTag });
            if (action === 'add') this.newTag = '';
            else this.displayEditInspirationTypeWindow = false;
            await this.listInspirationType();
        } catch (error) {
            this.service.add({ severity: 'error', summary: title + '失败', detail: String(error) });
        } finally {
            this.saving = false;
        }
    }

    initEditInspirationTypeWindow(tag: { tagid: number; tag: string }) {
        if (this.saving) return;
        this.displayEditInspirationTypeWindow = true;
        this.editTag = tag.tag ?? '';
        this.editTagId = tag.tagid;
    }
}
