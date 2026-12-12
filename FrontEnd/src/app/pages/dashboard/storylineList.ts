import { Component, OnInit } from '@angular/core';
import { Button } from 'primeng/button';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf, NgIf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Dialog } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Title } from '@angular/platform-browser';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-storyline-list',
    standalone: true,
    imports: [
        Button,
        SelectButton,
        FormsModule,
        NgForOf,
        DataView,
        NgClass,
        IconField,
        InputIcon,
        InputText,
        Dialog,
        ToastModule,
        NgIf
    ],
    template: `
        <p-toast />
        <p-dialog header="创建故事线" [(visible)]="displayStorylinesDialog" [style]="{ width: '450px' }"
                  [modal]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="StorylinesName" class="p-d-block text-lg">故事线名称（必填）</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="StorylinesName">
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StorylinesDescription" class="p-d-block text-lg">故事线描述（必填）</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="StorylinesDescription">
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="Cover" class="p-d-block text-lg">封面</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="Cover">
                </div>
            </div>
            <ng-template #footer>
                <p-button label="取消" icon="pi pi-times" (click)="displayStorylinesDialog = false" text
                          severity="secondary" />
                <p-button label="确定" icon="pi pi-check" (click)="submitCreateStorylines()" text
                          severity="primary"
                          outlined />
            </ng-template>
        </p-dialog>
        <div class="card">
            <div class="font-semibold text-xl mb-4">所有故事线</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOption"
                                [options]="TheOptions"
                                (onChange)="processSelectbuttonChange($event)" [allowEmpty]="false">
                </p-selectbutton>
                <p-button label="创建故事线" icon="pi pi-plus" (click)="displayStorylinesDialog = true"></p-button>
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" (input)="onGlobalFilter($event)" style="width: 18rem"
                           placeholder="请输入所有者名称/故事线名称" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="storylines" [layout]="layout" [rows]="9" [paginator]="true">
                <ng-template #list let-items>
                    <div class="flex flex-col">
                        <div *ngFor="let item of items; let i = index">
                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                <div class="md:w-40 relative">
                                    <img class="block xl:block mx-auto rounded w-24 h-24"
                                         src="{{ item.image }}"
                                         [alt]="item.name" />
                                </div>
                                <div class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                    <div class="flex flex-row md:flex-col justify-between items-start gap-2">
                                        <div>
                                            <span
                                                class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.owner }}</span>
                                            <div class="text-lg font-medium mt-2">{{ item.name }}</div>
                                        </div>
                                    </div>
                                    <div class="flex flex-col md:items-end gap-8">
                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                      severity="primary" (click)="editStoryline1(item)"
                                                      *ngIf="!item.isInTrash && (item.isOwner || item.isAdminInTeam || item.PermissionName === '编剧' || item.PermissionName === '剧务')"></p-button>
                                            <p-button icon=" pi pi-eye
                                            " severity="info" styleClass="h-full"
                                                      (click)="viewStoryline1(item)"></p-button>
                                            <p-button icon="pi pi-trash" severity="warn" styleClass="h-full"
                                                      (click)="deleteStorylines(item)"
                                                      *ngIf="item.isOwner || item.isAdminInTeam || item.PermissionName === '编剧'"></p-button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>

                <ng-template #emptymessage>
                    <div class="flex flex-col items-center justify-center gap-4">
                        <span class="text-lg font-medium">空空如也</span>
                    </div>
                </ng-template>
            </p-dataview>
        </div>
    `,
    providers: [MessageService]
})
export class StorylineList implements OnInit {

    TheOptions = [
        { label: '所有', value: 'all' },
        { label: '个人', value: 'personal' },
        { label: '团队', value: 'team' }
    ];
    selectedOption = 'all';
    storylines = [];
    displayStorylinesDialog: boolean = false;
    originalStorylines = [];
    StorylinesName: string = '';
    StorylinesDescription: string | undefined = '';
    Cover: string | undefined = '';
    layout: 'list' | 'grid' = 'list';

    constructor(private service: MessageService, private titleService: Title) {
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

    showPersonalStorylines() {
        fetch(ApiService.getApiUrl() + '/api/storyline/list?type=personal', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storylines = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showAllStorylines() {
        fetch(ApiService.getApiUrl() + '/api/storyline/list?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storylines = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showTeamStorylines() {
        fetch(ApiService.getApiUrl() + '/api/storyline/list?type=team', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storylines = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    ngOnInit(): void {
        fetch(ApiService.getApiUrl() + '/api/storyline/list?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storylines = data.data;
            this.originalStorylines = [...this.storylines];
            console.log(this.storylines);
        }).catch((error) => {
            console.error('Error:', error);
        });
        this.titleService.setTitle('故事线列表 | Storyline');
    }

    onGlobalFilter($event: Event) {
        let keyword = ($event.target as HTMLInputElement).value;
        if (keyword === '') {
            this.storylines = this.originalStorylines;
        } else {
            this.storylines = this.originalStorylines.filter((item: any) => item.name.includes(keyword) || item.owner.includes(keyword));
        }
    }

    processSelectbuttonChange($event: SelectButtonChangeEvent) {
        let selectedOption = $event.value;
        switch (selectedOption) {
            case 'all':
                this.showAllStorylines();
                this.selectedOption = 'all';
                break;
            case 'personal':
                this.showPersonalStorylines();
                this.selectedOption = 'personal';
                break;
            case 'team':
                this.showTeamStorylines();
                this.selectedOption = 'team';
                break;
        }
        this.originalStorylines = [...this.storylines];
    }

    submitCreateStorylines() {
        if (this.StorylinesName === '') {
            this.showWarnViaToast('创建失败', '故事线名称不能为空');
            return;
        }
        if (this.StorylinesDescription === '') {
            this.StorylinesDescription = undefined;
        }
        if (this.Cover === '') {
            this.Cover = undefined;
        }
        fetch(ApiService.getApiUrl() + '/api/storylines/user/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                StorylineName: this.StorylinesName,
                StorylineDescription: this.StorylinesDescription,
                Cover: this.Cover
            })
        }).then(response => response.json()).then(data => {
            this.displayStorylinesDialog = false;
            if (data.status === 'success') {
                this.showSuccessViaToast('完成创建', '故事线创建成功');
                this.showAllStorylines();
            } else {
                this.showErrorViaToast('创建失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('创建失败', '网络错误');
        });
    }

    deleteStorylines(item) {
        console.log(item);
        fetch(ApiService.getApiUrl() + '/api/storyline/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                StorylineId: item.id,
                StorylineType: item.type
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '成功删除故事线');
                this.showAllStorylines();
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    editStoryline1(item: any) {
        /**
         * [routerLink]="['/functions/editStoryline']"
         * [queryParams]="{storylineId: item.id, type: item.type, reference: '/dashboard/StorylineList'}"
         */
        window.location.href = '/functions/editStoryline?storylineId=' + item.id + '&type=' + item.type + '&reference=/dashboard/StorylineList';
    }

    viewStoryline1(item: any) {
        /**
         * [routerLink]="['/functions/ViewStoryline']"
         * [queryParams]="{storylineId: item.id, type: item.type, reference: '/dashboard/StorylineList'}"
         */
        window.location.href = '/functions/ViewStoryline?storylineId=' + item.id + '&type=' + item.type + '&reference=/dashboard/StorylineList';
    }
}
