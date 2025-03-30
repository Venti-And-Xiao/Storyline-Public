import { Component, OnInit } from '@angular/core';
import { Tag } from 'primeng/tag';
import { NgForOf } from '@angular/common';
import { Severity } from '../service/Severity.service';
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

        <p-dialog header="编辑标签" [(visible)]="displayEditInspirationTypeWindow" [modal]="true" [closable]="true"
                  [responsive]="true" [style]="{width: '25vw'}">
            <div class="flex flex-col gap-4 w-full">
                <input pInputText type="text" placeholder="标签名称" class="w-11/12" [(ngModel)]="editTag" />
            </div>
            <div style="height: 10px"></div>
            <div class="flex gap-4 w-full">
                <p-button type="button" label="保存"
                          (click)="editInspirationType()"></p-button>
                <p-button type="button" label="删除"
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
                <input pInputText type="text" placeholder="标签名称" class="w-2/5" [(ngModel)]="newTag" />
                <p-button type="button" label="添加" width="100px" class="w-1/5"
                          (click)="addInspirationType()"></p-button>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class InspirationType implements OnInit {

    tags: { tagid: number, tag: string }[] = [];
    newTag: string = '';
    editTag: string = '';
    editTagId: number = 0;
    displayEditInspirationTypeWindow: boolean = false;

    constructor(private service: MessageService) {
    }

    ngOnInit() {
        this.listInspirationType();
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

    getSeverity(): Severity {
        const severities: Severity[] = ['success', 'secondary', 'info', 'warn', 'danger', 'contrast'];
        return severities[Math.floor(Math.random() * severities.length)];
    }

    listInspirationType() {
        fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/list', {
            method: 'GET',
            headers: {
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.tags = data.data;
            } else {
                this.showErrorViaToast('获取标签失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('获取标签失败', error);
        });
    }

    addInspirationType() {
        fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                tag: this.newTag
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('添加标签成功', this.newTag + ' 已添加');
                this.listInspirationType();
            } else {
                this.showErrorViaToast('添加标签失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('添加标签失败', error);
        });
    }

    editInspirationType() {
        fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/update', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                tagid: this.editTagId,
                tag: this.editTag
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('编辑标签成功', this.editTag + ' 已保存');
                this.listInspirationType();
                this.displayEditInspirationTypeWindow = false;
            } else {
                this.showErrorViaToast('编辑标签失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('编辑标签失败', error);
        });
    }

    deleteInspirationType() {
        fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                tagid: this.editTagId
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('删除标签成功', this.editTag + ' 已删除');
                this.listInspirationType();
                this.displayEditInspirationTypeWindow = false;
            } else {
                this.showErrorViaToast('删除标签失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('删除标签失败', error);
        });
    }

    initEditInspirationTypeWindow(tag) {
        this.displayEditInspirationTypeWindow = true;
        this.editTag = tag.tag;
        this.editTagId = tag.tagid;
    }
}
