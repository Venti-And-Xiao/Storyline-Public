import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import { AppMenuitemEditStoryline } from './app.menuitem.for.EditStoryline';
import { Dialog } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { InputTextarea } from 'primeng/inputtextarea';
import { Button } from 'primeng/button';
import { MessageServiceForComponent } from '../../../pages/service/sendMessage';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Storyline } from '../../../pages/service/Storyline.service';
import { ToastModule } from 'primeng/toast';

@Component({
    selector: 'app-Storyline-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitemEditStoryline, RouterModule, Dialog, FormsModule, InputTextarea, Button, InputText, Select, ToastModule],
    template: `
        <p-toast />

        <p-dialog header="确定" [(visible)]="showDeleteWindow" [responsive]="true"
                  [style]="{ width: '350px' }" [modal]="true">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除故事线？</span>
            </div>
            <ng-template #footer>
                <p-button label="No" icon="pi pi-times" (click)="closeConfirmation()" text severity="secondary" />
                <p-button label="Yes" icon="pi pi-check" (click)="deleteStoryline()" severity="danger" outlined
                          autofocus />
            </ng-template>
        </p-dialog>

        <p-dialog header="故事线信息" [(visible)]="showStorylineInfoWindow" modal="modal" [responsive]="true"
                  [style]="{width: '38rem', height: '50%'}" [class]="['info-dialog']">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>故事线名称</span>
                    <input pInputText type="text" [(ngModel)]="storyline.StorylineName" placeholder="故事线名称"
                           style="width: 32rem;">
                    <span>故事线描述</span>
                    <textarea pInputTextarea type="text" [(ngModel)]="storyline.StorylineDescription" placeholder=""
                              style="height: 10rem; width: 32rem;"></textarea>
                    <span>封面图片url</span>
                    <input pInputText type="text" [(ngModel)]="storyline.coverUrl" placeholder="封面图片url"
                           style="width: 32rem;">
                    <span>是否完成</span>
                    <p-select [(ngModel)]="storyline.isStorylineFinished" [options]="finishedOptions"
                              optionLabel="isStorylineFinished"
                              placeholder="{{ storyline.isStorylineFinished? '是': '否' }}"
                              [style]="{width: '32rem'}" />
                    <span>是否公开</span>
                    <p-select [(ngModel)]="storyline.isStorylinePublic" [options]="publicOptions"
                              optionLabel="isStorylinePublic"
                              placeholder="{{ storyline.isStorylinePublic? '是': '否' }}" [style]="{width: '32rem'}" />
                    <div class="flex gap-4">
                        <p-button label="保存" icon="pi pi-check" (click)="saveStorylineInfo()"></p-button>
                    </div>
                </div>
            </div>
        </p-dialog>
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul>
    `,
    providers: [MessageService]
})


export class AppMenuForEditStoryline implements OnInit {
    model: MenuItem[] = [];
    storylineId: string | null = null;
    showStorylineInfoWindow: boolean = false;
    showDeleteWindow: boolean = false;
    storyline: Storyline = {
        StorylineName: '',
        StorylineDescription: '',
        coverUrl: '',
        isStorylineFinished: '',
        isStorylinePublic: '',
        isStorylineInTrashBin: '',
        StorylineType: '',
        StorylineId: ''
    };

    finishedOptions = [{ isStorylineFinished: '是' }, { isStorylineFinished: '否' }];
    publicOptions = [{ isStorylinePublic: '是' }, { isStorylinePublic: '否' }];

    constructor(private route: ActivatedRoute, private messageService: MessageServiceForComponent, private service: MessageService) {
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

    loadStorylineInfo() {
        fetch('http://localhost:5000/api/storyline/get/info?StorylineId=' + this.storylineId + '&StorylineType=' + this.storyline.StorylineType, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storyline = data.data;
            } else {
                this.showErrorViaToast('获取故事线信息失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('获取故事线信息失败', error);
        });
    }

    ngOnInit() {
        this.storylineId = this.route.snapshot.queryParams['storylineId'];
        this.storyline.StorylineId = this.storylineId.toString();
        this.storyline.StorylineType = this.route.snapshot.queryParams['type'];
        this.loadStorylineInfo();
        this.model = [
            {
                label: '特别操作',
                items: [
                    {
                        label: '返回到用户面板',
                        icon: 'pi pi-fw pi-home',
                        routerLink: ['/dashboard']
                    },
                    {
                        label: '返回到故事线列表',
                        icon: 'pi pi-fw pi-list',
                        routerLink: ['/dashboard/StorylineList']
                    }
                ]
            },
            {
                label: '故事线',
                items: [
                    {
                        label: '故事线信息',
                        icon: 'pi pi-fw pi-align-right',
                        command: (event) => this.showStorylineInfoWindow = true
                    },
                    {
                        label: '预览故事线',
                        icon: 'pi pi-fw pi-eye',
                        routerLink: ['/functions/ViewStoryline'],
                        queryParams: { storylineId: this.storylineId, type: this.storyline.StorylineType }
                    },
                    {
                        label: '保存故事线',
                        icon: 'pi pi-fw pi-save',
                        command: (event) => this.sendSaveStorylineMessage()
                    },
                    {
                        label: '导出故事线',
                        icon: 'pi pi-fw pi-download',
                        command: (event) => this.sendExportStorylineMessage()
                    },
                    {
                        label: '删除故事线',
                        icon: 'pi pi-fw pi-trash',
                        command: (event) => this.showDeleteWindow = true
                    }
                ]
            }
        ];
    }

    sendSaveStorylineMessage() {
        this.messageService.sendMessage('Save Storyline');
    }

    sendExportStorylineMessage() {
        this.messageService.sendMessage('Export Storyline');
    }

    deleteStoryline() {
        fetch('http://localhost:5000/api/storyline/delete?StorylineId=' + this.storylineId + '&StorylineType=' + this.storyline.StorylineType, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify(this.storyline)
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('删除成功', '故事线删除成功');
                window.location.href = '/dashboard/StorylineList';
            } else {
                this.showErrorViaToast('删除失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('删除失败', error);
        });
    }

    saveStorylineInfo() {
        if (this.storyline.isStorylineFinished === '{ isStorylineFinished: \'是\' }') {
            this.storyline.isStorylineFinished = 1;
        } else {
            this.storyline.isStorylineFinished = 0;
        }
        if (this.storyline.isStorylinePublic === '{ isStorylinePublic: \'是\' }') {
            this.storyline.isStorylinePublic = 1;
        } else {
            this.storyline.isStorylinePublic = 0;
        }
        if (this.storyline.isStorylineInTrashBin === '{ isStorylineInTrashBin: \'是\' }') {
            this.storyline.isStorylineInTrashBin = 1;
        } else {
            this.storyline.isStorylineInTrashBin = 0;
        }
        fetch('http://localhost:5000/api/storyline/save/info', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify(this.storyline)
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showStorylineInfoWindow = false;
                this.showSuccessViaToast('保存成功', '故事线信息保存成功');
            } else {
                this.showErrorViaToast('保存失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('保存失败', error);
        });
    }

    closeConfirmation() {
        this.showDeleteWindow = false;
    }
}
